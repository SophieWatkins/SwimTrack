import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getChild, updateChild } from '../../api/children';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './ChildPages.module.css';

export default function EditChildPage() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ first_name: '', last_name: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getChild(childId)
      .then(({ data }) => {
        setForm({ first_name: data.first_name, last_name: data.last_name });
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [childId]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await updateChild(childId, form);
      navigate(`/children/${childId}`);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Edit child</h1>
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

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
