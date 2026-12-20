const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret-for-auth-suite-with-more-than-32-characters';
delete process.env.SMTP_HOST;
delete process.env.SMTP_FROM;
delete process.env.SMTP_USER;
delete process.env.SMTP_PASS;

const app = require('../server');
const User = require('../models/User');
const Item = require('../models/Item');
const Calculation = require('../models/Calculation');
const CalculationSummary = require('../models/CalculationSummary');
const WebAuthnChallenge = require('../models/WebAuthnChallenge');

const userId = '507f1f77bcf86cd799439011';
const itemId = '507f1f77bcf86cd799439012';
const secondItemId = '507f1f77bcf86cd799439013';
let server;
let baseUrl;
let savedUser;
const savedWebAuthnChallenges = [];
let savedCreatedItem;
let savedInsertedItems = [];
let savedCreatedCalculation;
const savedCalculationSummaries = [];
let savedItemFilter;
let savedCalculationFilter;
let savedSummaryFilter;
let allowItemLookup = true;
let savedStartingCapital = 0;

before(async () => {
    mongoose.connect = async () => mongoose;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_FROM;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    User.exists = async (filter) => filter.username === 'existing' ||
        filter.email === 'taken@example.com' ? { _id: userId } : null;
    User.create = async (user) => {
        savedUser = { ...user, _id: userId };
        return savedUser;
    };
    User.updateOne = async (filter, update) => {
        if (update.$push && update.$push.passkeys) {
            if (!savedUser || String(filter._id) !== userId ||
                savedUser.passkeys.some((entry) => entry.credentialID === update.$push.passkeys.credentialID)) {
                return { matchedCount: 0 };
            }
            savedUser.passkeys.push(update.$push.passkeys);
            return { matchedCount: 1 };
        }
        if (update.$set && update.$set['passkeys.$.counter'] !== undefined) {
            return { matchedCount: savedUser && String(filter._id) === userId ? 1 : 0 };
        }
        if (filter.email) {
            if (!savedUser || filter.email !== savedUser.email) {
                return { matchedCount: 0 };
            }
            Object.assign(savedUser, update.$set);
            return { matchedCount: 1 };
        }

        if (filter.resetPasswordTokenHash) {
            const expiresAt = savedUser && savedUser.resetPasswordExpiresAt;
            if (!savedUser ||
                filter.resetPasswordTokenHash !== savedUser.resetPasswordTokenHash ||
                !expiresAt ||
                expiresAt <= filter.resetPasswordExpiresAt.$gt) {
                return { matchedCount: 0 };
            }
            Object.assign(savedUser, update.$set);
            delete savedUser.resetPasswordTokenHash;
            delete savedUser.resetPasswordExpiresAt;
            return { matchedCount: 1 };
        }
        return { matchedCount: 0 };
    };
    User.findOne = (filter) => ({
        select: async (fields) => {
            if (filter.username) {
                assert.equal(filter.username, 'existing');
                if (fields === '+passwordHash') {
                    return savedUser;
                }
            }
            if (filter['passkeys.credentialID']) {
                return savedUser.passkeys.some((entry) =>
                    entry.credentialID === filter['passkeys.credentialID'])
                    ? savedUser
                    : null;
            }
            return savedUser;
        }
    });
    User.findById = (id) => ({
        select: async (fields) => id === userId
            ? {
                _id: userId,
                username: savedUser.username,
                email: savedUser.email,
                passkeys: savedUser.passkeys || [],
                ...(fields.includes('startingCapital') ? { startingCapital: savedStartingCapital } : {})
            }
            : null
    });
    User.findByIdAndUpdate = (id, update) => ({
        select: async () => {
            if (id !== userId) {
                return null;
            }
            savedStartingCapital = update.$set.startingCapital;
            return { _id: userId, startingCapital: savedStartingCapital };
        }
    });
    Item.find = (filter) => {
        savedItemFilter = filter;
        if (filter._id && Array.isArray(filter._id.$in)) {
            return {
                select: async () => allowItemLookup && String(filter.userId) === userId
                    ? filter._id.$in.map((id) => ({
                        _id: id,
                        userId,
                        itemName: String(id) === secondItemId ? 'Second registered item' : 'Registered item',
                        buyingPrice: String(id) === secondItemId ? 7 : 4
                    }))
                    : []
            };
        }
        return { sort: async () => [] };
    };
    Item.create = async (item) => {
        savedCreatedItem = item;
        return { ...item, _id: itemId };
    };
    Item.insertMany = async (records) => {
        savedInsertedItems = records;
        return records.map((record, index) => ({
            ...record,
            _id: index === 0 ? itemId : secondItemId
        }));
    };
    Item.findOne = async (filter) => {
        savedItemFilter = filter;
        return allowItemLookup && String(filter.userId) === userId
            ? {
                _id: itemId,
                userId,
                itemName: 'Test item',
                buyingPrice: 4,
                purchaseDate: new Date('2026-01-01T00:00:00.000Z')
            }
            : null;
    };
    Item.findOneAndDelete = async (filter) => {
        savedItemFilter = filter;
        return null;
    };
    Calculation.find = (filter) => {
        savedCalculationFilter = filter;
        return { sort: async () => [] };
    };
    Calculation.create = async (calculation) => {
        savedCreatedCalculation = calculation;
        return calculation;
    };
    CalculationSummary.find = (filter) => {
        savedSummaryFilter = filter;
        return { sort: async () => savedCalculationSummaries };
    };
    CalculationSummary.create = async (summary) => {
        const savedSummary = { ...summary, calculatedAt: new Date() };
        savedCalculationSummaries.push(savedSummary);
        return savedSummary;
    };
    WebAuthnChallenge.create = async (challenge) => {
        savedWebAuthnChallenges.push(challenge);
        return challenge;
    };
    WebAuthnChallenge.findOneAndDelete = async (filter) => {
        const index = savedWebAuthnChallenges.findIndex((challenge) =>
            challenge.challengeHash === filter.challengeHash &&
            challenge.purpose === filter.purpose &&
            (!filter.userId || String(challenge.userId) === String(filter.userId)) &&
            challenge.expiresAt > filter.expiresAt.$gt);
        return index >= 0 ? savedWebAuthnChallenges.splice(index, 1)[0] : null;
    };

    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test('signup validates fields, hashes the password, and returns no hash', async () => {
    const invalidResponse = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: ' ', email: 'not-an-email', password: 'short' })
    });
    const invalidBody = await invalidResponse.json();
    assert.equal(invalidResponse.status, 400);
    assert.ok(invalidBody.errors.username);
    assert.ok(invalidBody.errors.email);
    assert.match(invalidBody.errors.password, /at least 8/);

    const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: ' NewUser ',
            email: ' NewUser@example.com ',
            password: '  password123  '
        })
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(savedUser.username, 'newuser');
    assert.equal(savedUser.email, 'newuser@example.com');
    assert.notEqual(savedUser.passwordHash, 'password123');
    assert.equal(await bcrypt.compare('password123', savedUser.passwordHash), true);
    assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'username']);
    assert.ok(body.token);
});

