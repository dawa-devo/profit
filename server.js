require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const {
    generateAuthenticationOptions,
    generateRegistrationOptions,
    verifyAuthenticationResponse,
    verifyRegistrationResponse
} = require('@simplewebauthn/server');
const Item = require('./models/Item');
const Calculation = require('./models/Calculation');
const CalculationSummary = require('./models/CalculationSummary');
const User = require('./models/User');
const WebAuthnChallenge = require('./models/WebAuthnChallenge');
const authenticate = require('./middleware/auth');

const app = express();
const passwordMinimumLength = 8;
const resetTokenLifetimeMs = 20 * 60 * 1000;
const webAuthnChallengeLifetimeMs = 5 * 60 * 1000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let databaseConnectionPromise;

function validateEnvironment() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error('JWT_SECRET must be set to a secret of at least 32 characters.');
    }

    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI must be configured.');
    }
}

async function connectToDatabase() {
    validateEnvironment();
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!databaseConnectionPromise) {
        databaseConnectionPromise = mongoose.connect(process.env.MONGO_URI)
            .then(() => mongoose.connection)
            .catch((error) => {
                databaseConnectionPromise = null;
                throw error;
            });
    }
    return databaseConnectionPromise;
}

mongoose.connection.on('disconnected', () => {
    databaseConnectionPromise = null;
});

app.use('/api', async (req, res, next) => {
    try {
        await connectToDatabase();
        return next();
    } catch (error) {
        console.error('Unable to connect to MongoDB:', error);
        return res.status(503).json({ message: 'The database is temporarily unavailable.' });
    }
});

function publicUser(user) {
    return {
        id: user._id.toString(),
        username: user.username,
        email: user.email
    };
}

function createToken(user) {
    return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

function getWebAuthnConfiguration() {
    const defaultUrl = process.env.NODE_ENV === 'production'
        ? 'https://inventor-eight.vercel.app'
        : 'http://localhost:3000';
    const configuredUrl = process.env.APP_URL || process.env.FRONTEND_URL || defaultUrl;
    const url = new URL(configuredUrl);
    if (url.username || url.password ||
        (url.protocol !== 'https:' && url.protocol !== 'http:') ||
        (url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) ||
        (process.env.NODE_ENV === 'production' && url.protocol !== 'https:')) {
        throw new Error('APP_URL or FRONTEND_URL must be a valid HTTPS origin (HTTP is allowed for localhost in development).');
    }
    return { rpID: url.hostname, origin: url.origin };
}

function challengeHash(challenge) {
    return crypto.createHash('sha256').update(challenge).digest('hex');
}

async function saveWebAuthnChallenge(challenge, purpose, userId) {
    await WebAuthnChallenge.create({
        challengeHash: challengeHash(challenge),
        purpose,
        ...(userId ? { userId } : {}),
        expiresAt: new Date(Date.now() + webAuthnChallengeLifetimeMs)
    });
}

async function consumeWebAuthnChallenge(credential, purpose, userId) {
    const clientDataJSON = credential && credential.response &&
        typeof credential.response.clientDataJSON === 'string'
        ? credential.response.clientDataJSON
        : '';
    let challenge;
    try {
        challenge = JSON.parse(Buffer.from(clientDataJSON, 'base64url').toString('utf8')).challenge;
    } catch (error) {
        return null;
    }
    if (typeof challenge !== 'string' || !challenge) {
        return null;
    }
    return WebAuthnChallenge.findOneAndDelete({
        challengeHash: challengeHash(challenge),
        purpose,
        ...(userId ? { userId } : {}),
        expiresAt: { $gt: new Date() }
    });
}

function duplicateAccountResponse(error, res) {
    if (error.code !== 11000) {
        return false;
    }

    const field = Object.keys(error.keyPattern || {})[0] ||
        (error.message.includes('email') ? 'email' : 'username');
    const label = field === 'email' ? 'email address' : 'username';
    res.status(409).json({
        message: `An account with that ${label} already exists.`,
        errors: { [field]: `This ${label} is already in use.` }
    });
    return true;
}

app.post('/api/auth/register', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    const errors = {};

    if (!username) {
        errors.username = 'Enter a username.';
    } else if (username.length < 3 || username.length > 30) {
        errors.username = 'Username must be between 3 and 30 characters.';
    }

    if (!email) {
        errors.email = 'Enter an email address.';
    } else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = 'Enter a valid email address.';
    }

    if (!password) {
        errors.password = 'Enter a password.';
    } else if (password.length < passwordMinimumLength) {
        errors.password = `Password must be at least ${passwordMinimumLength} characters.`;
    } else if (Buffer.byteLength(password, 'utf8') > 72) {
        errors.password = 'Password must be no more than 72 bytes.';
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Please correct the account details.', errors });
    }

    try {
        const [existingUsername, existingEmail] = await Promise.all([
            User.exists({ username }),
            User.exists({ email })
        ]);
        if (existingUsername || existingEmail) {
            if (existingUsername) {
                errors.username = 'This username is already in use.';
            }
            if (existingEmail) {
                errors.email = 'This email address is already in use.';
            }
            return res.status(409).json({ message: 'An account already uses these details.', errors });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ username, email, passwordHash });
        return res.status(201).json({ token: createToken(user), user: publicUser(user) });
    } catch (error) {
        if (duplicateAccountResponse(error, res)) {
            return undefined;
        }
        console.error('Unable to register user:', error);
        return res.status(500).json({ message: 'Unable to create the account.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!username || !password) {
        return res.status(400).json({
            message: 'Enter your username and password.',
            errors: {
                ...(!username ? { username: 'Enter a username.' } : {}),
                ...(!password ? { password: 'Enter a password.' } : {})
            }
        });
    }

    try {
        const user = await User.findOne({ username }).select('+passwordHash');
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        return res.json({ token: createToken(user), user: publicUser(user) });
    } catch (error) {
        console.error('Unable to log in user:', error);
        return res.status(500).json({ message: 'Unable to log in right now.' });
    }
});

