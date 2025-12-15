const express = require('express');
const useragent = require('useragent');
const geoip = require('geoip-lite');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// @desc    Get login history
// @route   GET /api/tracking/login-history
// @access  Private
router.get('/login-history', protect, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (page - 1) * limit;

        const user = await User.findById(req.user._id).select('loginHistory');
        
        if (!user || !user.loginHistory) {
            return res.status(200).json({
                success: true,
                count: 0,
                totalEntries: 0,
                currentPage: parseInt(page),
                totalPages: 0,
                loginHistory: []
            });
        }

        // Sort by login time (newest first) and paginate
        const sortedHistory = user.loginHistory
            .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))
            .slice(skip, skip + parseInt(limit));

        // Format the history for better readability
        const formattedHistory = sortedHistory.map(entry => ({
            id: entry._id,
            loginTime: entry.loginTime,
            formattedTime: entry.loginTime.toLocaleString('en-IN', {
                timeZone: 'Asia/Kolkata',
                dateStyle: 'full',
                timeStyle: 'medium'
            }),
            ipAddress: entry.ipAddress,
            browser: entry.browser,
            os: entry.os,
            device: entry.device,
            location: entry.location,
            isCurrentSession: entry._id.toString() === user.loginHistory[0]?._id?.toString()
        }));

        const totalEntries = user.loginHistory.length;

        res.status(200).json({
            success: true,
            count: sortedHistory.length,
            totalEntries,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalEntries / limit),
            loginHistory: formattedHistory
        });

    } catch (error) {
        console.error('Get login history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching login history'
        });
    }
});

// @desc    Get current session info
// @route   GET /api/tracking/current-session
// @access  Private
router.get('/current-session', protect, async (req, res) => {
    try {
        const userAgentString = req.headers['user-agent'] || '';
        const agent = useragent.parse(userAgentString);
        const ip = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
        const geo = geoip.lookup(ip);

        let deviceType = 'desktop';
        if (agent.device.family !== 'Other') {
            deviceType = agent.device.family.toLowerCase().includes('mobile') ? 'mobile' : 'tablet';
        }

        const sessionInfo = {
            ipAddress: ip,
            browser: agent.toAgent(),
            os: agent.os.toString(),
            device: deviceType,
            location: {
                country: geo ? geo.country : 'Unknown',
                city: geo ? geo.city : 'Unknown',
                timezone: geo ? geo.timezone : 'Unknown'
            },
            loginTime: new Date(),
            userAgent: userAgentString
        };

        res.status(200).json({
            success: true,
            currentSession: sessionInfo
        });

    } catch (error) {
        console.error('Get current session error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching current session info'
        });
    }
});

// @desc    Get device analytics
// @route   GET /api/tracking/device-analytics
// @access  Private
router.get('/device-analytics', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('loginHistory');

        if (!user || !user.loginHistory || user.loginHistory.length === 0) {
            return res.status(200).json({
                success: true,
                analytics: {
                    totalLogins: 0,
                    deviceBreakdown: [],
                    browserBreakdown: [],
                    osBreakdown: [],
                    locationBreakdown: [],
                    recentActivity: []
                }
            });
        }

        const loginHistory = user.loginHistory;

        // Device breakdown
        const deviceStats = {};
        const browserStats = {};
        const osStats = {};
        const locationStats = {};

        loginHistory.forEach(entry => {
            // Device stats
            deviceStats[entry.device] = (deviceStats[entry.device] || 0) + 1;
            
            // Browser stats (extract browser name)
            const browserName = entry.browser.split(' ')[0] || 'Unknown';
            browserStats[browserName] = (browserStats[browserName] || 0) + 1;
            
            // OS stats
            const osName = entry.os || 'Unknown';
            osStats[osName] = (osStats[osName] || 0) + 1;
            
            // Location stats
            const location = entry.location?.city || 'Unknown';
            locationStats[location] = (locationStats[location] || 0) + 1;
        });

        // Convert to arrays and sort
        const deviceBreakdown = Object.entries(deviceStats)
            .map(([device, count]) => ({ device, count, percentage: ((count / loginHistory.length) * 100).toFixed(1) }))
            .sort((a, b) => b.count - a.count);

        const browserBreakdown = Object.entries(browserStats)
            .map(([browser, count]) => ({ browser, count, percentage: ((count / loginHistory.length) * 100).toFixed(1) }))
            .sort((a, b) => b.count - a.count);

        const osBreakdown = Object.entries(osStats)
            .map(([os, count]) => ({ os, count, percentage: ((count / loginHistory.length) * 100).toFixed(1) }))
            .sort((a, b) => b.count - a.count);

        const locationBreakdown = Object.entries(locationStats)
            .map(([location, count]) => ({ location, count, percentage: ((count / loginHistory.length) * 100).toFixed(1) }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10); // Top 10 locations

        // Recent activity (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentLogins = loginHistory
            .filter(entry => new Date(entry.loginTime) > thirtyDaysAgo)
            .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime));

        // Group recent activity by date
        const activityByDate = {};
        recentLogins.forEach(entry => {
            const date = entry.loginTime.toISOString().split('T')[0];
            activityByDate[date] = (activityByDate[date] || 0) + 1;
        });

        const recentActivity = Object.entries(activityByDate)
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 30);

        res.status(200).json({
            success: true,
            analytics: {
                totalLogins: loginHistory.length,
                recentLogins: recentLogins.length,
                deviceBreakdown,
                browserBreakdown,
                osBreakdown,
                locationBreakdown,
                recentActivity
            }
        });

    } catch (error) {
        console.error('Get device analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching device analytics'
        });
    }
});

