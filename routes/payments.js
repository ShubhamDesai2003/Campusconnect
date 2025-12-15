const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { protect, verifyEmail, timeBasedAccess } = require('../middleware/auth');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { formatCurrency, generateInvoiceNumber } = require('../utils/helpers');

const router = express.Router();

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Subscription plans configuration
const subscriptionPlans = {
    bronze: {
        name: 'Bronze Plan',
        price: parseInt(process.env.BRONZE_PLAN_PRICE) || 100,
        applications: parseInt(process.env.BRONZE_PLAN_APPLICATIONS) || 3,
        description: 'Apply to 3 internships per month'
    },
    silver: {
        name: 'Silver Plan',
        price: parseInt(process.env.SILVER_PLAN_PRICE) || 300,
        applications: parseInt(process.env.SILVER_PLAN_APPLICATIONS) || 5,
        description: 'Apply to 5 internships per month'
    },
    gold: {
        name: 'Gold Plan',
        price: parseInt(process.env.GOLD_PLAN_PRICE) || 1000,
        applications: Infinity,
        description: 'Apply to unlimited internships per month'
    }
};

// @desc    Get subscription plans
// @route   GET /api/payments/plans
// @access  Private
router.get('/plans', protect, async (req, res) => {
    try {
        const plans = Object.keys(subscriptionPlans).map(key => ({
            id: key,
            ...subscriptionPlans[key],
            formattedPrice: formatCurrency(subscriptionPlans[key].price)
        }));

        res.status(200).json({
            success: true,
            plans,
            currentPlan: req.user.subscription.plan
        });
    } catch (error) {
        console.error('Get plans error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching plans'
        });
    }
});

// @desc    Create subscription with payment
// @route   POST /api/payments/create-subscription
// @access  Private
router.post('/create-subscription', protect, verifyEmail, async (req, res) => {
    try {
        const { planId, amount, currency = 'INR', method, duration } = req.body;

        // Validate plan
        if (!subscriptionPlans[planId]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid subscription plan'
            });
        }

        const planData = subscriptionPlans[planId];

        // For demo purposes, simulate successful payment
        // In production, integrate with actual payment gateway
        const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Create payment record
        const payment = new Payment({
            user: req.user._id,
            order_id: orderId,
            payment_id: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            subscription_id: planId,
            amount: amount * 100, // Convert to paise
            currency: currency,
            status: 'captured', // Simulating successful payment
            gateway: 'razorpay',
            gateway_payment_id: `rzp_${Date.now()}`,
            method: method
        });

        await payment.save();

        // Update user subscription
        const user = req.user;
        const subscriptionEnd = new Date();
        subscriptionEnd.setMonth(subscriptionEnd.getMonth() + (duration || 1));

        user.subscription = {
            plan: planId,
            expiresAt: subscriptionEnd,
            applicationsUsed: 0,
            applicationsAllowed: planData.applications
        };

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Subscription activated successfully!',
            payment: {
                orderId: orderId,
                paymentId: payment.payment_id,
                amount: amount,
                currency: currency,
                status: 'captured'
            },
            subscription: user.subscription
        });

    } catch (error) {
        console.error('Create subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating subscription'
        });
    }
});

