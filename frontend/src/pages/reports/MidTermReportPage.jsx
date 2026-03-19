import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getMidTermReport } from '../../api/reports';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import styles from './ReportPages.module.css';

export default function MidTermReportPage() {
  const { childId, termId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getMidTermReport(childId, termId)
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
          <h1>Mid-Term Report</h1>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>Mid-term report not yet available.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Mid-Term Report</h1>
      </div>

      <div className="card">
        <div className={styles.field}>
          <span className={styles.label}>Level Up Recommended</span>
          <span className={`badge ${report?.level_up_recommended ? 'badge-success' : 'badge-info'}`}>
            {report?.level_up_recommended ? 'Yes' : 'No'}
          </span>
        </div>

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
