const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const User = require('./User');

const Token = sequelize.define('Token', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    tokenId: {
        type: DataTypes.STRING, // Using string for u256
        allowNull: false,
    },
    contractAddress: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    ownerAddress: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    creatorAddress: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    tokenURI: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    // We can store metadata JSON cache here for performance
    name: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    image: {
        type: DataTypes.STRING,
        allowNull: true,
    }
}, {
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['contractAddress', 'tokenId']
        }
    ]
});

Token.belongsTo(User, { foreignKey: 'ownerAddress', targetKey: 'walletAddress' });

module.exports = Token;
