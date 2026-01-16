const express = require('express');
const cors = require('cors');
const sequelize = require('./database');
const User = require('./models/User');
const Token = require('./models/Token');
const Listing = require('./models/Listing');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Basic routes
app.get('/', (req, res) => {
    res.send('NFT Marketplace API is running');
});

// Get all NFTs
app.get('/nfts', async (req, res) => {
    try {
        const tokens = await Token.findAll();
        res.json(tokens);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get active listings
app.get('/listings', async (req, res) => {
    try {
        const listings = await Listing.findAll({ where: { status: 'active' } });
        res.json(listings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Sync database (for dev only)
sequelize.sync({ force: false })
    .then(() => {
        console.log('Database synced');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Unable to connect to the database:', err);
    });
