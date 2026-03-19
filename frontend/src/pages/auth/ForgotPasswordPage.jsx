import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { forgotPassword } from '../../api/auth';
import ErrorMessage from '../../components/ErrorMessage';
import styles from './AuthPages.module.css';

export default function ForgotPasswordPage() {
  const { isAuthenticated, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      // Always show success to not reveal account existence
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Forgot password</h1>

        {sent ? (
          <>
            <p className={styles.subtitle}>
              If an account exists with this email address you will receive a password reset link shortly.
            </p>
            <Link to="/login" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <p className={styles.subtitle}>Enter your email and we'll send you a reset link.</p>
            <ErrorMessage error={error} />
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send reset link'}
              </button>
            </form>
            <div className={styles.links}>
              <Link to="/login">Back to sign in</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
