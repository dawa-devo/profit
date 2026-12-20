const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        minlength: 3,
        maxlength: 30,
        unique: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        unique: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    startingCapital: { type: Number, min: 0, default: 0 },
    isAdmin: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
    lastActiveAt: { type: Date, default: null },
    passwordHash: { type: String, required: true, select: false },
    passkeys: [{
        credentialID: { type: String, required: true },
        publicKey: { type: Buffer, required: true },
        counter: { type: Number, required: true, default: 0 },
        transports: [{ type: String }],
        deviceName: { type: String, trim: true, maxlength: 100 },
        createdAt: { type: Date, default: Date.now }
    }],
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false }
}, { timestamps: true });

userSchema.index({ 'passkeys.credentialID': 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('User', userSchema);
