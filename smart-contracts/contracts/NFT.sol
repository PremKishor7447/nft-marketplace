// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;


import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract NFT is ERC721URIStorage {
    uint256 private _tokenIds;
    address public marketplaceAddress;

    event NFTMinted(uint256 indexed tokenId, string tokenURI, address indexed minter);

    constructor(address _marketplaceAddress) ERC721("MetaToken", "META") {
        marketplaceAddress = _marketplaceAddress;
    }

    function createToken(string memory tokenURI) public returns (uint) {
        _tokenIds++;
        uint256 newItemId = _tokenIds;

        _mint(msg.sender, newItemId);
        _setTokenURI(newItemId, tokenURI);
        
        // Give marketplace approval to transact token on user's behalf
        setApprovalForAll(marketplaceAddress, true);

        emit NFTMinted(newItemId, tokenURI, msg.sender);

        return newItemId;
    }
}
