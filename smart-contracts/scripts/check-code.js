
const hre = require("hardhat");
const fs = require("fs");

async function main() {
    const configPath = './contract-address.json';
    if (!fs.existsSync(configPath)) {
        console.log("No contract-address.json found");
        return;
    }
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const nftAddress = config.nftAddress;
    console.log(`Checking code at ${nftAddress} on network ${hre.network.name}...`);

    // Check code
    const code = await hre.ethers.provider.getCode(nftAddress);
    console.log(`Code length: ${code.length}`);
    if (code === "0x") {
        console.log("No code found at address! (EOA or empty)");
    } else {
        console.log("Code found!");
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