test('signup reports an existing username clearly', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: 'existing',
            email: 'another@example.com',
            password: 'password123'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 409);
    assert.match(body.errors.username, /already in use/);
});

test('signup reports an existing email clearly', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: 'anotheruser',
            email: 'taken@example.com',
            password: 'password123'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 409);
    assert.match(body.errors.email, /already in use/);
});

test('forgot password gives a generic response and only exposes a development reset link', async () => {
    const invalidResponse = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email' })
    });
    const invalidBody = await invalidResponse.json();
    assert.equal(invalidResponse.status, 200);
    assert.match(invalidBody.message, /If an account exists/);
    assert.equal(Object.hasOwn(invalidBody, 'debugResetUrl'), false);

    const unknownResponse = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'unknown@example.com' })
    });
    const unknownBody = await unknownResponse.json();
    assert.equal(unknownResponse.status, 200);
    assert.match(unknownBody.message, /If an account exists/);
    assert.equal(Object.hasOwn(unknownBody, 'debugResetUrl'), false);

    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const productionResponse = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'newuser@example.com' })
    });
    const productionBody = await productionResponse.json();
    if (originalNodeEnv === undefined) {
        delete process.env.NODE_ENV;
    } else {
        process.env.NODE_ENV = originalNodeEnv;
    }
    assert.equal(productionResponse.status, 200);
    assert.match(productionBody.message, /If an account exists/);
    assert.equal(Object.hasOwn(productionBody, 'debugResetUrl'), false);
});

