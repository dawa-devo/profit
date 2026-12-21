const mongoose = require('mongoose');

const summaryItemSchema = new mongoose.Schema({
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    itemName: { type: String, required: true, trim: true, maxlength: 120 },
    buyingPrice: { type: Number, required: true, min: 0 },
    unitsPerPack: {
        type: Number,
        required: true,
        min: 1,
        max: 1000000,
        validate: { validator: Number.isSafeInteger, message: 'Units per pack must be a whole number.' },
        default: 12
    },
    sellingPrice: { type: Number, required: true, min: 0 },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        max: 1000000,
        validate: { validator: Number.isSafeInteger, message: 'Quantity must be a whole number.' },
        default: 1
    },
    expense: { type: Number, required: true, min: 0, default: 0 }
}, { _id: false });

const calculationSummarySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['owner', 'seller'], default: 'owner', index: true },
    items: {
        type: [summaryItemSchema],
        validate: { validator: (entries) => entries.length > 0, message: 'Add at least one item.' }
    },
    totalBuyingCost: { type: Number, required: true, min: 0 },
    totalSellingRevenue: { type: Number, required: true, min: 0 },
    totalExpense: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, min: 0 },
    netProfit: { type: Number, required: true },
    startingCapital: { type: Number, min: 0 },
    endingCapital: { type: Number },
    calculatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CalculationSummary', calculationSummarySchema);
