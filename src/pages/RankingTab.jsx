import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useTournament } from '../lib/TournamentContext';

export default function RankingTab() {
  const { tournament, standings, selectedMatchdayId } = useTournament();
  const [matchdayStandings, setMatchdayStandings] = useState([]);
  const [loadingMatchday, setLoadingMatchday] = useState(false);
  const [mode, setMode] = useState('general');

  useEffect(() => {
    if (!tournament || !selectedMatchdayId || mode !== 'matchday') return;

    let cancelled = false;

    async function loadMatchdayStandings() {
      setLoadingMatchday(true);
      const { data, error } = await supabase
        .from('matchday_standings')
        .select('user_id, username, points, exact_scores, position')
        .eq('tournament_id', tournament.id)
        .eq('matchday_id', selectedMatchdayId)
        .order('position');

      if (!cancelled) {
        if (!error) setMatchdayStandings(data ?? []);
        setLoadingMatchday(false);
      }
    }

    loadMatchdayStandings();
    return () => {
      cancelled = true;
    };
  }, [tournament, selectedMatchdayId, mode]);

  const rows = mode === 'general' ? standings : matchdayStandings;

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Ranking</h2>
        </div>

        <div className="matchday-picker">
          <button
            className={`matchday-chip ${mode === 'general' ? 'is-active' : ''}`}
            onClick={() => setMode('general')}
          >
            General
          </button>
          <button
            className={`matchday-chip ${mode === 'matchday' ? 'is-active' : ''}`}
            onClick={() => setMode('matchday')}
          >
            Por fecha
          </button>
        </div>
      </section>

      <section className="section-block">
        {loadingMatchday ? (
          <p className="section-kicker">Cargando ranking...</p>
        ) : (
          <div className="ranking-list">
            {rows.map((row) => (
              <article key={`${row.user_id}-${row.position}`} className="ranking-row">
                <span className="ranking-pos">{row.position}</span>
                <div className="ranking-main">
                  <span className="ranking-name">{row.username}</span>
                  {mode === 'matchday' && (
                    <span className="ranking-meta">{row.exact_scores ?? 0} exactos</span>
                  )}
                </div>
                <span className="ranking-points">
                  {mode === 'general' ? row.total_points : row.points} pts
                </span>
              </article>
            ))}

            {rows.length === 0 && (
              <div className="empty-state compact">
                <p>
                  {mode === 'matchday'
                    ? 'Esta fecha aún no tiene ranking (mínimo de jugadores pagos).'
                    : 'Aún no hay posiciones registradas.'}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