test('reset password validates, enforces expiry, and accepts a token only once', async () => {
    const missingResponse = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'bad-token', newPassword: 'short' })
    });
    const missingBody = await missingResponse.json();
    assert.equal(missingResponse.status, 400);
    assert.ok(missingBody.errors.token);
    assert.ok(missingBody.errors.newPassword);

    const forgotResponse = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'newuser@example.com' })
    });
    const forgotBody = await forgotResponse.json();
    const token = new URL(forgotBody.debugResetUrl).searchParams.get('resetToken');
    assert.equal(token.length, 64);
    assert.notEqual(savedUser.resetPasswordTokenHash, token);
    assert.ok(savedUser.resetPasswordExpiresAt.getTime() > Date.now() + 15 * 60 * 1000);
    assert.ok(savedUser.resetPasswordExpiresAt.getTime() < Date.now() + 21 * 60 * 1000);

    const originalPasswordHash = savedUser.passwordHash;
    savedUser.resetPasswordExpiresAt = new Date(Date.now() - 1);
    const expiredResponse = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: 'new-password-123' })
    });
    assert.equal(expiredResponse.status, 400);
    assert.equal(savedUser.passwordHash, originalPasswordHash);

    const secondForgotResponse = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'newuser@example.com' })
    });
    const secondForgotBody = await secondForgotResponse.json();
    const validToken = new URL(secondForgotBody.debugResetUrl).searchParams.get('resetToken');
    const resetResponse = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: validToken, newPassword: 'new-password-123' })
    });
    assert.equal(resetResponse.status, 200);
    assert.equal(await bcrypt.compare('new-password-123', savedUser.passwordHash), true);
    assert.equal(savedUser.resetPasswordTokenHash, undefined);
    assert.equal(savedUser.resetPasswordExpiresAt, undefined);

    const reusedTokenResponse = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: validToken, newPassword: 'another-password-123' })
    });
    assert.equal(reusedTokenResponse.status, 400);
    savedUser.passwordHash = originalPasswordHash;
});

