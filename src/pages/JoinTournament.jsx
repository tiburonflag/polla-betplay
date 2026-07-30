import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useTournament } from '../lib/TournamentContext';
import { formatCurrency } from '../lib/matchUtils';

export default function JoinTournament() {
  const { membership, joinTournament } = useTournament();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadTournaments() {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tournaments')
        .select('id, name, year, status, registration_fee')
        .in('status', ['active', 'draft'])
        .order('year', { ascending: false });

      if (!cancelled) {
        if (fetchError) setError(fetchError.message);
        else setTournaments(data ?? []);
        setLoading(false);
      }
    }

    loadTournaments();
    return () => {
      cancelled = true;
    };
  }, []);

  if (membership?.registration_status === 'pending') {
    return (
      <div className="empty-state">
        <h2>Inscripción pendiente</h2>
        <p>
          Tu solicitud para <strong>{membership.tournaments?.name}</strong> está
          en revisión. Un admin debe aprobarla antes de que puedas pronosticar.
        </p>
      </div>
    );
  }

  async function handleJoin(tournamentId) {
    setJoiningId(tournamentId);
    setError('');
    setMessage('');

    try {
      await joinTournament(tournamentId);
      setMessage('Solicitud enviada. Espera la aprobación del admin.');
    } catch (err) {
      setError(err.message ?? 'No se pudo enviar la solicitud.');
    } finally {
      setJoiningId('');
    }
  }

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Únete a un torneo</h2>
        </div>
        <p className="section-kicker">
          Elige un torneo activo y envía tu solicitud de inscripción.
        </p>
      </section>

      {loading ? (
        <div className="empty-state compact">
          <p>Cargando torneos...</p>
        </div>
      ) : (
        <section className="section-block payment-list">
          {tournaments.map((t) => (
            <article key={t.id} className="tournament-card">
              <div className="tournament-card-main">
                <span className="tournament-name">{t.name}</span>
                <span className="tournament-meta">
                  {t.year} &middot; Inscripción {formatCurrency(t.registration_fee)}
                </span>
              </div>
              <button
                className="hero-cta compact"
                disabled={joiningId === t.id}
                onClick={() => handleJoin(t.id)}
              >
                {joiningId === t.id ? 'Enviando...' : 'Solicitar cupo'}
              </button>
            </article>
          ))}

          {tournaments.length === 0 && (
            <div className="empty-state compact">
              <p>No hay torneos disponibles por ahora.</p>
            </div>
          )}
        </section>
      )}

      {message && <p className="form-success page-message">{message}</p>}
      {error && <p className="form-error page-message">{error}</p>}
    </>
  );
}
