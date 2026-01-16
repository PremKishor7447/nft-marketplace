const { ethers } = require('ethers');
const { Client } = require('pg');
require('dotenv').config();

// Note: In a real app we would share models with backend, 
// here using raw PG client for simplicity and speed in this demo script 
// or we can import the models if we link the folders.
// Let's use raw SQL for the listener to keep it standalone or we could use Sequelize too.

const DB_URI = process.env.DB_URI || 'postgres://user:password@localhost:5432/nft_marketplace';
const PROVIDER_URL = process.env.WEB3_PROVIDER_URI || 'https://rpc-testnet-nodes.shidoscan.com';

// We need the ABI and Addresses. 
// Assuming they are available in ../smart-contracts/
// We might need to wait for them to exist.

async function startSync() {
    console.log('Starting Sync Service...');

    const client = new Client({ connectionString: DB_URI });
    await client.connect();
    console.log('Connected to DB');

    const provider = new ethers.JsonRpcProvider(PROVIDER_URL);

    // Poll for addresses
    let addresses;
    while (!addresses) {
        try {
            // In Docker this path need to be mounted or copied. 
            // For local dev we assume relative path exists.
            // We will handle the file reading dynamically
            const fs = require('fs');
            if (fs.existsSync('../smart-contracts/contract-address.json')) {
                addresses = JSON.parse(fs.readFileSync('../smart-contracts/contract-address.json', 'utf8'));
            }
        } catch (e) { }
        if (!addresses) {
            console.log('Waiting for contracts to be deployed...');
            await new Promise(r => setTimeout(r, 2000));
        }
    }

    const fs = require('fs');
    const nftAbi = JSON.parse(fs.readFileSync('../smart-contracts/NFT.json', 'utf8'));
    const marketAbi = JSON.parse(fs.readFileSync('../smart-contracts/Marketplace.json', 'utf8'));

    const nftContract = new ethers.Contract(addresses.nftAddress, nftAbi, provider);
    const marketContract = new ethers.Contract(addresses.marketplaceAddress, marketAbi, provider);

    console.log(`Listening on NFT: ${addresses.nftAddress}`);
    console.log(`Listening on Market: ${addresses.marketplaceAddress}`);

    // Listen to NFT Minted
    nftContract.on("NFTMinted", async (tokenId, tokenURI, minter, event) => {
        console.log(`NFT Minted: ${tokenId} by ${minter}`);
        try {
            await client.query(
                `INSERT INTO "Tokens" ("tokenId", "contractAddress", "ownerAddress", "creatorAddress", "tokenURI", "createdAt", "updatedAt") 
             VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
             ON CONFLICT ("contractAddress", "tokenId") DO NOTHING`,
                [tokenId.toString(), addresses.nftAddress, minter, minter, tokenURI]
            );
        } catch (err) {
            console.error("Error inserting NFT:", err);
        }
    });

    // Listen to Market Item Created
    marketContract.on("MarketItemCreated", async (itemId, nftContractAddr, tokenId, seller, owner, price, sold, event) => {
        console.log(`Market Item Created: ${itemId} for ${price} wei`);
        try {
            await client.query(
                `INSERT INTO "Listings" ("itemId", "tokenId", "contractAddress", "sellerAddress", "price", "status", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, 'active', NOW(), NOW())`,
                [itemId.toString(), tokenId.toString(), nftContractAddr, seller, price.toString()]
            );
        } catch (err) {
            console.error("Error inserting Listing:", err);
        }
    });

    // Listen to Market Item Sold
    marketContract.on("MarketItemSold", async (itemId, nftContractAddr, tokenId, seller, owner, price, event) => {
        console.log(`Item Sold: ${itemId}`);
        try {
            await client.query(
                `UPDATE "Listings" SET status = 'sold' WHERE "itemId" = $1`,
                [itemId.toString()]
            );
            // Also update token owner
            await client.query(
                `UPDATE "Tokens" SET "ownerAddress" = $1 WHERE "tokenId" = $2 AND "contractAddress" = $3`,
                [owner, tokenId.toString(), nftContractAddr]
            );
        } catch (err) {
            console.error("Error updating sale:", err);
        }
    });
}

startSync().catch(console.error);