// @desc    Create subscription order
// @route   POST /api/payments/create-order
// @access  Private
router.post('/create-order', 
    protect, 
    verifyEmail,
    timeBasedAccess({
        startHour: parseInt(process.env.PAYMENT_START_HOUR) || 10,
        endHour: parseInt(process.env.PAYMENT_END_HOUR) || 11,
        message: 'Payments are only allowed between 10:00 - 11:00 AM IST'
    }),
    async (req, res) => {
        try {
            const { plan, duration = 1 } = req.body;

            // Validate plan
            if (!subscriptionPlans[plan]) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid subscription plan'
                });
            }

            // Check if user already has an active subscription
            const user = req.user;
            if (user.subscription.plan !== 'free' && 
                user.subscription.expiresAt && 
                new Date() < user.subscription.expiresAt) {
                return res.status(400).json({
                    success: false,
                    message: 'You already have an active subscription',
                    currentPlan: user.subscription.plan,
                    expiresAt: user.subscription.expiresAt
                });
            }

            const planDetails = subscriptionPlans[plan];
            const amount = planDetails.price * duration * 100; // Convert to paise

            // Create Razorpay order
            const razorpayOrder = await razorpay.orders.create({
                amount,
                currency: 'INR',
                receipt: `subscription_${Date.now()}`,
                notes: {
                    userId: user._id.toString(),
                    plan,
                    duration,
                    type: 'subscription'
                }
            });

            // Create payment record
            const payment = new Payment({
                user: user._id,
                type: 'subscription',
                amount: amount / 100, // Convert back to rupees
                paymentMethod: 'razorpay',
                paymentGatewayData: {
                    razorpay_order_id: razorpayOrder.id,
                    gateway_order_id: razorpayOrder.id
                },
                subscription: {
                    plan,
                    duration
                }
            });

            await payment.save();

            res.status(200).json({
                success: true,
                message: 'Order created successfully',
                order: {
                    id: razorpayOrder.id,
                    amount: razorpayOrder.amount,
                    currency: razorpayOrder.currency,
                    key: process.env.RAZORPAY_KEY_ID
                },
                paymentId: payment._id,
                planDetails: {
                    name: planDetails.name,
                    price: planDetails.price,
                    duration,
                    formattedPrice: formatCurrency(planDetails.price * duration)
                }
            });

        } catch (error) {
            console.error('Create order error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error while creating order'
            });
        }
    }
);

// @desc    Verify subscription payment
// @route   POST /api/payments/verify-payment
// @access  Private
router.post('/verify-payment', protect, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            paymentId
        } = req.body;

        // Verify signature
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature'
            });
        }

        // Find payment record
        const payment = await Payment.findById(paymentId);
        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment record not found'
            });
        }

        // Update payment record
        payment.markCompleted({
            razorpay_payment_id,
            razorpay_signature,
            gateway_transaction_id: razorpay_payment_id
        });

        await payment.save();

        // Update user subscription
        const user = await User.findById(payment.user);
        user.subscription = {
            plan: payment.subscription.plan,
            expiresAt: payment.subscription.endDate,
            internshipApplicationsUsed: 0,
            razorpaySubscriptionId: razorpay_payment_id
        };

        await user.save();

        // Generate invoice and send email
        try {
            const invoiceData = {
                name: user.name,
                invoiceNumber: payment.invoice.invoiceNumber,
                paymentDate: new Date().toLocaleDateString('en-IN'),
                planName: subscriptionPlans[payment.subscription.plan].name,
                duration: `${payment.subscription.duration} month(s)`,
                paymentMethod: 'Razorpay',
                transactionId: razorpay_payment_id,
                amount: payment.amount.toFixed(2),
                currency: 'INR'
            };

            await sendEmail({
                to: user.email,
                subject: `Payment Invoice - ${invoiceData.planName}`,
                template: 'paymentInvoice',
                data: invoiceData
            });

            payment.invoice.sentToEmail = true;
            await payment.save();
        } catch (emailError) {
            console.error('Invoice email error:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Payment verified successfully. Your subscription is now active!',
            subscription: {
                plan: user.subscription.plan,
                expiresAt: user.subscription.expiresAt,
                applicationsAllowed: subscriptionPlans[payment.subscription.plan].applications
            },
            invoice: {
                number: payment.invoice.invoiceNumber,
                amount: formatCurrency(payment.amount)
            }
        });

    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while verifying payment'
        });
    }
});

