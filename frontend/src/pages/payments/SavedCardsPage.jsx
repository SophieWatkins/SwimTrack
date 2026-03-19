import { useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../../hooks/useApi';
import { addSavedCard, removeSavedCard } from '../../api/savedCards';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import { MAX_SAVED_CARDS } from '../../utils/constants';
import styles from './PaymentPages.module.css';

export default function SavedCardsPage() {
  const { data: cards, loading, error: loadError, refetch } = useApi('/saved-cards');
  const [error, setError] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ stripe_payment_method_id: '', set_as_default: false });
  const [adding, setAdding] = useState(false);

  const handleRemove = async (cardId) => {
    if (!confirm('Remove this card?')) return;
    setRemoving(cardId);
    setError(null);
    try {
      await removeSavedCard(cardId);
      refetch();
    } catch (err) {
      setError(err);
    } finally {
      setRemoving(null);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(null);
    setAdding(true);
    try {
      await addSavedCard(addForm);
      setShowAdd(false);
      setAddForm({ stripe_payment_method_id: '', set_as_default: false });
      refetch();
    } catch (err) {
      setError(err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const count = cards?.length || 0;
  const canAdd = count < MAX_SAVED_CARDS;

  return (
    <div>
      <Link to="/payments" className="back-link">&larr; Payments</Link>

      <div className="page-header">
        <h1>Saved Cards</h1>
        <p>{count} of {MAX_SAVED_CARDS} cards</p>
      </div>

      <ErrorMessage error={error || loadError} />

      {count === 0 ? (
        <EmptyState title="No saved cards" subtitle="Add a card to make payments faster." />
      ) : (
        <div className={styles.list}>
          {cards.map((c) => {
            const id = c.saved_card_id || c.id;
            return (
              <div key={id} className={`card ${styles.cardItem}`}>
                <div className={styles.cardInfo}>
                  <span className={styles.cardType}>{c.card_type}</span>
                  <span className={styles.cardNumber}>**** {c.card_last_four}</span>
                  <span className={styles.cardExpiry}>
                    Expires {String(c.expiry_month).padStart(2, '0')}/{c.expiry_year}
                    {c.is_expired && <span className="badge badge-error" style={{ marginLeft: 8 }}>Expired</span>}
                  </span>
                </div>
                <div className={styles.cardActions}>
                  {c.is_default && <span className="badge badge-info">Default</span>}
                  <button
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '0.813rem' }}
                    onClick={() => handleRemove(id)}
                    disabled={removing === id}
                  >
                    {removing === id ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {canAdd && !showAdd && (
        <button className="btn btn-secondary btn-block" style={{ marginTop: 16 }} onClick={() => setShowAdd(true)}>
          Add a card
        </button>
      )}

      {showAdd && (
        <form onSubmit={handleAdd} className="card" style={{ marginTop: 16 }}>
          <div className="form-group">
            <label htmlFor="pm_id">Stripe Payment Method ID</label>
            <input
              id="pm_id"
              value={addForm.stripe_payment_method_id}
              onChange={(e) => setAddForm((prev) => ({ ...prev, stripe_payment_method_id: e.target.value }))}
              required
              placeholder="pm_..."
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginTop: 4 }}>
              Real card entry will be available when Stripe is fully integrated.
            </p>
          </div>
          <div className="form-group">
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={addForm.set_as_default}
                onChange={(e) => setAddForm((prev) => ({ ...prev, set_as_default: e.target.checked }))}
              />
              Set as default card
            </label>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={adding}>
              {adding ? 'Adding...' : 'Add card'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
