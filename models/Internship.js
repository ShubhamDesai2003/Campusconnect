const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide internship title'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    company: {
        name: {
            type: String,
            required: [true, 'Please provide company name'],
            trim: true
        },
        logo: {
            url: String,
            public_id: String
        },
        description: {
            type: String,
            maxlength: [500, 'Company description cannot exceed 500 characters']
        },
        website: String,
        location: {
            city: String,
            state: String,
            country: String,
            remote: {
                type: Boolean,
                default: false
            }
        }
    },
    description: {
        type: String,
        required: [true, 'Please provide internship description'],
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    requirements: [{
        type: String,
        trim: true
    }],
    skills: [{
        type: String,
        trim: true
    }],
    duration: {
        type: String,
        required: [true, 'Please specify internship duration'],
        enum: ['1 month', '2 months', '3 months', '4 months', '5 months', '6 months', '6+ months']
    },
    stipend: {
        amount: {
            type: Number,
            min: 0
        },
        type: {
            type: String,
            enum: ['paid', 'unpaid', 'performance-based'],
            default: 'unpaid'
        },
        currency: {
            type: String,
            default: 'INR'
        }
    },
    applicationDeadline: {
        type: Date,
        required: [true, 'Please provide application deadline']
    },
    startDate: {
        type: Date,
        required: [true, 'Please provide start date']
    },
    endDate: Date,
    applicationCount: {
        type: Number,
        default: 0
    },
    maxApplications: {
        type: Number,
        default: 100
    },
    status: {
        type: String,
        enum: ['active', 'closed', 'draft'],
        default: 'active'
    },
    category: {
        type: String,
        enum: [
            'Technology',
            'Marketing',
            'Finance',
            'Design',
            'Sales',
            'HR',
            'Operations',
            'Content Writing',
            'Data Science',
            'Engineering',
            'Other'
        ],
        required: [true, 'Please select a category']
    },
    workMode: {
        type: String,
        enum: ['remote', 'on-site', 'hybrid'],
        required: [true, 'Please specify work mode']
    },
    eligibility: {
        education: [{
            type: String,
            enum: ['undergraduate', 'graduate', 'postgraduate', 'diploma', 'any']
        }],
        yearOfStudy: [{
            type: String,
            enum: ['1st year', '2nd year', '3rd year', '4th year', 'final year', 'any']
        }],
        minimumCGPA: {
            type: Number,
            min: 0,
            max: 10
        }
    },
    perks: [{
        type: String,
        trim: true
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    applications: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        appliedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'selected'],
            default: 'pending'
        },
        resume: {
            url: String,
            public_id: String
        },
        coverLetter: String,
        notes: String
    }],
    featured: {
        type: Boolean,
        default: false
    },
    views: {
        type: Number,
        default: 0
    },
    tags: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for applications count
internshipSchema.virtual('totalApplications').get(function() {
    return this.applications.length;
});

// Virtual for days remaining
internshipSchema.virtual('daysRemaining').get(function() {
    if (!this.applicationDeadline) return 0;
    
    const now = new Date();
    const deadline = new Date(this.applicationDeadline);
    const timeDiff = deadline.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    return daysDiff > 0 ? daysDiff : 0;
});

// Method to check if user has applied
internshipSchema.methods.hasUserApplied = function(userId) {
    return this.applications.some(app => app.user.toString() === userId.toString());
};

// Method to get user's application
internshipSchema.methods.getUserApplication = function(userId) {
    return this.applications.find(app => app.user.toString() === userId.toString());
};

// Method to add application
internshipSchema.methods.addApplication = function(userId, applicationData) {
    if (!this.hasUserApplied(userId) && this.applications.length < this.maxApplications) {
        this.applications.push({
            user: userId,
            ...applicationData
        });
        this.applicationCount = this.applications.length;
        return true;
    }
    return false;
};

// Method to update application status
internshipSchema.methods.updateApplicationStatus = function(userId, status) {
    const application = this.getUserApplication(userId);
    if (application) {
        application.status = status;
        return true;
    }
    return false;
};

// Method to increment views
internshipSchema.methods.incrementViews = function() {
    this.views += 1;
};

// Pre-save middleware to update application count
internshipSchema.pre('save', function(next) {
    this.applicationCount = this.applications.length;
    next();
});

// Indexes for better query performance
internshipSchema.index({ status: 1, applicationDeadline: 1 });
internshipSchema.index({ category: 1, status: 1 });
internshipSchema.index({ 'company.location.city': 1 });
internshipSchema.index({ workMode: 1 });
internshipSchema.index({ featured: 1, createdAt: -1 });
internshipSchema.index({ tags: 1 });
internshipSchema.index({ 'applications.user': 1 });
internshipSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Internship', internshipSchema);