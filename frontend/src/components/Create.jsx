import { useState } from 'react'
import { ethers } from "ethers"
import axios from 'axios';

const Create = ({ marketplace, nft }) => {
    const [image, setImage] = useState('')
    const [price, setPrice] = useState(null)
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [uploading, setUploading] = useState(false)

    const uploadToIPFS = async (event) => {
        event.preventDefault()
        const file = event.target.files[0]
        if (typeof file !== 'undefined') {
            try {
                // Mock upload
                setUploading(true);
                setTimeout(() => {
                    setImage("https://via.placeholder.com/350"); // Mock image
                    setUploading(false);
                }, 1000);
            } catch (error) {
                console.log("ipfs image upload error: ", error)
            }
        }
    }

    const createNFT = async () => {
        if (!image || !price || !name || !description) return
        try {
            // Mock URI for IPFS
            const result = { path: "http://mock-uri/metadata.json" };

            // Mint
            const tx = await nft.createToken(result.path);
            const receipt = await tx.wait(); // Wait for transaction to be mined
            console.log("Transaction Receipt:", receipt);
            console.log("Receipt Logs:", receipt.logs);

            // Find Transfer event to get tokenId
            let tokenId = null;

            // Loop all logs
            for (const log of receipt.logs) {
                try {
                    // Try parsing with NFT Interface
                    const parsedLog = nft.interface.parseLog(log);
                    console.log("Parsed Log:", parsedLog);
                    if (parsedLog) {
                        if (parsedLog.name === "NFTMinted") {
                            tokenId = parsedLog.args[0];
                            break;
                        }
                        if (parsedLog.name === "Transfer") {
                            // args: from, to, tokenId
                            // We can identify mint by checking if 'from' is 0x0...0 or just grab tokenId
                            tokenId = parsedLog.args[2];
                            break;
                        }
                    }
                } catch (e) {
                    console.log("Log parse error (might be other contract event):", e);
                }
            }

            if (!tokenId) {
                alert("Could not retrieve Token ID from receipt. Logs: " + JSON.stringify(receipt.logs));
                return;
            }

            // List
            const listingPrice = ethers.parseEther(price.toString())
            // createMarketItem(address nftContract, uint256 tokenId, uint256 price)
            // Note: Marketplace.sol requires listing fee or is it 0? 
            // Checking Marketplace.sol: createMarketItem(address nftContract, uint256 tokenId, uint256 price) payable
            // Requires msg.value == listingPrice (0.025 ether in contract)
            // Wait, contract code says listingPrice = 0.025 ether.

            // We need to fetch listing price from contract or hardcode for now
            // const fee = await marketplace.getListingPrice(); 
            // Since we can't easily call that without ABI update (if getter exists), let's assume 0.025 ether
            const fee = ethers.parseEther("0.025");

            await (await marketplace.createMarketItem(nft.target, tokenId, listingPrice, { value: fee })).wait()

            alert("NFT Created and Listed!");
            window.location.reload();

        } catch (error) {
            console.log("createNFT error: ", error)
            alert("Error creating NFT: " + (error.reason || error.message));
        }
    }

    return (
        <div className="container-fluid mt-5">
            <div className="row">
                <main role="main" className="col-lg-12 mx-auto" style={{ maxWidth: '1000px' }}>
                    <div className="content mx-auto">
                        <div className="grid grid-cols-1 gap-4 max-w-xl mx-auto">
                            <input type="file" required name="file" onChange={uploadToIPFS} className="form-input px-4 py-3 rounded-full" />
                            <input onChange={(e) => setName(e.target.value)} size="lg" required type="text" placeholder="Name" className="border rounded p-2" />
                            <textarea onChange={(e) => setDescription(e.target.value)} size="lg" required placeholder="Description" className="border rounded p-2"></textarea>
                            <input onChange={(e) => setPrice(e.target.value)} size="lg" required type="number" placeholder="Price in SHIDO" className="border rounded p-2" />
                            <div className="d-grid px-0">
                                <button onClick={createNFT} className="bg-teal-500 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded">
                                    Create & List NFT!
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Create
