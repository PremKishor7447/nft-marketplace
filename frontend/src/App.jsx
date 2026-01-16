import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navigation from './components/Navigation';
import Home from './components/Home.jsx'
import Create from './components/Create.jsx'
import { ethers } from 'ethers'

import MarketplaceAbi from './contractsData/Marketplace.json'
import MarketplaceAddress from './contractsData/contract-address.json'
import NFTAbi from './contractsData/NFT.json'
// We only need one address file if it contains both


function App() {
  const [loading, setLoading] = useState(true)
  const [account, setAccount] = useState(null)
  const [nft, setNFT] = useState({})
  const [marketplace, setMarketplace] = useState({})

  // MetaMask Login/Connect
  const web3Handler = async () => {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    setAccount(accounts[0])

    // Switch to Shido Testnet
    const chainId = '0x232F'; // 9007 in hex
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainId }],
      });
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask.
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: chainId,
                chainName: 'Shido Testnet',
                rpcUrls: ['https://rpc-testnet-nodes.shidoscan.com'],
                nativeCurrency: {
                  name: 'SHIDO',
                  symbol: 'SHIDO',
                  decimals: 18
                },
                blockExplorerUrls: ['https://testnet.shidoscan.com']
              },
            ],
          });
        } catch (addError) {
          console.error(addError);
        }
      }
    }

    // Get provider from Metamask
    const provider = new ethers.BrowserProvider(window.ethereum)
    // Set signer
    const signer = await provider.getSigner()

    loadContracts(signer)
  }

  const loadContracts = async (signer) => {
    // Get deployed copies of contracts
    // Address file structure: { marketplaceAddress: "...", nftAddress: "..." }
    const marketplace = new ethers.Contract(MarketplaceAddress.marketplaceAddress, MarketplaceAbi, signer)
    setMarketplace(marketplace)
    const nft = new ethers.Contract(MarketplaceAddress.nftAddress, NFTAbi, signer)
    setNFT(nft)
    setLoading(false)
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Navigation web3Handler={web3Handler} account={account} />
        <div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
              <button onClick={web3Handler} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Awaiting Metamask Connection...
              </button>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={
                <Home marketplace={marketplace} nft={nft} />
              } />
              <Route path="/create" element={
                <Create marketplace={marketplace} nft={nft} />
              } />
              <Route path="/my-app" element={
                <div className="flex justify-center text-2xl mt-10">My Listed Items Component (TODO)</div>
              } />
            </Routes>
          )}
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
