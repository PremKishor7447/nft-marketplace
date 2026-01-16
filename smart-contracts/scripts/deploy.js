import hre from "hardhat";
import fs from "fs";

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // Deploy Marketplace
    const Marketplace = await hre.ethers.getContractFactory("Marketplace");
    const marketplace = await Marketplace.deploy();
    await marketplace.waitForDeployment();
    const marketplaceAddress = await marketplace.getAddress();
    console.log("Marketplace deployed to:", marketplaceAddress);

    // Deploy NFT
    const NFT = await hre.ethers.getContractFactory("NFT");
    const nft = await NFT.deploy(marketplaceAddress);
    await nft.waitForDeployment();
    const nftAddress = await nft.getAddress();
    console.log("NFT deployed to:", nftAddress);

    // Save addresses to a file for other services to use
    const config = {
        marketplaceAddress,
        nftAddress
    };

    // We'll save this in the parent directory so other services can access it easily if volume mounted correctly
    // Or just in the smart-contracts dir for now
    fs.writeFileSync('./contract-address.json', JSON.stringify(config, null, 2));

    // Also save ABI
    // Note: Using imports for JSON in Node/ESM can be experimental depending on flags.
    // Using fs.readFileSync is reliable.

    // Hardhat artifacts path might vary, but usually artifacts/contracts/<File>.sol/<Contract>.json
    try {
        const nftData = JSON.parse(fs.readFileSync('./artifacts/contracts/NFT.sol/NFT.json', 'utf8'));
        const marketplaceData = JSON.parse(fs.readFileSync('./artifacts/contracts/Marketplace.sol/Marketplace.json', 'utf8'));

        fs.writeFileSync('./NFT.json', JSON.stringify(nftData.abi, null, 2));
        fs.writeFileSync('./Marketplace.json', JSON.stringify(marketplaceData.abi, null, 2));
    } catch (err) {
        console.error("Error reading artifacts:", err);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
