/** Escudos locales en /public/teams/{slug}.png — ver files/actualizar_escudos.sql */
const TEAM_SLUGS = {
  'Alianza Valledupar': 'alianza-valledupar',
  'América de Cali': 'america',
  'Atlético Bucaramanga': 'bucaramanga',
  'Atlético Nacional': 'nacional',
  'Boyacá Chicó': 'chico',
  'Cúcuta Deportivo': 'cucuta',
  'Deportes Tolima': 'tolima',
  'Deportivo Cali': 'cali',
  'Deportivo Pasto': 'pasto',
  'Deportivo Pereira': 'pereira',
  Fortaleza: 'fortaleza',
  'Independiente Medellín': 'dim',
  'Internacional de Bogotá': 'internacional-bogota',
  Jaguares: 'jaguares',
  Junior: 'junior',
  Llaneros: 'llaneros',
  Millonarios: 'millonarios',
  'Once Caldas': 'once-caldas',
  'Santa Fe': 'santa-fe',
  'Águilas Doradas': 'aguilas',
};

const TEAM_COLORS = {
  'Alianza Valledupar': '#006633',
  'América de Cali': '#C8102E',
  'Atlético Bucaramanga': '#FFD100',
  'Atlético Nacional': '#008043',
  'Boyacá Chicó': '#003DA5',
  'Cúcuta Deportivo': '#E31837',
  'Deportes Tolima': '#8B0000',
  'Deportivo Cali': '#008043',
  'Deportivo Pasto': '#003087',
  'Deportivo Pereira': '#FFD700',
  Fortaleza: '#003DA5',
  'Independiente Medellín': '#C8102E',
  'Internacional de Bogotá': '#111111',
  Jaguares: '#008043',
  Junior: '#C8102E',
  Llaneros: '#FF6600',
  Millonarios: '#003DA5',
  'Once Caldas': '#FFFFFF',
  'Santa Fe': '#C8102E',
  'Águilas Doradas': '#FFD700',
};

export function getTeamSlug(name) {
  if (!name) return null;
  return TEAM_SLUGS[name] ?? null;
}

export function getTeamShieldSrc(team) {
  if (!team) return null;
  if (team.logo_url) return team.logo_url;
  const slug = getTeamSlug(team.name);
  if (slug) return `/teams/${slug}.png`;
  return null;
}

export function getTeamInitials(name) {
  if (!name) return '?';
  const parts = name.replace(/^(Atlético|Deportivo|Deportes)\s+/i, '').split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function getTeamAccentColor(name) {
  return TEAM_COLORS[name] ?? '#2a3a5c';
}
