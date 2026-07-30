import { useState } from 'react';
import { formatCurrency, paymentStatusLabel } from '../lib/matchUtils';
import { useTournament } from '../lib/TournamentContext';

function PaymentCard({ title, amount, status, onUpload, uploading, hint }) {
  return (
    <article className="payment-card">
      <div className="payment-card-head">
        <div>
          <h3>{title}</h3>
          <p>{formatCurrency(amount)}</p>
        </div>
        <span className={`payment-badge payment-badge--${status ?? 'none'}`}>
          {status ? paymentStatusLabel(status) : 'Sin enviar'}
        </span>
      </div>

      {status !== 'approved' && (
        <label className="upload-btn">
          {uploading ? 'Subiendo...' : 'Subir comprobante'}
          <input
            type="file"
            accept="image/*,.pdf"
            disabled={uploading}
            onChange={onUpload}
            hidden
          />
        </label>
      )}

      {hint && <p className="payment-hint">{hint}</p>}
    </article>
  );
}

export default function PaymentsTab() {
  const {
    tournament,
    matchdays,
    registrationPayment,
    matchdayPayments,
    selectedMatchdayId,
    submitPayment,
  } = useTournament();

  const [uploadingKey, setUploadingKey] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleUpload(type, matchdayId, amount, event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const key = `${type}-${matchdayId ?? 'registration'}`;
    setUploadingKey(key);
    setMessage('');
    setError('');

    try {
      await submitPayment({ type, matchdayId, amount, file });
      setMessage('Comprobante enviado. Queda pendiente de aprobación.');
    } catch (err) {
      setError(err.message ?? 'No se pudo subir el comprobante.');
    } finally {
      setUploadingKey('');
      event.target.value = '';
    }
  }

  if (!tournament) {
    return (
      <div className="empty-state">
        <h2>Sin torneo activo</h2>
        <p>No hay pagos disponibles.</p>
      </div>
    );
  }

  const currentMatchday = matchdays.find((md) => md.id === selectedMatchdayId) ?? matchdays[0];

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Pagos</h2>
        </div>
        <p className="section-kicker">
          Sube tu comprobante. Un admin lo revisará y te habilitará.
        </p>
      </section>

      <section className="section-block payment-list">
        <PaymentCard
          title="Inscripción al torneo"
          amount={tournament.registration_fee}
          status={registrationPayment?.status}
          uploading={uploadingKey === 'registration-registration'}
          onUpload={(event) =>
            handleUpload('registration', null, tournament.registration_fee, event)
          }
          hint="Pago único para participar en la polla."
        />

        {currentMatchday && (
          <PaymentCard
            title={currentMatchday.name ?? `Fecha ${currentMatchday.number}`}
            amount={tournament.matchday_fee}
            status={
              matchdayPayments.find((payment) => payment.matchday_id === currentMatchday.id)?.status
            }
            uploading={uploadingKey === `matchday-${currentMatchday.id}`}
            onUpload={(event) =>
              handleUpload('matchday', currentMatchday.id, tournament.matchday_fee, event)
            }
            hint="Habilitación semanal para pronosticar esta fecha."
          />
        )}
      </section>

      {message && <p className="form-success page-message">{message}</p>}
      {error && <p className="form-error page-message">{error}</p>}
    </>
  );
}
