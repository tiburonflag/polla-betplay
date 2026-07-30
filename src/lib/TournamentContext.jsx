import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from './supabaseClient';
import {
  canPredictMatch,
  canUserPredictMatch,
  findActiveMatchday,
  getMatchDateTime,
  getPredictionDeadline,
  predictBlockReason,
} from './matchUtils';

const TournamentContext = createContext(null);

const MATCH_SELECT = `
  id,
  tournament_id,
  matchday_id,
  match_date,
  match_time,
  home_score,
  away_score,
  status,
  home:teams!matches_home_team_id_fkey(id, name, logo_url),
  away:teams!matches_away_team_id_fkey(id, name, logo_url)
`;

export function TournamentProvider({ children }) {
  const { session, profile } = useAuth();
  const userId = session?.user?.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tournament, setTournament] = useState(null);
  const [membership, setMembership] = useState(null);
  const [matchdays, setMatchdays] = useState([]);
  const [matches, setMatches] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [standings, setStandings] = useState([]);
  const [selectedMatchdayId, setSelectedMatchdayId] = useState(null);

  const loadData = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: memberships, error: memberError } = await supabase
        .from('tournament_members')
        .select(`
          registration_status,
          tournaments (
            id,
            name,
            year,
            status,
            exact_score_points,
            winner_only_points,
            registration_fee,
            matchday_fee,
            min_players_per_matchday
          )
        `)
        .eq('user_id', userId);

      if (memberError) throw memberError;

      const approvedMemberships = memberships?.filter(
        (item) => item.registration_status === 'approved'
      ) ?? [];

      const pendingMembership = memberships?.find(
        (item) => item.registration_status === 'pending'
      ) ?? null;

      const activeMembership = approvedMemberships.find(
        (item) => item.tournaments?.status === 'active'
      ) ?? approvedMemberships[0];

      if (!activeMembership?.tournaments) {
        setTournament(null);
        setMembership(pendingMembership);
        setMatchdays([]);
        setMatches([]);
        setPredictions([]);
        setPayments([]);
        setStandings([]);
        setSelectedMatchdayId(null);
        return;
      }

      const currentTournament = activeMembership.tournaments;
      const tournamentId = currentTournament.id;

      const [
        matchdaysResult,
        matchesResult,
        predictionsResult,
        paymentsResult,
        standingsResult,
      ] = await Promise.all([
        supabase
          .from('matchdays')
          .select('id, number, name, is_settled')
          .eq('tournament_id', tournamentId)
          .order('number'),
        supabase
          .from('matches')
          .select(MATCH_SELECT)
          .eq('tournament_id', tournamentId)
          .order('match_date')
          .order('match_time'),
        supabase
          .from('predictions')
          .select('id, match_id, predicted_home_score, predicted_away_score, points_earned')
          .eq('user_id', userId),
        supabase
          .from('payments')
          .select('id, type, matchday_id, amount, status, receipt_url, created_at')
          .eq('tournament_id', tournamentId)
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('tournament_standings')
          .select('user_id, username, total_points, position')
          .eq('tournament_id', tournamentId)
          .order('position'),
      ]);

      if (matchdaysResult.error) throw matchdaysResult.error;
      if (matchesResult.error) throw matchesResult.error;
      if (predictionsResult.error) throw predictionsResult.error;
      if (paymentsResult.error) throw paymentsResult.error;
      if (standingsResult.error) throw standingsResult.error;

      const nextMatchdays = matchdaysResult.data ?? [];
      const nextMatches = matchesResult.data ?? [];
      const activeMatchday = findActiveMatchday(nextMatchdays, nextMatches);

      setTournament(currentTournament);
      setMembership(activeMembership);
      setMatchdays(nextMatchdays);
      setMatches(nextMatches);
      setPredictions(predictionsResult.data ?? []);
      setPayments(paymentsResult.data ?? []);
      setStandings(standingsResult.data ?? []);
      setSelectedMatchdayId((current) => current ?? activeMatchday?.id ?? nextMatchdays[0]?.id ?? null);
    } catch (err) {
      setError(err.message ?? 'No se pudo cargar el torneo.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const predictionsByMatch = useMemo(() => {
    return Object.fromEntries(predictions.map((item) => [item.match_id, item]));
  }, [predictions]);

  const selectedMatchday = useMemo(
    () => matchdays.find((md) => md.id === selectedMatchdayId) ?? null,
    [matchdays, selectedMatchdayId]
  );

  const matchesForSelectedMatchday = useMemo(
    () => matches.filter((match) => match.matchday_id === selectedMatchdayId),
    [matches, selectedMatchdayId]
  );

  const userStanding = useMemo(
    () => standings.find((row) => row.user_id === userId) ?? null,
    [standings, userId]
  );

  const registrationPayment = useMemo(
    () => payments.find((payment) => payment.type === 'registration') ?? null,
    [payments]
  );

  const matchdayPayments = useMemo(
    () => payments.filter((payment) => payment.type === 'matchday'),
    [payments]
  );

  const predictionEligibility = useMemo(
    () => ({
      membership,
      registrationPayment,
      matchdayPayments,
    }),
    [membership, registrationPayment, matchdayPayments]
  );

  const openMatches = useMemo(
    () => matches.filter((match) => canUserPredictMatch(match, predictionEligibility)),
    [matches, predictionEligibility]
  );

  const pendingPredictionsCount = useMemo(() => {
    return openMatches.filter((match) => !predictionsByMatch[match.id]).length;
  }, [openMatches, predictionsByMatch]);

  const nextPredictionDeadline = useMemo(() => {
    const sorted = [...openMatches].sort(
      (a, b) => getPredictionDeadline(a) - getPredictionDeadline(b)
    );
    return sorted[0] ? getPredictionDeadline(sorted[0]) : null;
  }, [openMatches]);

  const nextOpenMatch = useMemo(() => {
    const sorted = [...openMatches].sort(
      (a, b) => getMatchDateTime(a) - getMatchDateTime(b)
    );
    return sorted[0] ?? null;
  }, [openMatches]);

  async function savePrediction(matchId, predictedHomeScore, predictedAwayScore) {
    const match = matches.find((item) => item.id === matchId);
    if (match) {
      const block = predictBlockReason(match, predictionEligibility);
      if (block) throw new Error(block);
    }

    const existing = predictionsByMatch[matchId];

    if (existing) {
      const { data, error: updateError } = await supabase
        .from('predictions')
        .update({
          predicted_home_score: predictedHomeScore,
          predicted_away_score: predictedAwayScore,
        })
        .eq('id', existing.id)
        .select('id, match_id, predicted_home_score, predicted_away_score, points_earned')
        .single();

      if (updateError) throw updateError;
      setPredictions((current) =>
        current.map((item) => (item.id === data.id ? data : item))
      );
      return data;
    }

    const { data, error: insertError } = await supabase
      .from('predictions')
      .insert({
        user_id: userId,
        match_id: matchId,
        predicted_home_score: predictedHomeScore,
        predicted_away_score: predictedAwayScore,
      })
      .select('id, match_id, predicted_home_score, predicted_away_score, points_earned')
      .single();

    if (insertError) throw insertError;
    setPredictions((current) => [...current, data]);
    return data;
  }

  async function joinTournament(tournamentId) {
    const { data, error: joinError } = await supabase
      .from('tournament_members')
      .insert({
        tournament_id: tournamentId,
        user_id: userId,
        registration_status: 'pending',
      })
      .select(`
        registration_status,
        tournaments (
          id,
          name,
          year,
          status,
          exact_score_points,
          winner_only_points,
          registration_fee,
          matchday_fee,
          min_players_per_matchday
        )
      `)
      .single();

    if (joinError) throw joinError;
    setMembership(data);
    return data;
  }

  async function submitPayment({ type, matchdayId, amount, file }) {
    const extension = file.name.split('.').pop();
    const path = `${userId}/${type}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from('payment-receipts')
      .upload(path, file, { upsert: false });

    if (uploadError) throw uploadError;

    const { data, error: paymentError } = await supabase
      .from('payments')
      .insert({
        tournament_id: tournament.id,
        user_id: userId,
        type,
        matchday_id: matchdayId ?? null,
        amount,
        receipt_url: path,
        status: 'pending',
      })
      .select('id, type, matchday_id, amount, status, receipt_url, created_at')
      .single();

    if (paymentError) throw paymentError;
    setPayments((current) => [data, ...current]);
    return data;
  }

  const value = {
    loading,
    error,
    profile,
    tournament,
    membership,
    matchdays,
    matches,
    predictions,
    predictionsByMatch,
    payments,
    standings,
    selectedMatchdayId,
    setSelectedMatchdayId,
    selectedMatchday,
    matchesForSelectedMatchday,
    userStanding,
    registrationPayment,
    matchdayPayments,
    openMatches,
    pendingPredictionsCount,
    nextPredictionDeadline,
    nextOpenMatch,
    predictionEligibility,
    refresh: loadData,
    joinTournament,
    savePrediction,
    submitPayment,
  };

  return (
    <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>
  );
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) {
    throw new Error('useTournament debe usarse dentro de TournamentProvider');
  }
  return ctx;
}
