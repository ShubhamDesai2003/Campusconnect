const express = require('express');
const crypto = require('crypto');
const { protect, actionRateLimit } = require('../middleware/auth');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { generatePassword, generateOTP } = require('../utils/helpers');

const router = express.Router();

// @desc    Request password reset
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', 
    actionRateLimit('forgot-password', 1, 24 * 60 * 60 * 1000), // 1 attempt per day
    async (req, res) => {
        try {
            const { email, phone } = req.body;

            if (!email && !phone) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide either email or phone number'
                });
            }

            // Find user by email or phone
            const query = email ? { email } : { phone };
            const user = await User.findOne(query);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found with provided credentials'
                });
            }

            // Check daily limit for password reset requests
            if (!user.canRequestPasswordReset()) {
                return res.status(429).json({
                    success: false,
                    message: 'Password reset can only be requested once per day. Please try again tomorrow.',
                    warning: 'Multiple password reset requests in a day are not allowed for security reasons.'
                });
            }

            // Generate random password (no special characters, no numbers, mixed case)
            const newPassword = generatePassword();

            // Generate OTP for verification
            const otp = generateOTP();
            const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

            // Store temporary data for password reset
            user.otpVerification = {
                otp,
                otpExpires,
                attempts: 0,
                tempPassword: newPassword // Store temporarily until OTP is verified
            };

            // Increment password reset count
            user.incrementPasswordResetCount();
            await user.save();

            try {
                if (email) {
                    // Send OTP and new password via email
                    await sendEmail({
                        to: user.email,
                        subject: 'Password Reset Request - CampusConnect',
                        template: 'passwordReset',
                        data: {
                            name: user.name,
                            otp,
                            newPassword,
                            resetMethod: 'email'
                        }
                    });

                    res.status(200).json({
                        success: true,
                        message: 'Password reset OTP and new password sent to your email. Please verify OTP to activate the new password.',
                        resetMethod: 'email'
                    });
                } else {
                    // For phone-based reset (would need SMS service)
                    // For now, we'll use email as fallback
                    await sendEmail({
                        to: user.email,
                        subject: 'Password Reset Request - CampusConnect',
                        template: 'passwordReset',
                        data: {
                            name: user.name,
                            otp,
                            newPassword,
                            resetMethod: 'phone'
                        }
                    });

                    res.status(200).json({
                        success: true,
                        message: 'Password reset OTP and new password sent to your registered email. Please verify OTP to activate the new password.',
                        resetMethod: 'phone',
                        note: 'Since SMS service is not available, the reset details have been sent to your registered email.'
                    });
                }
            } catch (emailError) {
                console.error('Password reset email error:', emailError);
                
                // Clear the temporary data if email fails
                user.otpVerification = undefined;
                await user.save();

                return res.status(500).json({
                    success: false,
                    message: 'Error sending password reset email. Please try again later.'
                });
            }

        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during password reset request'
            });
        }
    }
);

// @desc    Verify password reset OTP
// @route   POST /api/auth/verify-password-reset
// @access  Public
router.post('/verify-password-reset', async (req, res) => {
    try {
        const { email, phone, otp } = req.body;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: 'Please provide OTP'
            });
        }

        if (!email && !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide either email or phone number'
            });
        }

        // Find user by email or phone
        const query = email ? { email } : { phone };
        const user = await User.findOne(query);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if there's a pending password reset
        if (!user.otpVerification || !user.otpVerification.tempPassword) {
            return res.status(400).json({
                success: false,
                message: 'No pending password reset found. Please request a new password reset.'
            });
        }

        // Check OTP attempts
        if (user.otpVerification.attempts >= 3) {
            // Clear the reset data after max attempts
            user.otpVerification = undefined;
            await user.save();

            return res.status(429).json({
                success: false,
                message: 'Too many OTP attempts. Please request a new password reset.'
            });
        }

        // Verify OTP
        if (user.otpVerification.otp !== otp || 
            new Date() > user.otpVerification.otpExpires) {
            
            user.otpVerification.attempts += 1;
            await user.save();

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired OTP',
                attemptsLeft: 3 - user.otpVerification.attempts
            });
        }

        // OTP is valid, update password
        const newPassword = user.otpVerification.tempPassword;
        user.password = newPassword;
        user.otpVerification = undefined; // Clear verification data
        
        await user.save();

        // Send confirmation email
        try {
            await sendEmail({
                to: user.email,
                subject: 'Password Reset Successful - CampusConnect',
                template: 'passwordResetSuccess',
                data: {
                    name: user.name,
                    resetTime: new Date().toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'full',
                        timeStyle: 'medium'
                    })
                }
            });
        } catch (emailError) {
            console.error('Password reset success email error:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Password reset successful! You can now login with your new password.',
            newPassword: newPassword // In production, you might not want to send this
        });

    } catch (error) {
        console.error('Password reset verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during password reset verification'
        });
    }
});

// @desc    Change password (for logged-in users)
// @route   POST /api/auth/change-password
// @access  Private
router.post('/change-password', protect, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current password, new password, and confirmation'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password and confirmation do not match'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters'
            });
        }

        // Get user with password
        const user = await User.findById(req.user._id).select('+password');

        // Verify current password
        const isCurrentPasswordValid = await user.comparePassword(currentPassword);

        if (!isCurrentPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        // Send confirmation email
        try {
            await sendEmail({
                to: user.email,
                subject: 'Password Changed Successfully - CampusConnect',
                template: 'passwordChangeSuccess',
                data: {
                    name: user.name,
                    changeTime: new Date().toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'full',
                        timeStyle: 'medium'
                    })
                }
            });
        } catch (emailError) {
            console.error('Password change confirmation email error:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while changing password'
        });
    }
});

// @desc    Get password reset status
// @route   GET /api/auth/reset-status
// @access  Public
router.get('/reset-status', async (req, res) => {
    try {
        const { email, phone } = req.query;

        if (!email && !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide either email or phone number'
            });
        }

        const query = email ? { email } : { phone };
        const user = await User.findOne(query);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const canRequest = user.canRequestPasswordReset();
        const lastRequestDate = user.forgotPasswordRequests.lastRequestDate;
        const requestCount = user.forgotPasswordRequests.count;

        res.status(200).json({
            success: true,
            canRequestReset: canRequest,
            lastRequestDate,
            requestCount,
            message: canRequest 
                ? 'You can request a password reset'
                : 'You have already requested a password reset today. Please try again tomorrow.'
        });

    } catch (error) {
        console.error('Reset status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while checking reset status'
        });
    }
});

module.exports = router;