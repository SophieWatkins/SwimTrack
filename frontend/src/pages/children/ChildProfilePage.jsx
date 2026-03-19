import { useParams, Link } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatDayOfWeek, formatTime, formatDate } from '../../utils/formatters';
import styles from './ChildPages.module.css';

export default function ChildProfilePage() {
  const { childId } = useParams();
  const { data: child, loading, error } = useApi(`/children/${childId}`);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!child) return null;

  const level = child.current_level;
  const enrolment = child.current_enrolment;

  return (
    <div>
      <Link to="/" className="back-link">&larr; Dashboard</Link>

      <div className={`card ${styles.profile}`}>
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            {child.first_name?.[0]}{child.last_name?.[0]}
          </div>
          <div>
            <h1 className={styles.childName}>{child.first_name} {child.last_name}</h1>
            <p className={styles.childMeta}>Age {child.age} &middot; DOB: {formatDate(child.date_of_birth)}</p>
          </div>
        </div>

        {level && (
          <div className={styles.levelInfo}>
            <span className="badge badge-info">Level {level.level_number}: {level.level_name}</span>
            {level.description && <p className={styles.levelDesc}>{level.description}</p>}
          </div>
        )}

        {enrolment && (
          <div className={styles.enrolmentInfo}>
            <h3>Current Enrolment</h3>
            <div className={styles.infoGrid}>
              <div>
                <span className={styles.label}>Class</span>
                <span>{formatDayOfWeek(enrolment.class?.day_of_week)} at {formatTime(enrolment.class?.start_time)}</span>
              </div>
              {enrolment.class?.instructor && (
                <div>
                  <span className={styles.label}>Instructor</span>
                  <span>{enrolment.class.instructor.display_name}</span>
                </div>
              )}
              <div>
                <span className={styles.label}>Term</span>
                <span>{enrolment.term?.term_name}</span>
              </div>
              {enrolment.term?.current_lesson_number && (
                <div>
                  <span className={styles.label}>Progress</span>
                  <span>Lesson {enrolment.term.current_lesson_number} of {enrolment.term.total_lessons || 10}</span>
                </div>
              )}
              <div>
                <span className={styles.label}>Payment</span>
                {enrolment.payment_status === 'completed' ? (
                  <span className="badge badge-success">Paid</span>
                ) : (
                  <span className="badge badge-warning">Outstanding</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <Link to={`/children/${childId}/assessments`} className={`card ${styles.actionCard}`}>
          <span className={styles.actionTitle}>Assessments</span>
          <span className={styles.actionArrow}>&rarr;</span>
        </Link>
        <Link to={`/children/${childId}/badges`} className={`card ${styles.actionCard}`}>
          <span className={styles.actionTitle}>Badges</span>
          <span className={styles.actionArrow}>&rarr;</span>
        </Link>
        {enrolment?.term && (
          <>
            <Link to={`/children/${childId}/reports/term/${enrolment.term.term_id}`} className={`card ${styles.actionCard}`}>
              <span className={styles.actionTitle}>Term Report</span>
              <span className={styles.actionArrow}>&rarr;</span>
            </Link>
            <Link to={`/children/${childId}/reports/mid-term/${enrolment.term.term_id}`} className={`card ${styles.actionCard}`}>
              <span className={styles.actionTitle}>Mid-Term Report</span>
              <span className={styles.actionArrow}>&rarr;</span>
            </Link>
          </>
        )}
        {!enrolment && (
          <Link to={`/classes/preferences/${childId}`} className={`card ${styles.actionCard}`}>
            <span className={styles.actionTitle}>Choose Class Preferences</span>
            <span className={styles.actionArrow}>&rarr;</span>
          </Link>
        )}
        {enrolment?.payment_status !== 'completed' && enrolment?.enrolment_id && (
          <Link to={`/payments/pay/${enrolment.enrolment_id}`} className={`card ${styles.actionCard}`}>
            <span className={styles.actionTitle}>Make Payment</span>
            <span className={styles.actionArrow}>&rarr;</span>
          </Link>
        )}
        <Link to={`/children/${childId}/edit`} className={`card ${styles.actionCard}`}>
          <span className={styles.actionTitle}>Edit Details</span>
          <span className={styles.actionArrow}>&rarr;</span>
        </Link>
      </div>
    </div>
  );
}
