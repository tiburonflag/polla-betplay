import { formatMatchDateTime } from '../lib/matchUtils';
import { useTournament } from '../lib/TournamentContext';
import TeamBadge from '../components/TeamBadge';

function statusLabel(status) {
  if (status === 'finished') return 'Finalizado';
  if (status === 'live') return 'En juego';
  if (status === 'postponed') return 'Aplazado';
  return 'Programado';
}

export default function MatchesTab() {
  const {
    matchdays,
    selectedMatchdayId,
    setSelectedMatchdayId,
    selectedMatchday,
    matchesForSelectedMatchday,
    predictionsByMatch,
  } = useTournament();

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Partidos</h2>
        </div>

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
        <p className="section-kicker">
          {selectedMatchday?.name ?? 'Fecha'} &middot; {matchesForSelectedMatchday.length} partidos
        </p>

        <div className="match-list">
          {matchesForSelectedMatchday.map((match) => {
            const prediction = predictionsByMatch[match.id];
            const finished = match.status === 'finished';

            return (
              <article key={match.id} className="match-card">
                <div className="match-card-top">
                  <span className={`match-status match-status--${match.status}`}>
                    {statusLabel(match.status)}
                  </span>
                  <span className="match-date">{formatMatchDateTime(match)}</span>
                </div>

                <div className="match-teams match-teams--shields">
                  <div className="match-team match-team--shield">
                    <TeamBadge team={match.home} size={48} showName nameClassName="match-team-name" />
                    <span className="match-team-score">
                      {finished ? match.home_score : prediction?.predicted_home_score ?? '—'}
                    </span>
                  </div>
                  <span className="match-vs">vs</span>
                  <div className="match-team match-team--shield">
                    <TeamBadge team={match.away} size={48} showName nameClassName="match-team-name" />
                    <span className="match-team-score">
                      {finished ? match.away_score : prediction?.predicted_away_score ?? '—'}
                    </span>
                  </div>
                </div>

                {prediction?.points_earned != null && (
                  <p className="match-points">+{prediction.points_earned} pts</p>
                )}
              </article>
            );
          })}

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
