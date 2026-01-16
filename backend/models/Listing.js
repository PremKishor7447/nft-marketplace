const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Token = require('./Token');
const User = require('./User');

const Listing = sequelize.define('Listing', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    itemId: {
        type: DataTypes.STRING, // Marketplace item ID
        allowNull: false,
        unique: true
    },
    tokenId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    contractAddress: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    sellerAddress: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    price: {
        type: DataTypes.STRING, // Store as string for precision (wei)
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('active', 'sold', 'canceled'),
        defaultValue: 'active',
    }
}, {
    timestamps: true,
});

Listing.belongsTo(Token, {
    foreignKey: 'tokenId',
    targetKey: 'tokenId', // Ideally should be composite FK but keeping simple
    constraints: false // Disable constraints to avoid issues if Token sync is slightly delayed or complex
});
Listing.belongsTo(User, { foreignKey: 'sellerAddress', targetKey: 'walletAddress' });

module.exports = Listing;
