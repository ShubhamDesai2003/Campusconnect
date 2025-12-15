const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    firstName: {
        type: String,
        required: [true, 'Please provide a first name'],
        trim: true,
        maxlength: [25, 'First name cannot exceed 25 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Please provide a last name'],
        trim: true,
        maxlength: [25, 'Last name cannot exceed 25 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    phone: {
        type: String,
        required: [true, 'Please provide a phone number'],
        unique: true,
        match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number (10-15 digits)']
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    avatar: {
        public_id: String,
        url: String
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    friendRequests: [{
        from: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    subscription: {
        plan: {
            type: String,
            enum: ['free', 'bronze', 'silver', 'gold'],
            default: 'free'
        },
        expiresAt: Date,
        internshipApplicationsUsed: {
            type: Number,
            default: 0
        },
        razorpaySubscriptionId: String
    },
    postsToday: {
        count: {
            type: Number,
            default: 0
        },
        lastPostDate: {
            type: Date,
            default: null
        }
    },
    forgotPasswordRequests: {
        count: {
            type: Number,
            default: 0
        },
        lastRequestDate: {
            type: Date,
            default: null
        }
    },
    preferredLanguage: {
        type: String,
        enum: ['en', 'es', 'hi', 'pt', 'zh', 'fr'],
        default: 'en'
    },
    languageVerified: {
        type: Boolean,
        default: false
    },
    loginHistory: [{
        loginTime: {
            type: Date,
            default: Date.now
        },
        ipAddress: String,
        userAgent: String,
        browser: String,
        os: String,
        device: {
            type: String,
            enum: ['desktop', 'mobile', 'tablet']
        },
        location: {
            country: String,
            city: String,
            timezone: String
        }
    }],
    otpVerification: {
        otp: String,
        otpExpires: Date,
        attempts: {
            type: Number,
            default: 0
        },
        lastAttempt: Date
    },
    profile: {
        qualification: String,
        experience: String,
        skills: [String],
        bio: String,
        dateOfBirth: Date,
        address: String,
        university: String,
        course: String,
        yearOfStudy: Number,
        resume: {
            url: String,
            public_id: String,
            createdAt: Date
        }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for friend count
userSchema.virtual('friendCount').get(function() {
    return this.friends ? this.friends.length : 0;
});

// Virtual for posts allowed today
userSchema.virtual('postsAllowedToday').get(function() {
    const friendCount = this.friends ? this.friends.length : 0;
    if (friendCount >= 10) return Infinity;
    if (friendCount >= 2) return 2;
    return 1;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Check if user can post today
userSchema.methods.canPostToday = function() {
    const today = new Date();
    const lastPost = this.postsToday.lastPostDate;
    
    // Reset count if it's a new day
    if (!lastPost || lastPost.toDateString() !== today.toDateString()) {
        this.postsToday.count = 0;
        this.postsToday.lastPostDate = today;
    }
    
    const allowedPosts = this.postsAllowedToday;
    return allowedPosts === Infinity || this.postsToday.count < allowedPosts;
};

// Increment post count
userSchema.methods.incrementPostCount = function() {
    const today = new Date();
    
    if (!this.postsToday.lastPostDate || 
        this.postsToday.lastPostDate.toDateString() !== today.toDateString()) {
        this.postsToday.count = 1;
    } else {
        this.postsToday.count += 1;
    }
    
    this.postsToday.lastPostDate = today;
};

// Check if user can request password reset today
userSchema.methods.canRequestPasswordReset = function() {
    const today = new Date();
    const lastRequest = this.forgotPasswordRequests.lastRequestDate;
    
    // Reset count if it's a new day
    if (!lastRequest || lastRequest.toDateString() !== today.toDateString()) {
        this.forgotPasswordRequests.count = 0;
    }
    
    return this.forgotPasswordRequests.count < 1;
};

// Increment password reset request count
userSchema.methods.incrementPasswordResetCount = function() {
    const today = new Date();
    
    if (!this.forgotPasswordRequests.lastRequestDate || 
        this.forgotPasswordRequests.lastRequestDate.toDateString() !== today.toDateString()) {
        this.forgotPasswordRequests.count = 1;
    } else {
        this.forgotPasswordRequests.count += 1;
    }
    
    this.forgotPasswordRequests.lastRequestDate = today;
};

// Get internship applications allowed
userSchema.methods.getInternshipApplicationsAllowed = function() {
    switch (this.subscription.plan) {
        case 'free': return process.env.FREE_PLAN_APPLICATIONS || 1;
        case 'bronze': return process.env.BRONZE_PLAN_APPLICATIONS || 3;
        case 'silver': return process.env.SILVER_PLAN_APPLICATIONS || 5;
        case 'gold': return Infinity;
        default: return 1;
    }
};

// Add login history entry
userSchema.methods.addLoginHistory = function(loginData) {
    this.loginHistory.unshift(loginData);
    
    // Keep only last 20 login entries
    if (this.loginHistory.length > 20) {
        this.loginHistory = this.loginHistory.slice(0, 20);
    }
};

module.exports = mongoose.model('User', userSchema);