app.post('/api/auth/webauthn/register-options', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('_id username passkeys');
        if (!user) {
            return res.status(401).json({ message: 'This account no longer exists. Please log in again.' });
        }
        const { rpID } = getWebAuthnConfiguration();
        const options = await generateRegistrationOptions({
            rpName: 'Profit Calculator',
            rpID,
            userID: Buffer.from(user._id.toString()),
            userName: user.username,
            userDisplayName: user.username,
            attestationType: 'none',
            authenticatorSelection: {
                residentKey: 'required',
                userVerification: 'required'
            },
            preferredAuthenticatorType: 'localDevice',
            excludeCredentials: (user.passkeys || []).map((passkey) => ({
                id: passkey.credentialID,
                transports: passkey.transports
            }))
        });
        await saveWebAuthnChallenge(options.challenge, 'registration', user._id);
        return res.json(options);
    } catch (error) {
        console.error('Unable to prepare passkey registration:', error);
        return res.status(500).json({ message: 'Unable to set up fingerprint login right now.' });
    }
});

app.post('/api/auth/webauthn/register-verify', authenticate, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const credential = body.credential;
    if (!credential || typeof credential !== 'object' || !credential.response ||
        typeof credential.id !== 'string' || credential.id !== credential.rawId) {
        return res.status(400).json({ message: 'The passkey registration response is invalid.' });
    }

    try {
        const challengeRecord = await consumeWebAuthnChallenge(credential, 'registration', req.userId);
        if (!challengeRecord) {
            return res.status(400).json({ message: 'The passkey registration expired. Please try again.' });
        }
        const { rpID, origin } = getWebAuthnConfiguration();
        let verification;
        try {
            verification = await verifyRegistrationResponse({
                response: credential,
                expectedChallenge: (challenge) => challengeHash(challenge) === challengeRecord.challengeHash,
                expectedOrigin: origin,
                expectedRPID: rpID,
                requireUserVerification: true
            });
        } catch (error) {
            return res.status(400).json({ message: 'The device could not verify this passkey registration.' });
        }
        if (!verification.verified || !verification.registrationInfo) {
            return res.status(400).json({ message: 'The device could not verify this passkey registration.' });
        }

        const { id: credentialID, publicKey: credentialPublicKey, counter, transports: verifiedTransports } =
            verification.registrationInfo.credential;
        const allowedTransports = new Set(['usb', 'nfc', 'ble', 'internal', 'hybrid', 'smart-card']);
        const transports = Array.isArray(credential.response.transports)
            ? credential.response.transports.filter((transport) =>
                typeof transport === 'string' && allowedTransports.has(transport))
            : verifiedTransports || [];
        const deviceName = typeof body.deviceName === 'string'
            ? body.deviceName.trim().slice(0, 100)
            : 'This device';
        const update = await User.updateOne(
            { _id: req.userId, 'passkeys.credentialID': { $ne: credentialID } },
            {
                $push: {
                    passkeys: {
                        credentialID,
                        publicKey: Buffer.from(credentialPublicKey),
                        counter,
                        transports,
                        deviceName: deviceName || 'This device'
                    }
                }
            }
        );
        if (!update.matchedCount) {
            return res.status(409).json({ message: 'This passkey is already registered or the account no longer exists.' });
        }
        return res.json({ message: 'Fingerprint login is enabled for this device.' });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'This passkey is already registered to an account.' });
        }
        console.error('Unable to register passkey:', error);
        return res.status(500).json({ message: 'Unable to register fingerprint login right now.' });
    }
});

