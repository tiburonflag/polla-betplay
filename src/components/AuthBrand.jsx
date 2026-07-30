import Logo from './Logo';
import PollaLogo from './PollaLogo';

export default function AuthBrand() {
  return (
    <div className="auth-brand">
      <PollaLogo size={148} className="auth-brand-polla" />
      <Logo width={112} className="auth-brand-company" />
    </div>
  );
}
