import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { formatMatchDateTime } from '../../lib/matchUtils';
import TeamBadge from '../../components/TeamBadge';

const MATCH_SELECT = `
  id,
  matchday_id,
  match_date,
  match_time,
  home_score,
  away_score,
  status,
  home:teams!matches_home_team_id_fkey(id, name, logo_url),
  away:teams!matches_away_team_id_fkey(id, name, logo_url)
`;

const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Programado' },
  { value: 'live', label: 'En juego' },
  { value: 'finished', label: 'Finalizado' },
  { value: 'postponed', label: 'Aplazado' },
];

function statusLabel(status) {
  return STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}

function MatchResultRow({ match, onSaved }) {
  const [home, setHome] = useState(
    match.home_score != null ? String(match.home_score) : ''
  );
  const [away, setAway] = useState(
    match.away_score != null ? String(match.away_score) : ''
  );
  const [status, setStatus] = useState(match.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setHome(match.home_score != null ? String(match.home_score) : '');
    setAway(match.away_score != null ? String(match.away_score) : '');
    setStatus(match.status);
    setError('');
    setMessage('');
  }, [match.id, match.home_score, match.away_score, match.status]);

  async function handleSave() {
    setError('');
    setMessage('');

    let homeScore = null;
    let awayScore = null;

    if (status === 'finished') {
      homeScore = Number(home);
      awayScore = Number(away);
      if (!Number.isInteger(homeScore) || homeScore < 0) {
        setError('Marcador local inválido.');
        return;
      }
      if (!Number.isInteger(awayScore) || awayScore < 0) {
        setError('Marcador visitante inválido.');
        return;
      }
    } else if (home !== '' || away !== '') {
      homeScore = home === '' ? null : Number(home);
      awayScore = away === '' ? null : Number(away);
      if (homeScore != null && (!Number.isInteger(homeScore) || homeScore < 0)) {
        setError('Marcador local inválido.');
        return;
      }
      if (awayScore != null && (!Number.isInteger(awayScore) || awayScore < 0)) {
        setError('Marcador visitante inválido.');
        return;
      }
    }

    setSaving(true);
    const { data, error: updateError } = await supabase
      .from('matches')
      .update({
        home_score: homeScore,
        away_score: awayScore,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', match.id)
      .select(MATCH_SELECT)
      .single();

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage('Guardado.');
    onSaved(data);
  }

  async function quickLive() {
    setStatus('live');
    setSaving(true);
    setError('');
    const { data, error: updateError } = await supabase
      .from('matches')
      .update({ status: 'live', updated_at: new Date().toISOString() })
      .eq('id', match.id)
      .select(MATCH_SELECT)
      .single();
    setSaving(false);
    if (updateError) setError(updateError.message);
    else {
      setMessage('En juego.');
      onSaved(data);
    }
  }

  return (
    <article className="admin-row admin-row--stack admin-match-row">
      <div className="admin-row-main">
        <div className="admin-match-teams">
          <TeamBadge team={match.home} size={36} />
          <span className="admin-row-title">vs</span>
          <TeamBadge team={match.away} size={36} />
        </div>
        <span className="admin-row-meta">
          {formatMatchDateTime(match)} &middot; {statusLabel(match.status)}
        </span>
      </div>

      <div className="admin-match-scores">
        <label className="admin-score-field">
          <span>Local</span>
          <input
            type="number"
            min="0"
            className="admin-score-input"
            value={home}
            onChange={(e) => setHome(e.target.value)}
            disabled={saving}
          />
        </label>
        <span className="match-vs">-</span>
        <label className="admin-score-field">
          <span>Visit.</span>
          <input
            type="number"
            min="0"
            className="admin-score-input"
            value={away}
            onChange={(e) => setAway(e.target.value)}
            disabled={saving}
          />
        </label>
        <select
          className="admin-select admin-select--inline"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={saving}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-actions">
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          disabled={saving}
          onClick={quickLive}
        >
          En juego
        </button>
        <button
          type="button"
          className="admin-btn admin-btn--ok"
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? 'Guardando...' : 'Guardar resultado'}
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}
    </article>
  );
}

export default function AdminMatchesTab() {
  const [tournaments, setTournaments] = useState([]);
  const [tournamentId, setTournamentId] = useState('');
  const [matchdays, setMatchdays] = useState([]);
  const [matchdayId, setMatchdayId] = useState('');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTournaments() {
      const { data } = await supabase
        .from('tournaments')
        .select('id, name, year')
        .order('year', { ascending: false });
      setTournaments(data ?? []);
      if (data?.[0]) setTournamentId(data[0].id);
    }
    loadTournaments();
  }, []);

  useEffect(() => {
    if (!tournamentId) return;

    async function loadMatchdays() {
      const { data } = await supabase
        .from('matchdays')
        .select('id, number, name')
        .eq('tournament_id', tournamentId)
        .order('number');
      setMatchdays(data ?? []);
      setMatchdayId(data?.[0]?.id ?? '');
    }
    loadMatchdays();
  }, [tournamentId]);

  const loadMatches = useCallback(async () => {
    if (!tournamentId || !matchdayId) {
      setMatches([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('matches')
      .select(MATCH_SELECT)
      .eq('tournament_id', tournamentId)
      .eq('matchday_id', matchdayId)
      .order('match_date')
      .order('match_time');

    if (fetchError) setError(fetchError.message);
    else setMatches(data ?? []);
    setLoading(false);
  }, [tournamentId, matchdayId]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  function handleMatchSaved(updated) {
    setMatches((current) =>
      current.map((m) => (m.id === updated.id ? updated : m))
    );
  }

  const selectedMatchday = matchdays.find((md) => md.id === matchdayId);

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Resultados</h2>
        </div>
        <p className="section-kicker">
          Carga marcadores y estado. Al finalizar un partido se liquidan los puntos
          automáticamente.
        </p>
        <select
          className="admin-select"
          value={tournamentId}
          onChange={(e) => setTournamentId(e.target.value)}
        >
          {tournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.year})
            </option>
          ))}
        </select>
      </section>

      {matchdays.length > 0 && (
        <section className="section-block">
          <div className="matchday-picker">
            {matchdays.map((md) => (
              <button
                key={md.id}
                type="button"
                className={`matchday-chip ${matchdayId === md.id ? 'is-active' : ''}`}
                onClick={() => setMatchdayId(md.id)}
              >
                {md.name ?? `Fecha ${md.number}`}
              </button>
            ))}
          </div>
          <p className="section-kicker">
            {selectedMatchday?.name ?? 'Fecha'} &middot; {matches.length} partidos
          </p>
        </section>
      )}

      <section className="section-block">
        {loading ? (
          <p className="section-kicker">Cargando partidos...</p>
        ) : (
          <div className="admin-list">
            {matches.map((match) => (
              <MatchResultRow
                key={match.id}
                match={match}
                onSaved={handleMatchSaved}
              />
            ))}

            {matches.length === 0 && !error && (
              <div className="empty-state compact">
                <p>No hay partidos en esta fecha.</p>
              </div>
            )}
          </div>
        )}
      </section>

      {error && <p className="form-error page-message">{error}</p>}
    </>
  );
}
