import { useParams, Link } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import BadgeCard from './BadgeCard';
import styles from './BadgesPage.module.css';

export default function BadgesPage() {
  const { childId } = useParams();
  const { data, loading, error } = useApi(`/children/${childId}/badges`);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!data) return null;

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Badges</h1>
        <p>{data.child_name}</p>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Level Badges</h2>
        <div className={styles.grid}>
          {data.level_badges?.map((b) => (
            <BadgeCard key={b.child_badge_id} badge={b.badge} awardedAt={b.awarded_at} termName={b.term_name} />
          ))}
          {data.locked_level_badges?.map((b, i) => (
            <BadgeCard key={`locked-${i}`} badge={b} locked />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Distance Badges</h2>
        <div className={styles.grid}>
          {data.distance_badges?.map((b) => (
            <BadgeCard key={b.child_badge_id} badge={b.badge} awardedAt={b.awarded_at} />
          ))}
          {data.locked_distance_badges?.map((b, i) => (
            <BadgeCard key={`locked-d-${i}`} badge={b} locked />
          ))}
        </div>
        {!data.distance_badges?.length && !data.locked_distance_badges?.length && (
          <p className={styles.note}>Distance badges are available from Level 8.</p>
        )}
      </section>
    </div>
  );
}