test('login checks the password and returns basic user info only', async () => {
    const incorrectResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'existing', password: 'wrong-password' })
    });
    assert.equal(incorrectResponse.status, 401);

    const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: ' EXISTING ', password: 'password123' })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.user.username, 'newuser');
    assert.equal(Object.hasOwn(body.user, 'passwordHash'), false);
    assert.ok(body.token);

    const currentUserResponse = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${body.token}` }
    });
    const currentUserBody = await currentUserResponse.json();
    assert.equal(currentUserResponse.status, 200);
    assert.equal(currentUserBody.user.username, 'newuser');
    assert.equal(Object.hasOwn(currentUserBody.user, 'passwordHash'), false);
});

test('passkey options require authentication for registration and persist expiring challenges', async () => {
    savedUser = {
        _id: userId,
        username: 'newuser',
        email: 'newuser@example.com',
        passwordHash: await bcrypt.hash('password123', 4),
        passkeys: []
    };
    const unauthorizedResponse = await fetch(`${baseUrl}/api/auth/webauthn/register-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    });
    assert.equal(unauthorizedResponse.status, 401);

    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'existing', password: 'password123' })
    });
    const { token } = await loginResponse.json();
    const registrationOptionsResponse = await fetch(`${baseUrl}/api/auth/webauthn/register-options`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
    });
    const registrationOptions = await registrationOptionsResponse.json();
    assert.equal(registrationOptionsResponse.status, 200);
    assert.equal(typeof registrationOptions.challenge, 'string');
    assert.equal(registrationOptions.authenticatorSelection.residentKey, 'required');
    assert.equal(registrationOptions.authenticatorSelection.authenticatorAttachment, 'platform');
    assert.equal(savedWebAuthnChallenges.at(-1).purpose, 'registration');
    assert.equal(String(savedWebAuthnChallenges.at(-1).userId), userId);
    assert.notEqual(savedWebAuthnChallenges.at(-1).challengeHash, registrationOptions.challenge);
    assert.equal(Object.hasOwn(savedWebAuthnChallenges.at(-1), 'challenge'), false);
    assert.ok(savedWebAuthnChallenges.at(-1).expiresAt.getTime() > Date.now());

    const loginOptionsResponse = await fetch(`${baseUrl}/api/auth/webauthn/login-options`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    });
    const loginOptions = await loginOptionsResponse.json();
    assert.equal(loginOptionsResponse.status, 200);
    assert.equal(typeof loginOptions.challenge, 'string');
    assert.equal(savedWebAuthnChallenges.at(-1).purpose, 'authentication');
    assert.equal(savedWebAuthnChallenges.at(-1).userId, undefined);

    const invalidCredential = {
        id: 'not-a-real-credential',
        rawId: 'not-a-real-credential',
        response: {
            clientDataJSON: Buffer.from(JSON.stringify({
                challenge: loginOptions.challenge
            })).toString('base64url')
        }
    };
    const invalidResponse = await fetch(`${baseUrl}/api/auth/webauthn/login-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: invalidCredential })
    });
    const replayResponse = await fetch(`${baseUrl}/api/auth/webauthn/login-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: invalidCredential })
    });
    assert.equal(invalidResponse.status, 401);
    assert.equal(replayResponse.status, 401);
});

test('serves the login view before the protected dashboard', async () => {
    const response = await fetch(baseUrl);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.match(html, /id="authView"/);
    assert.match(html, /id="dashboardView" class="hidden"/);
    assert.match(html, /id="roleSelectorView"/);
    assert.match(html, /id="ownerWorkspace"/);
    assert.match(html, /id="sellerWorkspace"/);
    assert.match(html, /Create Account/);
});

