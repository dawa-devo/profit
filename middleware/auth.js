const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

function authenticate(req, res, next) {
    const authorization = req.get('authorization') || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Please log in to continue.' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string' ||
            !mongoose.isValidObjectId(payload.sub)) {
            return res.status(401).json({ message: 'Invalid or expired authentication token.' });
        }

        req.userId = payload.sub;
        return next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ message: 'Invalid or expired authentication token.' });
        }
        return next(error);
    }
}

module.exports = authenticate;
