import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const fileInput = useRef(null);

  async function load() {
    try {
      const [postsResponse, suggestionsResponse] = await Promise.all([
        api.get('/posts/feed'),
        api.get('/users/suggestions')
      ]);
      setPosts(postsResponse.data);
      setSuggestions(suggestionsResponse.data);
      setError('');
    } catch {
      setError('Could not load feed. Is the backend running?');
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseImage(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG or WebP image.');
      if (fileInput.current) fileInput.current.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be 10 MB or smaller.');
      if (fileInput.current) fileInput.current.value = '';
      return;
    }

    setError('');
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImageFile(null);
    setPreview('');
    if (fileInput.current) fileInput.current.value = '';
  }

  async function create(event) {
    event.preventDefault();
    if (!content.trim()) {
      setError('Please enter something before publishing.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      let imageUrl = '';

      // Upload the selected file to Cloudinary through the Spring Boot backend.
      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        formData.append('folder', 'posts');
        const uploadResponse = await api.post('/media/upload', formData);
        imageUrl = uploadResponse.data.imageUrl;
        if (!imageUrl) throw new Error('The image upload did not return an image URL.');
      }

      // The existing posts endpoint accepts JSON containing content and imageUrl.
      await api.post('/posts', { content: content.trim(), imageUrl });
      setContent('');
      removeImage();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not publish your post. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function follow(id) {
    try {
      await api.post(`/users/${id}/follow`);
      setSuggestions(current => current.filter(person => person.id !== id));
    } catch {
      setError('Could not follow this user. Please try again.');
    }
  }

  return (
    <main className="layout">
      <section className="feed-col">
        <div className="welcome">
          <span className="eyebrow">YOUR COMMUNITY</span>
          <h1>Good to see you, {user?.username} ✨</h1>
          <p>Share an update with your community.</p>
        </div>

        <form className="composer card-soft" onSubmit={create}>
          <Avatar user={user} />
          <div className="compose-fields">
            <textarea
              value={content}
              onChange={event => setContent(event.target.value)}
              placeholder="What's happening today?"
              maxLength={3000}
              aria-label="Post text"
            />

            <input
              ref={fileInput}
              className="file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={event => chooseImage(event.target.files?.[0])}
              aria-label="Choose a post photo"
            />

            {preview && (
              <div className="upload-preview">
                <img src={preview} alt="Selected post preview" />
                <button
                  type="button"
                  className="remove-image"
                  onClick={removeImage}
                  aria-label="Remove selected photo"
                  title="Remove photo"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <div className="compose-bottom">
              <div className="compose-tools">
                <button
                  type="button"
                  className="image-pick"
                  onClick={() => fileInput.current?.click()}
                  disabled={busy}
                >
                  <ImagePlus size={18} /> Add photo
                </button>
                <small>{content.length}/3000</small>
              </div>
              <button className="primary" type="submit" disabled={busy}>
                {busy ? 'Uploading...' : 'Share post'}
              </button>
            </div>
          </div>
        </form>

        {error && <p className="error" role="alert">{error}</p>}
        {posts.length ? (
          posts.map(post => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="empty card-soft">No posts in your feed yet. Follow people or publish the first update.</div>
        )}
      </section>

      <aside className="sidebar card-soft">
        <h3>People to follow</h3>
        <p className="muted">Find your community</p>
        {suggestions.map(person => (
          <div className="suggestion" key={person.id}>
            <Avatar user={person} size="small" />
            <div className="suggestion-name">
              <b>@{person.username}</b>
              <small>{person.followers} followers</small>
            </div>
            <button className="follow" type="button" onClick={() => follow(person.id)}>Follow</button>
          </div>
        ))}
        {!suggestions.length && <small className="muted">You're all caught up.</small>}
      </aside>
    </main>
  );
}
