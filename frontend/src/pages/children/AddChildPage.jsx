import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createChild } from '../../api/children';
import { calculateAge } from '../../utils/formatters';
import { MIN_CHILD_AGE, MAX_CHILD_AGE } from '../../utils/constants';
import ErrorMessage from '../../components/ErrorMessage';
import styles from './ChildPages.module.css';

export default function AddChildPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ first_name: '', last_name: '', date_of_birth: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.date_of_birth) {
      const age = calculateAge(form.date_of_birth);
      if (age < MIN_CHILD_AGE) {
        setError({ message: `Children must be at least ${MIN_CHILD_AGE} years old to join the programme.` });
        return;
      }
      if (age > MAX_CHILD_AGE) {
        setError({ message: `Children must be aged ${MAX_CHILD_AGE} or under to join the programme.` });
        return;
      }
    }

    setSubmitting(true);
    try {
      await createChild(form);
      navigate('/');
    } catch (err) {
      const code = err.errors?.[0]?.code;
      if (code === 'MAXIMUM_CHILDREN_REACHED') {
        setError({ message: 'You have reached the maximum of 6 children per account.' });
      } else {
        setError(err);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link to="/" className="back-link">&larr; Dashboard</Link>

      <div className="page-header">
        <h1>Add a child</h1>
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
          <label htmlFor="date_of_birth">Date of birth</label>
          <input id="date_of_birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} required />
          <p className="field-error" style={{ color: 'var(--color-text-tertiary)', marginTop: 4, fontSize: '0.813rem' }}>
            Children must be aged {MIN_CHILD_AGE}&#8211;{MAX_CHILD_AGE}
          </p>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add child'}
        </button>
      </form>
    </div>
  );
}
