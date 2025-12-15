const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Search users
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters long' });
    }

    const currentUserId = req.user.id;
    
    // Find users matching search query (excluding current user)
    const users = await User.find({
      _id: { $ne: currentUserId },
      $or: [
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { 'profile.course': { $regex: q, $options: 'i' } },
        { 'profile.university': { $regex: q, $options: 'i' } }
      ]
    }).select('firstName lastName email profile.course profile.university profilePicture')
      .limit(20);

    res.json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error during user search' });
  }
});

// Get friends list
router.get('/friends', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('friends', 'firstName lastName email profile.course profile.university profilePicture');
    
    res.json({ friends: user.friends || [] });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ message: 'Server error fetching friends' });
  }
});

// Get friend requests
router.get('/friend-requests', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('friendRequests.from', 'firstName lastName email profile.course profile.university profilePicture');
    
    res.json({ requests: user.friendRequests || [] });
  } catch (error) {
    console.error('Get friend requests error:', error);
    res.status(500).json({ message: 'Server error fetching friend requests' });
  }
});

// Send friend request
router.post('/friend-request/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    if (userId === currentUserId) {
      return res.status(400).json({ message: 'Cannot send friend request to yourself' });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(currentUserId);

    // Check if already friends
    if (currentUser.friends.includes(userId)) {
      return res.status(400).json({ message: 'Already friends with this user' });
    }

    // Check if friend request already sent
    const existingRequest = targetUser.friendRequests.find(
      req => req.from.toString() === currentUserId
    );
    
    if (existingRequest) {
      return res.status(400).json({ message: 'Friend request already sent' });
    }

    // Check if there's a pending request from the target user
    const reverseRequest = currentUser.friendRequests.find(
      req => req.from.toString() === userId
    );

    if (reverseRequest) {
      return res.status(400).json({ 
        message: 'This user has already sent you a friend request. Check your requests!' 
      });
    }

    // Add friend request to target user
    targetUser.friendRequests.push({
      from: currentUserId,
      status: 'pending',
      createdAt: new Date()
    });

    await targetUser.save();

    res.json({ message: 'Friend request sent successfully' });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({ message: 'Server error sending friend request' });
  }
});

// Respond to friend request (accept/decline)
router.post('/friend-request/:requestId/:action', protect, async (req, res) => {
  try {
    const { requestId, action } = req.params;
    const currentUserId = req.user.id;

    if (!['accept', 'decline'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Use accept or decline' });
    }

    const user = await User.findById(currentUserId);
    
    // Find the friend request
    const requestIndex = user.friendRequests.findIndex(
      req => req._id.toString() === requestId
    );

    if (requestIndex === -1) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    const friendRequest = user.friendRequests[requestIndex];
    const friendUserId = friendRequest.from;

    // Remove the request from current user's list
    user.friendRequests.splice(requestIndex, 1);

    if (action === 'accept') {
      // Add each other as friends
      user.friends.push(friendUserId);
      
      const friendUser = await User.findById(friendUserId);
      friendUser.friends.push(currentUserId);
      
      await friendUser.save();
      
      res.json({ message: 'Friend request accepted', action });
    } else {
      res.json({ message: 'Friend request declined', action });
    }

    await user.save();
  } catch (error) {
    console.error('Respond to friend request error:', error);
    res.status(500).json({ message: 'Server error responding to friend request' });
  }
});

// Remove friend
router.delete('/friend/:friendId', protect, async (req, res) => {
  try {
    const { friendId } = req.params;
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({ message: 'Friend not found' });
    }

    // Remove from both users' friend lists
    currentUser.friends = currentUser.friends.filter(
      id => id.toString() !== friendId
    );
    
    friend.friends = friend.friends.filter(
      id => id.toString() !== currentUserId
    );

    await currentUser.save();
    await friend.save();

    res.json({ message: 'Friend removed successfully' });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({ message: 'Server error removing friend' });
  }
});

module.exports = router;