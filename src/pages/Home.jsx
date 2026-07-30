import { useState } from 'react';
import Logo from '../components/Logo';
import PollaLogo from '../components/PollaLogo';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../lib/AuthContext';
import { useTournament } from '../lib/TournamentContext';
import InicioTab from './InicioTab';
import JoinTournament from './JoinTournament';
import MatchesTab from './MatchesTab';
import PredictionsTab from './PredictionsTab';
import RankingTab from './RankingTab';
import PaymentsTab from './PaymentsTab';
import './home.css';

function TabContent({ tab, onGoPredictions, hasTournament }) {
  if (!hasTournament) return <JoinTournament />;
  if (tab === 'partidos') return <MatchesTab />;
  if (tab === 'pronosticos') return <PredictionsTab />;
  if (tab === 'ranking') return <RankingTab />;
  if (tab === 'pagos') return <PaymentsTab />;
  return <InicioTab onGoPredictions={onGoPredictions} />;
}

export default function Home() {
  const [tab, setTab] = useState('inicio');
  const { profile, signOut } = useAuth();
  const { loading, error, refresh, tournament } = useTournament();
  const hasTournament = Boolean(tournament);

  function goToPredictions() {
    setTab('pronosticos');
  }

  return (
    <div className="home-screen">
      <header className="home-header">
        <div className="home-brand">
          <PollaLogo size={44} className="home-brand-polla" />
          <div>
            <span className="home-eyebrow">TiburonFlag Predicciones</span>
            <h1 className="home-greeting">Hola, {profile?.username ?? 'jugador'}</h1>
          </div>
          <Logo width={72} className="home-brand-company" />
        </div>
        <button className="home-logout" onClick={signOut} aria-label="Cerrar sesión">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      <main className="home-main">
        {loading ? (
          <div className="empty-state">
            <p>Cargando torneo...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h2>Error al cargar</h2>
            <p>{error}</p>
            <button className="hero-cta" onClick={refresh}>Reintentar</button>
          </div>
        ) : (
          <TabContent tab={tab} onGoPredictions={goToPredictions} hasTournament={hasTournament} />
        )}
      </main>

      {hasTournament && <BottomNav active={tab} onChange={setTab} />}
    </div>
  );
}
