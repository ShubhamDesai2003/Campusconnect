const express = require('express');
const { protect, verifyEmail } = require('../middleware/auth');
const User = require('../models/User');
const Post = require('../models/Post');

const router = express.Router();

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
router.get('/search', protect, async (req, res) => {
    try {
        const { q, page = 1, limit = 10 } = req.query;
        
        if (!q || q.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        const skip = (page - 1) * limit;
        const searchQuery = q.trim();

        // Create search regex
        const searchRegex = new RegExp(searchQuery, 'i');

        // Find users excluding current user
        const users = await User.find({
            _id: { $ne: req.user._id },
            $or: [
                { name: searchRegex },
                { email: searchRegex }
            ]
        })
        .select('name email avatar university course yearOfStudy subscription.plan')
        .limit(parseInt(limit))
        .skip(skip);

        // Add friendship status for each user
        const usersWithStatus = users.map(user => {
            const userObj = user.toObject();
            const isFriend = req.user.friends.includes(user._id);
            const pendingRequest = req.user.friendRequests.find(
                req => req.from.toString() === user._id.toString() && req.status === 'pending'
            );
            const sentRequest = user.friendRequests ? user.friendRequests.find(
                req => req.from.toString() === req.user._id.toString() && req.status === 'pending'
            ) : false;

            return {
                ...userObj,
                friendshipStatus: isFriend ? 'friends' : 
                                pendingRequest ? 'request_received' :
                                sentRequest ? 'request_sent' : 'none'
            };
        });

        const totalUsers = await User.countDocuments({
            _id: { $ne: req.user._id },
            $or: [
                { name: searchRegex },
                { email: searchRegex }
            ]
        });

        res.status(200).json({
            success: true,
            count: users.length,
            totalUsers,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalUsers / limit),
            users: usersWithStatus
        });

    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while searching users'
        });
    }
});

// @desc    Send friend request
// @route   POST /api/users/:userId/friend-request
// @access  Private
router.post('/:userId/friend-request', protect, verifyEmail, async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUser = req.user;

        // Validate target user
        if (targetUserId === currentUser._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot send friend request to yourself'
            });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if already friends
        if (currentUser.friends.includes(targetUserId)) {
            return res.status(400).json({
                success: false,
                message: 'You are already friends with this user'
            });
        }

        // Check if request already sent
        const existingRequest = targetUser.friendRequests.find(
            req => req.from.toString() === currentUser._id.toString() && req.status === 'pending'
        );

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: 'Friend request already sent'
            });
        }

        // Check if there's a pending request from target user
        const reverseRequest = currentUser.friendRequests.find(
            req => req.from.toString() === targetUserId && req.status === 'pending'
        );

        if (reverseRequest) {
            return res.status(400).json({
                success: false,
                message: 'This user has already sent you a friend request. Please check your pending requests.'
            });
        }

        // Add friend request
        targetUser.friendRequests.push({
            from: currentUser._id,
            status: 'pending'
        });

        await targetUser.save();

        res.status(200).json({
            success: true,
            message: 'Friend request sent successfully'
        });

    } catch (error) {
        console.error('Send friend request error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while sending friend request'
        });
    }
});

// @desc    Respond to friend request
// @route   POST /api/users/friend-request/:requestId/respond
// @access  Private
router.post('/friend-request/:requestId/respond', protect, async (req, res) => {
    try {
        const { action } = req.body; // 'accept' or 'reject'
        const requestId = req.params.requestId;
        const currentUser = req.user;

        if (!['accept', 'reject'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: 'Action must be either "accept" or "reject"'
            });
        }

        // Find the friend request
        const friendRequest = currentUser.friendRequests.find(
            req => req._id.toString() === requestId && req.status === 'pending'
        );

        if (!friendRequest) {
            return res.status(404).json({
                success: false,
                message: 'Friend request not found or already processed'
            });
        }

        const fromUser = await User.findById(friendRequest.from);
        if (!fromUser) {
            return res.status(404).json({
                success: false,
                message: 'User who sent the request not found'
            });
        }

        // Update request status
        friendRequest.status = action === 'accept' ? 'accepted' : 'rejected';

        if (action === 'accept') {
            // Add each user to other's friends list
            currentUser.friends.push(fromUser._id);
            fromUser.friends.push(currentUser._id);
            await fromUser.save();
        }

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: `Friend request ${action}ed successfully`,
            action,
            newFriendCount: action === 'accept' ? currentUser.friends.length : currentUser.friends.length
        });

    } catch (error) {
        console.error('Respond to friend request error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while responding to friend request'
        });
    }
});

// @desc    Get friend requests
// @route   GET /api/users/friend-requests
// @access  Private
router.get('/friend-requests', protect, async (req, res) => {
    try {
        const { status = 'pending' } = req.query;
        
        const user = await User.findById(req.user._id)
            .populate({
                path: 'friendRequests.from',
                select: 'name email avatar university course'
            });

        const filteredRequests = user.friendRequests.filter(req => {
            if (status === 'all') return true;
            return req.status === status;
        });

        res.status(200).json({
            success: true,
            count: filteredRequests.length,
            requests: filteredRequests
        });

    } catch (error) {
        console.error('Get friend requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching friend requests'
        });
    }
});

