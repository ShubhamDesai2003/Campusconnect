const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { protect, trackLoginInfo, actionRateLimit, deviceBasedAccess } = require('../middleware/auth');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { generateOTP } = require('../utils/helpers');

const router = express.Router();

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', trackLoginInfo, async (req, res) => {
    try {
        const { firstName, lastName, email, phone, password, confirmPassword } = req.body;

        // Validation
        if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { phone }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email or phone number'
            });
        }

        // Create user
        const user = await User.create({
            firstName,
            lastName,
            email,
            phone,
            password
        });

        // Add login history
        if (req.loginInfo) {
            user.addLoginHistory(req.loginInfo);
            await user.save();
        }

        // Generate OTP for email verification
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

        user.otpVerification = {
            otp,
            otpExpires,
            attempts: 0
        };
        await user.save();

        // Send verification email
        try {
            await sendEmail({
                to: email,
                subject: 'Verify Your Email - CampusConnect',
                template: 'emailVerification',
                data: {
                    name: `${firstName} ${lastName}`,
                    otp
                }
            });
        } catch (emailError) {
            console.error('Email send error:', emailError);
        }

        // Create token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please verify your email.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                isVerified: user.isVerified,
                role: user.role,
                subscription: user.subscription
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', 
    trackLoginInfo,
    deviceBasedAccess({
        timeRestrictions: {
            mobile: {
                startHour: parseInt(process.env.MOBILE_ACCESS_START_HOUR) || 10,
                endHour: parseInt(process.env.MOBILE_ACCESS_END_HOUR) || 13
            }
        }
    }),
    async (req, res) => {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide email and password'
                });
            }

            // Check if user exists
            const user = await User.findOne({ email }).select('+password');

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            // Verify password
            const isPasswordValid = await user.comparePassword(password);

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            // Check if Chrome browser requires OTP (disabled for development)
            const userAgent = req.headers['user-agent'] || '';
            const isChrome = userAgent.toLowerCase().includes('chrome');
            const skipOTP = process.env.NODE_ENV === 'development'; // Skip OTP in development

            if (isChrome && !req.body.otp && !skipOTP) {
                // Generate and send OTP for Chrome login
                const otp = generateOTP();
                const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

                user.otpVerification = {
                    otp,
                    otpExpires,
                    attempts: 0
                };
                await user.save();

                // Send OTP email
                try {
                    await sendEmail({
                        to: email,
                        subject: 'Login OTP - CampusConnect',
                        template: 'loginOTP',
                        data: {
                            name: user.name,
                            otp,
                            browser: 'Chrome',
                            location: req.loginInfo?.location?.city || 'Unknown'
                        }
                    });
                } catch (emailError) {
                    console.error('OTP email send error:', emailError);
                }

                return res.status(200).json({
                    success: true,
                    message: 'OTP sent to your email for Chrome login verification',
                    requireOTP: true
                });
            }

            // Verify OTP for Chrome login
            if (isChrome && req.body.otp && !skipOTP) {
                if (!user.otpVerification.otp || 
                    user.otpVerification.otp !== req.body.otp ||
                    new Date() > user.otpVerification.otpExpires) {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid or expired OTP'
                    });
                }

                // Clear OTP after successful verification
                user.otpVerification = undefined;
                await user.save();
            }

            // Add login history
            if (req.loginInfo) {
                user.addLoginHistory(req.loginInfo);
                await user.save();
            }

            // Create token
            const token = jwt.sign(
                { id: user._id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            // Set cookie
            const cookieOptions = {
                expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            };

            res.cookie('token', token, cookieOptions);

            res.status(200).json({
                success: true,
                message: 'Login successful',
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    isVerified: user.isVerified,
                    role: user.role,
                    subscription: user.subscription,
                    avatar: user.avatar,
                    friendCount: user.friendCount
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during login'
            });
        }
    }
);

// @desc    Verify email
// @route   POST /api/auth/verify-email
// @access  Private
router.post('/verify-email', protect, async (req, res) => {
    try {
        const { otp } = req.body;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: 'Please provide OTP'
            });
        }

        const user = req.user;

        // Check OTP attempts
        if (user.otpVerification.attempts >= 3) {
            return res.status(429).json({
                success: false,
                message: 'Too many OTP attempts. Please request a new OTP.'
            });
        }

        // Verify OTP
        if (!user.otpVerification.otp || 
            user.otpVerification.otp !== otp ||
            new Date() > user.otpVerification.otpExpires) {
            
            user.otpVerification.attempts += 1;
            await user.save();

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired OTP',
                attemptsLeft: 3 - user.otpVerification.attempts
            });
        }

        // Mark user as verified
        user.isVerified = true;
        user.otpVerification = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during email verification'
        });
    }
});

// @desc    Resend verification OTP
// @route   POST /api/auth/resend-otp
// @access  Private
router.post('/resend-otp', protect, actionRateLimit('resend-otp', 3, 10 * 60 * 1000), async (req, res) => {
    try {
        const user = req.user;

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified'
            });
        }

        // Generate new OTP
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

        user.otpVerification = {
            otp,
            otpExpires,
            attempts: 0
        };
        await user.save();

        // Send verification email
        try {
            await sendEmail({
                to: user.email,
                subject: 'Verify Your Email - CampusConnect',
                template: 'emailVerification',
                data: {
                    name: user.name,
                    otp
                }
            });
        } catch (emailError) {
            console.error('Email send error:', emailError);
            return res.status(500).json({
                success: false,
                message: 'Error sending verification email'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Verification OTP sent to your email'
        });
    } catch (error) {
        console.error('Resend OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while resending OTP'
        });
    }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, (req, res) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        message: 'User logged out successfully'
    });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('friends', 'name email avatar')
            .populate('friendRequests.from', 'name email avatar');

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user data'
        });
    }
});

module.exports = router;