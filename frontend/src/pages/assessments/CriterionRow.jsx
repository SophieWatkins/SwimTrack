import { formatDate } from '../../utils/formatters';
import styles from './AssessmentsPage.module.css';

export default function CriterionRow({ assessment }) {
  const { criteria, status, achieved_at, notes } = assessment;

  const statusIcon = {
    achieved: { icon: '\u2713', cls: styles.achieved },
    in_progress: { icon: '\u25CB', cls: styles.inProgress },
    not_yet_assessed: { icon: '\u2022', cls: styles.notAssessed },
  }[status] || { icon: '\u2022', cls: styles.notAssessed };

  return (
    <div className={`card ${styles.criterion}`}>
      <div className={styles.criterionHeader}>
        <span className={`${styles.statusIcon} ${statusIcon.cls}`}>{statusIcon.icon}</span>
        <div className={styles.criterionInfo}>
          <span className={styles.criterionName}>
            {criteria?.criteria_number}. {criteria?.criteria_name}
          </span>
          {criteria?.criteria_description && (
            <span className={styles.criterionDesc}>{criteria.criteria_description}</span>
          )}
        </div>
        {status === 'achieved' && achieved_at && (
          <span className={styles.achievedDate}>{formatDate(achieved_at)}</span>
        )}
      </div>
      {notes && <p className={styles.notes}>{notes}</p>}
    </div>
  );
}
