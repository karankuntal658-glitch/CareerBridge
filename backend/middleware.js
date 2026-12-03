const { readData } = require('./db');

async function authenticate(req, res, next) {
    try {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : '';

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.'
            });
        }

        const sessions = await readData('sessions');
        const session = sessions.find(item => item.token === token);

        if (!session) {
            return res.status(401).json({
                success: false,
                message: 'Session expired. Please login again.'
            });
        }

        const users = await readData('users');
        const user = users.find(item => item.id === session.userId);

        if (!user || !user.active) {
            return res.status(401).json({
                success: false,
                message: 'Account is unavailable.'
            });
        }

        req.user = user;
        req.token = token;
        next();

    } catch (error) {
        next(error);
    }
}

function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission for this action.'
            });
        }

        next();
    };
}

module.exports = {
    authenticate,
    authorize,
    requireLogin: authenticate,
    requireRole: authorize
};