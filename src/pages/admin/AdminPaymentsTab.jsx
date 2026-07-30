import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../lib/AuthContext';
import { formatCurrency, paymentStatusLabel } from '../../lib/matchUtils';

export default function AdminPaymentsTab() {
  const { session } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('payments')
      .select(`
        id,
        type,
        amount,
        status,
        created_at,
        receipt_url,
        user_id,
        tournament_id,
        profiles (username),
        tournaments (name),
        matchdays (name, number)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (fetchError) setError(fetchError.message);
    else setPayments(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  async function reviewPayment(paymentId, status) {
    setUpdatingId(paymentId);
    setError('');
    setMessage('');

    const reviewerId = session?.user?.id ?? null;

    const { error: updateError } = await supabase
      .from('payments')
      .update({
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: reviewerId,
      })
      .eq('id', paymentId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(status === 'approved' ? 'Pago aprobado.' : 'Pago rechazado.');
      if (status === 'approved') {
        const payment = payments.find((p) => p.id === paymentId);
        if (payment?.type === 'registration') {
          await supabase
            .from('tournament_members')
            .update({ registration_status: 'approved' })
            .eq('user_id', payment.user_id)
            .eq('tournament_id', payment.tournament_id);
        }
      }
      await loadPayments();
    }
    setUpdatingId('');
  }

  async function openReceipt(path) {
    const { data, error: urlError } = await supabase.storage
      .from('payment-receipts')
      .createSignedUrl(path, 120);

    if (urlError) {
      setError(urlError.message);
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Pagos pendientes</h2>
        </div>
        <p className="section-kicker">Revisa comprobantes y aprueba inscripciones o fechas.</p>
      </section>

      <section className="section-block">
        {loading ? (
          <p className="section-kicker">Cargando pagos...</p>
        ) : (
          <div className="admin-list">
            {payments.map((payment) => (
              <article key={payment.id} className="admin-row admin-row--stack">
                <div className="admin-row-main">
                  <span className="admin-row-title">{payment.profiles?.username}</span>
                  <span className="admin-row-meta">
                    {payment.tournaments?.name} &middot;{' '}
                    {payment.type === 'registration'
                      ? 'Inscripción'
                      : payment.matchdays?.name ?? `Fecha ${payment.matchdays?.number}`}{' '}
                    &middot; {formatCurrency(payment.amount)} &middot;{' '}
                    {paymentStatusLabel(payment.status)}
                  </span>
                </div>

                <div className="admin-actions">
                  <button
                    className="admin-btn admin-btn--ghost"
                    onClick={() => openReceipt(payment.receipt_url)}
                  >
                    Ver comprobante
                  </button>
                  <button
                    className="admin-btn admin-btn--ok"
                    disabled={updatingId === payment.id}
                    onClick={() => reviewPayment(payment.id, 'approved')}
                  >
                    Aprobar
                  </button>
                  <button
                    className="admin-btn admin-btn--reject"
                    disabled={updatingId === payment.id}
                    onClick={() => reviewPayment(payment.id, 'rejected')}
                  >
                    Rechazar
                  </button>
                </div>
              </article>
            ))}

            {payments.length === 0 && (
              <div className="empty-state compact">
                <p>No hay pagos pendientes.</p>
              </div>
            )}
          </div>
        )}
      </section>

      {message && <p className="form-success page-message">{message}</p>}
      {error && <p className="form-error page-message">{error}</p>}
    </>
  );
}