// @desc    Get friends list
// @route   GET /api/users/friends
// @access  Private
router.get('/friends', protect, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (page - 1) * limit;

        const user = await User.findById(req.user._id)
            .populate({
                path: 'friends',
                select: 'name email avatar university course subscription.plan',
                options: {
                    skip: skip,
                    limit: parseInt(limit)
                }
            });

        const totalFriends = user.friends.length;

        res.status(200).json({
            success: true,
            count: user.friends.length,
            totalFriends: totalFriends,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalFriends / limit),
            friends: user.friends
        });

    } catch (error) {
        console.error('Get friends error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching friends'
        });
    }
});

// @desc    Remove friend
// @route   DELETE /api/users/friends/:friendId
// @access  Private
router.delete('/friends/:friendId', protect, async (req, res) => {
    try {
        const friendId = req.params.friendId;
        const currentUser = req.user;

        // Check if they are actually friends
        if (!currentUser.friends.includes(friendId)) {
            return res.status(400).json({
                success: false,
                message: 'You are not friends with this user'
            });
        }

        const friend = await User.findById(friendId);
        if (!friend) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Remove from both users' friends lists
        currentUser.friends = currentUser.friends.filter(
            id => id.toString() !== friendId
        );
        
        friend.friends = friend.friends.filter(
            id => id.toString() !== currentUser._id.toString()
        );

        await Promise.all([currentUser.save(), friend.save()]);

        res.status(200).json({
            success: true,
            message: 'Friend removed successfully',
            newFriendCount: currentUser.friends.length
        });

    } catch (error) {
        console.error('Remove friend error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while removing friend'
        });
    }
});

// @desc    Get user profile
// @route   GET /api/users/:userId
// @access  Private
router.get('/:userId', protect, async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUser = req.user;

        const targetUser = await User.findById(targetUserId)
            .select('-password -otpVerification -forgotPasswordRequests -loginHistory')
            .populate('friends', 'name email avatar');

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check friendship status
        const isFriend = currentUser.friends.includes(targetUserId);
        const isOwnProfile = targetUserId === currentUser._id.toString();

        // Get user's posts count
        const postsCount = await Post.countDocuments({
            user: targetUserId,
            isActive: true
        });

        // Prepare user data based on privacy
        let userData = {
            _id: targetUser._id,
            name: targetUser.name,
            email: isOwnProfile || isFriend ? targetUser.email : null,
            avatar: targetUser.avatar,
            role: targetUser.role,
            isVerified: targetUser.isVerified,
            friendCount: targetUser.friends.length,
            postsCount,
            createdAt: targetUser.createdAt,
            subscription: {
                plan: targetUser.subscription.plan
            }
        };

        // Add profile information if friend or own profile
        if (isOwnProfile || isFriend) {
            userData.profile = targetUser.profile;
            userData.phone = targetUser.phone;
        }

        // Add friendship status if not own profile
        if (!isOwnProfile) {
            const pendingRequest = currentUser.friendRequests.find(
                req => req.from.toString() === targetUserId && req.status === 'pending'
            );
            const sentRequest = targetUser.friendRequests.find(
                req => req.from.toString() === currentUser._id.toString() && req.status === 'pending'
            );

            userData.friendshipStatus = isFriend ? 'friends' : 
                                     pendingRequest ? 'request_received' :
                                     sentRequest ? 'request_sent' : 'none';
        }

        res.status(200).json({
            success: true,
            user: userData
        });

    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user profile'
        });
    }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const {
            name,
            bio,
            university,
            course,
            yearOfStudy,
            skills,
            dateOfBirth,
            address
        } = req.body;

        const user = req.user;

        // Update basic info
        if (name) user.name = name;
        
        // Update profile
        user.profile = {
            ...user.profile,
            bio: bio || user.profile.bio,
            university: university || user.profile.university,
            course: course || user.profile.course,
            yearOfStudy: yearOfStudy ? parseInt(yearOfStudy) : user.profile.yearOfStudy,
            skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : user.profile.skills,
            dateOfBirth: dateOfBirth || user.profile.dateOfBirth,
            address: address || user.profile.address
        };

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                profile: user.profile
            }
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile'
        });
    }
});

// @desc    Get suggested users (users with mutual friends)
// @route   GET /api/users/suggestions
// @access  Private
router.get('/suggestions', protect, async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const currentUser = req.user;

        // Find users who are friends with current user's friends but not with current user
        const suggestions = await User.aggregate([
            {
                $match: {
                    _id: { $ne: currentUser._id },
                    _id: { $nin: currentUser.friends },
                    friends: { $in: currentUser.friends }
                }
            },
            {
                $addFields: {
                    mutualFriends: {
                        $size: {
                            $setIntersection: ['$friends', currentUser.friends]
                        }
                    }
                }
            },
            {
                $sort: { mutualFriends: -1 }
            },
            {
                $limit: parseInt(limit)
            },
            {
                $project: {
                    name: 1,
                    email: 1,
                    avatar: 1,
                    'profile.university': 1,
                    'profile.course': 1,
                    mutualFriends: 1,
                    friendCount: { $size: '$friends' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            count: suggestions.length,
            suggestions
        });

    } catch (error) {
        console.error('Get suggestions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching suggestions'
        });
    }
});

module.exports = router;