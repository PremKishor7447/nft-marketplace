
import { ethers } from "ethers";
import fs from "fs";

async function main() {
    const rpcUrl = "https://rpc-testnet-nodes.shidoscan.com";
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    const configPath = './contract-address.json';
    if (!fs.existsSync(configPath)) {
        console.log("No contract-address.json found");
        return;
    }
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    console.log("Checking addresses:", config);

    try {
        const marketplaceCode = await provider.getCode(config.marketplaceAddress);
        console.log(`Marketplace (${config.marketplaceAddress}) code length: ${marketplaceCode.length}`);

        const nftCode = await provider.getCode(config.nftAddress);
        console.log(`NFT (${config.nftAddress}) code length: ${nftCode.length}`);

        if (marketplaceCode === "0x" || nftCode === "0x") {
            console.log("FAILURE: One or more contracts are NOT deployed on Shido Testnet.");
        } else {
            console.log("SUCCESS: Contracts verify as deployed.");
        }
    } catch (e) {
        console.error("Error connecting to provider:", e);
    }
}

main().catch((error) => {
    console.error(error);
});
