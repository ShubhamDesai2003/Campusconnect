const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['subscription', 'resume'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    currency: {
        type: String,
        default: 'INR'
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['razorpay', 'stripe'],
        required: true
    },
    paymentGatewayData: {
        // Razorpay fields
        razorpay_order_id: String,
        razorpay_payment_id: String,
        razorpay_signature: String,
        razorpay_subscription_id: String,
        
        // Stripe fields
        stripe_payment_intent_id: String,
        stripe_subscription_id: String,
        stripe_customer_id: String,
        
        // Common fields
        gateway_order_id: String,
        gateway_transaction_id: String
    },
    subscription: {
        plan: {
            type: String,
            enum: ['bronze', 'silver', 'gold']
        },
        duration: {
            type: Number, // in months
            default: 1
        },
        startDate: Date,
        endDate: Date,
        isRecurring: {
            type: Boolean,
            default: true
        }
    },
    resume: {
        resumeGenerated: {
            type: Boolean,
            default: false
        },
        resumeUrl: String,
        resumePublicId: String
    },
    invoice: {
        invoiceNumber: String,
        invoiceUrl: String,
        invoicePublicId: String,
        sentToEmail: {
            type: Boolean,
            default: false
        }
    },
    timeRestriction: {
        paymentTime: Date,
        isWithinAllowedTime: {
            type: Boolean,
            default: false
        },
        allowedStartHour: {
            type: Number,
            default: 10 // 10 AM IST
        },
        allowedEndHour: {
            type: Number,
            default: 11 // 11 AM IST
        }
    },
    refund: {
        isRefunded: {
            type: Boolean,
            default: false
        },
        refundAmount: Number,
        refundDate: Date,
        refundReason: String,
        refundId: String
    },
    metadata: {
        userAgent: String,
        ipAddress: String,
        deviceInfo: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function() {
    return `${this.currency} ${this.amount.toFixed(2)}`;
});

// Virtual for payment description
paymentSchema.virtual('description').get(function() {
    if (this.type === 'subscription') {
        return `${this.subscription.plan.charAt(0).toUpperCase() + this.subscription.plan.slice(1)} Plan - ${this.subscription.duration} month(s)`;
    } else if (this.type === 'resume') {
        return 'Resume Generation Service';
    }
    return 'Payment';
});

// Method to check if payment is within allowed time
paymentSchema.methods.isPaymentTimeValid = function() {
    if (this.type !== 'subscription') return true; // Time restriction only for subscriptions
    
    const paymentTime = this.timeRestriction.paymentTime || this.createdAt;
    const paymentHour = paymentTime.getHours();
    
    return paymentHour >= this.timeRestriction.allowedStartHour && 
           paymentHour < this.timeRestriction.allowedEndHour;
};

// Method to generate invoice number
paymentSchema.methods.generateInvoiceNumber = function() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const timestamp = Date.now().toString().slice(-6);
    
    this.invoice.invoiceNumber = `CC-${year}${month}${day}-${timestamp}`;
    return this.invoice.invoiceNumber;
};

// Method to mark payment as completed
paymentSchema.methods.markCompleted = function(gatewayData = {}) {
    this.status = 'completed';
    
    // Update gateway data
    Object.keys(gatewayData).forEach(key => {
        if (this.paymentGatewayData.hasOwnProperty(key)) {
            this.paymentGatewayData[key] = gatewayData[key];
        }
    });
    
    // Set subscription dates if it's a subscription payment
    if (this.type === 'subscription') {
        this.subscription.startDate = new Date();
        this.subscription.endDate = new Date();
        this.subscription.endDate.setMonth(
            this.subscription.endDate.getMonth() + this.subscription.duration
        );
    }
    
    // Generate invoice number if not exists
    if (!this.invoice.invoiceNumber) {
        this.generateInvoiceNumber();
    }
};

// Method to mark payment as failed
paymentSchema.methods.markFailed = function(reason = 'Payment failed') {
    this.status = 'failed';
    this.metadata.failureReason = reason;
};

// Method to initiate refund
paymentSchema.methods.initiateRefund = function(amount, reason) {
    this.refund.isRefunded = true;
    this.refund.refundAmount = amount || this.amount;
    this.refund.refundDate = new Date();
    this.refund.refundReason = reason;
    this.status = 'refunded';
};

// Static method to get payment statistics
paymentSchema.statics.getPaymentStats = function(startDate, endDate) {
    return this.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                },
                status: 'completed'
            }
        },
        {
            $group: {
                _id: '$type',
                totalAmount: { $sum: '$amount' },
                count: { $sum: 1 },
                avgAmount: { $avg: '$amount' }
            }
        }
    ]);
};

// Pre-save middleware to set time restriction data
paymentSchema.pre('save', function(next) {
    if (this.isNew) {
        this.timeRestriction.paymentTime = new Date();
        this.timeRestriction.isWithinAllowedTime = this.isPaymentTimeValid();
    }
    next();
});

// Indexes for better query performance
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1, type: 1 });
paymentSchema.index({ 'paymentGatewayData.razorpay_order_id': 1 });
paymentSchema.index({ 'paymentGatewayData.stripe_payment_intent_id': 1 });
paymentSchema.index({ 'invoice.invoiceNumber': 1 });
paymentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Payment', paymentSchema);