import { formatDate } from '../../utils/formatters';
import styles from './BadgesPage.module.css';

export default function BadgeCard({ badge, awardedAt, termName, locked }) {
  return (
    <div className={`${styles.badge} ${locked ? styles.locked : ''}`}>
      <div className={styles.badgeIcon}>
        {locked ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
        )}
      </div>
      <span className={styles.badgeName}>{badge?.badge_name || badge?.name}</span>
      {!locked && awardedAt && (
        <span className={styles.badgeDate}>{formatDate(awardedAt)}</span>
      )}
      {!locked && termName && (
        <span className={styles.badgeTerm}>{termName}</span>
      )}
    </div>
  );
}