// @desc    Clear login history
// @route   DELETE /api/tracking/login-history
// @access  Private
router.delete('/login-history', protect, async (req, res) => {
    try {
        const { keepRecent } = req.query;
        const user = req.user;

        if (keepRecent === 'true') {
            // Keep only the most recent 5 entries
            user.loginHistory = user.loginHistory
                .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))
                .slice(0, 5);
        } else {
            // Clear all history except current session (most recent)
            user.loginHistory = user.loginHistory
                .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))
                .slice(0, 1);
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Login history cleared successfully',
            remainingEntries: user.loginHistory.length
        });

    } catch (error) {
        console.error('Clear login history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while clearing login history'
        });
    }
});

// @desc    Get suspicious login alerts
// @route   GET /api/tracking/suspicious-logins
// @access  Private
router.get('/suspicious-logins', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('loginHistory');

        if (!user || !user.loginHistory || user.loginHistory.length < 2) {
            return res.status(200).json({
                success: true,
                suspiciousLogins: [],
                count: 0
            });
        }

        const loginHistory = user.loginHistory
            .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime));

        const suspiciousLogins = [];
        const recentLogins = loginHistory.slice(0, 10); // Check last 10 logins

        // Get user's common locations and devices
        const commonLocations = new Set();
        const commonDevices = new Set();
        const commonBrowsers = new Set();

        // Analyze patterns from older logins (excluding recent 10)
        const olderLogins = loginHistory.slice(10);
        olderLogins.forEach(entry => {
            commonLocations.add(entry.location?.city);
            commonDevices.add(entry.device);
            commonBrowsers.add(entry.browser?.split(' ')[0]);
        });

        // Check recent logins for suspicious activity
        recentLogins.forEach((entry, index) => {
            const suspiciousReasons = [];

            // Check for new location
            if (!commonLocations.has(entry.location?.city) && entry.location?.city !== 'Unknown') {
                suspiciousReasons.push('New location');
            }

            // Check for new device type
            if (!commonDevices.has(entry.device)) {
                suspiciousReasons.push('New device type');
            }

            // Check for new browser
            const browserName = entry.browser?.split(' ')[0];
            if (!commonBrowsers.has(browserName) && browserName !== 'Unknown') {
                suspiciousReasons.push('New browser');
            }

            // Check for multiple logins in short time from different locations
            if (index > 0) {
                const prevEntry = recentLogins[index - 1];
                const timeDiff = Math.abs(new Date(entry.loginTime) - new Date(prevEntry.loginTime)) / (1000 * 60); // minutes
                
                if (timeDiff < 60 && 
                    entry.location?.city !== prevEntry.location?.city && 
                    entry.location?.city !== 'Unknown' && 
                    prevEntry.location?.city !== 'Unknown') {
                    suspiciousReasons.push('Multiple locations in short time');
                }
            }

            if (suspiciousReasons.length > 0) {
                suspiciousLogins.push({
                    id: entry._id,
                    loginTime: entry.loginTime,
                    formattedTime: entry.loginTime.toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'full',
                        timeStyle: 'medium'
                    }),
                    ipAddress: entry.ipAddress,
                    browser: entry.browser,
                    os: entry.os,
                    device: entry.device,
                    location: entry.location,
                    suspiciousReasons,
                    riskLevel: suspiciousReasons.length >= 2 ? 'high' : 'medium'
                });
            }
        });

        res.status(200).json({
            success: true,
            count: suspiciousLogins.length,
            suspiciousLogins: suspiciousLogins.slice(0, 10), // Return top 10
            securityTips: [
                'Always log out from public computers',
                'Use strong, unique passwords',
                'Enable two-factor authentication when available',
                'Regularly review your login history',
                'Report any suspicious activity immediately'
            ]
        });

    } catch (error) {
        console.error('Get suspicious logins error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while checking for suspicious logins'
        });
    }
});

// @desc    Export login history
// @route   GET /api/tracking/export
// @access  Private
router.get('/export', protect, async (req, res) => {
    try {
        const { format = 'json' } = req.query;
        const user = await User.findById(req.user._id).select('loginHistory name email');

        if (!user || !user.loginHistory) {
            return res.status(404).json({
                success: false,
                message: 'No login history found'
            });
        }

        const exportData = {
            user: {
                name: user.name,
                email: user.email,
                exportDate: new Date().toISOString()
            },
            loginHistory: user.loginHistory.map(entry => ({
                loginTime: entry.loginTime,
                ipAddress: entry.ipAddress,
                browser: entry.browser,
                os: entry.os,
                device: entry.device,
                location: entry.location
            }))
        };

        if (format === 'csv') {
            // Convert to CSV format
            const csvHeader = 'Login Time,IP Address,Browser,OS,Device,Country,City\n';
            const csvData = exportData.loginHistory.map(entry => 
                `${entry.loginTime},${entry.ipAddress},"${entry.browser}","${entry.os}",${entry.device},${entry.location?.country || ''},${entry.location?.city || ''}`
            ).join('\n');
            
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="login_history.csv"');
            res.status(200).send(csvHeader + csvData);
        } else {
            // JSON format
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', 'attachment; filename="login_history.json"');
            res.status(200).json(exportData);
        }

    } catch (error) {
        console.error('Export login history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while exporting login history'
        });
    }
});

module.exports = router;