const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_URI || 'postgres://user:password@localhost:5432/nft_marketplace', {
    dialect: 'postgres',
    logging: false, // set to console.log to see the raw SQL queries
});

module.exports = sequelize;
