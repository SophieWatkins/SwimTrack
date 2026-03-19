import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { changePassword } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { PASSWORD_REQUIREMENTS } from '../../utils/constants';
import ErrorMessage from '../../components/ErrorMessage';
import styles from './AccountPages.module.css';

export default function ChangePasswordPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.new_password !== form.new_password_confirmation) {
      setError({ message: 'New passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(form);
      await logout();
      navigate('/login');
    } catch (err) {
      const code = err.errors?.[0]?.code;
      if (code === 'INVALID_CREDENTIALS') {
        setError({ message: 'Current password is incorrect.' });
      } else {
        setError(err);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link to="/account" className="back-link">&larr; Account</Link>

      <div className="page-header">
        <h1>Change Password</h1>
      </div>

      <ErrorMessage error={error} />

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="current_password">Current password</label>
          <input id="current_password" name="current_password" type="password" value={form.current_password} onChange={handleChange} required autoComplete="current-password" />
        </div>

        <div className="form-group">
          <label htmlFor="new_password">New password</label>
          <input id="new_password" name="new_password" type="password" value={form.new_password} onChange={handleChange} required autoComplete="new-password" />
          {form.new_password && (
            <ul className={styles.requirements}>
              {PASSWORD_REQUIREMENTS.map((req, i) => (
                <li key={i} className={req.test(form.new_password) ? styles.met : styles.unmet}>
                  {req.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="new_password_confirmation">Confirm new password</label>
          <input id="new_password_confirmation" name="new_password_confirmation" type="password" value={form.new_password_confirmation} onChange={handleChange} required autoComplete="new-password" />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Changing...' : 'Change password'}
        </button>
      </form>
    </div>
  );
}
