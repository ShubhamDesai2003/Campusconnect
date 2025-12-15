import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchPosts } from '../store/slices/postsSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { posts, loading } = useSelector((state) => state.posts);
  const [stats, setStats] = useState({
    posts: 0,
    friends: 0,
    likes: 0,
    views: 0
  });

  const quickActions = [
    {
      title: t('dashboard.createPost', 'Create Post'),
      description: 'Share your thoughts with the community',
      icon: '✍️',
      action: () => navigate('/posts'),
      color: 'var(--primary-blue)',
      bgColor: '#EFF6FF'
    },
    {
      title: t('dashboard.findFriends', 'Find Friends'),
      description: 'Connect with fellow students',
      icon: '👥',
      action: () => navigate('/friends'),
      color: 'var(--accent-green)',
      bgColor: '#F0FDF4'
    },
    {
      title: t('resume.createResume', 'Build Resume'),
      description: 'Create your professional resume',
      icon: '📄',
      action: () => navigate('/resume'),
      color: '#7C3AED',
      bgColor: '#FDF4FF'
    },
    {
      title: t('dashboard.upgradeAccount', 'Upgrade Plan'),
      description: 'Unlock premium features',
      icon: '⭐',
      action: () => navigate('/subscriptions'),
      color: '#EA580C',
      bgColor: '#FFF7ED'
    }
  ];

  useEffect(() => {
    dispatch(fetchPosts({ page: 1, limit: 5 }));
  }, [dispatch]);

  // Update stats when posts change
  useEffect(() => {
    if (posts) {
      setStats({
        posts: posts?.length || 0,
        friends: 0,
        likes: posts?.reduce((acc, post) => acc + (post.likes?.length || 0), 0) || 0,
        views: 0
      });
    }
  }, [posts]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <div style={{background: 'var(--light-gray)', minHeight: '100vh'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Welcome Section */}
        <div className="mb-xl">
          <div style={{background: 'linear-gradient(135deg, var(--primary-blue), var(--accent-green))', borderRadius: 'var(--radius-md)', padding: 'var(--space-xl)', color: 'var(--white)', marginBottom: 'var(--space-xl)'}}>
            <h1 className="text-h1" style={{marginBottom: 'var(--space-sm)', color: 'inherit'}}>
              {t('dashboard.welcome', 'Welcome')}, {user?.firstName || 'Student'}! 👋
            </h1>
            <p className="text-body-large" style={{opacity: 0.9, color: 'inherit'}}>
              Ready to connect, learn, and grow? Your campus network awaits.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Main Content */}
          <div style={{gridColumn: 'span 2'}} className="space-y-6">
            {/* Quick Actions Grid */}
            <div className="card">
              <h2 className="text-h3 mb-lg" style={{color: 'var(--dark-gray)'}}>
                {t('dashboard.quickActions', 'Quick Actions')}
              </h2>
              <div className="grid grid-cols-2 gap-md">
                {quickActions.map((action, index) => (
                  <div
                    key={index}
                    onClick={action.action}
                    className="card"
                    style={{
                      cursor: 'pointer',
                      borderColor: 'transparent',
                      background: action.bgColor,
                      transition: 'all var(--transition-standard)',
                      padding: 'var(--space-lg)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                  >
                    <div className="text-center">
                      <div style={{
                        fontSize: '2rem',
                        marginBottom: 'var(--space-sm)'
                      }}>
                        {action.icon}
                      </div>
                      <h3 className="text-h4" style={{color: action.color, marginBottom: 'var(--space-xs)'}}>
                        {action.title}
                      </h3>
                      <p className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                        {action.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <div className="flex justify-between items-center mb-lg">
                <h2 className="text-h3" style={{color: 'var(--dark-gray)'}}>
                  {t('dashboard.recentActivity', 'Recent Activity')}
                </h2>
                <button 
                  className="btn btn-text"
                  onClick={() => navigate('/posts')}
                >
                  View All
                </button>
              </div>

              {posts && posts.length > 0 ? (
                <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)'}}>
                  {posts.slice(0, 3).map((post, index) => (
                    <div 
                      key={post._id || index} 
                      style={{
                        padding: 'var(--space-lg)',
                        border: '1px solid var(--medium-gray)',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--white)'
                      }}
                    >
                      <div className="flex items-start gap-md">
                        <img
                          src={post.author?.avatar || '/default-avatar.png'}
                          alt={post.author?.firstName || 'User'}
                          style={{
                            width: '3rem',
                            height: '3rem',
                            borderRadius: '50%',
                            objectFit: 'cover'
                          }}
                        />
                        <div style={{flex: 1}}>
                          <div className="flex items-center gap-sm mb-sm">
                            <span className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                              {post.author?.firstName} {post.author?.lastName}
                            </span>
                            <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                              {formatDate(post.createdAt)}
                            </span>
                          </div>
                          <p className="text-body mb-sm" style={{color: 'var(--dark-gray)'}}>
                            {post.content}
                          </p>
                          <div className="flex gap-lg">
                            <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                              👍 {post.likes?.length || 0} likes
                            </span>
                            <span className="text-body-small" style={{color: 'var(--secondary-gray)'}}>
                              💬 {post.comments?.length || 0} comments
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: 'var(--space-3xl)',
                  color: 'var(--secondary-gray)'
                }}>
                  <div style={{fontSize: '3rem', marginBottom: 'var(--space-md)'}}>📝</div>
                  <h3 className="text-h4 mb-sm" style={{color: 'var(--secondary-gray)'}}>
                    No posts yet
                  </h3>
                  <p className="text-body mb-lg">
                    Start sharing your thoughts with the community
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/posts')}
                  >
                    Create Your First Post
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)'}}>
            {/* Profile Stats */}
            <div className="card">
              <h3 className="text-h4 mb-lg" style={{color: 'var(--dark-gray)'}}>
                {t('dashboard.yourStats', 'Your Stats')}
              </h3>
              <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
                {[
                  { label: 'Posts', value: stats.posts, icon: '📝' },
                  { label: 'Friends', value: stats.friends, icon: '👥' },
                  { label: 'Likes Received', value: stats.likes, icon: '👍' },
                  { label: 'Profile Views', value: stats.views, icon: '👀' }
                ].map((stat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-sm">
                      <span>{stat.icon}</span>
                      <span className="text-body" style={{color: 'var(--secondary-gray)'}}>
                        {stat.label}
                      </span>
                    </div>
                    <span className="text-h4" style={{color: 'var(--primary-blue)'}}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Plan */}
            <div className="card">
              <h3 className="text-h4 mb-lg" style={{color: 'var(--dark-gray)'}}>
                {t('subscriptions.currentPlan', 'Current Plan')}
              </h3>
              <div style={{textAlign: 'center'}}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: 'var(--space-xs) var(--space-md)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#F0FDF4',
                  color: 'var(--accent-green)',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: 'var(--space-md)'
                }}>
                  ✨ {t('subscriptions.freePlan', 'Free Plan')}
                </div>
                <p className="text-body-small mb-lg" style={{color: 'var(--secondary-gray)'}}>
                  Basic features included. Upgrade for more!
                </p>
                <button 
                  className="btn btn-primary"
                  style={{width: '100%'}}
                  onClick={() => navigate('/subscriptions')}
                >
                  {t('subscriptions.upgradePlan', 'Upgrade Plan')}
                </button>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="card">
              <h3 className="text-h4 mb-lg" style={{color: 'var(--dark-gray)'}}>
                💡 Quick Tips
              </h3>
              <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
                <div style={{
                  padding: 'var(--space-md)',
                  backgroundColor: '#FFF7ED',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid #EA580C'
                }}>
                  <p className="text-body-small" style={{color: 'var(--dark-gray)'}}>
                    Complete your profile to get more connection requests!
                  </p>
                </div>
                <div style={{
                  padding: 'var(--space-md)',
                  backgroundColor: '#EFF6FF',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid var(--primary-blue)'
                }}>
                  <p className="text-body-small" style={{color: 'var(--dark-gray)'}}>
                    Share your first post to engage with the community.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;