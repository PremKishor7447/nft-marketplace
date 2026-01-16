import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";

/** @type import('hardhat/config').HardhatUserConfig */
export default {
    solidity: "0.8.24",
    networks: {
        shido: {
            url: "https://rpc-testnet-nodes.shidoscan.com",
            chainId: 9007,
            accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [], // Loaded from .env
        }
    }
};

