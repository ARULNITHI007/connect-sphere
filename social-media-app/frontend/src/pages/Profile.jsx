
import { useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import { Camera, X, Users } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [stats, setStats] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Followers and following states
  const [connections, setConnections] = useState([]);
  const [connectionType, setConnectionType] = useState('');
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionsError, setConnectionsError] = useState('');

  const fileInput = useRef(null);

  useEffect(() => {
    api.get('/users/me')
        .then(r => {
          setBio(r.data.bio || '');
          setAvatarUrl(r.data.avatarUrl || '');
          setStats(r.data);
          updateUser(r.data);
        })
        .catch(() => {
          setMessage('Could not load profile.');
        });
  }, []);

  // Load followers or following list
  async function showConnections(type) {
    setConnectionType(type);
    setConnections([]);
    setConnectionsError('');
    setConnectionsLoading(true);

    try {
      const response = await api.get(`/users/me/${type}`);
      setConnections(response.data);
    } catch (error) {
      setConnectionsError(
          error.response?.data?.message ||
          'Could not load the people list.'
      );
    } finally {
      setConnectionsLoading(false);
    }
  }

  function closeConnections() {
    setConnectionType('');
    setConnections([]);
    setConnectionsError('');
  }

  async function chooseImage(file) {
    if (!file) return;

    setMessage('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Choose a JPG, PNG or WebP image.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('Image must be 10 MB or smaller.');
      return;
    }

    setBusy(true);

    try {
      const data = new FormData();
      data.append('file', file);
      data.append('folder', 'profile');

      const response = await api.post('/media/upload', data);

      setAvatarUrl(response.data.imageUrl);
      setMessage(
          'Photo uploaded. Click Save changes to apply it to your profile.'
      );
    } catch (error) {
      setMessage(
          error.response?.data?.message || 'Photo upload failed.'
      );
    } finally {
      setBusy(false);

      if (fileInput.current) {
        fileInput.current.value = '';
      }
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);

    try {
      const response = await api.put('/users/me', {
        bio,
        avatarUrl
      });

      setStats(response.data);
      updateUser(response.data);
      setMessage('Profile updated successfully.');
    } catch {
      setMessage('Could not save your profile.');
    } finally {
      setBusy(false);
    }
  }

  return (
      <main className="narrow">

        {/* Profile header */}
        <div className="profile-head card-soft">

          <div className="profile-avatar-wrap">
            <Avatar
                user={{ ...user, avatarUrl }}
                size="xl"
            />

            <button
                type="button"
                className="camera-button"
                onClick={() => fileInput.current?.click()}
                title="Upload profile photo"
            >
              <Camera size={17} />
            </button>

            <input
                ref={fileInput}
                className="file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={e => chooseImage(e.target.files?.[0])}
            />
          </div>

          <h1>@{user?.username}</h1>
          <p className="muted">{user?.email}</p>

          {/* Clickable follower counts */}
          <div className="stats">

            <button
                type="button"
                className="connection-stat"
                onClick={() => showConnections('followers')}
            >
              <b>{stats.followers || 0}</b>
              <span>Followers</span>
            </button>

            <button
                type="button"
                className="connection-stat"
                onClick={() => showConnections('following')}
            >
              <b>{stats.following || 0}</b>
              <span>Following</span>
            </button>

          </div>
        </div>

        {/* Followers / Following list */}
        {connectionType && (
            <section className="card-soft connections-panel">

              <div className="connections-heading">

                <div>
                  <h3>
                    {connectionType === 'followers'
                        ? 'People following you'
                        : 'People you follow'}
                  </h3>

                  <p className="muted">
                    {connections.length} people
                  </p>
                </div>

                <button
                    type="button"
                    className="connections-close"
                    onClick={closeConnections}
                    aria-label="Close people list"
                >
                  <X size={20} />
                </button>

              </div>

              {connectionsLoading && (
                  <p className="muted">Loading people...</p>
              )}

              {connectionsError && (
                  <p className="error">{connectionsError}</p>
              )}

              {!connectionsLoading &&
                  !connectionsError &&
                  connections.length === 0 && (
                      <div className="connections-empty">
                        <Users size={28} />
                        <p>No people found.</p>
                      </div>
                  )}

              {!connectionsLoading &&
                  !connectionsError &&
                  connections.map(person => (
                      <div className="connection-person" key={person.id}>

                        <Avatar user={person} />

                        <div className="connection-person-info">
                          <b>@{person.username}</b>

                          <p className="muted">
                            {person.bio || 'New to Connect'}
                          </p>
                        </div>

                      </div>
                  ))}

            </section>
        )}

        {/* Edit profile */}
        <form
            className="card-soft profile-form"
            onSubmit={save}
        >
          <h3>Edit profile</h3>

          <label>Bio</label>

          <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              maxLength="500"
          />

          <p className="muted upload-help">
            Upload JPG, PNG or WebP, up to 10 MB.
          </p>

          {message && (
              <p
                  className={
                    message.includes('failed') ||
                    message.includes('Could not') ||
                    message.includes('Choose') ||
                    message.includes('10 MB')
                        ? 'error'
                        : 'success'
                  }
              >
                {message}
              </p>
          )}

          <button className="primary" disabled={busy}>
            {busy ? 'Please wait...' : 'Save changes'}
          </button>

        </form>

      </main>
  );
}
