export default function Logo({ width = 120, className = '' }) {
  return (
    <img
      src="/Logo_Blue.png"
      alt="Flag Tiburón — Football Data Insights"
      width={width}
      className={`brand-logo brand-logo--company ${className}`.trim()}
      style={{ width, height: 'auto', objectFit: 'contain', display: 'block' }}
    />
  );
}
