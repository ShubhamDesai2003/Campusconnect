const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { protect, verifyEmail } = require('../middleware/auth');
const Post = require('../models/Post');
const User = require('../models/User');
const { generateUniqueFilename, isImageFile, isVideoFile, formatFileSize } = require('../utils/helpers');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
        files: 5 // Maximum 5 files per post
    },
    fileFilter: (req, file, cb) => {
        const isImage = isImageFile(file.originalname);
        const isVideo = isVideoFile(file.originalname);
        
        if (isImage || isVideo) {
            cb(null, true);
        } else {
            cb(new Error('Only image and video files are allowed!'), false);
        }
    }
});

// Upload file to Cloudinary
const uploadToCloudinary = (buffer, originalName, resourceType = 'auto') => {
    return new Promise((resolve, reject) => {
        const filename = generateUniqueFilename(originalName);
        
        cloudinary.uploader.upload_stream({
            resource_type: resourceType,
            public_id: `campusconnect/posts/${filename}`,
            transformation: resourceType === 'video' ? [
                { width: 1280, height: 720, crop: 'limit' },
                { quality: 'auto' }
            ] : [
                { width: 1080, height: 1080, crop: 'limit' },
                { quality: 'auto', fetch_format: 'auto' }
            ]
        }, (error, result) => {
            if (error) {
                reject(error);
            } else {
                resolve({
                    url: result.secure_url,
                    public_id: result.public_id,
                    width: result.width,
                    height: result.height,
                    bytes: result.bytes,
                    format: result.format,
                    resource_type: result.resource_type
                });
            }
        }).end(buffer);
    });
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, upload.array('media', 5), async (req, res) => {
    try {
        const { text, visibility = 'public', tags, location } = req.body;
        const user = req.user;

        // Check if user can post today
        if (!user.canPostToday()) {
            const allowedPosts = user.postsAllowedToday;
            const friendCount = user.friends.length;
            
            let message = 'You have reached your daily post limit. ';
            if (friendCount < 2) {
                message += 'Add more friends to increase your post limit (2+ friends = 2 posts/day, 10+ friends = unlimited posts).';
            } else if (friendCount < 10) {
                message += 'Get 10+ friends to unlock unlimited daily posts.';
            }

            return res.status(429).json({
                success: false,
                message,
                currentFriends: friendCount,
                postsAllowed: allowedPosts === Infinity ? 'Unlimited' : allowedPosts,
                postsUsedToday: user.postsToday.count
            });
        }

        // Validate post content
        if (!text && (!req.files || req.files.length === 0)) {
            return res.status(400).json({
                success: false,
                message: 'Post must contain either text or media'
            });
        }

        if (text && text.length > 1000) {
            return res.status(400).json({
                success: false,
                message: 'Post text cannot exceed 1000 characters'
            });
        }

        // Process uploaded media
        let mediaFiles = [];
        if (req.files && req.files.length > 0) {
            try {
                const uploadPromises = req.files.map(file => {
                    const resourceType = isImageFile(file.originalname) ? 'image' : 'video';
                    return uploadToCloudinary(file.buffer, file.originalname, resourceType);
                });

                const uploadResults = await Promise.all(uploadPromises);
                
                mediaFiles = uploadResults.map(result => ({
                    type: result.resource_type,
                    url: result.url,
                    public_id: result.public_id,
                    thumbnail: result.resource_type === 'video' ? 
                        result.url.replace('/video/', '/image/').replace(/\.[^.]+$/, '.jpg') : 
                        undefined
                }));
            } catch (uploadError) {
                console.error('Media upload error:', uploadError);
                return res.status(500).json({
                    success: false,
                    message: 'Error uploading media files'
                });
            }
        }

        // Parse tags
        let parsedTags = [];
        if (tags) {
            parsedTags = typeof tags === 'string' ? 
                tags.split(',').map(tag => tag.trim().toLowerCase()) : 
                tags;
        }

        // Parse location
        let parsedLocation = null;
        if (location) {
            try {
                parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
            } catch (e) {
                console.error('Location parse error:', e);
            }
        }

        // Create post
        const post = new Post({
            user: user._id,
            content: {
                text: text || '',
                media: mediaFiles
            },
            visibility,
            tags: parsedTags,
            location: parsedLocation
        });

        await post.save();

        // Increment user's post count
        user.incrementPostCount();
        await user.save();

        // Populate user data for response
        await post.populate('user', 'name email avatar');

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            post,
            postsRemainingToday: user.postsAllowedToday === Infinity ? 
                'Unlimited' : 
                user.postsAllowedToday - user.postsToday.count
        });

    } catch (error) {
        console.error('Create post error:', error);
        
        // Handle multer errors
        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    success: false,
                    message: 'File size too large. Maximum 50MB per file.'
                });
            }
            if (error.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    success: false,
                    message: 'Too many files. Maximum 5 files per post.'
                });
            }
        }

        res.status(500).json({
            success: false,
            message: 'Server error while creating post'
        });
    }
});

