const HOUR_MS = 60 * 60 * 1000;

export function getMatchDateTime(match) {
  const [year, month, day] = match.match_date.split('-').map(Number);

  if (match.match_time) {
    const [hours, minutes, seconds = '0'] = match.match_time.split(':');
    return new Date(year, month - 1, day, Number(hours), Number(minutes), Number(seconds), 0);
  }

  return new Date(year, month - 1, day);
}

export function getPredictionDeadline(match) {
  return new Date(getMatchDateTime(match).getTime() - HOUR_MS);
}

export function canPredictMatch(match) {
  if (match.status !== 'scheduled') return false;
  return getPredictionDeadline(match).getTime() > Date.now();
}

export function formatMatchDateTime(match) {
  const date = getMatchDateTime(match);
  return date.toLocaleString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function paymentStatusLabel(status) {
  if (status === 'approved') return 'Aprobado';
  if (status === 'rejected') return 'Rechazado';
  return 'Pendiente';
}

export function hasApprovedMatchdayPayment(matchdayPayments, matchdayId) {
  return matchdayPayments.some(
    (payment) => payment.matchday_id === matchdayId && payment.status === 'approved'
  );
}

export function predictBlockReason(match, { membership, registrationPayment, matchdayPayments }) {
  if (!canPredictMatch(match)) {
    return 'El cierre de pronósticos ya pasó o el partido no está programado.';
  }
  if (membership?.registration_status !== 'approved') {
    return 'Tu inscripción al torneo aún no está aprobada.';
  }
  if (registrationPayment?.status !== 'approved') {
    return 'Debes tener la inscripción pagada y aprobada.';
  }
  if (!hasApprovedMatchdayPayment(matchdayPayments, match.matchday_id)) {
    return 'Debes pagar y tener aprobada la habilitación de esta fecha.';
  }
  return null;
}

export function canUserPredictMatch(match, eligibility) {
  return predictBlockReason(match, eligibility) == null;
}

export function findActiveMatchday(matchdays, matches) {
  const open = matches.filter(canPredictMatch);
  if (open.length > 0) {
    const sorted = [...open].sort(
      (a, b) => getMatchDateTime(a) - getMatchDateTime(b)
    );
    return matchdays.find((md) => md.id === sorted[0].matchday_id) ?? null;
  }

  const upcoming = matches
    .filter((m) => m.status === 'scheduled')
    .sort((a, b) => getMatchDateTime(a) - getMatchDateTime(b));

  if (upcoming.length > 0) {
    return matchdays.find((md) => md.id === upcoming[0].matchday_id) ?? null;
  }

  const latestFinished = [...matches]
    .filter((m) => m.status === 'finished')
    .sort((a, b) => getMatchDateTime(b) - getMatchDateTime(a));

  if (latestFinished.length > 0) {
    return matchdays.find((md) => md.id === latestFinished[0].matchday_id) ?? null;
  }

  return matchdays[0] ?? null;
}