test('items and calculations require a token and scope queries to its user', async () => {
    const unauthenticatedResponse = await fetch(`${baseUrl}/api/items`);
    assert.equal(unauthenticatedResponse.status, 401);

    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'existing', password: 'password123' })
    });
    const { token } = await loginResponse.json();
    const headers = { Authorization: `Bearer ${token}` };

    const createItemResponse = await fetch(`${baseUrl}/api/items`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            itemName: 'Test item',
            buyingPrice: 4,
            purchaseDate: '2026-01-01'
        })
    });
    assert.equal(createItemResponse.status, 201);
    assert.equal(String(savedCreatedItem.userId), userId);
    assert.equal(savedCreatedItem.role, 'owner');

    const itemsResponse = await fetch(`${baseUrl}/api/items`, { headers });
    assert.equal(itemsResponse.status, 200);
    assert.equal(String(savedItemFilter.userId), userId);

    const calculationsResponse = await fetch(`${baseUrl}/api/calculations`, { headers });
    assert.equal(calculationsResponse.status, 200);
    assert.equal(String(savedCalculationFilter.userId), userId);

    const deleteResponse = await fetch(`${baseUrl}/api/items/${itemId}`, {
        method: 'DELETE',
        headers
    });
    assert.equal(deleteResponse.status, 404);
    assert.equal(String(savedItemFilter.userId), userId);

    const calculationResponse = await fetch(`${baseUrl}/api/calculations`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, sellingPrice: 10, expense: 0 })
    });
    assert.equal(calculationResponse.status, 201);
    assert.equal(String(savedItemFilter.userId), userId);
    assert.equal(String(savedCreatedCalculation.userId), userId);
    assert.equal(savedCreatedCalculation.role, 'owner');

    allowItemLookup = false;
    const foreignItemCalculationResponse = await fetch(`${baseUrl}/api/calculations`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, sellingPrice: 10, expense: 0 })
    });
    allowItemLookup = true;
    assert.equal(foreignItemCalculationResponse.status, 404);
    assert.equal(String(savedItemFilter.userId), userId);

    const sellerItemResponse = await fetch(`${baseUrl}/api/items`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            role: 'seller',
            itemName: 'Seller item',
            buyingPrice: 6,
            sellingPrice: 10,
            purchaseDate: '2026-01-02'
        })
    });
    assert.equal(sellerItemResponse.status, 201);
    assert.equal(savedCreatedItem.role, 'seller');

    const sellerBulkResponse = await fetch(`${baseUrl}/api/items/batch`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            role: 'seller',
            items: [
                { itemName: 'Seller coffee', buyingPrice: 4, sellingPrice: 8, purchaseDate: '2026-01-03' },
                { itemName: 'Seller tea', buyingPrice: 7, sellingPrice: 10, quantity: 2, purchaseDate: '2026-01-03' }
            ]
        })
    });
    const sellerBulkBody = await sellerBulkResponse.json();
    assert.equal(sellerBulkResponse.status, 201);
    assert.equal(sellerBulkBody.items.length, 2);
    assert.equal(String(savedInsertedItems[0].userId), userId);
    assert.ok(savedInsertedItems.every((item) => item.role === 'seller'));
    assert.equal(savedInsertedItems[0].quantity, 1);
    assert.equal(savedInsertedItems[1].quantity, 2);

    const sellerItemsResponse = await fetch(`${baseUrl}/api/items?role=seller`, { headers });
    assert.equal(sellerItemsResponse.status, 200);
    assert.equal(String(savedItemFilter.userId), userId);
    assert.equal(savedItemFilter.role, 'seller');

    const incompleteSellerItemResponse = await fetch(`${baseUrl}/api/items`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            role: 'seller',
            itemName: 'Incomplete seller item',
            buyingPrice: 6,
            purchaseDate: '2026-01-02'
        })
    });
    assert.equal(incompleteSellerItemResponse.status, 400);

    const sellerCalculationResponse = await fetch(`${baseUrl}/api/calculations`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'seller', itemId, sellingPrice: 12, expense: 1 })
    });
    assert.equal(sellerCalculationResponse.status, 201);
    assert.equal(savedCreatedCalculation.role, 'seller');
    assert.equal(savedItemFilter.role, 'seller');

    const sellerHistoryResponse = await fetch(`${baseUrl}/api/calculations?role=seller`, { headers });
    assert.equal(sellerHistoryResponse.status, 200);
    assert.equal(savedCalculationFilter.role, 'seller');
    assert.equal(savedSummaryFilter.role, 'seller');
});

test('starting capital is authenticated, validated, and persisted per user', async () => {
    const unauthorizedResponse = await fetch(`${baseUrl}/api/capital`);
    assert.equal(unauthorizedResponse.status, 401);

    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'existing', password: 'password123' })
    });
    const { token } = await loginResponse.json();
    const headers = { Authorization: `Bearer ${token}` };

    const initialResponse = await fetch(`${baseUrl}/api/capital`, { headers });
    assert.equal(initialResponse.status, 200);
    assert.deepEqual(await initialResponse.json(), { startingCapital: 0 });

    const invalidResponse = await fetch(`${baseUrl}/api/capital`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ startingCapital: -1 })
    });
    assert.equal(invalidResponse.status, 400);

    const saveResponse = await fetch(`${baseUrl}/api/capital`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ startingCapital: 1234.5 })
    });
    assert.equal(saveResponse.status, 200);
    assert.deepEqual(await saveResponse.json(), { startingCapital: 1234.5 });

    const updatedResponse = await fetch(`${baseUrl}/api/capital`, { headers });
    assert.deepEqual(await updatedResponse.json(), { startingCapital: 1234.5 });
});

