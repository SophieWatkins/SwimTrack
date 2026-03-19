import { useState, useEffect, useCallback } from 'react';
import { listNotifications, markAsRead } from '../../api/notifications';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/formatters';
import styles from './NotificationsPage.module.css';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [meta, setMeta] = useState({});
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (cursor, append) => {
    const setLoad = append ? setLoadingMore : setLoading;
    setLoad(true);
    try {
      const { data, meta: m } = await listNotifications({ status: filter || undefined, cursor, per_page: 20 });
      setNotifications((prev) => (append ? [...prev, ...(data || [])] : data || []));
      setMeta(m || {});
    } catch (err) {
      setError(err);
    } finally {
      setLoad(false);
    }
  }, [filter]);

  useEffect(() => {
    load(null, false);
  }, [load]);

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => {
          const nid = n.notification_id || n.id;
          return nid === id ? { ...n, status: 'read', read_at: new Date().toISOString() } : n;
        })
      );
      setMeta((prev) => ({ ...prev, total_unread: Math.max(0, (prev.total_unread || 0) - 1) }));
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Notifications</h1>
        {meta.total_unread > 0 && <p>{meta.total_unread} unread</p>}
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${filter === '' ? styles.active : ''}`}
          onClick={() => setFilter('')}
        >
          All
        </button>
        <button
          className={`${styles.tab} ${filter === 'unread' ? styles.active : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage error={error} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
          subtitle="You're all caught up."
        />
      ) : (
        <>
          <div className={styles.list}>
            {notifications.map((n) => {
              const id = n.notification_id || n.id;
              const isUnread = n.status !== 'read';
              return (
                <button
                  key={id}
                  className={`card ${styles.notification} ${isUnread ? styles.unread : ''}`}
                  onClick={() => isUnread && handleMarkRead(id)}
                >
                  {isUnread && <span className={styles.dot} />}
                  <div className={styles.notifContent}>
                    <span className={styles.notifTitle}>{n.title}</span>
                    <span className={styles.notifBody}>{n.body}</span>
                    <span className={styles.notifTime}>{timeAgo(n.sent_at)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {meta.has_more && (
            <button
              className="btn btn-secondary btn-block"
              style={{ marginTop: 16 }}
              onClick={() => load(meta.cursor, true)}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading...' : 'Load more'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
