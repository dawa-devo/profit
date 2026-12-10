require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Item = require('./models/Item');
const Calculation = require('./models/Calculation');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function parseAmount(value) {
    if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
        return null;
    }

    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function parsePurchaseDate(value) {
    if (typeof value !== 'string') {
        return null;
    }

    let year;
    let month;
    let day;
    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    const slashDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);

    if (isoDate) {
        [, year, month, day] = isoDate;
        year = Number(year);
        month = Number(month);
        day = Number(day);
    } else if (slashDate) {
        [, month, day, year] = slashDate;
        year = Number(year);
        month = Number(month);
        day = Number(day);
    } else {
        return null;
    }

    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);

    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day) {
        return null;
    }

    return date;
}

app.post('/api/items', async (req, res) => {
    console.log('[POST /api/items] Request body:', req.body);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { itemName, buyingPrice, purchaseDate } = body;
    const parsedBuyingPrice = parseAmount(buyingPrice);
    const parsedPurchaseDate = parsePurchaseDate(purchaseDate);
    const trimmedItemName = typeof itemName === 'string' ? itemName.trim() : '';
    const validationErrors = {};

    if (!trimmedItemName) {
        validationErrors.itemName = 'Enter an item name.';
    } else if (trimmedItemName.length > 120) {
        validationErrors.itemName = 'Item name must be 120 characters or fewer.';
    }

    if (parsedBuyingPrice === null) {
        validationErrors.buyingPrice = 'Enter a non-negative number. Decimal prices are supported.';
    }

    if (!parsedPurchaseDate) {
        validationErrors.purchaseDate =
            'Enter a real date as YYYY-MM-DD or MM/DD/YYYY (month/day/year).';
    }

    if (Object.keys(validationErrors).length > 0) {
        console.log('[POST /api/items] Invalid fields:', Object.keys(validationErrors).join(', '));
        return res.status(400).json({
            message: 'Please correct the item details below.',
            errors: validationErrors
        });
    }

    try {
        const item = await Item.create({
            itemName: trimmedItemName,
            buyingPrice: parsedBuyingPrice,
            purchaseDate: parsedPurchaseDate
        });
        res.status(201).json(item);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const modelErrors = Object.fromEntries(
                Object.entries(error.errors).map(([field, fieldError]) => [field, fieldError.message])
            );
            console.log('[POST /api/items] Model validation failed:', modelErrors);
            return res.status(400).json({
                message: 'The item did not pass model validation.',
                errors: modelErrors
            });
        }

        console.error('Unable to save item:', error);
        res.status(500).json({ message: 'Unable to save the item.' });
    }
});

app.get('/api/items', async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        console.error('Unable to load items:', error);
        res.status(500).json({ message: 'Unable to load items.' });
    }
});

app.delete('/api/items/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid item ID.' });
    }

    try {
        const item = await Item.findByIdAndDelete(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found.' });
        }

        res.json({ message: 'Item deleted.' });
    } catch (error) {
        console.error('Unable to delete item:', error);
        res.status(500).json({ message: 'Unable to delete the item.' });
    }
});

app.post('/api/calculations', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { itemId, sellingPrice, expense = 0 } = body;
    const parsedSellingPrice = parseAmount(sellingPrice);
    const parsedExpense = parseAmount(expense);

    if (typeof itemId !== 'string' || !mongoose.isValidObjectId(itemId) ||
        parsedSellingPrice === null || parsedExpense === null) {
        return res.status(400).json({
            message: 'Provide a valid item, non-negative selling price, and non-negative expense.'
        });
    }

    try {
        const item = await Item.findById(itemId);
        if (!item) {
            return res.status(404).json({ message: 'The selected item no longer exists.' });
        }

        const netProfit = parsedSellingPrice - (item.buyingPrice + parsedExpense);
        if (!Number.isFinite(netProfit)) {
            return res.status(400).json({ message: 'The supplied amounts are too large to calculate.' });
        }

        const calculation = await Calculation.create({
            itemId: item._id,
            itemName: item.itemName,
            buyingPrice: item.buyingPrice,
            purchaseDate: item.purchaseDate,
            sellingPrice: parsedSellingPrice,
            expense: parsedExpense,
            netProfit
        });
        res.status(201).json(calculation);
    } catch (error) {
        console.error('Unable to save calculation:', error);
        res.status(500).json({ message: 'Unable to save the calculation.' });
    }
});

app.get('/api/calculations', async (req, res) => {
    try {
        const calculations = await Calculation.find().sort({ calculatedAt: -1 });
        res.json(calculations);
    } catch (error) {
        console.error('Unable to load calculations:', error);
        res.status(500).json({ message: 'Unable to load calculations.' });
    }
});

async function startServer() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not set. Add it to your .env file.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server listening at http://localhost:${port}`));
}

startServer().catch((error) => {
    console.error('Unable to start the server:', error);
    process.exitCode = 1;
});
