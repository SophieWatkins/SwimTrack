import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useApi from '../../hooks/useApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import ChildCard from './ChildCard';
import { MAX_CHILDREN_PER_PARENT } from '../../utils/constants';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: children, meta, loading, error } = useApi('/parents/me/children');

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  const count = children?.length || 0;
  const canAdd = count < MAX_CHILDREN_PER_PARENT;

  return (
    <div>
      <div className={styles.greeting}>
        <h1>Hello, {user?.first_name}!</h1>
        <p>{count} {count === 1 ? 'child' : 'children'} registered</p>
      </div>

      {count === 0 ? (
        <EmptyState
          title="No children added yet"
          subtitle="Add your first child to get started."
          action={<Link to="/children/add" className="btn btn-primary">Add a child</Link>}
        />
      ) : (
        <>
          <div className={styles.list}>
            {children.map((child) => (
              <ChildCard key={child.child_id || child.id} child={child} />
            ))}
          </div>

          <div className={styles.addBtn}>
            {canAdd ? (
              <Link to="/children/add" className="btn btn-secondary btn-block">
                Add another child
              </Link>
            ) : (
              <p className={styles.limit}>Maximum of {MAX_CHILDREN_PER_PARENT} children reached</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
