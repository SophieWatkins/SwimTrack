import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProfile, updateProfile } from '../../api/parents';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export default function EditProfilePage() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    push_notifications_enabled: true,
    email_notifications_enabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getProfile()
      .then(({ data }) => {
        setForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          phone_number: data.phone_number || '',
          push_notifications_enabled: data.push_notifications_enabled ?? true,
          email_notifications_enabled: data.email_notifications_enabled ?? true,
        });
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { data } = await updateProfile(form);
      updateUser(data);
      navigate('/account');
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <Link to="/account" className="back-link">&larr; Account</Link>

      <div className="page-header">
        <h1>Edit Profile</h1>
      </div>

      <ErrorMessage error={error} />

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="first_name">First name</label>
          <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} required maxLength={50} />
        </div>

        <div className="form-group">
          <label htmlFor="last_name">Last name</label>
          <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} required maxLength={50} />
        </div>

        <div className="form-group">
          <label htmlFor="phone_number">Phone number</label>
          <input id="phone_number" name="phone_number" type="tel" value={form.phone_number} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" name="push_notifications_enabled" checked={form.push_notifications_enabled} onChange={handleChange} style={{ width: 'auto' }} />
            Push notifications
          </label>
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" name="email_notifications_enabled" checked={form.email_notifications_enabled} onChange={handleChange} style={{ width: 'auto' }} />
            Email notifications
          </label>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
