const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret-for-auth-suite-with-more-than-32-characters';
delete process.env.SMTP_HOST;
delete process.env.SMTP_FROM;
delete process.env.SMTP_USER;
delete process.env.SMTP_PASS;
delete process.env.ADMIN_EMAILS;

const app = require('../server');
const User = require('../models/User');
const Item = require('../models/Item');
const Calculation = require('../models/Calculation');
const CalculationSummary = require('../models/CalculationSummary');
const WebAuthnChallenge = require('../models/WebAuthnChallenge');

const userId = '507f1f77bcf86cd799439011';
const itemId = '507f1f77bcf86cd799439012';
const secondItemId = '507f1f77bcf86cd799439013';
const adminId = '507f1f77bcf86cd799439014';
const sellerUserId = '507f1f77bcf86cd799439015';
let server;
let baseUrl;
let savedUser;
let adminTestUsers = [];
let adminItemRecords = [];
let adminCalculationRecords = [];
let adminSummaryRecords = [];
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
let registeredItemUnitsPerPack = 12;
let secondRegisteredItemUnitsPerPack = 12;

function getDistinctUserIds(records, field, filter) {
    const matchesRole = (record) => {
        if (!filter.$or) {
            return record.role === filter.role;
        }
        return filter.$or.some((condition) => typeof condition.role === 'string'
            ? record.role === condition.role
            : condition.role && condition.role.$exists === false && record.role === undefined);
    };
    return [...new Set(records.filter(matchesRole).map((record) => record[field]))];
}

function aggregateRecords(records, pipeline) {
    const userIds = new Set(pipeline[0].$match.userId.$in.map(String));
    const dateField = pipeline[1].$group.lastAt.$max.slice(1);
    const groups = new Map();
    for (const record of records) {
        const key = String(record.userId);
        if (!userIds.has(key)) continue;
        if (!groups.has(key)) {
            groups.set(key, { _id: record.userId, count: 0, lastAt: null, roles: [] });
        }
        const group = groups.get(key);
        group.count += 1;
        const date = record[dateField];
        if (date && (!group.lastAt || date > group.lastAt)) {
            group.lastAt = date;
        }
        const role = record.role || 'owner';
        if (!group.roles.includes(role)) {
            group.roles.push(role);
        }
    }
    return [...groups.values()];
}

