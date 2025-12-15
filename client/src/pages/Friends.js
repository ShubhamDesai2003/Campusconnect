import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { 
  searchUsers, 
  fetchFriends, 
  fetchFriendRequests, 
  sendFriendRequest, 
  respondToFriendRequest, 
  removeFriend
} from '../store/slices/friendsSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const FriendCard = ({ friend, type = 'friend', onAction }) => {
  const { t } = useTranslation();

  const getActionButtons = () => {
    switch (type) {
      case 'search':
        return (
          <button
            onClick={() => onAction('add', friend._id)}
            className="btn btn-primary"
          >
            <span style={{marginRight: 'var(--space-xs)'}}>👋</span>
            {t('friends.sendRequest', 'Send Request')}
          </button>
        );
      case 'request':
        return (
          <div className="flex gap-sm">
            <button
              onClick={() => onAction('accept', friend._id)}
              className="btn btn-primary"
              style={{fontSize: '0.875rem', padding: 'var(--space-xs) var(--space-sm)'}}
            >
              Accept
            </button>
            <button
              onClick={() => onAction('decline', friend._id)}
              className="btn btn-outline"
              style={{fontSize: '0.875rem', padding: 'var(--space-xs) var(--space-sm)'}}
            >
              Decline
            </button>
          </div>
        );
      case 'friend':
        return (
          <div className="flex gap-sm">
            <button
              onClick={() => onAction('message', friend._id)}
              className="btn btn-outline"
              style={{fontSize: '0.875rem', padding: 'var(--space-xs) var(--space-sm)'}}
            >
              💬 Message
            </button>
            <button
              onClick={() => onAction('remove', friend._id)}
              className="btn"
              style={{
                fontSize: '0.875rem',
                padding: 'var(--space-xs) var(--space-sm)',
                backgroundColor: 'var(--light-gray)',
                color: 'var(--secondary-gray)'
              }}
            >
              Remove
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="card" style={{
      padding: 'var(--space-lg)',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-md)'
    }}>
      <img
        src={friend.profilePicture?.url || friend.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(friend.firstName || friend.name || 'User')}&background=6366f1&color=fff&size=64`}
        alt={friend.firstName ? `${friend.firstName} ${friend.lastName}` : (friend.name || 'User')}
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          objectFit: 'cover',
          backgroundColor: 'var(--light-gray)'
        }}
      />
      
      <div style={{flex: 1}}>
        <h3 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', margin: 0}}>
          {friend.firstName ? `${friend.firstName} ${friend.lastName}` : (friend.name || 'Unknown User')}
        </h3>
        <p className="text-body-small" style={{color: 'var(--secondary-gray)', margin: 'var(--space-xs) 0'}}>
          {friend.email}
        </p>
        {(friend.profile?.course || friend.course) && (
          <p className="text-caption" style={{color: 'var(--secondary-gray)', margin: 0}}>
            {friend.profile?.course || friend.course} • {friend.profile?.university || friend.year || 'Student'}
          </p>
        )}
      </div>

      <div>
        {getActionButtons()}
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      padding: 'var(--space-sm) var(--space-lg)',
      border: 'none',
      backgroundColor: active ? 'var(--primary-blue)' : 'transparent',
      color: active ? 'var(--white)' : 'var(--secondary-gray)',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      transition: 'all var(--transition-fast)',
      fontWeight: '500'
    }}
  >
    {children}
  </button>
);

const SearchSection = ({ searchQuery, setSearchQuery, onSearch, searchResults, loading, onAction }) => {
  const { t } = useTranslation();

  return (
    <div>
      {/* Search Bar */}
      <div className="card mb-lg">
        <div className="flex gap-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('friends.searchPlaceholder', 'Search by name, email, or course...')}
            className="form-input"
            style={{flex: 1}}
            onKeyPress={(e) => e.key === 'Enter' && onSearch()}
          />
          <button
            onClick={onSearch}
            disabled={!searchQuery.trim() || loading}
            className="btn btn-primary"
          >
            {loading ? <LoadingSpinner size="small" /> : '🔍 Search'}
          </button>
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 ? (
        <div>
          <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
            Search Results ({searchResults.length})
          </h2>
          <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
            {searchResults.map(user => (
              <FriendCard
                key={user._id}
                friend={user}
                type="search"
                onAction={onAction}
              />
            ))}
          </div>
        </div>
      ) : searchQuery && !loading ? (
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-3xl)',
          color: 'var(--secondary-gray)'
        }}>
          <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>🔍</div>
          <h3 className="text-h3 mb-md">No Results Found</h3>
          <p className="text-body">
            Try searching with different keywords or check the spelling.
          </p>
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-3xl)',
          color: 'var(--secondary-gray)'
        }}>
          <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>👥</div>
          <h3 className="text-h3 mb-md">Discover New Connections</h3>
          <p className="text-body">
            Search for fellow students by name, email, or course to expand your network.
          </p>
        </div>
      )}
    </div>
  );
};

const FriendsListSection = ({ friends, onAction }) => {
  const { t } = useTranslation();

  if (friends.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--space-3xl)',
        color: 'var(--secondary-gray)'
      }}>
        <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>🤝</div>
        <h3 className="text-h3 mb-md">No Friends Yet</h3>
        <p className="text-body">
          Start building your network by searching for and connecting with fellow students.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
        My Friends ({friends.length})
      </h2>
      <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
        {friends.map(friend => (
          <FriendCard
            key={friend._id}
            friend={friend}
            type="friend"
            onAction={onAction}
          />
        ))}
      </div>
    </div>
  );
};

const RequestsSection = ({ friendRequests, onAction }) => {
  const { t } = useTranslation();

  if (friendRequests.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--space-3xl)',
        color: 'var(--secondary-gray)'
      }}>
        <div style={{fontSize: '3rem', marginBottom: 'var(--space-lg)'}}>📬</div>
        <h3 className="text-h3 mb-md">No Pending Requests</h3>
        <p className="text-body">
          You're all caught up! Friend requests will appear here when you receive them.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
        Friend Requests ({friendRequests.length})
      </h2>
      <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
        {friendRequests.map(request => (
          <FriendCard
            key={request._id}
            friend={request.from || request}
            type="request"
            onAction={(action, userId) => onAction(action, request._id)}
          />
        ))}
      </div>
    </div>
  );
};

const Friends = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { 
    friends, 
    friendRequests, 
    searchResults, 
    loading, 
    searchLoading, 
    error 
  } = useSelector((state) => state.friends);
  
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchFriendRequests());
  }, [dispatch]);

  const handleSearch = () => {
    if (searchQuery.trim() && searchQuery.length >= 2) {
      dispatch(searchUsers(searchQuery));
    } else if (searchQuery.trim().length < 2) {
      alert('Search query must be at least 2 characters long');
    }
  };

  const handleAction = (action, userId) => {
    switch (action) {
      case 'add':
        dispatch(sendFriendRequest(userId));
        break;
      
      case 'accept':
        dispatch(respondToFriendRequest({ requestId: userId, action: 'accept' }));
        break;
      
      case 'decline':
        dispatch(respondToFriendRequest({ requestId: userId, action: 'decline' }));
        break;
      
      case 'remove':
        const friendToRemove = friends.find(u => u._id === userId);
        if (friendToRemove && window.confirm(`Remove ${friendToRemove.firstName} ${friendToRemove.lastName} from friends?`)) {
          dispatch(removeFriend(userId));
        }
        break;
      
      case 'message':
        alert('Messaging feature coming soon!');
        break;
      
      default:
        break;
    }
  };

  const tabs = [
    { id: 'search', label: t('friends.search', 'Find Friends'), icon: '🔍' },
    { id: 'friends', label: t('friends.myFriends', 'My Friends'), icon: '👥', count: friends.length },
    { id: 'requests', label: t('friends.requests', 'Requests'), icon: '📬', count: friendRequests.length }
  ];

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Header */}
        <div className="mb-xl">
          <h1 className="text-h1 mb-sm" style={{color: 'var(--dark-gray)'}}>
            {t('friends.title', 'Friends & Connections')}
          </h1>
          <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
            Build your network, connect with classmates, and grow your professional relationships
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="card mb-xl">
          <div className="flex gap-md">
            {tabs.map(tab => (
              <TabButton
                key={tab.id}
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <span style={{marginRight: 'var(--space-xs)'}}>{tab.icon}</span>
                {tab.label}
                {tab.count > 0 && (
                  <span style={{
                    marginLeft: 'var(--space-xs)',
                    backgroundColor: activeTab === tab.id ? 'rgba(255,255,255,0.3)' : 'var(--primary-blue)',
                    color: 'var(--white)',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>
                    {tab.count}
                  </span>
                )}
              </TabButton>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'search' && (
          <SearchSection
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSearch={handleSearch}
            searchResults={searchResults}
            loading={searchLoading}
            onAction={handleAction}
          />
        )}

        {activeTab === 'friends' && (
          <FriendsListSection
            friends={friends}
            onAction={handleAction}
          />
        )}

        {activeTab === 'requests' && (
          <RequestsSection
            friendRequests={friendRequests}
            onAction={handleAction}
          />
        )}
      </div>
    </div>
  );
};

export default Friends;