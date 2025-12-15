import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { fetchPosts, createPost, likePost, addComment, deletePost } from '../store/slices/postsSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CreatePostModal = ({ isOpen, onClose, onSubmit, loading }) => {
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const { t } = useTranslation();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('CreatePostModal: Form submitted');
    console.log('CreatePostModal: Content:', content);
    console.log('CreatePostModal: Image:', image);
    
    if (content.trim()) {
      const formData = new FormData();
      formData.append('text', content.trim());
      if (image) {
        formData.append('media', image);
      }
      
      console.log('CreatePostModal: Calling onSubmit with FormData');
      console.log('CreatePostModal: FormData text:', formData.get('text'));
      console.log('CreatePostModal: FormData media:', formData.get('media'));
      
      onSubmit(formData);
      setContent('');
      setImage(null);
      setImagePreview(null);
    } else {
      console.log('CreatePostModal: Content is empty, not submitting');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: 'var(--space-md)'
    }}>
      <div className="card" style={{
        width: '100%',
        maxWidth: '600px',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <div className="flex justify-between items-center mb-lg">
          <h2 className="text-h3" style={{color: 'var(--dark-gray)'}}>
            {t('posts.createPost', 'Create New Post')}
          </h2>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--secondary-gray)'
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group mb-lg">
            <label className="form-label">
              {t('posts.whatsOnYourMind', "What's on your mind?")}
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t('posts.shareYourThoughts', 'Share your thoughts, experiences, or ask questions...')}
              className="form-input"
              rows="4"
              style={{
                minHeight: '120px',
                resize: 'vertical'
              }}
              required
            />
            <div className="text-caption mt-xs" style={{color: 'var(--secondary-gray)'}}>
              {content.length}/500 characters
            </div>
          </div>

          {/* Image Upload */}
          <div className="form-group mb-lg">
            <label className="form-label">
              {t('posts.addImage', 'Add Image (Optional)')}
            </label>
            <div style={{
              border: '2px dashed var(--medium-gray)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-lg)',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'border-color var(--transition-fast)'
            }}
            onClick={() => document.getElementById('image-upload').click()}
            onMouseOver={(e) => e.target.style.borderColor = 'var(--primary-blue)'}
            onMouseOut={(e) => e.target.style.borderColor = 'var(--medium-gray)'}
            >
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{display: 'none'}}
              />
              {imagePreview ? (
                <div style={{position: 'relative'}}>
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    style={{
                      maxWidth: '100%',
                      maxHeight: '200px',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                    style={{
                      position: 'absolute',
                      top: 'var(--space-xs)',
                      right: 'var(--space-xs)',
                      background: 'var(--error)',
                      color: 'var(--white)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{fontSize: '2rem', marginBottom: 'var(--space-sm)'}}>📷</div>
                  <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
                    Click to upload an image
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-md">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              style={{flex: 1}}
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={!content.trim() || loading}
              className="btn btn-primary"
              style={{flex: 1}}
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)'}}>
                  <LoadingSpinner size="small" />
                  <span>Posting...</span>
                </div>
              ) : (
                t('posts.publishPost', 'Publish Post')
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PostCard = ({ post, user, onLike, onComment, onDelete, commentText, onCommentChange }) => {
  const { t } = useTranslation();
  const [showComments, setShowComments] = useState(false);
  const [isLiked, setIsLiked] = useState(post.likes?.includes(user?._id));

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike(post._id);
  };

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
    <div className="card" style={{marginBottom: 'var(--space-lg)'}}>
      {/* Post Header */}
      <div className="flex items-start justify-between mb-md">
        <div className="flex items-center gap-md">
          <img
            src={post.author?.avatar || '/default-avatar.png'}
            alt={post.author?.firstName}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
          <div>
            <h3 className="text-body" style={{fontWeight: '600', color: 'var(--dark-gray)', margin: 0}}>
              {post.author?.firstName} {post.author?.lastName}
            </h3>
            <p className="text-body-small" style={{color: 'var(--secondary-gray)', margin: 0}}>
              {formatDate(post.createdAt)}
            </p>
          </div>
        </div>
        
        {post.author?._id === user?._id && (
          <button
            onClick={() => onDelete(post._id)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--secondary-gray)',
              cursor: 'pointer',
              padding: 'var(--space-xs)'
            }}
          >
            🗑️
          </button>
        )}
      </div>

      {/* Post Content */}
      <div className="mb-md">
        <p className="text-body" style={{color: 'var(--dark-gray)', lineHeight: '1.6'}}>
          {post.content}
        </p>
        {post.image && (
          <img
            src={post.image}
            alt="Post content"
            style={{
              width: '100%',
              borderRadius: 'var(--radius-sm)',
              marginTop: 'var(--space-md)',
              maxHeight: '400px',
              objectFit: 'cover'
            }}
          />
        )}
      </div>

      {/* Post Actions */}
      <div className="flex items-center justify-between mb-md">
        <div className="flex gap-lg">
          <button
            onClick={handleLike}
            className="flex items-center gap-xs"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: isLiked ? 'var(--error)' : 'var(--secondary-gray)',
              padding: 'var(--space-xs) var(--space-sm)',
              borderRadius: 'var(--radius-sm)',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span>{isLiked ? '❤️' : '🤍'}</span>
            <span className="text-body-small">
              {post.likes?.length || 0} {t('posts.likes', 'likes')}
            </span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-xs"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--secondary-gray)',
              padding: 'var(--space-xs) var(--space-sm)',
              borderRadius: 'var(--radius-sm)',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span>💬</span>
            <span className="text-body-small">
              {post.comments?.length || 0} {t('posts.comments', 'comments')}
            </span>
          </button>

          <button
            className="flex items-center gap-xs"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--secondary-gray)',
              padding: 'var(--space-xs) var(--space-sm)',
              borderRadius: 'var(--radius-sm)',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span>📤</span>
            <span className="text-body-small">{t('posts.share', 'Share')}</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div style={{borderTop: '1px solid var(--medium-gray)', paddingTop: 'var(--space-md)'}}>
          {/* Add Comment */}
          <div className="flex gap-md mb-md">
            <img
              src={user?.avatar || '/default-avatar.png'}
              alt={user?.firstName}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
            <div style={{flex: 1}}>
              <div className="flex gap-sm">
                <input
                  type="text"
                  value={commentText || ''}
                  onChange={(e) => onCommentChange(post._id, e.target.value)}
                  placeholder={t('posts.writeComment', 'Write a comment...')}
                  className="form-input"
                  style={{flex: 1}}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      onComment(post._id);
                    }
                  }}
                />
                <button
                  onClick={() => onComment(post._id)}
                  className="btn btn-primary"
                  disabled={!commentText?.trim()}
                >
                  {t('posts.post', 'Post')}
                </button>
              </div>
            </div>
          </div>

          {/* Comments List */}
          {post.comments && post.comments.length > 0 && (
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-md)'}}>
              {post.comments.map((comment, index) => (
                <div key={comment._id || index} className="flex gap-md">
                  <img
                    src={comment.author?.avatar || '/default-avatar.png'}
                    alt={comment.author?.firstName}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{
                    flex: 1,
                    padding: 'var(--space-sm) var(--space-md)',
                    backgroundColor: 'var(--light-gray)',
                    borderRadius: 'var(--radius-sm)'
                  }}>
                    <div className="flex items-center gap-sm mb-xs">
                      <span className="text-body-small" style={{fontWeight: '600', color: 'var(--dark-gray)'}}>
                        {comment.author?.firstName} {comment.author?.lastName}
                      </span>
                      <span className="text-caption" style={{color: 'var(--secondary-gray)'}}>
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-body-small" style={{color: 'var(--dark-gray)', margin: 0}}>
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Posts = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { posts, loading, error } = useSelector((state) => state.posts);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [commentTexts, setCommentTexts] = useState({});
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchPosts({ page: 1, limit: 20 }));
  }, [dispatch]);

  const handleCreatePost = async (postData) => {
    console.log('handleCreatePost called with:', postData);
    setCreateLoading(true);
    try {
      console.log('Dispatching createPost action...');
      const result = await dispatch(createPost(postData));
      console.log('createPost result:', result);
      setShowCreateModal(false);
      // Refresh posts
      dispatch(fetchPosts({ page: 1, limit: 20 }));
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post: ' + error.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleLikePost = (postId) => {
    dispatch(likePost(postId));
  };

  const handleAddComment = (postId) => {
    const comment = commentTexts[postId];
    if (comment && comment.trim()) {
      dispatch(addComment({ postId, content: comment.trim() }));
      setCommentTexts(prev => ({ ...prev, [postId]: '' }));
    }
  };

  const handleCommentChange = (postId, value) => {
    setCommentTexts(prev => ({ ...prev, [postId]: value }));
  };

  const handleDeletePost = (postId) => {
    if (window.confirm(t('posts.confirmDelete', 'Are you sure you want to delete this post?'))) {
      dispatch(deletePost(postId));
    }
  };

  if (loading && !posts.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', background: 'var(--light-gray)'}}>
      <div className="container" style={{paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)'}}>
        {/* Header */}
        <div className="flex justify-between items-center mb-xl">
          <div>
            <h1 className="text-h1 mb-sm" style={{color: 'var(--dark-gray)'}}>
              {t('posts.communityPosts', 'Community Posts')}
            </h1>
            <p className="text-body" style={{color: 'var(--secondary-gray)'}}>
              Share your thoughts, experiences, and connect with fellow students
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            ✍️ {t('posts.createPost', 'Create Post')}
          </button>
        </div>

        {error && (
          <div style={{
            padding: 'var(--space-md)',
            marginBottom: 'var(--space-lg)',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--error)'
          }}>
            <p className="text-body-small">{error}</p>
          </div>
        )}

        {/* Posts Feed */}
        {posts && posts.length > 0 ? (
          <div>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                user={user}
                onLike={handleLikePost}
                onComment={handleAddComment}
                onDelete={handleDeletePost}
                commentText={commentTexts[post._id]}
                onCommentChange={handleCommentChange}
              />
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: 'var(--space-3xl)',
            color: 'var(--secondary-gray)'
          }}>
            <div style={{fontSize: '4rem', marginBottom: 'var(--space-lg)'}}>📝</div>
            <h2 className="text-h2 mb-md" style={{color: 'var(--secondary-gray)'}}>
              {t('posts.noPostsYet', 'No posts yet')}
            </h2>
            <p className="text-body mb-lg">
              Be the first to share something with the community!
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              {t('posts.createFirstPost', 'Create Your First Post')}
            </button>
          </div>
        )}

        {/* Create Post Modal */}
        <CreatePostModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreatePost}
          loading={createLoading}
        />
      </div>
    </div>
  );
};

export default Posts;