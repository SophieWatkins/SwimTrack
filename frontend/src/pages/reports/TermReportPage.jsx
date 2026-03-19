import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getTermReport } from '../../api/reports';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import { PROGRESS_RATING_LABELS } from '../../utils/constants';
import styles from './ReportPages.module.css';

export default function TermReportPage() {
  const { childId, termId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getTermReport(childId, termId)
      .then(({ data }) => setReport(data))
      .catch((err) => {
        if (err.status === 404) setNotFound(true);
        else setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [childId, termId]);

  if (loading) return <LoadingSpinner />;

  if (notFound) {
    return (
      <div>
        <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>
        <div className="page-header">
          <h1>Term Report</h1>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>Term report not yet available.</p>
        </div>
      </div>
    );
  }

  const isPassed = report?.result === 'passed';

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Term Report</h1>
      </div>

      <div className="card">
        <div className={styles.result}>
          <span className={`badge ${isPassed ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.875rem', padding: '4px 12px' }}>
            {isPassed ? 'Passed' : 'Not Passed'}
          </span>
        </div>

        {report?.overall_progress_rating && (
          <div className={styles.field}>
            <span className={styles.label}>Overall Progress</span>
            <span>{PROGRESS_RATING_LABELS[report.overall_progress_rating] || report.overall_progress_rating}</span>
          </div>
        )}

        {report?.focus_area_1 && (
          <div className={styles.field}>
            <span className={styles.label}>Focus Area</span>
            <span>{report.focus_area_1}</span>
          </div>
        )}

        {report?.focus_area_2 && (
          <div className={styles.field}>
            <span className={styles.label}>Focus Area</span>
            <span>{report.focus_area_2}</span>
          </div>
        )}

        {report?.instructor_comment && (
          <div className={styles.comment}>
            <span className={styles.label}>Instructor Comment</span>
            <p>{report.instructor_comment}</p>
          </div>
        )}

        <div className={styles.footer}>
          {report?.instructor_name && <span>By {report.instructor_name}</span>}
          {report?.submitted_at && <span>{formatDate(report.submitted_at)}</span>}
        </div>
      </div>
    </div>
  );
}
