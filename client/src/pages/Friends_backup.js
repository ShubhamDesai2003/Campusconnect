import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Friends = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  // Mock data for demonstration
  const mockUsers = [
    {
      _id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      avatar: null,
      course: 'Computer Science',
      year: '3rd Year'
    },
    {
      _id: '2', 
      name: 'Jane Smith',
      email: 'jane@example.com',
      avatar: null,
      course: 'Engineering',
      year: '2nd Year'
    },
    {
      _id: '3',
      name: 'Mike Johnson',
      email: 'mike@example.com', 
      avatar: null,
      course: 'Business',
      year: '4th Year'
    }
  ];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        const filtered = mockUsers.filter(user => 
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.course.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
        setLoading(false);
      }, 500);
    }
  };

  const handleSendFriendRequest = (userId) => {
    console.log('Sending friend request to:', userId);
    // Remove from search results after sending request
    setSearchResults(prev => prev.filter(user => user._id !== userId));
  };

  const handleAcceptFriendRequest = (userId) => {
    console.log('Accepting friend request from:', userId);
    const user = friendRequests.find(req => req._id === userId);
    if (user) {
      setFriends(prev => [...prev, user]);
      setFriendRequests(prev => prev.filter(req => req._id !== userId));
    }
  };

  const handleDeclineFriendRequest = (userId) => {
    console.log('Declining friend request from:', userId);
    setFriendRequests(prev => prev.filter(req => req._id !== userId));
  };

  const handleRemoveFriend = (userId) => {
    console.log('Removing friend:', userId);
    setFriends(prev => prev.filter(friend => friend._id !== userId));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('nav.friends')}
        </h1>

        {/* Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('search')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'search'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Find Friends
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'requests'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Friend Requests ({friendRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'friends'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Friends ({friends.length})
            </button>
          </nav>
        </div>

        {/* Search Tab */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="glass-card p-6">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for students by name, course, or interests..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                />
                <button
                  onClick={handleSearch}
                  className="btn btn-primary"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Search Results */}
            {loading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((user) => (
                  <div key={user._id} className="glass-card p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <img
                        src={user.avatar || '/default-avatar.png'}
                        alt={user.name}
                        className="w-16 h-16 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.course}</p>
                        <p className="text-sm text-gray-500">{user.year}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSendFriendRequest(user._id)}
                      className="w-full btn btn-primary"
                    >
                      Send Friend Request
                    </button>
                  </div>
                ))}
              </div>
            ) : searchQuery && !loading ? (
              <div className="text-center py-16">
                <p className="text-gray-500">No users found for "{searchQuery}"</p>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Find Your Classmates
                </h2>
                <p className="text-gray-600">
                  Search for students in your course or explore other programs.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Friend Requests Tab */}
        {activeTab === 'requests' && (
          <div>
            {friendRequests.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  No Friend Requests
                </h2>
                <p className="text-gray-600">
                  You don't have any pending friend requests at the moment.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {friendRequests.map((request) => (
                  <div key={request._id} className="glass-card p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <img
                        src={request.avatar || '/default-avatar.png'}
                        alt={request.name}
                        className="w-16 h-16 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{request.name}</h3>
                        <p className="text-sm text-gray-600">{request.course}</p>
                        <p className="text-sm text-gray-500">{request.year}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAcceptFriendRequest(request._id)}
                        className="flex-1 btn btn-primary"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineFriendRequest(request._id)}
                        className="flex-1 btn btn-outline"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Friends Tab */}
        {activeTab === 'friends' && (
          <div>
            {friends.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  No Friends Yet
                </h2>
                <p className="text-gray-600 mb-4">
                  Start building your network by searching for classmates and sending friend requests.
                </p>
                <button
                  onClick={() => setActiveTab('search')}
                  className="btn btn-primary"
                >
                  Find Friends
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {friends.map((friend) => (
                  <div key={friend._id} className="glass-card p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <img
                        src={friend.avatar || '/default-avatar.png'}
                        alt={friend.name}
                        className="w-16 h-16 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{friend.name}</h3>
                        <p className="text-sm text-gray-600">{friend.course}</p>
                        <p className="text-sm text-gray-500">{friend.year}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 btn btn-outline">
                        Message
                      </button>
                      <button
                        onClick={() => handleRemoveFriend(friend._id)}
                        className="btn btn-outline text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Friends;