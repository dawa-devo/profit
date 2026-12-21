const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['owner', 'seller'], default: 'owner', index: true },
    itemName: { type: String, required: true, trim: true },
    buyingPrice: { type: Number, required: true, min: 0 },
    unitsPerPack: {
        type: Number,
        required: true,
        min: 1,
        max: 1000000,
        validate: { validator: Number.isSafeInteger, message: 'Units per pack must be a whole number.' },
        default: 12
    },
    sellingPrice: { type: Number, min: 0 },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        max: 1000000,
        validate: { validator: Number.isSafeInteger, message: 'Quantity must be a whole number.' },
        default: 1
    },
    purchaseDate: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Item', itemSchema);
