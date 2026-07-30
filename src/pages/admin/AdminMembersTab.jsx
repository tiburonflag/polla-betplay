import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function AdminMembersTab() {
  const [tournaments, setTournaments] = useState([]);
  const [tournamentId, setTournamentId] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingKey, setUpdatingKey] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [addingUserId, setAddingUserId] = useState('');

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

  const loadMembers = useCallback(async () => {
    if (!tournamentId) return;
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('tournament_members')
      .select(`
        user_id,
        registration_status,
        joined_at,
        profiles (username)
      `)
      .eq('tournament_id', tournamentId)
      .order('joined_at', { ascending: false });

    if (fetchError) setError(fetchError.message);
    else setMembers(data ?? []);
    setLoading(false);
  }, [tournamentId]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const memberUserIds = useMemo(
    () => new Set(members.map((member) => member.user_id)),
    [members]
  );

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return undefined;
    }

    let cancelled = false;
    setSearching(true);

    const timer = setTimeout(async () => {
      const { data, error: searchError } = await supabase
        .from('profiles')
        .select('id, username, created_at')
        .ilike('username', `%${query}%`)
        .order('username')
        .limit(30);

      if (cancelled) return;

      if (searchError) {
        setError(searchError.message);
        setSearchResults([]);
      } else {
        setSearchResults(data ?? []);
      }
      setSearching(false);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const availableUsers = useMemo(
    () => searchResults.filter((user) => !memberUserIds.has(user.id)),
    [searchResults, memberUserIds]
  );

  async function addUserToTournament(userId, username) {
    if (!tournamentId) return false;

    setAddingUserId(userId);
    setError('');
    setMessage('');

    const { error: insertError } = await supabase.from('tournament_members').insert({
      tournament_id: tournamentId,
      user_id: userId,
      registration_status: 'approved',
    });

    if (insertError) {
      if (insertError.code === '23505') {
        setError('Ese usuario ya está inscrito en este torneo.');
      } else {
        setError(insertError.message);
      }
      setAddingUserId('');
      return false;
    }

    setMessage(`${username} agregado al torneo (aprobado).`);
    await loadMembers();
    setAddingUserId('');
    return true;
  }

  async function handleAddFromSearch(event) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    const exactMatch = searchResults.find(
      (user) => user.username.toLowerCase() === query.toLowerCase()
    );
    const target = exactMatch ?? availableUsers[0];

    if (!target) {
      setError(`No se encontró "${query}". Créalo en Supabase Auth + profiles.`);
      return;
    }

    const added = await addUserToTournament(target.id, target.username);
    if (added) setSearchQuery('');
  }

  async function updateStatus(userId, status) {
    setUpdatingKey(`${userId}-${status}`);
    setError('');
    setMessage('');

    const { error: updateError } = await supabase
      .from('tournament_members')
      .update({ registration_status: status })
      .eq('tournament_id', tournamentId)
      .eq('user_id', userId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(status === 'approved' ? 'Miembro aprobado.' : 'Solicitud rechazada.');
      await loadMembers();
    }
    setUpdatingKey('');
  }

  return (
    <>
      <section className="section-block">
        <div className="section-heading">
          <h2>Miembros del torneo</h2>
        </div>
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
        

        <form className="admin-add-member" onSubmit={handleAddFromSearch}>
          <input
            className="admin-select"
            placeholder="Buscar username (ej. jorge)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={!!addingUserId}
          />
          <button
            type="submit"
            className="admin-btn admin-btn--ok"
            disabled={!!addingUserId || searchQuery.trim().length < 2}
          >
            {addingUserId ? 'Agregando...' : 'Agregar al torneo'}
          </button>
        </form>

        {searchQuery.trim().length >= 2 && (
          <div className="admin-search-results">
            {searching ? (
              <p className="section-kicker">Buscando usuarios...</p>
            ) : availableUsers.length > 0 ? (
              <div className="admin-list admin-list--compact">
                {availableUsers.map((user) => (
                  <article key={user.id} className="admin-row admin-row--compact">
                    <div className="admin-row-main">
                      <span className="admin-row-title">{user.username}</span>
                      <span className="admin-row-meta">
                        Registrado {new Date(user.created_at).toLocaleDateString('es-CO')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="admin-btn admin-btn--ok"
                      disabled={addingUserId === user.id}
                      onClick={() => addUserToTournament(user.id, user.username)}
                    >
                      {addingUserId === user.id ? '...' : 'Agregar'}
                    </button>
                  </article>
                ))}
              </div>
            ) : searchResults.length > 0 ? (
              <p className="section-kicker">
                Todos los usuarios encontrados ya están en este torneo.
              </p>
            ) : (
              <p className="section-kicker">No hay usuarios con ese nombre.</p>
            )}
          </div>
        )}
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2>Inscritos ({members.length})</h2>
        </div>
        {loading ? (
          <p className="section-kicker">Cargando miembros...</p>
        ) : (
          <div className="admin-list">
            {members.map((member) => (
              <article key={member.user_id} className="admin-row">
                <div className="admin-row-main">
                  <span className="admin-row-title">{member.profiles?.username}</span>
                  <span className="admin-row-meta">
                    {member.registration_status} &middot;{' '}
                    {new Date(member.joined_at).toLocaleDateString('es-CO')}
                  </span>
                </div>

                {member.registration_status === 'pending' && (
                  <div className="admin-actions">
                    <button
                      className="admin-btn admin-btn--ok"
                      disabled={updatingKey === `${member.user_id}-approved`}
                      onClick={() => updateStatus(member.user_id, 'approved')}
                    >
                      Aprobar
                    </button>
                    <button
                      className="admin-btn admin-btn--reject"
                      disabled={updatingKey === `${member.user_id}-rejected`}
                      onClick={() => updateStatus(member.user_id, 'rejected')}
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </article>
            ))}

            {members.length === 0 && (
              <div className="empty-state compact">
                <p>No hay miembros en este torneo.</p>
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
