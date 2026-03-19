import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listClasses } from '../../api/classes';
import { listTerms } from '../../api/terms';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import { formatDayOfWeek, formatTime } from '../../utils/formatters';
import { DAYS_OF_WEEK, TOTAL_LEVELS, LEVEL_NAMES } from '../../utils/constants';
import styles from './ClassPages.module.css';

export default function ClassBrowserPage() {
  const [classes, setClasses] = useState([]);
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ term_id: '', level_id: '', day_of_week: '' });

  useEffect(() => {
    listTerms()
      .then(({ data }) => {
        setTerms(data || []);
        const active = data?.find((t) => t.is_current) || data?.[0];
        if (active) {
          setFilters((prev) => ({ ...prev, term_id: active.term_id || active.id }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!filters.term_id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    listClasses(filters)
      .then(({ data }) => setClasses(data || []))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div>
      <div className="page-header">
        <h1>Classes</h1>
        <p>Browse available classes</p>
      </div>

      <div className={styles.filters}>
        <select value={filters.term_id} onChange={(e) => handleFilter('term_id', e.target.value)}>
          <option value="">All terms</option>
          {terms.map((t) => (
            <option key={t.term_id || t.id} value={t.term_id || t.id}>{t.term_name}</option>
          ))}
        </select>

        <select value={filters.level_id} onChange={(e) => handleFilter('level_id', e.target.value)}>
          <option value="">All levels</option>
          {Array.from({ length: TOTAL_LEVELS }, (_, i) => (
            <option key={i + 1} value={i + 1}>Level {i + 1}: {LEVEL_NAMES[i]}</option>
          ))}
        </select>

        <select value={filters.day_of_week} onChange={(e) => handleFilter('day_of_week', e.target.value)}>
          <option value="">All days</option>
          {DAYS_OF_WEEK.map((d) => (
            <option key={d} value={d}>{formatDayOfWeek(d)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage error={error} />
      ) : classes.length === 0 ? (
        <EmptyState title="No classes found" subtitle="Try adjusting the filters." />
      ) : (
        <div className={styles.list}>
          {classes.map((cls) => {
            const id = cls.class_id || cls.id;
            const full = cls.spaces_available <= 0;
            return (
              <div key={id} className={`card ${styles.classCard}`}>
                <div className={styles.classHeader}>
                  <div>
                    <span className={styles.className}>
                      {formatDayOfWeek(cls.day_of_week)} at {formatTime(cls.start_time)}
                    </span>
                    <span className={styles.classMeta}>
                      Level {cls.level?.level_number}: {cls.level?.level_name}
                    </span>
                  </div>
                  {full ? (
                    <span className="badge badge-error">Full</span>
                  ) : (
                    <span className="badge badge-success">{cls.spaces_available} spaces</span>
                  )}
                </div>
                <div className={styles.classDetails}>
                  {cls.instructor?.display_name && (
                    <span>Instructor: {cls.instructor.display_name}</span>
                  )}
                  <span>{cls.duration_minutes || 30} min</span>
                  <span>{cls.current_enrolment || 0}/{cls.max_capacity || 10} enrolled</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
