const jwt = require('jsonwebtoken');
const User = require('../models/User');
const useragent = require('useragent');
const geoip = require('geoip-lite');

// Protect middleware - verify JWT token
const protect = async (req, res, next) => {
    try {
        let token;

        // Get token from header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies.token) {
            token = req.cookies.token;
        }

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route'
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Get user from token
            const user = await User.findById(decoded.id).select('+password');
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Add user to request object
            req.user = user;
            next();
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Token is invalid'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error in authentication'
        });
    }
};

// Grant access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }
        next();
    };
};

// Verify email middleware
const verifyEmail = (req, res, next) => {
    if (!req.user.isVerified) {
        return res.status(403).json({
            success: false,
            message: 'Please verify your email to access this feature'
        });
    }
    next();
};

// Check subscription middleware
const checkSubscription = (requiredPlan = 'free') => {
    return (req, res, next) => {
        const user = req.user;
        const planHierarchy = { 'free': 0, 'bronze': 1, 'silver': 2, 'gold': 3 };
        
        const userPlanLevel = planHierarchy[user.subscription.plan] || 0;
        const requiredPlanLevel = planHierarchy[requiredPlan] || 0;
        
        if (userPlanLevel < requiredPlanLevel) {
            return res.status(403).json({
                success: false,
                message: `This feature requires ${requiredPlan} plan or higher. Current plan: ${user.subscription.plan}`
            });
        }
        
        // Check if subscription is active (not expired)
        if (user.subscription.plan !== 'free' && user.subscription.expiresAt) {
            if (new Date() > user.subscription.expiresAt) {
                return res.status(403).json({
                    success: false,
                    message: 'Your subscription has expired. Please renew to continue using this feature.'
                });
            }
        }
        
        next();
    };
};

// Time-based access control middleware
const timeBasedAccess = (options = {}) => {
    return (req, res, next) => {
        const now = new Date();
        const currentHour = now.getHours();
        
        const {
            startHour = 0,
            endHour = 24,
            timezone = 'Asia/Kolkata',
            message = 'Access not allowed at this time'
        } = options;
        
        // Convert to IST if needed
        const istNow = new Date(now.toLocaleString("en-US", {timeZone: timezone}));
        const istHour = istNow.getHours();
        
        if (istHour < startHour || istHour >= endHour) {
            return res.status(403).json({
                success: false,
                message: message,
                allowedTime: `${startHour}:00 - ${endHour}:00 IST`,
                currentTime: `${istHour}:${istNow.getMinutes().toString().padStart(2, '0')} IST`
            });
        }
        
        next();
    };
};

// Device-based access control middleware
const deviceBasedAccess = (options = {}) => {
    return (req, res, next) => {
        const userAgentString = req.headers['user-agent'] || '';
        const agent = useragent.parse(userAgentString);
        
        const {
            allowedDevices = ['desktop', 'mobile', 'tablet'],
            restrictedDevices = [],
            timeRestrictions = {}
        } = options;
        
        let deviceType = 'desktop';
        if (agent.device.family !== 'Other') {
            deviceType = agent.device.family.toLowerCase().includes('mobile') ? 'mobile' : 'tablet';
        }
        
        // Check if device is restricted
        if (restrictedDevices.includes(deviceType)) {
            return res.status(403).json({
                success: false,
                message: `Access from ${deviceType} devices is not allowed`
            });
        }
        
        // Check if device is allowed
        if (!allowedDevices.includes(deviceType)) {
            return res.status(403).json({
                success: false,
                message: `Access from ${deviceType} devices is not allowed`
            });
        }
        
        // Apply time restrictions for specific devices
        if (timeRestrictions[deviceType]) {
            const { startHour, endHour } = timeRestrictions[deviceType];
            const now = new Date();
            const istNow = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
            const istHour = istNow.getHours();
            
            if (istHour < startHour || istHour >= endHour) {
                return res.status(403).json({
                    success: false,
                    message: `Access from ${deviceType} devices is only allowed between ${startHour}:00 - ${endHour}:00 IST`,
                    currentTime: `${istHour}:${istNow.getMinutes().toString().padStart(2, '0')} IST`
                });
            }
        }
        
        // Add device info to request
        req.deviceInfo = {
            type: deviceType,
            browser: agent.toAgent(),
            os: agent.os.toString(),
            device: agent.device.toString()
        };
        
        next();
    };
};

// Track login information middleware
const trackLoginInfo = async (req, res, next) => {
    try {
        const userAgentString = req.headers['user-agent'] || '';
        const agent = useragent.parse(userAgentString);
        const ip = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
        const geo = geoip.lookup(ip);
        
        let deviceType = 'desktop';
        if (agent.device.family !== 'Other') {
            deviceType = agent.device.family.toLowerCase().includes('mobile') ? 'mobile' : 'tablet';
        }
        
        const loginInfo = {
            ipAddress: ip,
            userAgent: userAgentString,
            browser: agent.toAgent(),
            os: agent.os.toString(),
            device: deviceType,
            location: {
                country: geo ? geo.country : 'Unknown',
                city: geo ? geo.city : 'Unknown',
                timezone: geo ? geo.timezone : 'Unknown'
            }
        };
        
        // Add login info to request for use in login routes
        req.loginInfo = loginInfo;
        
        next();
    } catch (error) {
        console.error('Error tracking login info:', error);
        next(); // Continue even if tracking fails
    }
};

// Rate limiting for specific actions
const actionRateLimit = (action, maxAttempts = 3, windowMs = 15 * 60 * 1000) => {
    const attempts = new Map();
    
    return (req, res, next) => {
        const key = `${action}-${req.ip}-${req.user ? req.user._id : 'anonymous'}`;
        const now = Date.now();
        
        if (!attempts.has(key)) {
            attempts.set(key, { count: 1, resetTime: now + windowMs });
            return next();
        }
        
        const userAttempts = attempts.get(key);
        
        if (now > userAttempts.resetTime) {
            userAttempts.count = 1;
            userAttempts.resetTime = now + windowMs;
            return next();
        }
        
        if (userAttempts.count >= maxAttempts) {
            const resetTime = new Date(userAttempts.resetTime);
            return res.status(429).json({
                success: false,
                message: `Too many ${action} attempts. Try again later.`,
                resetTime: resetTime.toISOString()
            });
        }
        
        userAttempts.count++;
        next();
    };
};

module.exports = {
    protect,
    authorize,
    verifyEmail,
    checkSubscription,
    timeBasedAccess,
    deviceBasedAccess,
    trackLoginInfo,
    actionRateLimit
};