app.post('/api/auth/webauthn/login-options', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    try {
        const user = username
            ? await User.findOne({ username }).select('_id passkeys')
            : null;
        if (username && (!user || !user.passkeys || user.passkeys.length === 0)) {
            return res.status(404).json({
                message: 'No fingerprint login is set up for that username. Use your password instead.'
            });
        }
        const { rpID } = getWebAuthnConfiguration();
        const options = await generateAuthenticationOptions({
            rpID,
            userVerification: 'required',
            ...(user ? {
                allowCredentials: (user.passkeys || []).map((passkey) => ({
                    id: passkey.credentialID,
                    transports: passkey.transports
                }))
            } : {})
        });
        await saveWebAuthnChallenge(options.challenge, 'authentication', user && user._id);
        return res.json(options);
    } catch (error) {
        console.error('Unable to prepare passkey login:', error);
        return res.status(500).json({ message: 'Unable to start fingerprint login right now.' });
    }
});

app.post('/api/auth/webauthn/login-verify', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const credential = body.credential;
    if (!credential || typeof credential !== 'object' || !credential.response ||
        typeof credential.id !== 'string' || credential.id !== credential.rawId) {
        return res.status(400).json({ message: 'The fingerprint login response is invalid.' });
    }

    try {
        const challengeRecord = await consumeWebAuthnChallenge(credential, 'authentication');
        if (!challengeRecord) {
            return res.status(401).json({ message: 'The fingerprint login request expired. Please try again.' });
        }
        const user = challengeRecord.userId
            ? await User.findById(challengeRecord.userId).select('_id username email passkeys')
            : await User.findOne({ 'passkeys.credentialID': credential.id })
                .select('_id username email passkeys');
        const passkey = user && (user.passkeys || []).find((entry) => entry.credentialID === credential.id);
        if (!user || !passkey) {
            return res.status(401).json({ message: 'This fingerprint is not registered to an account.' });
        }

        const { rpID, origin } = getWebAuthnConfiguration();
        let verification;
        try {
            verification = await verifyAuthenticationResponse({
                response: credential,
                expectedChallenge: (challenge) => challengeHash(challenge) === challengeRecord.challengeHash,
                expectedOrigin: origin,
                expectedRPID: rpID,
                credential: {
                    id: passkey.credentialID,
                    publicKey: passkey.publicKey,
                    counter: passkey.counter,
                    transports: passkey.transports
                },
                requireUserVerification: true
            });
        } catch (error) {
            return res.status(401).json({ message: 'Fingerprint verification failed. Please try again.' });
        }
        if (!verification.verified) {
            return res.status(401).json({ message: 'Fingerprint verification failed. Please try again.' });
        }

        const counterUpdate = await User.updateOne(
            { _id: user._id, 'passkeys.credentialID': passkey.credentialID },
            { $set: { 'passkeys.$.counter': verification.authenticationInfo.newCounter } }
        );
        if (!counterUpdate.matchedCount) {
            return res.status(401).json({ message: 'This passkey is no longer registered to an account.' });
        }
        return res.json({ token: createToken(user), user: publicUser(user) });
    } catch (error) {
        console.error('Unable to log in with passkey:', error);
        return res.status(500).json({ message: 'Unable to complete fingerprint login right now.' });
    }
});

