import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getChild } from '../../api/children';
import { listClasses } from '../../api/classes';
import { listTerms } from '../../api/terms';
import { submitPreferences } from '../../api/slotPreferences';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatDayOfWeek, formatTime } from '../../utils/formatters';
import styles from './ClassPages.module.css';

export default function SlotPreferencesPage() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [classes, setClasses] = useState([]);
  const [termId, setTermId] = useState('');
  const [terms, setTerms] = useState([]);
  const [choices, setChoices] = useState({ first: '', second: '', third: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [{ data: childData }, { data: termsData }] = await Promise.all([
          getChild(childId),
          listTerms(),
        ]);
        setChild(childData);
        setTerms(termsData || []);

        const active = termsData?.find((t) => t.is_current) || termsData?.[0];
        if (active) setTermId(active.term_id || active.id);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [childId]);

  useEffect(() => {
    if (!termId || !child?.current_level) return;
    const levelId = child.current_level.level_id;
    listClasses({ term_id: termId, level_id: levelId })
      .then(({ data }) => setClasses(data || []))
      .catch(() => {});
  }, [termId, child]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { data } = await submitPreferences({
        child_id: childId,
        term_id: termId,
        first_choice_class_id: choices.first,
        second_choice_class_id: choices.second,
        third_choice_class_id: choices.third,
      });
      setResult(data);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (result) {
    const isAllocated = result.allocation_result !== 'waiting_list';
    return (
      <div>
        <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>
        <div className="page-header">
          <h1>{isAllocated ? 'Class Allocated' : 'Waiting List'}</h1>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          {isAllocated ? (
            <>
              <p style={{ marginBottom: 8 }}>
                {child?.first_name} has been allocated their <strong>{result.allocation_result?.replace('_', ' ')}</strong>.
              </p>
              {result.allocated_class && (
                <p>
                  {formatDayOfWeek(result.allocated_class.day_of_week)} at {formatTime(result.allocated_class.start_time)}
                </p>
              )}
              {result.enrolment_id && (
                <Link to={`/payments/pay/${result.enrolment_id}`} className="btn btn-primary" style={{ marginTop: 16 }}>
                  Make Payment
                </Link>
              )}
            </>
          ) : (
            <>
              <p style={{ marginBottom: 8 }}>
                All choices are currently full. {child?.first_name} has been added to the waiting list.
              </p>
              {result.waiting_list && (
                <p>Position: #{result.waiting_list.position}</p>
              )}
            </>
          )}
          <Link to={`/children/${childId}`} className="btn btn-secondary" style={{ marginTop: 12 }}>
            Back to profile
          </Link>
        </div>
      </div>
    );
  }

  const selected = new Set([choices.first, choices.second, choices.third].filter(Boolean));

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Choose Class Preferences</h1>
        <p>
          {child?.first_name}
          {child?.current_level && ` \u2014 Level ${child.current_level.level_number}: ${child.current_level.level_name}`}
        </p>
      </div>

      <ErrorMessage error={error} />

      {terms.length > 1 && (
        <div className="form-group">
          <label>Term</label>
          <select value={termId} onChange={(e) => setTermId(e.target.value)}>
            {terms.map((t) => (
              <option key={t.term_id || t.id} value={t.term_id || t.id}>{t.term_name}</option>
            ))}
          </select>
        </div>
      )}

      {classes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 24, color: 'var(--color-text-secondary)' }}>
          No classes available for this level and term.
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {['first', 'second', 'third'].map((rank, i) => (
            <div className="form-group" key={rank}>
              <label>{['1st', '2nd', '3rd'][i]} choice</label>
              <select
                value={choices[rank]}
                onChange={(e) => setChoices((prev) => ({ ...prev, [rank]: e.target.value }))}
                required
              >
                <option value="">Select a class...</option>
                {classes.map((cls) => {
                  const id = cls.class_id || cls.id;
                  const isSelectedElsewhere = selected.has(id) && choices[rank] !== id;
                  return (
                    <option key={id} value={id} disabled={isSelectedElsewhere}>
                      {formatDayOfWeek(cls.day_of_week)} {formatTime(cls.start_time)} — {cls.spaces_available} spaces ({cls.instructor?.display_name})
                    </option>
                  );
                })}
              </select>
            </div>
          ))}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || !choices.first || !choices.second || !choices.third}
          >
            {submitting ? 'Submitting...' : 'Submit preferences'}
          </button>
        </form>
      )}
    </div>
  );
}
