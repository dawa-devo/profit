const mongoose = require('mongoose');

const calculationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['owner', 'seller'], default: 'owner', index: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    itemName: { type: String, required: true },
    buyingPrice: { type: Number, required: true, min: 0 },
    unitsPerPack: {
        type: Number,
        required: true,
        min: 1,
        max: 1000000,
        validate: { validator: Number.isSafeInteger, message: 'Units per pack must be a whole number.' },
        default: 12
    },
    purchaseDate: { type: Date, required: true },
    sellingPrice: { type: Number, required: true, min: 0 },
    expense: { type: Number, required: true, min: 0 },
    netProfit: { type: Number, required: true },
    calculatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Calculation', calculationSchema);
