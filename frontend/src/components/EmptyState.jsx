import styles from './EmptyState.module.css';

export default function EmptyState({ title, subtitle, action }) {
  return (
    <div className={styles.empty}>
      <p className={styles.title}>{title}</p>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
