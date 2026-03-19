import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { register } from '../../api/auth';
import { PASSWORD_REQUIREMENTS } from '../../utils/constants';
import ErrorMessage from '../../components/ErrorMessage';
import styles from './AuthPages.module.css';

export default function RegisterPage() {
  const { isAuthenticated, loading } = useAuth();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    password: '',
    password_confirmation: '',
    terms_accepted: false,
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.password !== form.password_confirmation) {
      setError({ message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      setSuccess(true);
    } catch (err) {
      const code = err.errors?.[0]?.code;
      if (code === 'EMAIL_ALREADY_EXISTS') {
        setError({ message: 'An account with this email address already exists.' });
      } else {
        setError(err);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Account created</h1>
          <p className={styles.subtitle}>
            Please check your email to verify your account, then sign in.
          </p>
          <Link to="/login" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create account</h1>
        <p className={styles.subtitle}>Register for SwimTrack</p>

        <ErrorMessage error={error} />

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label htmlFor="first_name">First name</label>
              <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} required maxLength={50} />
            </div>
            <div className="form-group">
              <label htmlFor="last_name">Last name</label>
              <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} required maxLength={50} />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          </div>

          <div className="form-group">
            <label htmlFor="phone_number">Phone number</label>
            <input id="phone_number" name="phone_number" type="tel" value={form.phone_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required autoComplete="new-password" />
            {form.password && (
              <ul className={styles.requirements}>
                {PASSWORD_REQUIREMENTS.map((req, i) => (
                  <li key={i} className={req.test(form.password) ? styles.met : styles.unmet}>
                    {req.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password_confirmation">Confirm password</label>
            <input id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} required autoComplete="new-password" />
          </div>

          <div className="form-group">
            <label className={styles.checkboxLabel}>
              <input type="checkbox" name="terms_accepted" checked={form.terms_accepted} onChange={handleChange} />
              I accept the terms and conditions
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting || !form.terms_accepted}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className={styles.links}>
          <Link to="/login">Already have an account? Sign in</Link>
        </div>
      </div>
    </div>
  );
}
