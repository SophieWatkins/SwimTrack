import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEnrolment } from '../../api/enrolments';
import { createPaymentIntent, confirmPayment } from '../../api/payments';
import { listSavedCards } from '../../api/savedCards';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency } from '../../utils/formatters';
import styles from './PaymentPages.module.css';

export default function PaymentPage() {
  const { enrolmentId } = useParams();
  const navigate = useNavigate();
  const [enrolment, setEnrolment] = useState(null);
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState('');
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [saveCard, setSaveCard] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [{ data: enrolData }, { data: cardsData }] = await Promise.all([
          getEnrolment(enrolmentId),
          listSavedCards().catch(() => ({ data: [] })),
        ]);
        setEnrolment(enrolData);
        setCards(cardsData || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [enrolmentId]);

  const handleCreateIntent = async () => {
    setError(null);
    setProcessing(true);
    try {
      const { data } = await createPaymentIntent({
        enrolment_id: enrolmentId,
        saved_card_id: selectedCard || null,
      });
      setPaymentIntent(data);
    } catch (err) {
      setError(err);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = async () => {
    setError(null);
    setProcessing(true);
    try {
      const { data } = await confirmPayment({
        payment_intent_id: paymentIntent.payment_intent_id,
        enrolment_id: enrolmentId,
        save_card: saveCard,
      });
      setConfirmed(data);
    } catch (err) {
      setError(err);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (confirmed) {
    return (
      <div>
        <div className="page-header" style={{ textAlign: 'center' }}>
          <h1>Payment Confirmed</h1>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <div className={styles.checkmark}>&#10003;</div>
          <p className={styles.confirmAmount}>{formatCurrency((confirmed.amount || 60) * 100)}</p>
          {confirmed.enrolment && (
            <p className={styles.confirmDetail}>
              {confirmed.enrolment.child_name} &mdash; {confirmed.enrolment.term_name}
            </p>
          )}
          {confirmed.card_last_four && (
            <p className={styles.confirmDetail}>Paid with card ending {confirmed.card_last_four}</p>
          )}
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="back-link">&larr; Dashboard</Link>

      <div className="page-header">
        <h1>Make Payment</h1>
      </div>

      <ErrorMessage error={error} />

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 8, fontSize: '0.938rem' }}>Booking Summary</h3>
        <div className={styles.summaryGrid}>
          {enrolment?.child_first_name && (
            <div className={styles.summaryRow}>
              <span>Child</span>
              <span>{enrolment.child_first_name} {enrolment.child_last_name}</span>
            </div>
          )}
          {enrolment?.term_name && (
            <div className={styles.summaryRow}>
              <span>Term</span>
              <span>{enrolment.term_name}</span>
            </div>
          )}
          {enrolment?.level_name && (
            <div className={styles.summaryRow}>
              <span>Level</span>
              <span>Level {enrolment.level_number}: {enrolment.level_name}</span>
            </div>
          )}
          <div className={styles.summaryRow}>
            <span style={{ fontWeight: 600 }}>Total</span>
            <span style={{ fontWeight: 600 }}>
              {paymentIntent?.payment_summary?.amount_display || '\u00A360.00'}
            </span>
          </div>
        </div>
      </div>

      {!paymentIntent ? (
        <>
          {cards.length > 0 && (
            <div className="form-group">
              <label>Saved card</label>
              <select value={selectedCard} onChange={(e) => setSelectedCard(e.target.value)}>
                <option value="">Select a card...</option>
                {cards.map((c) => (
                  <option key={c.saved_card_id || c.id} value={c.saved_card_id || c.id}>
                    {c.card_type} ending {c.card_last_four} ({c.expiry_month}/{c.expiry_year})
                    {c.is_default ? ' (Default)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button className="btn btn-primary btn-block" onClick={handleCreateIntent} disabled={processing}>
            {processing ? 'Processing...' : 'Continue to payment'}
          </button>
        </>
      ) : (
        <>
          <div className="form-group">
            <label className={styles.checkboxLabel}>
              <input type="checkbox" checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} />
              Save this card for future payments
            </label>
          </div>
          <button className="btn btn-primary btn-block" onClick={handleConfirm} disabled={processing}>
            {processing ? 'Confirming...' : 'Confirm Payment'}
          </button>
        </>
      )}
    </div>
  );
}
