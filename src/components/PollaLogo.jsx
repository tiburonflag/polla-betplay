export default function PollaLogo({ size = 120, className = '' }) {
  return (
    <img
      src="/logo-polla.png"
      alt="Polla Liga BetPlay 2026-II"
      width={size}
      height={size}
      className={`brand-logo brand-logo--polla ${className}`.trim()}
      style={{ width: size, height: size, objectFit: 'contain', display: 'block' }}
    />
  );
}
