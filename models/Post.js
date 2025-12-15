const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        text: {
            type: String,
            maxlength: [1000, 'Post content cannot exceed 1000 characters']
        },
        media: [{
            type: {
                type: String,
                enum: ['image', 'video'],
                required: true
            },
            url: {
                type: String,
                required: true
            },
            public_id: {
                type: String,
                required: true
            },
            thumbnail: {
                type: String // For video thumbnails
            }
        }]
    },
    likes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        text: {
            type: String,
            required: [true, 'Comment text is required'],
            maxlength: [500, 'Comment cannot exceed 500 characters']
        },
        likes: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            text: {
                type: String,
                required: true,
                maxlength: [300, 'Reply cannot exceed 300 characters']
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    shares: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        shareType: {
            type: String,
            enum: ['direct', 'story', 'message'],
            default: 'direct'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    visibility: {
        type: String,
        enum: ['public', 'friends', 'private'],
        default: 'public'
    },
    tags: [{
        type: String,
        trim: true
    }],
    location: {
        name: String,
        coordinates: {
            latitude: Number,
            longitude: Number
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    reportCount: {
        type: Number,
        default: 0
    },
    reports: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reason: {
            type: String,
            enum: ['spam', 'inappropriate', 'harassment', 'false_information', 'other'],
            required: true
        },
        description: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for like count
postSchema.virtual('likeCount').get(function() {
    return this.likes.length;
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
    return this.comments.length;
});

// Virtual for share count
postSchema.virtual('shareCount').get(function() {
    return this.shares.length;
});

// Method to check if user liked the post
postSchema.methods.isLikedByUser = function(userId) {
    return this.likes.some(like => like.user.toString() === userId.toString());
};

// Method to check if user shared the post
postSchema.methods.isSharedByUser = function(userId) {
    return this.shares.some(share => share.user.toString() === userId.toString());
};

// Method to add like
postSchema.methods.addLike = function(userId) {
    if (!this.isLikedByUser(userId)) {
        this.likes.push({ user: userId });
    }
};

// Method to remove like
postSchema.methods.removeLike = function(userId) {
    this.likes = this.likes.filter(like => like.user.toString() !== userId.toString());
};

// Method to add comment
postSchema.methods.addComment = function(userId, text) {
    this.comments.push({
        user: userId,
        text: text
    });
};

// Method to add share
postSchema.methods.addShare = function(userId, shareType = 'direct') {
    if (!this.isSharedByUser(userId)) {
        this.shares.push({ 
            user: userId, 
            shareType: shareType 
        });
    }
};

// Indexes for better query performance
postSchema.index({ user: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ 'likes.user': 1 });
postSchema.index({ 'comments.user': 1 });
postSchema.index({ tags: 1 });
postSchema.index({ visibility: 1 });
postSchema.index({ isActive: 1 });

module.exports = mongoose.model('Post', postSchema);