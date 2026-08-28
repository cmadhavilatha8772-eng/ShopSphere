import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, AlertTriangle, ShieldAlert } from 'lucide-react';
import './AuthForm.css';

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register, loginWithGoogle, membershipInfo } = useAuth();
  const navigate = useNavigate();

  const isFull = membershipInfo?.isFull || (membershipInfo?.memberCount >= (membershipInfo?.maxMembers || 100));
  const memberCount = membershipInfo?.memberCount ?? 0;
  const maxMembers = membershipInfo?.maxMembers ?? 100;
  const percentFilled = Math.min(100, Math.round((memberCount / maxMembers) * 100));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isFull) {
      setError('Registration is currently closed: ShopSphere has reached its limit of 100 members.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await register({ email: form.email, password: form.password, fullName: form.fullName });
      navigate('/verify-email', { state: { email: form.email } });
    } catch (err) {
      if (err.code === 'MEMBER_LIMIT_REACHED' || err.message?.includes('100 registered members') || err.message === 'MEMBER_LIMIT_REACHED') {
        setError('Registration limit reached: ShopSphere is currently capped at 100 members. New registrations are unavailable.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('User already exists. Please sign in instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please provide a valid email address');
      } else {
        setError(err.message || 'Could not create your account');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (isFull) {
      setError('Google Sign-up unavailable: ShopSphere has reached its maximum limit of 100 registered members.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      if (err.code === 'MEMBER_LIMIT_REACHED' || err.message?.includes('100 registered members')) {
        setError('Registration limit reached: ShopSphere has reached its maximum limit of 100 members. New registrations are unavailable.');
      } else if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError(err.message || 'Failed to sign up with Google');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form" id="register-form-container">
      <h1>Create your account</h1>

      {/* Live Membership Capacity Indicator */}
      <div className="membership-capacity-badge" id="membership-capacity-meter">
        <div className="membership-capacity-header">
          <span className="membership-capacity-label">
            <Users size={15} /> Members Registered
          </span>
          <span className="membership-count-tag" id="membership-count-display">
            {memberCount} / {maxMembers}
          </span>
        </div>
        <div className="membership-progress-track">
          <div
            className={`membership-progress-fill ${isFull ? 'full' : ''}`}
            style={{ width: `${percentFilled}%` }}
          />
        </div>
        <div className="membership-status-text">
          {isFull ? (
            <span style={{ color: '#ef4444', fontWeight: 600 }}>● Maximum Capacity Reached</span>
          ) : (
            <span>{maxMembers - memberCount} membership slots available</span>
          )}
        </div>
      </div>

      {/* Full capacity notification banner */}
      {isFull && (
        <div className="membership-limit-banner" id="membership-full-banner">
          <ShieldAlert className="banner-icon" size={24} />
          <div>
            <h3>Membership Limit Reached</h3>
            <p>
              ShopSphere currently has reached its maximum of <strong>{maxMembers} registered members</strong>.
              New registrations are temporarily closed. If you are already registered, please sign in.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} id="register-form">
        <label>
          Full name
          <input
            id="register-name-input"
            type="text"
            required
            disabled={isFull || submitting}
            placeholder="e.g. Madhavi Latha"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </label>
        <label>
          Email
          <input
            id="register-email-input"
            type="email"
            required
            disabled={isFull || submitting}
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Password
          <input
            id="register-password-input"
            type="password"
            required
            minLength={6}
            disabled={isFull || submitting}
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {error && <p className="auth-form__error" id="register-error-msg">{error}</p>}
        <button id="register-submit-btn" type="submit" disabled={isFull || submitting}>
          {isFull ? 'Membership Full (100/100)' : submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <div className="auth-form__divider">
        <span>or</span>
      </div>

      <button
        type="button"
        id="google-signup-btn"
        className="auth-form__google-btn"
        onClick={handleGoogleSignUp}
        disabled={isFull || submitting}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
          <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
        </svg>
        {isFull ? 'Google Sign-up Disabled (Full)' : 'Continue with Google'}
      </button>

      <p className="auth-form__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
