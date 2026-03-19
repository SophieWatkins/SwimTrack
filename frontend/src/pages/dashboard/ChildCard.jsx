import { Link } from 'react-router-dom';
import { formatDayOfWeek, formatTime } from '../../utils/formatters';
import styles from './ChildCard.module.css';

export default function ChildCard({ child }) {
  const id = child.child_id || child.id;
  const level = child.current_level;
  const enrolment = child.current_enrolment;

  return (
    <Link to={`/children/${id}`} className={`card ${styles.card}`}>
      <div className={styles.header}>
        <div className={styles.avatar}>
          {child.first_name?.[0]}{child.last_name?.[0]}
        </div>
        <div className={styles.info}>
          <h3 className={styles.name}>{child.first_name} {child.last_name}</h3>
          <p className={styles.age}>Age {child.age}</p>
        </div>
        {level && (
          <span className="badge badge-info">
            Level {level.level_number}: {level.level_name}
          </span>
        )}
      </div>

      {enrolment ? (
        <div className={styles.details}>
          <div className={styles.detail}>
            <span className={styles.label}>Next lesson</span>
            <span>{formatDayOfWeek(enrolment.class?.day_of_week)} at {formatTime(enrolment.class?.start_time)}</span>
          </div>
          <div className={styles.detail}>
            <span className={styles.label}>Term</span>
            <span>{enrolment.term?.term_name}</span>
          </div>
          <div className={styles.detail}>
            <span className={styles.label}>Payment</span>
            {enrolment.payment_status === 'completed' ? (
              <span className="badge badge-success">Paid</span>
            ) : (
              <span className="badge badge-warning">Outstanding</span>
            )}
          </div>
        </div>
      ) : (
        <p className={styles.noClass}>No class assigned</p>
      )}
    </Link>
  );
}
