const mongoose = require('mongoose');

const webAuthnChallengeSchema = new mongoose.Schema({
    challengeHash: { type: String, required: true, unique: true },
    purpose: { type: String, enum: ['registration', 'authentication'], required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    expiresAt: { type: Date, required: true }
});

webAuthnChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('WebAuthnChallenge', webAuthnChallengeSchema);
