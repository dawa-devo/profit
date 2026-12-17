const mongoose = require('mongoose');

const summaryItemSchema = new mongoose.Schema({
    itemName: { type: String, required: true, trim: true, maxlength: 120 },
    buyingPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    expense: { type: Number, required: true, min: 0, default: 0 }
}, { _id: false });

const calculationSummarySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: {
        type: [summaryItemSchema],
        validate: { validator: (entries) => entries.length > 0, message: 'Add at least one item.' }
    },
    totalBuyingCost: { type: Number, required: true, min: 0 },
    totalSellingRevenue: { type: Number, required: true, min: 0 },
    totalExpense: { type: Number, required: true, min: 0 },
    netProfit: { type: Number, required: true },
    calculatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CalculationSummary', calculationSummarySchema);
