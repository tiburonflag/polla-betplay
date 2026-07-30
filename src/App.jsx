import { AuthProvider, useAuth } from './lib/AuthContext';
import { TournamentProvider } from './lib/TournamentContext';
import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';
import Home from './pages/Home';
import AdminHome from './pages/admin/AdminHome';
import './styles/tokens.css';

function AppGate() {
  const { session, profile, loading, isAdmin } = useAuth();

  if (loading) return null;
  if (!session) return <Login />;
  if (profile?.must_change_password) return <ChangePassword />;
  if (isAdmin) return <AdminHome />;

  return (
    <TournamentProvider>
      <Home />
    </TournamentProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}