app.post('/api/auth/forgot-password', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const responseBody = {
        message: 'If an account exists for that email, password reset instructions will be sent.'
    };

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(200).json(responseBody);
    }

    try {
        const token = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const expiresAt = new Date(Date.now() + resetTokenLifetimeMs);
        const result = await User.updateOne(
            { email },
            { $set: { resetPasswordTokenHash: tokenHash, resetPasswordExpiresAt: expiresAt } }
        );

        if (result.matchedCount && result.matchedCount > 0) {
            const resetUrlBase = process.env.APP_URL || process.env.FRONTEND_URL ||
                (process.env.NODE_ENV === 'production'
                    ? 'https://inventor-eight.vercel.app'
                    : 'http://localhost:3000');
            const resetUrl = new URL('/', resetUrlBase);
            resetUrl.searchParams.set('resetToken', token);

            if (process.env.SMTP_HOST && process.env.SMTP_FROM) {
                const port = Number(process.env.SMTP_PORT) || 587;
                const transportOptions = {
                    host: process.env.SMTP_HOST,
                    port,
                    secure: port === 465
                };
                if (process.env.SMTP_USER && process.env.SMTP_PASS) {
                    transportOptions.auth = {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS
                    };
                }

                await nodemailer.createTransport(transportOptions).sendMail({
                    from: process.env.SMTP_FROM,
                    to: email,
                    subject: 'Reset your Profit Calculator password',
                    text: `Use this link to reset your password. It expires in 20 minutes:\n\n${resetUrl.toString()}`,
                    html: `<p>We received a request to reset your Profit Calculator password.</p>
                        <p><a href="${resetUrl.toString()}">Reset your password</a></p>
                        <p>This link expires in 20 minutes. If you did not request a reset, you can ignore this email.</p>`
                });
            } else {
                console.warn('Password reset email not sent: configure SMTP_HOST and SMTP_FROM to enable email delivery.');
                if (process.env.NODE_ENV !== 'production') {
                    responseBody.debugResetUrl = resetUrl.toString();
                }
            }
        }

        return res.status(200).json(responseBody);
    } catch (error) {
        console.error('Unable to process password reset request:', error);
        return res.status(200).json(responseBody);
    }
});

app.post('/api/auth/reset-password', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const token = typeof body.token === 'string' ? body.token : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword.trim() : '';
    const errors = {};

    if (!/^[a-f0-9]{64}$/i.test(token)) {
        errors.token = 'Provide a valid password reset link.';
    }
    if (!newPassword) {
        errors.newPassword = 'Enter a new password.';
    } else if (newPassword.length < passwordMinimumLength) {
        errors.newPassword = `Password must be at least ${passwordMinimumLength} characters.`;
    } else if (Buffer.byteLength(newPassword, 'utf8') > 72) {
        errors.newPassword = 'Password must be no more than 72 bytes.';
    }
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Please correct the password reset details.', errors });
    }

    try {
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const passwordHash = await bcrypt.hash(newPassword, 12);
        const result = await User.updateOne(
            { resetPasswordTokenHash: tokenHash, resetPasswordExpiresAt: { $gt: new Date() } },
            {
                $set: { passwordHash },
                $unset: { resetPasswordTokenHash: '', resetPasswordExpiresAt: '' }
            }
        );
        if (!result.matchedCount || result.matchedCount === 0) {
            return res.status(400).json({ message: 'This password reset link is invalid or has expired.' });
        }
        return res.json({ message: 'Your password has been reset. You can now log in.' });
    } catch (error) {
        console.error('Unable to reset password:', error);
        return res.status(500).json({ message: 'Unable to reset the password right now.' });
    }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('_id username email');
        if (!user) {
            return res.status(401).json({ message: 'This account no longer exists. Please log in again.' });
        }
        return res.json({ user: publicUser(user) });
    } catch (error) {
        console.error('Unable to load authenticated user:', error);
        return res.status(500).json({ message: 'Unable to verify the current user.' });
    }
});

