import { useLocation, useNavigate } from 'react-router-dom';
import './AuthForm.css';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || 'your email';

  return (
    <div className="auth-form" id="verify-email-card">
      <h1>Verify your email</h1>
      <p
        id="verify-email-message"
        style={{
          textAlign: 'center',
          lineHeight: '1.6',
          margin: '16px 0 24px',
          color: 'var(--color-ink)',
        }}
      >
        We have sent you a verification email to <strong>{email}</strong>. Please verify it and log in.
      </p>
      <button
        id="verify-login-btn"
        type="button"
        style={{ width: '100%', cursor: 'pointer' }}
        onClick={() => navigate('/login')}
      >
        Login
      </button>
    </div>
  );
}
