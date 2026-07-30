import { useState } from 'react';
import { canPredictMatch, formatMatchDateTime, predictBlockReason } from '../lib/matchUtils';
import { useTournament } from '../lib/TournamentContext';
import TeamBadge from '../components/TeamBadge';

function PredictionCard({ match, prediction, onSave, predictionEligibility }) {
  const [home, setHome] = useState(prediction?.predicted_home_score ?? '');
  const [away, setAway] = useState(prediction?.predicted_away_score ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const timeOpen = canPredictMatch(match);
  const blockReason = predictBlockReason(match, predictionEligibility);
  const open = timeOpen && !blockReason;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const homeScore = Number(home);
    const awayScore = Number(away);

    if (!Number.isInteger(homeScore) || homeScore < 0) {
      setError('Marcador local inválido.');
      return;
    }
    if (!Number.isInteger(awayScore) || awayScore < 0) {
      setError('Marcador visitante inválido.');
      return;
    }

    setSaving(true);
    try {
      await onSave(match.id, homeScore, awayScore);
      setMessage('Pronóstico guardado.');
    } catch (err) {
      setError(err.message ?? 'No se pudo guardar el pronóstico.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="prediction-card">
      <div className="match-card-top">
        <span className="match-date">{formatMatchDateTime(match)}</span>
        <span className={`match-status ${open ? 'match-status--scheduled' : 'match-status--finished'}`}>
          {open ? 'Abierto' : timeOpen ? 'Bloqueado' : 'Cerrado'}
        </span>
      </div>

      <div className="prediction-teams prediction-teams--shields">
        <TeamBadge team={match.home} size={44} showName nameClassName="prediction-team" />
        <span className="match-vs">vs</span>
        <TeamBadge team={match.away} size={44} showName nameClassName="prediction-team" />
      </div>

      {open ? (
        <form className="prediction-form" onSubmit={handleSubmit}>
          <label className="score-input-wrap">
            <span>Local</span>
            <input
              type="number"
              min="0"
              className="score-input"
              value={home}
              onChange={(event) => setHome(event.target.value)}
              required
            />
          </label>
          <span className="match-vs">-</span>
          <label className="score-input-wrap">
            <span>Visit.</span>
            <input
              type="number"
              min="0"
              className="score-input"
              value={away}
              onChange={(event) => setAway(event.target.value)}
              required
            />
          </label>
          <button className="save-btn" type="submit" disabled={saving}>
            {saving ? '...' : 'Guardar'}
          </button>
        </form>
      ) : (
        <>
          {!timeOpen ? (
            <p className="prediction-closed">
              Tu pronóstico: {prediction?.predicted_home_score ?? '—'} -{' '}
              {prediction?.predicted_away_score ?? '—'}
            </p>
          ) : (
            <p className="prediction-closed prediction-blocked">{blockReason}</p>
          )}
        </>
      )}

      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}
    </article>
  );
}

export default function PredictionsTab() {
  const {
    matchdays,
    selectedMatchdayId,
    setSelectedMatchdayId,
    selectedMatchday,
    matchesForSelectedMatchday,
    predictionsByMatch,
    savePrediction,
    tournament,
    predictionEligibility,
  } = useTournament();

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Pronósticos</h2>
        </div>
        <p className="section-kicker">
          Exacto {tournament?.exact_score_points} pts &middot; Ganador {tournament?.winner_only_points} pts
        </p>

        <div className="matchday-picker">
          {matchdays.map((matchday) => (
            <button
              key={matchday.id}
              className={`matchday-chip ${selectedMatchdayId === matchday.id ? 'is-active' : ''}`}
              onClick={() => setSelectedMatchdayId(matchday.id)}
            >
              {matchday.name ?? `Fecha ${matchday.number}`}
            </button>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="section-kicker">{selectedMatchday?.name ?? 'Fecha'}</p>

        <div className="match-list">
          {matchesForSelectedMatchday.map((match) => (
            <PredictionCard
              key={match.id}
              match={match}
              prediction={predictionsByMatch[match.id]}
              onSave={savePrediction}
              predictionEligibility={predictionEligibility}
            />
          ))}

          {matchesForSelectedMatchday.length === 0 && (
            <div className="empty-state compact">
              <p>No hay partidos en esta fecha.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
