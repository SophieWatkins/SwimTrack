import { Link } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import { formatDate, formatCurrencyFromPounds } from '../../utils/formatters';
import styles from './PaymentPages.module.css';

const STATUS_BADGE = {
  completed: 'badge-success',
  pending: 'badge-warning',
  failed: 'badge-error',
  refunded: 'badge-info',
};

export default function PaymentHistoryPage() {
  const { data: payments, loading, error } = useApi('/payments/history');

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div>
      <div className="page-header">
        <h1>Payments</h1>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Link to="/cards" className="btn btn-secondary">Manage saved cards</Link>
      </div>

      {!payments?.length ? (
        <EmptyState title="No payment history" subtitle="Payments will appear here once you've made your first booking." />
      ) : (
        <div className={styles.list}>
          {payments.map((p) => (
            <div key={p.payment_id || p.id} className={`card ${styles.paymentCard}`}>
              <div className={styles.paymentHeader}>
                <div>
                  <span className={styles.paymentChild}>{p.child_name}</span>
                  <span className={styles.paymentTerm}>{p.term_name}</span>
                </div>
                <span className={`badge ${STATUS_BADGE[p.status] || 'badge-info'}`}>{p.status}</span>
              </div>
              <div className={styles.paymentFooter}>
                <span className={styles.paymentAmount}>{formatCurrencyFromPounds(p.amount)}</span>
                {p.card_last_four && <span className={styles.paymentMethod}>{p.payment_method} ****{p.card_last_four}</span>}
                <span className={styles.paymentDate}>{formatDate(p.paid_at || p.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
