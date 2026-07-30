import { useState } from 'react';
import Logo from '../../components/Logo';
import PollaLogo from '../../components/PollaLogo';
import { useAuth } from '../../lib/AuthContext';
import AdminMembersTab from './AdminMembersTab';
import AdminPaymentsTab from './AdminPaymentsTab';
import AdminMatchesTab from './AdminMatchesTab';
import './admin.css';

const TABS = [
  { key: 'matches', label: 'Resultados' },
  { key: 'members', label: 'Miembros' },
  { key: 'payments', label: 'Pagos' },
];

export default function AdminHome() {
  const [tab, setTab] = useState('matches');
  const { profile, signOut } = useAuth();

  return (
    <div className="home-screen admin-screen">
      <header className="home-header">
        <div className="home-brand">
          <PollaLogo size={44} className="home-brand-polla" />
          <div>
            <span className="home-eyebrow">Panel admin</span>
            <h1 className="home-greeting">{profile?.username ?? 'Admin'}</h1>
          </div>
          <Logo width={72} className="home-brand-company" />
        </div>
        <button className="home-logout" onClick={signOut} aria-label="Cerrar sesión">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      <main className="home-main">
        <div className="matchday-picker">
          {TABS.map((item) => (
            <button
              key={item.key}
              className={`matchday-chip ${tab === item.key ? 'is-active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'payments' && <AdminPaymentsTab />}
        {tab === 'members' && <AdminMembersTab />}
        {tab === 'matches' && <AdminMatchesTab />}
      </main>
    </div>
  );
}