function parseAmount(value) {
    if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
        return null;
    }

    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function parseWorkspaceRole(value) {
    if (value === undefined || value === null || value === '') {
        return 'owner';
    }
    return value === 'owner' || value === 'seller' ? value : null;
}

function workspaceRoleFilter(role) {
    return role === 'owner'
        ? { $or: [{ role: 'owner' }, { role: { $exists: false } }] }
        : { role: 'seller' };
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

app.use('/api/items', authenticate);
app.use('/api/calculations', authenticate);
app.use('/api/capital', authenticate);

app.get('/api/capital', async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('_id startingCapital');
        if (!user) {
            return res.status(401).json({ message: 'This account no longer exists. Please log in again.' });
        }
        return res.json({ startingCapital: user.startingCapital });
    } catch (error) {
        console.error('Unable to load starting capital:', error);
        return res.status(500).json({ message: 'Unable to load starting capital.' });
    }
});

app.put('/api/capital', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const startingCapital = parseAmount(body.startingCapital);
    if (startingCapital === null) {
        return res.status(400).json({
            message: 'Enter a valid non-negative starting capital amount.',
            errors: { startingCapital: 'Enter a valid non-negative number. Decimal amounts are supported.' }
        });
    }

    try {
        const user = await User.findByIdAndUpdate(
            req.userId,
            { $set: { startingCapital } },
            { new: true, runValidators: true }
        ).select('_id startingCapital');
        if (!user) {
            return res.status(401).json({ message: 'This account no longer exists. Please log in again.' });
        }
        return res.json({ startingCapital: user.startingCapital });
    } catch (error) {
        console.error('Unable to save starting capital:', error);
        return res.status(500).json({ message: 'Unable to save starting capital.' });
    }
});

app.post('/api/items', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { itemName, buyingPrice, sellingPrice, purchaseDate } = body;
    const role = parseWorkspaceRole(body.role);
    const parsedBuyingPrice = parseAmount(buyingPrice);
    const hasSellingPrice = sellingPrice !== undefined && sellingPrice !== null && sellingPrice !== '';
    const parsedSellingPrice = hasSellingPrice ? parseAmount(sellingPrice) : null;
    const quantity = body.quantity === undefined || body.quantity === null || body.quantity === ''
        ? 1
        : parseAmount(body.quantity);
    const parsedPurchaseDate = parsePurchaseDate(purchaseDate);
    const trimmedItemName = typeof itemName === 'string' ? itemName.trim() : '';
    const validationErrors = {};

    if (!role) {
        validationErrors.role = 'Choose either the owner or seller workspace.';
    }

    if (!trimmedItemName) {
        validationErrors.itemName = 'Enter an item name.';
    } else if (trimmedItemName.length > 120) {
        validationErrors.itemName = 'Item name must be 120 characters or fewer.';
    }

    if (parsedBuyingPrice === null) {
        validationErrors.buyingPrice = 'Enter a non-negative number. Decimal prices are supported.';
    }

    if (hasSellingPrice && parsedSellingPrice === null) {
        validationErrors.sellingPrice = 'Enter a non-negative selling price.';
    } else if (role === 'seller' && !hasSellingPrice) {
        validationErrors.sellingPrice = 'Enter an expected selling price for the seller item.';
    }

    if (quantity === null || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) {
        validationErrors.quantity = 'Enter a whole quantity between 1 and 1000000.';
    }

    if (!parsedPurchaseDate) {
        validationErrors.purchaseDate =
            'Enter a real date as YYYY-MM-DD or MM/DD/YYYY (month/day/year).';
    }

    if (Object.keys(validationErrors).length > 0) {
        return res.status(400).json({
            message: 'Please correct the item details below.',
            errors: validationErrors
        });
    }

    try {
        const item = await Item.create({
            userId: req.userId,
            role,
            itemName: trimmedItemName,
            buyingPrice: parsedBuyingPrice,
            ...(hasSellingPrice ? { sellingPrice: parsedSellingPrice } : {}),
            quantity,
            purchaseDate: parsedPurchaseDate
        });
        res.status(201).json(item);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const modelErrors = Object.fromEntries(
                Object.entries(error.errors).map(([field, fieldError]) => [field, fieldError.message])
            );
            return res.status(400).json({
                message: 'The item did not pass model validation.',
                errors: modelErrors
            });
        }

        console.error('Unable to save item:', error);
        res.status(500).json({ message: 'Unable to save the item.' });
    }
});

