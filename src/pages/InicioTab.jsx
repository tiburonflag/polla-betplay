import ScoreClock from '../components/ScoreClock';
import PollaLogo from '../components/PollaLogo';
import { useTournament } from '../lib/TournamentContext';
import { formatCurrency } from '../lib/matchUtils';

export default function InicioTab({ onGoPredictions }) {
  const {
    tournament,
    selectedMatchday,
    userStanding,
    pendingPredictionsCount,
    nextPredictionDeadline,
    registrationPayment,
  } = useTournament();

  if (!tournament) {
    return (
      <div className="empty-state">
        <h2>Sin torneo activo</h2>
        <p>Aún no estás inscrito en un torneo aprobado.</p>
      </div>
    );
  }

  const registrationOk = registrationPayment?.status === 'approved';

  return (
    <>
      <section className="hero-card">
        <PollaLogo size={96} className="hero-polla-logo" />
        <span className="hero-tag">
          {tournament.name} &middot; {selectedMatchday?.name ?? 'Sin fecha'}
        </span>
        {nextPredictionDeadline ? (
          <ScoreClock
            target={nextPredictionDeadline}
            label="Cierra el pronóstico en"
          />
        ) : (
          <p className="hero-empty">No hay pronósticos abiertos por ahora.</p>
        )}
        <button className="hero-cta" onClick={onGoPredictions}>
          Hacer mis pronósticos
        </button>
      </section>

      <section className="stat-row">
        <div className="stat-chip">
          <span className="stat-value">{userStanding?.position ?? '—'}</span>
          <span className="stat-label">Posición</span>
        </div>
        <div className="stat-chip">
          <span className="stat-value">{userStanding?.total_points ?? 0}</span>
          <span className="stat-label">Puntos</span>
        </div>
        <div className={`stat-chip ${pendingPredictionsCount > 0 ? 'stat-chip--alert' : ''}`}>
          <span className="stat-value">{pendingPredictionsCount}</span>
          <span className="stat-label">Partidos por predecir</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2>Tus torneos</h2>
        </div>
        <div className="tournament-card">
          <div className="tournament-card-main">
            <span className="tournament-name">{tournament.name}</span>
            <span className="tournament-meta">
              Inscripción {formatCurrency(tournament.registration_fee)} &middot;{' '}
              {registrationOk ? 'aprobada' : registrationPayment?.status ?? 'pendiente'}
            </span>
          </div>
          <span className="tournament-status">
            {tournament.status === 'active' ? 'Activo' : tournament.status}
          </span>
        </div>
      </section>
    </>
  );
}
