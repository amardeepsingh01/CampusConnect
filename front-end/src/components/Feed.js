import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 } from 'uuid';
import "./css/Feed.css";
import Comment from './Comment';

function Feed() {
  const user = JSON.parse(localStorage.getItem('user'));
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  const navigate = useNavigate();

  const [feed, setFeed] = useState([]);
  const [post, setPost] = useState({
    content: '',
    image: null,
    video: null,
    created_on: new Date(),
    user: user
  });

  const [imageUpload, setImageUpload] = useState([]);
  const [videoUpload, setVideoUpload] = useState([]);
  const [mediaPreview, setMediaPreview] = useState([]);

  const [likes, setLikes] = useState({});
  const [comments, setComments] = useState({});
  const [showComment, setShowComment] = useState({});

  const [comment, setComment] = useState({
    comment_content: '',
    post: null,
    user: user,
    created_on: new Date()
  });

  const [updatedPost, setUpdatedPost] = useState({
    post_id: '',
    content: '',
    image: '',
    video: '',
    created_on: new Date(),
    user: user
  });

  const loadFeed = useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:8081/feed");
      const sortedFeed = response.data.sort((a, b) => b.post_id - a.post_id);
      setFeed(sortedFeed);
    } catch (error) {
      console.error(error.response ? error.response.data : error);
    }
  }, []);

  const loadLikes = useCallback(async (postId) => {
    try {
      const response = await axios.get(`http://localhost:8081/likes/${postId}`);
      setLikes(prevLikes => ({ ...prevLikes, [postId]: response.data }));
    } catch (error) {
      console.error('Error loading likes:', error);
    }
  }, []);

  const loadComments = useCallback(async (postId) => {
    try {
      const response = await axios.get(`http://localhost:8081/comments/${postId}`);
      setComments(prevComments => ({ ...prevComments, [postId]: response.data }));
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/");
    } else {
      loadFeed();
    }
  }, [isLoggedIn, navigate, loadFeed]);

  useEffect(() => {
    feed.forEach(post => {
      loadLikes(post.post_id);
      loadComments(post.post_id);
    });
  }, [feed, loadLikes, loadComments]);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setImageUpload(files);
    previewFiles(files);
  };

  const handleVideoUpload = (e) => {
    const files = Array.from(e.target.files);
    setVideoUpload(files);
    previewFiles(files);
  };

  const previewFiles = (files) => {
    const previewArray = files.map(file => URL.createObjectURL(file));
    setMediaPreview(previewArray);
  };
  
  const handlePostCreation = (mediaURL) => {
    let newPost = { ...post, created_on: new Date() };
    if (imageUpload.length > 0 && mediaURL) {
      newPost.image = mediaURL;
      newPost.video = null;
    } else if (videoUpload.length > 0 && mediaURL) {
      newPost.video = mediaURL;
      newPost.image = null;
    }
  
    axios.post('http://localhost:8081/createpost', newPost)
      .then(() => {
        setPost({ ...post, content: '', image: null, video: null });
        setImageUpload([]);
        setVideoUpload([]);
        setMediaPreview([]);
        loadFeed();
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const uploadMedia = (files, type) => {
    if (files.length === 0) {
      handlePostCreation(null);
      return;
    }
  
    const file = files[0];
    const mediaRef = ref(storage, `${type}/${file.name + v4()}`);
    
    uploadBytes(mediaRef, file)
      .then(() => getDownloadURL(mediaRef))
      .then((url) => {
        handlePostCreation(url);
      })
      .catch((error) => console.error("Error uploading media: ", error));
  };
  
  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (imageUpload.length > 0) {
      uploadMedia(imageUpload, 'post-images');
    } else if (videoUpload.length > 0) {
      uploadMedia(videoUpload, 'post-videos');
    } else {
      handlePostCreation(null);
    }
  };

  const selectPostForEdit = (post) => {
    setUpdatedPost({
      post_id: post.post_id,
      content: post.content || '',
      image: post.image || '',
      video: post.video || '',
      created_on: post.created_on,
      user: post.user
    });
  };

  const handleUpdateChange = (e) => {
    setUpdatedPost({ ...updatedPost, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    axios.put("http://localhost:8081/updatepost", updatedPost)
      .then(() => {
        loadFeed();
      })
      .catch((error) => {
        console.error("Error updating post: ", error);
      });
  };

  const handleDeletePostClick = (postId) => {
    axios.delete(`http://localhost:8081/deletepost/${postId}`)
      .then(() => {
        loadFeed();
      })
      .catch(error => {
        console.error('Error deleting post:', error);
      });
  };

  const detectLinks = (content) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return content.replace(urlRegex, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  };

  const handleLike = (postId) => {
    axios.post('http://localhost:8081/like', { post: { post_id: postId }, user: user, created_on: new Date() })
      .then(() => loadLikes(postId))
      .catch(error => console.error('Error liking post:', error));
  };

  const handleUnlike = (postId) => {
    axios.delete(`http://localhost:8081/like/${user.user_id}/${postId}`)
      .then(() => loadLikes(postId))
      .catch(error => console.error('Error unliking post:', error));
  };

  const handleCommentChange = (e) => {
    setComment({ ...comment, [e.target.name]: e.target.value });
  };

  const handleCommentSubmit = (e, postId) => {
    e.preventDefault();
    axios.post('http://localhost:8081/comment', { ...comment, post: { post_id: postId }, created_on: new Date() })
      .then(() => {
        setComment({ ...comment, comment_content: '' });
        loadComments(postId);
      })
      .catch(error => console.error('Error creating comment:', error));
  };
  
  const toggleComments = (postId) => {
    setShowComment(prevShow => ({...prevShow, [postId]: !prevShow[postId]}));
  }

  return (
    <div className='feed-container'>
      <div className='create-post-container'>
        <form onSubmit={handlePostSubmit} className='post-form'>
          <div className='create-dp'>
            <img src={user.profile_picture || require('../assets/placeholder.png')} id='post-profile-picture' alt="profile" />
          </div>
          <div className='form-group'>
            <textarea className='form-control' placeholder="Create a new post!" name='content' value={post.content} onChange={(e) => setPost({ ...post, content: e.target.value })} rows='4' style={{'border': 'none'}} />
            <div className='media-preview'>
              {mediaPreview.map((preview, index) => (
                <div key={index}>
                  {videoUpload.length > 0 ? <video src={preview} width='300px' className='img-preview' controls /> : <img src={preview} width='300px' className='img-preview' alt="preview" />}
                </div>
              ))}
            </div>
            <div className='create-post-buttons'>
              <div className='file-input-buttons'>
                <div className='image-upload'>
                  <label htmlFor="image-file-input"><i className="fi fi-rs-graphic-style"></i></label>
                  <input type="file" id="image-file-input" accept="image/*" onChange={handleImageUpload} />
                </div>
                <div className="video-upload">
                  <label htmlFor="video-file-input"><i className="fi fi-rs-play-alt"></i></label>
                  <input type="file" id="video-file-input" accept="video/*" onChange={handleVideoUpload} />
                </div>
              </div>
              <button className='post-button' type='submit'>Create Post</button>
            </div>
          </div>
        </form>
      </div>

      <div className='view-post-container'>
        {feed.length === 0 ? (<p>No posts made yet! Begin by creating one now.</p>) : (
          feed.map((postItem) => (
            <div className='post-card' key={postItem.post_id}>
              <div className='post-user'>
                <div className='user-dp'>
                  <img src={postItem.user.profile_picture || require('../assets/placeholder.png')} id='post-profile-picture' alt="profile" />
                </div>
                <div className='user-content'>
                  <div className='user-details'>
                    <b>{postItem.user.first_name} {postItem.user.last_name}</b>
                    <Link to={`/profile/${postItem.user.username}`}>
                      <span>@{postItem.user.username}</span>
                    </Link>
                  </div>
                  <div className='post-content'>
                    {postItem.image && <img src={postItem.image} width='300px' alt="post" />}
                    {postItem.video && <video src={postItem.video} width='300px' controls />}
                    <p dangerouslySetInnerHTML={{ __html: detectLinks(postItem.content) }}></p>
                    <small>Posted on {new Date(postItem.created_on).toLocaleString()}</small>
                  </div>
                  <div className='post-actions'>
                    <div className='like-action'>
                      <button onClick={() => {
                        if (likes[postItem.post_id] && likes[postItem.post_id].find(like => like.user.user_id === user.user_id)) {
                          handleUnlike(postItem.post_id);
                        } else {
                          handleLike(postItem.post_id);
                        }
                      }}>
                        <i className={`fi fi-rr-heart ${likes[postItem.post_id] && likes[postItem.post_id].find(like => like.user.user_id === user.user_id) ? 'liked' : ''}`}></i>
                      </button>
                      <span>{likes[postItem.post_id] ? likes[postItem.post_id].length : 0}</span>
                    </div>
                    <div className='comment-action'>
                      <button onClick={() => toggleComments(postItem.post_id)}>
                        <i className="fi fi-rr-comment"></i>
                      </button>
                      <span>{comments[postItem.post_id] ? comments[postItem.post_id].length : 0}</span>
                    </div>
                  </div>
                  {showComment[postItem.post_id] && (
                    <div className="comment-section">
                      <form onSubmit={(e) => handleCommentSubmit(e, postItem.post_id)}>
                        <div className="comment-input">
                          <input type="text" name="comment_content" placeholder="Add a comment..." value={comment.comment_content} onChange={handleCommentChange} />
                          <button type="submit"><i className="fi fi-rr-paper-plane"></i></button>
                        </div>
                      </form>
                      <div className="comment-list">
                        {comments[postItem.post_id] && comments[postItem.post_id].map(c => (
                          <Comment key={c.comment_id} comment={c} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {(user.admin || user.user_id === postItem.user.user_id) &&
                <div className="btn-group dropright">
                  <button type="button" className='dropdown-btn' data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                    <i className="fi fi-rr-menu-dots"></i>
                  </button>
                  <div className="dropdown-menu">
                    <button className="dropdown-item" type="button" onClick={() => { handleDeletePostClick(postItem.post_id) }}>
                      <i className="fi fi-rr-trash"></i> <span className='delete-dropdown'>Delete</span>
                    </button>
                    <button className="dropdown-item" type="button" data-toggle="modal" data-target={`#exampleModal${postItem.post_id}`} onClick={() => selectPostForEdit(postItem)}>
                      <i className="fi fi-rr-edit"></i> <span className='edit-dropdown'>Edit</span>
                    </button>
                  </div>
                </div>
              }
              <div className="modal fade" id={`exampleModal${postItem.post_id}`} tabIndex="-1" role="dialog" aria-labelledby={`exampleModalLabel${postItem.post_id}`} aria-hidden="true">
                <div className="modal-dialog" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalLabel">Editing Post</h5>
                      <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                      </button>
                    </div>
                    <div className="modal-body">
                      <form onSubmit={handleUpdateSubmit}>
                        <input className='form-control' type='number' name='post_id' value={updatedPost.post_id} hidden readOnly />
                        <textarea className='form-control' name='content' onChange={handleUpdateChange} value={updatedPost.content} />
                        <input className='form-control' type='text' name='image' value={updatedPost.image} hidden readOnly />
                        <input className='form-control' type='text' name='video' value={updatedPost.video} hidden readOnly />
                        <div className='update-form-buttons'>
                          <button type="button" className="btn btn-outline-dark" data-dismiss="modal">Close</button>
                          <button type="submit" className="btn btn-outline-primary" data-dismiss="modal">Save Changes</button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Feed;