app.post('/api/items/batch', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (parseWorkspaceRole(body.role) !== 'seller') {
        return res.status(400).json({ message: 'Seller batch registration requires role "seller".' });
    }
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
        return res.status(400).json({ message: 'Provide between 1 and 100 seller items to register.' });
    }

    const records = [];
    for (const [index, entry] of body.items.entries()) {
        const itemName = entry && typeof entry.itemName === 'string' ? entry.itemName.trim() : '';
        const buyingPrice = parseAmount(entry && entry.buyingPrice);
        const sellingPrice = parseAmount(entry && entry.sellingPrice);
        const quantity = entry && entry.quantity !== undefined && entry.quantity !== null &&
            entry.quantity !== '' ? parseAmount(entry.quantity) : 1;
        const purchaseDate = parsePurchaseDate(entry && entry.purchaseDate);
        if (!itemName || itemName.length > 120 || buyingPrice === null || sellingPrice === null ||
            quantity === null || !Number.isSafeInteger(quantity) || quantity < 1 ||
            quantity > 1000000 || !purchaseDate) {
            return res.status(400).json({
                message: `Enter a name, valid prices, date, and whole quantity for seller item ${index + 1}.`
            });
        }
        records.push({
            userId: req.userId,
            role: 'seller',
            itemName,
            buyingPrice,
            sellingPrice,
            quantity,
            purchaseDate
        });
    }

    try {
        const items = await Item.insertMany(records);
        return res.status(201).json({ items });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: 'One or more seller items did not pass model validation.' });
        }
        console.error('Unable to save seller items:', error);
        return res.status(500).json({ message: 'Unable to save seller items.' });
    }
});