// @desc    Cancel subscription
// @route   POST /api/payments/cancel-subscription
// @access  Private
router.post('/cancel-subscription', protect, async (req, res) => {
    try {
        const user = req.user;

        if (user.subscription.plan === 'free') {
            return res.status(400).json({
                success: false,
                message: 'You do not have an active subscription'
            });
        }

        // Update user subscription to free
        const oldPlan = user.subscription.plan;
        user.subscription = {
            plan: 'free',
            expiresAt: null,
            internshipApplicationsUsed: 0,
            razorpaySubscriptionId: null
        };

        await user.save();

        // Send cancellation email
        try {
            await sendEmail({
                to: user.email,
                subject: 'Subscription Cancelled - CampusConnect',
                template: 'subscriptionCancellation',
                data: {
                    name: user.name,
                    cancelledPlan: subscriptionPlans[oldPlan].name,
                    cancellationDate: new Date().toLocaleDateString('en-IN')
                }
            });
        } catch (emailError) {
            console.error('Cancellation email error:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Subscription cancelled successfully',
            newPlan: 'free'
        });

    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while cancelling subscription'
        });
    }
});

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
router.get('/history', protect, async (req, res) => {
    try {
        const { page = 1, limit = 10, type = 'all' } = req.query;
        const skip = (page - 1) * limit;

        let query = { user: req.user._id };
        if (type !== 'all') {
            query.type = type;
        }

        const payments = await Payment.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip)
            .select('-paymentGatewayData -metadata');

        const totalPayments = await Payment.countDocuments(query);

        // Format payments for response
        const formattedPayments = payments.map(payment => ({
            id: payment._id,
            type: payment.type,
            amount: payment.amount,
            formattedAmount: formatCurrency(payment.amount),
            currency: payment.currency,
            status: payment.status,
            description: payment.description,
            date: payment.createdAt.toLocaleDateString('en-IN'),
            invoice: payment.invoice.invoiceNumber ? {
                number: payment.invoice.invoiceNumber,
                url: payment.invoice.invoiceUrl
            } : null,
            subscription: payment.subscription,
            resume: payment.resume
        }));

        res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalPayments / limit),
            payments: formattedPayments
        });

    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payment history'
        });
    }
});

// @desc    Get current subscription status
// @route   GET /api/payments/subscription-status
// @access  Private
router.get('/subscription-status', protect, async (req, res) => {
    try {
        const user = req.user;
        const subscription = user.subscription;

        const isActive = subscription.plan !== 'free' && 
                         subscription.expiresAt && 
                         new Date() < subscription.expiresAt;

        const daysRemaining = isActive ? 
            Math.ceil((subscription.expiresAt - new Date()) / (1000 * 60 * 60 * 24)) : 0;

        const planDetails = subscription.plan !== 'free' ? 
            subscriptionPlans[subscription.plan] : null;

        res.status(200).json({
            success: true,
            subscription: {
                plan: subscription.plan,
                isActive,
                expiresAt: subscription.expiresAt,
                daysRemaining,
                applicationsUsed: subscription.internshipApplicationsUsed,
                applicationsAllowed: user.getInternshipApplicationsAllowed(),
                planDetails
            }
        });

    } catch (error) {
        console.error('Get subscription status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching subscription status'
        });
    }
});

// @desc    Webhook for Razorpay events
// @route   POST /api/payments/webhook
// @access  Public
router.post('/webhook', async (req, res) => {
    try {
        const signature = req.headers['x-razorpay-signature'];
        const body = JSON.stringify(req.body);

        // Verify webhook signature
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
            .update(body)
            .digest('hex');

        if (signature !== expectedSignature) {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook signature'
            });
        }

        const event = req.body.event;
        const payload = req.body.payload;

        switch (event) {
            case 'payment.failed':
                // Handle failed payment
                const failedPayment = await Payment.findOne({
                    'paymentGatewayData.razorpay_order_id': payload.payment.entity.order_id
                });
                
                if (failedPayment) {
                    failedPayment.markFailed(payload.payment.entity.error_reason);
                    await failedPayment.save();
                }
                break;

            case 'subscription.cancelled':
                // Handle subscription cancellation
                const user = await User.findOne({
                    'subscription.razorpaySubscriptionId': payload.subscription.entity.id
                });
                
                if (user) {
                    user.subscription.plan = 'free';
                    user.subscription.expiresAt = null;
                    user.subscription.razorpaySubscriptionId = null;
                    await user.save();
                }
                break;

            default:
                console.log(`Unhandled webhook event: ${event}`);
        }

        res.status(200).json({ success: true });

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({
            success: false,
            message: 'Webhook processing error'
        });
    }
});

module.exports = router;