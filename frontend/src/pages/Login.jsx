import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sendEmailVerification } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck } from 'lucide-react';
import './AuthForm.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, loginAsDemoAdmin, loginAsDemoCustomer, loginWithGoogle, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const userCredential = await login(form);
      if (userCredential?.user && !userCredential.user.emailVerified) {
        try {
          await sendEmailVerification(userCredential.user);
        } catch {
          // ignore rate limit on verification email resend
        }
        await logout();
        navigate('/verify-email', { state: { email: form.email } });
        return;
      }
      navigate('/');
    } catch (err) {
      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-email'
      ) {
        setError('Email or password is incorrect');
      } else {
        setError(err.message || 'Could not sign in');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAdmin = () => {
    loginAsDemoAdmin();
    navigate('/admin');
  };

  const handleDemoCustomer = () => {
    loginAsDemoCustomer();
    navigate('/');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      if (err.code === 'MEMBER_LIMIT_REACHED' || err.message?.includes('100 registered members')) {
        setError('Membership limit reached: ShopSphere is currently capped at 100 members. New Google registrations are unavailable.');
      } else if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError(err.message || 'Failed to sign in with Google');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form" id="login-form-container">
      <h1>Sign in to ShopSphere</h1>

      {/* Demo one-click buttons */}
      <div className="demo-accounts-box">
        <span className="demo-accounts-title">Quick Demo Sign In:</span>
        <div className="demo-btn-group">
          <button
            type="button"
            className="demo-btn demo-btn--admin"
            onClick={handleDemoAdmin}
            id="demo-admin-btn"
          >
            <ShieldCheck size={16} /> Admin Portal
          </button>
          <button
            type="button"
            className="demo-btn demo-btn--customer"
            onClick={handleDemoCustomer}
            id="demo-customer-btn"
          >
            <UserCheck size={16} /> Customer
          </button>
        </div>
      </div>

      <div className="auth-form__divider">
        <span>or sign in with email</span>
      </div>

      <form onSubmit={handleSubmit} id="login-form">
        <label>
          Email address
          <input
            id="login-email-input"
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Password
          <input
            id="login-password-input"
            type="password"
            required
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {error && <p className="auth-form__error" id="login-error-msg">{error}</p>}
        <button id="login-submit-btn" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="auth-form__divider">
        <span>or continue with</span>
      </div>

      <button
        type="button"
        id="google-signin-btn"
        className="auth-form__google-btn"
        onClick={handleGoogleSignIn}
        disabled={submitting}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
          <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
        </svg>
        Continue with Google
      </button>

      <p className="auth-form__switch">
        New to ShopSphere? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