app.get('/api/items', async (req, res) => {
    const role = parseWorkspaceRole(req.query.role);
    if (!role) {
        return res.status(400).json({ message: 'Choose either the owner or seller workspace.' });
    }

    try {
        const items = await Item.find({
            userId: req.userId,
            ...workspaceRoleFilter(role)
        }).sort({ createdAt: -1 });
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
    const role = parseWorkspaceRole(req.query.role);
    if (!role) {
        return res.status(400).json({ message: 'Choose either the owner or seller workspace.' });
    }

    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId,
            ...workspaceRoleFilter(role)
        });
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
    const role = parseWorkspaceRole(body.role);
    const parsedSellingPrice = parseAmount(sellingPrice);
    const parsedExpense = parseAmount(expense);

    if (!role || typeof itemId !== 'string' || !mongoose.isValidObjectId(itemId) ||
        parsedSellingPrice === null || parsedExpense === null) {
        return res.status(400).json({
            message: 'Provide a valid item, non-negative selling price, and non-negative expense.'
        });
    }

    try {
        const item = await Item.findOne({
            _id: itemId,
            userId: req.userId,
            ...workspaceRoleFilter(role)
        });
        if (!item) {
            return res.status(404).json({ message: 'The selected item no longer exists.' });
        }

        const netProfit = parsedSellingPrice - (item.buyingPrice + parsedExpense);
        if (!Number.isFinite(netProfit)) {
            return res.status(400).json({ message: 'The supplied amounts are too large to calculate.' });
        }

        const calculation = await Calculation.create({
            userId: req.userId,
            role,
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

app.post('/api/calculations/batch', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const role = parseWorkspaceRole(body.role);
    if (!role) {
        return res.status(400).json({ message: 'Choose either the owner or seller workspace.' });
    }
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
        return res.status(400).json({ message: 'Provide between 1 and 100 items to calculate.' });
    }

    const entries = [];
    for (const [index, entry] of body.items.entries()) {
        const itemId = entry && entry.itemId !== undefined && entry.itemId !== null
            ? entry.itemId
            : null;
        const itemName = entry && typeof entry.itemName === 'string' ? entry.itemName.trim() : '';
        const buyingPrice = itemId === null ? parseAmount(entry && entry.buyingPrice) : null;
        const sellingPrice = parseAmount(entry && entry.sellingPrice);
        const expense = !entry || entry.expense === undefined || entry.expense === null ||
            entry.expense === '' ? 0 : parseAmount(entry.expense);
        const quantity = entry && entry.quantity !== undefined ? parseAmount(entry.quantity) : 1;
        const validItemId = itemId === null ||
            (typeof itemId === 'string' && mongoose.isValidObjectId(itemId));
        const validLegacyItem = itemId !== null ||
            (itemName && itemName.length <= 120 && buyingPrice !== null);
        if (!validItemId || !validLegacyItem || sellingPrice === null || expense === null ||
            quantity === null || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) {
            return res.status(400).json({
                message: `Select a registered item and enter valid selling price, quantity, and expense values for item ${index + 1}.`
            });
        }
        entries.push({
            itemId,
            itemName,
            buyingPrice,
            sellingPrice,
            quantity,
            expense
        });
    }

    try {
        const registeredItemIds = [...new Set(entries
            .filter((entry) => entry.itemId !== null)
            .map((entry) => entry.itemId))];
        const registeredItems = registeredItemIds.length > 0
            ? await Item.find({
                _id: { $in: registeredItemIds },
                userId: req.userId,
                ...workspaceRoleFilter(role)
            }).select('_id itemName buyingPrice')
            : [];
        const registeredItemsById = new Map(
            registeredItems.map((item) => [item._id.toString(), item])
        );
        const resolvedEntries = [];

        for (const entry of entries) {
            if (entry.itemId === null) {
                resolvedEntries.push(entry);
                continue;
            }

            const registeredItem = registeredItemsById.get(entry.itemId);
            if (!registeredItem) {
                return res.status(404).json({ message: 'A selected registered item was not found.' });
            }
            resolvedEntries.push({
                itemId: registeredItem._id,
                itemName: registeredItem.itemName,
                buyingPrice: registeredItem.buyingPrice,
                sellingPrice: entry.sellingPrice,
                quantity: entry.quantity,
                expense: entry.expense
            });
        }

        const totals = resolvedEntries.reduce((result, entry) => ({
            totalBuyingCost: result.totalBuyingCost + entry.buyingPrice * entry.quantity,
            totalSellingRevenue: result.totalSellingRevenue + entry.sellingPrice * entry.quantity,
            totalExpense: result.totalExpense + entry.expense
        }), { totalBuyingCost: 0, totalSellingRevenue: 0, totalExpense: 0 });
        const netProfit = totals.totalSellingRevenue - totals.totalBuyingCost - totals.totalExpense;
        if (![...Object.values(totals), netProfit].every(Number.isFinite)) {
            return res.status(400).json({ message: 'The supplied amounts are too large to calculate.' });
        }

        const calculationSummary = await CalculationSummary.create({
            userId: req.userId,
            role,
            items: resolvedEntries.map(({ itemId, ...entry }) => ({
                ...(itemId ? { itemId } : {}),
                ...entry
            })),
            ...totals,
            netProfit
        });
        return res.status(201).json(calculationSummary);
    } catch (error) {
        console.error('Unable to save batch calculation:', error);
        return res.status(500).json({ message: 'Unable to save the batch calculation.' });
    }
});

app.get('/api/calculations', async (req, res) => {
    const role = parseWorkspaceRole(req.query.role);
    if (!role) {
        return res.status(400).json({ message: 'Choose either the owner or seller workspace.' });
    }

    try {
        const scope = {
            userId: req.userId,
            ...workspaceRoleFilter(role)
        };
        const [calculations, summaries] = await Promise.all([
            Calculation.find(scope).sort({ calculatedAt: -1 }),
            CalculationSummary.find(scope).sort({ calculatedAt: -1 })
        ]);
        const records = [...calculations, ...summaries]
            .map((calculation) => typeof calculation.toObject === 'function'
                ? calculation.toObject()
                : calculation)
            .sort((left, right) => new Date(right.calculatedAt) - new Date(left.calculatedAt));
        return res.json(records);
    } catch (error) {
        console.error('Unable to load calculations:', error);
        res.status(500).json({ message: 'Unable to load calculations.' });
    }
});

async function startServer() {
    await connectToDatabase();
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server listening at http://localhost:${port}`));
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error('Unable to start the server:', error);
        process.exitCode = 1;
    });
}

module.exports = app;
