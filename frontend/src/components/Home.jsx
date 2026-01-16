import { useState, useEffect } from 'react'
import { ethers } from "ethers"
import axios from 'axios';

const Home = ({ marketplace, nft, account }) => {
    const [loading, setLoading] = useState(true)
    const [items, setItems] = useState([])

    const loadMarketplaceItems = async () => {
        try {
            // Fetch listings from Backend API
            const response = await axios.get('http://localhost:4000/listings');
            const listings = response.data;

            let marketplaceItems = [];

            for (const item of listings) {
                // We could also fetch from contract to double check, but trust backend for speed
                // If we need token URI metadata, fetch it:
                let meta = { name: "Loading...", image: "" };
                try {
                    // If tokenURI is IPFS, gateway it. If local http, use it.
                    // Assuming tokenURI is just a URL for this demo.
                    // const tokenResponse = await axios.get(item.tokenURI); 
                    // meta = tokenResponse.data;
                    // For simulator:
                    meta = { name: `NFT #${item.tokenId}`, description: "NFT Description", image: "https://via.placeholder.com/150" }
                } catch (e) { }

                marketplaceItems.push({
                    totalPrice: item.price,
                    itemId: item.itemId,
                    seller: item.sellerAddress,
                    name: meta.name,
                    description: meta.description,
                    image: meta.image
                });
            }
            setItems(marketplaceItems);
        } catch (e) {
            console.error("Error loading items", e);
        }
        setLoading(false)
    }

    const buyMarketItem = async (item) => {
        try {
            await (await marketplace.createMarketSale(nft.target, item.itemId, { value: item.totalPrice })).wait()
            loadMarketplaceItems()
        } catch (e) {
            console.error("Purchase failed", e);
            alert("Purchase failed! See console.");
        }
    }

    useEffect(() => {
        if (marketplace) loadMarketplaceItems()
    }, [marketplace])

    if (loading) return (
        <main style={{ padding: "1rem 0" }}>
            <h2>Loading...</h2>
        </main>
    )
    return (
        <div className="flex justify-center">
            {items.length > 0 ?
                <div className="px-5 container">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                        {items.map((item, idx) => (
                            <div key={idx} className="border shadow rounded-xl overflow-hidden">
                                <img src={item.image} alt="NFT" className="w-full h-64 object-cover" />
                                <div className="p-4">
                                    <p style={{ height: '64px' }} className="text-2xl font-semibold">{item.name}</p>
                                    <div style={{ height: '70px', overflow: 'hidden' }}>
                                        <p className="text-gray-400">{item.description}</p>
                                    </div>
                                </div>
                                <div className="p-4 bg-black">
                                    <p className="text-2xl mb-4 font-bold text-white">{ethers.formatEther(item.totalPrice)} SHIDO</p>
                                    <button onClick={() => buyMarketItem(item)} className="w-full bg-teal-500 text-white font-bold py-2 px-12 rounded hover:bg-teal-700">
                                        Buy
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                : (
                    <main style={{ padding: "1rem 0" }}>
                        <h2>No listed assets</h2>
                    </main>
                )}
        </div>
    );
}
export default Home
