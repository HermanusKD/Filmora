const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const match = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization || '');
        const token = match && match[1];

        if (!token) {
            return res.status(401).json({
                message: 'Not authorized, no token'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        req.user = user;

        next();

    } catch (error) {
        // Invalid tokens are rejected without logging their contents.

        return res.status(401).json({
            message: 'Not authorized, token failed'
        });
    }
};

module.exports = {
    protect
};