before(async () => {
    mongoose.connect = async () => mongoose;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_FROM;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.ADMIN_EMAILS;
    User.exists = async (filter) => filter.username === 'existing' ||
        filter.email === 'taken@example.com' ? { _id: userId } : null;
    User.create = async (user) => {
        savedUser = { ...user, passkeys: [], _id: userId };
        return savedUser;
    };
    User.updateOne = async (filter, update) => {
        const matchingUser = adminTestUsers.find((user) => String(user._id) === String(filter._id)) ||
            (savedUser && String(savedUser._id) === String(filter._id) ? savedUser : null);
        if (update.$set && (update.$set.lastActiveAt || update.$set.lastLoginAt)) {
            if (!matchingUser) {
                return { matchedCount: 0 };
            }
            Object.assign(matchingUser, update.$set);
            return { matchedCount: 1 };
        }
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
                return (savedUser.passkeys || []).some((entry) =>
                    entry.credentialID === filter['passkeys.credentialID'])
                    ? savedUser
                    : null;
            }
            return savedUser;
        }
    });
    User.findById = (id) => ({
        select: async (fields) => {
            const user = adminTestUsers.find((entry) => String(entry._id) === String(id)) ||
                (savedUser && String(savedUser._id) === String(id) ? savedUser : null);
            return user
                ? {
                    ...user,
                    ...(fields.includes('startingCapital') ? { startingCapital: savedStartingCapital } : {})
                }
                : null;
        }
    });
    User.find = (filter) => {
        let results = adminTestUsers.filter((user) => {
            if (filter._id && !filter._id.$in.some((id) => String(id) === String(user._id))) {
                return false;
            }
            if (filter.$or && !filter.$or.some((condition) => {
                const field = Object.keys(condition)[0];
                return condition[field].test(user[field] || '');
            })) {
                return false;
            }
            return true;
        });
        const query = {
            sort() { return this; },
            skip(count) {
                results = results.slice(count);
                return this;
            },
            limit(count) {
                results = results.slice(0, count);
                return this;
            },
            select: async () => results
        };
        return query;
    };
    User.countDocuments = async (filter = {}) => {
        if (filter.lastActiveAt) {
            return adminTestUsers.filter((user) =>
                user.lastActiveAt && user.lastActiveAt >= filter.lastActiveAt.$gte).length;
        }
        return adminTestUsers.filter((user) => {
            if (filter._id && !filter._id.$in.some((id) => String(id) === String(user._id))) {
                return false;
            }
            if (filter.$or && !filter.$or.some((condition) => {
                const field = Object.keys(condition)[0];
                return condition[field].test(user[field] || '');
            })) {
                return false;
            }
            return true;
        }).length;
    };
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
                        buyingPrice: String(id) === secondItemId ? 7 : 4,
                        unitsPerPack: String(id) === secondItemId
                            ? secondRegisteredItemUnitsPerPack
                            : registeredItemUnitsPerPack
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
                unitsPerPack: registeredItemUnitsPerPack,
                purchaseDate: new Date('2026-01-01T00:00:00.000Z')
            }
            : null;
    };
    Item.findOneAndDelete = async (filter) => {
        savedItemFilter = filter;
        return null;
    };
    Item.countDocuments = async () => adminItemRecords.length;
    Item.distinct = async (field, filter) => getDistinctUserIds(adminItemRecords, field, filter);
    Item.aggregate = async (pipeline) => aggregateRecords(adminItemRecords, pipeline);
    Calculation.find = (filter) => {
        savedCalculationFilter = filter;
        return { sort: async () => [] };
    };
    Calculation.countDocuments = async () => adminCalculationRecords.length;
    Calculation.distinct = async (field, filter) => getDistinctUserIds(adminCalculationRecords, field, filter);
    Calculation.aggregate = async (pipeline) => aggregateRecords(adminCalculationRecords, pipeline);
    Calculation.create = async (calculation) => {
        savedCreatedCalculation = calculation;
        return calculation;
    };
    CalculationSummary.find = (filter) => {
        savedSummaryFilter = filter;
        return { sort: async () => savedCalculationSummaries };
    };
    CalculationSummary.countDocuments = async () => adminSummaryRecords.length;
    CalculationSummary.distinct = async (field, filter) => getDistinctUserIds(adminSummaryRecords, field, filter);
    CalculationSummary.aggregate = async (pipeline) => aggregateRecords(adminSummaryRecords, pipeline);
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
    assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'isAdmin', 'username']);
    assert.equal(body.user.isAdmin, false);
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
    assert.equal(savedCreatedItem.buyingPrice, 4);
    assert.equal(savedCreatedItem.unitsPerPack, 12);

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
    assert.equal(savedCreatedCalculation.buyingPrice, 4 / 12);
    assert.equal(savedCreatedCalculation.unitsPerPack, 12);
    assert.equal(savedCreatedCalculation.netProfit, 10 - 4 / 12);

    for (const unitsPerPack of [6, 10, 24]) {
        registeredItemUnitsPerPack = unitsPerPack;
        const customPackCalculationResponse = await fetch(`${baseUrl}/api/calculations`, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId, sellingPrice: 10, expense: 0 })
        });
        assert.equal(customPackCalculationResponse.status, 201);
        assert.equal(savedCreatedCalculation.buyingPrice, 4 / unitsPerPack);
        assert.equal(savedCreatedCalculation.unitsPerPack, unitsPerPack);
        assert.equal(savedCreatedCalculation.netProfit, 10 - 4 / unitsPerPack);
    }
    registeredItemUnitsPerPack = 12;

    allowItemLookup = false;
    const foreignItemCalculationResponse = await fetch(`${baseUrl}/api/calculations`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, sellingPrice: 10, expense: 0 })
    });
    allowItemLookup = true;
    assert.equal(foreignItemCalculationResponse.status, 404);
    assert.equal(String(savedItemFilter.userId), userId);

    const customPackItemResponse = await fetch(`${baseUrl}/api/items`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            itemName: 'Custom pack item',
            buyingPrice: 48,
            unitsPerPack: 24,
            purchaseDate: '2026-01-02'
        })
    });
    assert.equal(customPackItemResponse.status, 201);
    assert.equal(savedCreatedItem.unitsPerPack, 24);

    const invalidPackSizeResponse = await fetch(`${baseUrl}/api/items`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            itemName: 'Invalid pack item',
            buyingPrice: 48,
            unitsPerPack: 2.5,
            purchaseDate: '2026-01-02'
        })
    });
    assert.equal(invalidPackSizeResponse.status, 400);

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
    assert.equal(savedCreatedItem.unitsPerPack, 12);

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
    assert.equal(savedCreatedCalculation.buyingPrice, 4);
    assert.equal(savedCreatedCalculation.netProfit, 7);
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

    const invalidStartingCapitalResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ items: entries, startingCapital: -1 })
    });
    assert.equal(invalidStartingCapitalResponse.status, 400);

    const saveResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ items: entries, startingCapital: 1000 })
    });
    const savedSummary = await saveResponse.json();
    assert.equal(saveResponse.status, 201);
    assert.equal(String(savedSummary.userId), userId);
    assert.equal(savedSummary.role, 'owner');
    assert.equal(savedSummary.totalBuyingCost, 150 / 12);
    assert.equal(savedSummary.totalSellingRevenue, 235);
    assert.equal(savedSummary.totalExpense, 5);
    assert.equal(savedSummary.totalCost, 150 / 12 + 5);
    assert.equal(savedSummary.netProfit, 235 - 150 / 12 - 5);
    assert.equal(savedSummary.startingCapital, 1000);
    assert.equal(savedSummary.endingCapital, 1000 + 235 - 150 / 12 - 5);
    assert.equal(savedSummary.items[0].buyingPrice, 100 / 12);
    assert.equal(savedSummary.items[0].unitsPerPack, 12);

    const expandedBatchResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            startingCapital: 200,
            items: Array.from({ length: 101 }, (_, index) => ({
                itemName: `Batch item ${index + 1}`,
                buyingPrice: 12,
                sellingPrice: 2
            }))
        })
    });
    const expandedBatchSummary = await expandedBatchResponse.json();
    assert.equal(expandedBatchResponse.status, 201);
    assert.equal(expandedBatchSummary.items.length, 101);
    assert.equal(expandedBatchSummary.totalCost, 101);
    assert.equal(expandedBatchSummary.netProfit, 101);
    assert.equal(expandedBatchSummary.endingCapital, 301);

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
    assert.equal(registeredSummary.items[0].buyingPrice, 4 / 12);
    assert.equal(registeredSummary.items[0].unitsPerPack, 12);
    assert.equal(registeredSummary.items[0].quantity, 3);
    assert.equal(registeredSummary.totalBuyingCost, 4 / 12 * 3);
    assert.equal(registeredSummary.totalSellingRevenue, 30);
    assert.equal(registeredSummary.totalExpense, 2);
    assert.equal(registeredSummary.netProfit, 30 - 4 / 12 * 3 - 2);

    for (const unitsPerPack of [6, 10, 24]) {
        registeredItemUnitsPerPack = unitsPerPack;
        const customPackBatchResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                items: [{ itemId, sellingPrice: 20, quantity: 3 }]
            })
        });
        const customPackBatchSummary = await customPackBatchResponse.json();
        assert.equal(customPackBatchResponse.status, 201);
        assert.equal(customPackBatchSummary.items[0].unitsPerPack, unitsPerPack);
        assert.equal(customPackBatchSummary.items[0].buyingPrice, 4 / unitsPerPack);
        assert.equal(customPackBatchSummary.totalBuyingCost, 4 / unitsPerPack * 3);
        assert.equal(customPackBatchSummary.netProfit, 60 - 4 / unitsPerPack * 3);
    }
    registeredItemUnitsPerPack = 12;
    secondRegisteredItemUnitsPerPack = 12;

    registeredItemUnitsPerPack = 6;
    secondRegisteredItemUnitsPerPack = 24;
    const mixedPackBatchResponse = await fetch(`${baseUrl}/api/calculations/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            items: [
                { itemId, sellingPrice: 10, quantity: 2 },
                { itemId: secondItemId, sellingPrice: 20, quantity: 3 }
            ]
        })
    });
    const mixedPackSummary = await mixedPackBatchResponse.json();
    const mixedPackBuyingCost = 4 / 6 * 2 + 7 / 24 * 3;
    assert.equal(mixedPackBatchResponse.status, 201);
    assert.equal(mixedPackSummary.items[0].unitsPerPack, 6);
    assert.equal(mixedPackSummary.items[1].unitsPerPack, 24);
    assert.equal(mixedPackSummary.totalBuyingCost, mixedPackBuyingCost);
    assert.equal(mixedPackSummary.netProfit, 80 - mixedPackBuyingCost);

    registeredItemUnitsPerPack = 12;
    secondRegisteredItemUnitsPerPack = 12;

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
    assert.ok(history.some((entry) =>
        Array.isArray(entry.items) && entry.netProfit === 235 - 150 / 12 - 5));
    assert.ok(history.some((entry) =>
        entry.startingCapital === 1000 && entry.endingCapital === 1000 + 235 - 150 / 12 - 5));
    assert.equal(String(savedSummaryFilter.userId), userId);
});

test('admin APIs enforce server authorization and return safe, searchable user activity', async () => {
    const now = Date.now();
    const ownerUser = {
        ...savedUser,
        _id: userId,
        username: 'owner.person',
        email: 'owner@example.com',
        isAdmin: false,
        passkeys: [{
            credentialID: 'owner-credential-id',
            publicKey: Buffer.from('private-to-admin-api-test'),
            counter: 1
        }],
        createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000),
        lastLoginAt: new Date(now - 4 * 60 * 60 * 1000),
        lastActiveAt: new Date(now - 3 * 60 * 60 * 1000)
    };
    const sellerUser = {
        _id: sellerUserId,
        username: 'seller.person',
        email: 'seller@example.com',
        isAdmin: false,
        passkeys: [],
        createdAt: new Date(now - 20 * 24 * 60 * 60 * 1000),
        lastLoginAt: new Date(now - 3 * 24 * 60 * 60 * 1000),
        lastActiveAt: new Date(now - 3 * 24 * 60 * 60 * 1000)
    };
    const adminUser = {
        _id: adminId,
        username: 'admin.person',
        email: 'admin@example.com',
        isAdmin: false,
        passkeys: [],
        createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000),
        lastLoginAt: new Date(now - 9 * 24 * 60 * 60 * 1000),
        lastActiveAt: new Date(now - 8 * 24 * 60 * 60 * 1000)
    };
    savedUser = ownerUser;
    adminTestUsers = [adminUser, ownerUser, sellerUser];
    adminItemRecords = [
        { userId, role: 'owner', createdAt: new Date(now - 2 * 60 * 60 * 1000) },
        { userId: sellerUserId, role: 'seller', createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000) }
    ];
    adminCalculationRecords = [
        { userId, role: 'owner', calculatedAt: new Date(now - 90 * 60 * 1000) },
        { userId: sellerUserId, role: 'seller', calculatedAt: new Date(now - 24 * 60 * 60 * 1000) }
    ];
    adminSummaryRecords = [
        { userId: sellerUserId, role: 'seller', calculatedAt: new Date(now - 12 * 60 * 60 * 1000) }
    ];
    process.env.ADMIN_EMAILS = ' admin@example.com ';
    const regularToken = jwt.sign({ sub: userId }, process.env.JWT_SECRET);
    const adminToken = jwt.sign({ sub: adminId }, process.env.JWT_SECRET);

    for (const path of [
        '/api/admin/overview',
        '/api/admin/users',
        `/api/admin/users/${sellerUserId}/activity`
    ]) {
        const response = await fetch(`${baseUrl}${path}`, {
            headers: { Authorization: `Bearer ${regularToken}` }
        });
        assert.equal(response.status, 403);
    }

    const overviewResponse = await fetch(`${baseUrl}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    const overview = await overviewResponse.json();
    assert.equal(overviewResponse.status, 200);
    assert.equal(overview.totalUsers, 3);
    assert.equal(overview.businessOwners, 1);
    assert.equal(overview.sellers, 1);
    assert.equal(overview.unsetUsers, 1);
    assert.equal(overview.activeUsers24h, 2);
    assert.equal(overview.activeUsers7d, 3);
    assert.equal(overview.totalInventoryRecords, 2);
    assert.equal(overview.totalSavedCalculations, 3);

    const allUsersResponse = await fetch(`${baseUrl}/api/admin/users?page=1&limit=2`, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    const allUsersBody = await allUsersResponse.json();
    assert.equal(allUsersResponse.status, 200);
    assert.equal(allUsersBody.pagination.total, 3);
    assert.equal(allUsersBody.users.length, 2);
    assert.equal(allUsersBody.users.find((user) => user.id === userId).workspaceRole, 'business-owner');
    assert.equal(allUsersBody.users.find((user) => user.id === userId).hasPasskey, true);

    const searchedUsersResponse = await fetch(`${baseUrl}/api/admin/users?search=seller`, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    const searchedUsersBody = await searchedUsersResponse.json();
    assert.deepEqual(searchedUsersBody.users.map((user) => user.username), ['seller.person']);

    const sellerUsersResponse = await fetch(`${baseUrl}/api/admin/users?role=seller`, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    const sellerUsersBody = await sellerUsersResponse.json();
    assert.deepEqual(sellerUsersBody.users.map((user) => user.workspaceRole), ['seller']);

    const activityResponse = await fetch(`${baseUrl}/api/admin/users/${sellerUserId}/activity`, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    const activityBody = await activityResponse.json();
    assert.equal(activityResponse.status, 200);
    assert.equal(activityBody.activity.workspaceRole, 'seller');
    assert.equal(activityBody.activity.items, 1);
    assert.equal(activityBody.activity.calculations, 2);

    const safePayload = JSON.stringify({ users: allUsersBody.users, activity: activityBody });
    assert.doesNotMatch(safePayload, /passwordHash|resetPasswordTokenHash|resetPasswordExpiresAt|publicKey|credentialID/);
    assert.equal(allUsersBody.users.some((user) => user.isAdmin), true);
});