test('batch calculations validate entries, total values, and save per user', async () => {
    const unauthorizedResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [] })
    });
    assert.equal(unauthorizedResponse.status, 401);

    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'existing', password: 'password123' })
    });
    const { token } = await loginResponse.json();
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const entries = [
        { itemName: 'Shoes', buyingPrice: 100, sellingPrice: 150, expense: 5 },
        { itemName: 'Bag', buyingPrice: 50, sellingPrice: 85 }
    ];

    const invalidResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ items: [{ ...entries[0], buyingPrice: -1 }] })
    });
    assert.equal(invalidResponse.status, 400);

    const saveResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ items: entries })
    });
    const savedSummary = await saveResponse.json();
    assert.equal(saveResponse.status, 201);
    assert.equal(String(savedSummary.userId), userId);
    assert.equal(savedSummary.role, 'owner');
    assert.equal(savedSummary.totalBuyingCost, 150);
    assert.equal(savedSummary.totalSellingRevenue, 235);
    assert.equal(savedSummary.totalExpense, 5);
    assert.equal(savedSummary.netProfit, 80);

    const registeredItemResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            items: [{
                itemId,
                itemName: 'Untrusted name',
                buyingPrice: 900,
                sellingPrice: 10,
                quantity: 3,
                expense: 2
            }]
        })
    });
    const registeredSummary = await registeredItemResponse.json();
    assert.equal(registeredItemResponse.status, 201);
    assert.equal(String(savedItemFilter.userId), userId);
    assert.deepEqual(savedItemFilter._id.$in, [itemId]);
    assert.equal(registeredSummary.items[0].itemName, 'Registered item');
    assert.equal(registeredSummary.items[0].buyingPrice, 4);
    assert.equal(registeredSummary.items[0].quantity, 3);
    assert.equal(registeredSummary.totalBuyingCost, 12);
    assert.equal(registeredSummary.totalSellingRevenue, 30);
    assert.equal(registeredSummary.totalExpense, 2);
    assert.equal(registeredSummary.netProfit, 16);

    const sellerBulkRegistrationResponse = await fetch(`${baseUrl}/api/items/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            role: 'seller',
            items: [
                { itemName: 'Seller coffee', buyingPrice: 4, sellingPrice: 15, purchaseDate: '2026-01-03' },
                { itemName: 'Seller tea', buyingPrice: 7, sellingPrice: 10, quantity: 2, purchaseDate: '2026-01-03' }
            ]
        })
    });
    assert.equal(sellerBulkRegistrationResponse.status, 201);
    const sellerCombinedResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            role: 'seller',
            items: [
                { itemId, sellingPrice: 15, quantity: 2, expense: 2 },
                { itemId: secondItemId, sellingPrice: 10, quantity: 2, expense: 1 }
            ]
        })
    });
    const sellerCombinedSummary = await sellerCombinedResponse.json();
    assert.equal(sellerCombinedResponse.status, 201);
    assert.equal(sellerCombinedSummary.role, 'seller');
    assert.equal(String(sellerCombinedSummary.userId), userId);
    assert.equal(sellerCombinedSummary.totalBuyingCost, 22);
    assert.equal(sellerCombinedSummary.totalSellingRevenue, 50);
    assert.equal(sellerCombinedSummary.totalExpense, 3);
    assert.equal(sellerCombinedSummary.netProfit, 25);
    assert.equal(savedItemFilter.role, 'seller');
    assert.deepEqual(savedItemFilter._id.$in, [itemId, secondItemId]);

    allowItemLookup = false;
    const foreignItemResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            items: [{ itemId, sellingPrice: 10, quantity: 1 }]
        })
    });
    allowItemLookup = true;
    assert.equal(foreignItemResponse.status, 404);

    const historyResponse = await fetch(`${baseUrl}/api/calculations`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const history = await historyResponse.json();
    assert.equal(historyResponse.status, 200);
    assert.ok(history.some((entry) => Array.isArray(entry.items) && entry.netProfit === 80));
    assert.equal(String(savedSummaryFilter.userId), userId);
});