// @desc    Get all posts (public feed)
// @route   GET /api/posts
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { page = 1, limit = 10, visibility = 'all' } = req.query;
        const skip = (page - 1) * limit;

        // Build query
        let query = { isActive: true };
        
        if (visibility !== 'all') {
            if (visibility === 'public') {
                query.visibility = 'public';
            } else if (visibility === 'friends') {
                query.$or = [
                    { visibility: 'public' },
                    { 
                        visibility: 'friends',
                        user: { $in: [req.user._id, ...req.user.friends] }
                    }
                ];
            }
        } else {
            // Show all public posts and friend posts if user is friends with poster
            query.$or = [
                { visibility: 'public' },
                { 
                    visibility: 'friends',
                    user: { $in: [req.user._id, ...req.user.friends] }
                }
            ];
        }

        const posts = await Post.find(query)
            .populate('user', 'name email avatar friendCount')
            .populate('likes.user', 'name email avatar')
            .populate('comments.user', 'name email avatar')
            .populate('shares.user', 'name email avatar')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        // Add user interaction data
        const postsWithUserData = posts.map(post => {
            const postObj = post.toObject();
            return {
                ...postObj,
                isLikedByUser: post.isLikedByUser(req.user._id),
                isSharedByUser: post.isSharedByUser(req.user._id),
                userComment: post.comments.find(comment => 
                    comment.user._id.toString() === req.user._id.toString()
                )
            };
        });

        const totalPosts = await Post.countDocuments(query);

        res.status(200).json({
            success: true,
            count: posts.length,
            totalPosts,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalPosts / limit),
            posts: postsWithUserData
        });

    } catch (error) {
        console.error('Get posts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching posts'
        });
    }
});

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('user', 'name email avatar friendCount')
            .populate('likes.user', 'name email avatar')
            .populate('comments.user', 'name email avatar')
            .populate('comments.replies.user', 'name email avatar')
            .populate('shares.user', 'name email avatar');

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check if user has access to this post
        const hasAccess = post.visibility === 'public' ||
            post.user._id.toString() === req.user._id.toString() ||
            (post.visibility === 'friends' && req.user.friends.includes(post.user._id));

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: 'You do not have access to this post'
            });
        }

        // Increment view count
        post.incrementViews();
        await post.save();

        const postObj = post.toObject();
        const postWithUserData = {
            ...postObj,
            isLikedByUser: post.isLikedByUser(req.user._id),
            isSharedByUser: post.isSharedByUser(req.user._id)
        };

        res.status(200).json({
            success: true,
            post: postWithUserData
        });

    } catch (error) {
        console.error('Get post error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching post'
        });
    }
});

// @desc    Like/Unlike post
// @route   POST /api/posts/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const isLiked = post.isLikedByUser(req.user._id);

        if (isLiked) {
            post.removeLike(req.user._id);
        } else {
            post.addLike(req.user._id);
        }

        await post.save();

        res.status(200).json({
            success: true,
            message: isLiked ? 'Post unliked' : 'Post liked',
            isLiked: !isLiked,
            likeCount: post.likeCount
        });

    } catch (error) {
        console.error('Like post error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating like'
        });
    }
});

// @desc    Add comment to post
// @route   POST /api/posts/:id/comment
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Comment text is required'
            });
        }

        if (text.length > 500) {
            return res.status(400).json({
                success: false,
                message: 'Comment cannot exceed 500 characters'
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        post.addComment(req.user._id, text.trim());
        await post.save();

        await post.populate('comments.user', 'name email avatar');

        const newComment = post.comments[post.comments.length - 1];

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            comment: newComment,
            commentCount: post.commentCount
        });

    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding comment'
        });
    }
});

// @desc    Share post
// @route   POST /api/posts/:id/share
// @access  Private
router.post('/:id/share', protect, async (req, res) => {
    try {
        const { shareType = 'direct' } = req.body;

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const isShared = post.isSharedByUser(req.user._id);

        if (isShared) {
            return res.status(400).json({
                success: false,
                message: 'You have already shared this post'
            });
        }

        post.addShare(req.user._id, shareType);
        await post.save();

        res.status(200).json({
            success: true,
            message: 'Post shared successfully',
            shareCount: post.shareCount
        });

    } catch (error) {
        console.error('Share post error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while sharing post'
        });
    }
});

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check if user owns the post or is admin
        if (post.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this post'
            });
        }

        // Delete media from Cloudinary
        if (post.content.media && post.content.media.length > 0) {
            try {
                const deletePromises = post.content.media.map(media => 
                    cloudinary.uploader.destroy(media.public_id, {
                        resource_type: media.type
                    })
                );
                await Promise.all(deletePromises);
            } catch (cloudinaryError) {
                console.error('Cloudinary deletion error:', cloudinaryError);
            }
        }

        await Post.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });

    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting post'
        });
    }
});

// @desc    Get user's posts
// @route   GET /api/posts/user/:userId
// @access  Private
router.get('/user/:userId', protect, async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;
        const targetUserId = req.params.userId;

        // Check if user has access to view these posts
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        let query = { user: targetUserId, isActive: true };

        // If viewing own posts, show all. Otherwise, apply privacy rules
        if (targetUserId !== req.user._id.toString()) {
            const isFriend = req.user.friends.includes(targetUserId);
            
            if (isFriend) {
                query.$or = [
                    { visibility: 'public' },
                    { visibility: 'friends' }
                ];
            } else {
                query.visibility = 'public';
            }
        }

        const posts = await Post.find(query)
            .populate('user', 'name email avatar')
            .populate('likes.user', 'name email avatar')
            .populate('comments.user', 'name email avatar')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const totalPosts = await Post.countDocuments(query);

        const postsWithUserData = posts.map(post => {
            const postObj = post.toObject();
            return {
                ...postObj,
                isLikedByUser: post.isLikedByUser(req.user._id),
                isSharedByUser: post.isSharedByUser(req.user._id)
            };
        });

        res.status(200).json({
            success: true,
            count: posts.length,
            totalPosts,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalPosts / limit),
            posts: postsWithUserData
        });

    } catch (error) {
        console.error('Get user posts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user posts'
        });
    }
});

module.exports = router;