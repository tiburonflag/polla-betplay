import { useEffect, useState } from 'react';

function getTimeLeft(target) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default function ScoreClock({ target, label }) {
  const [time, setTime] = useState(() => getTimeLeft(target));

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeLeft(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const units = [
    { value: time.days, label: 'DÍAS' },
    { value: time.hours, label: 'HRS' },
    { value: time.minutes, label: 'MIN' },
    { value: time.seconds, label: 'SEG' },
  ];

  return (
    <div className="score-clock">
      <span className="score-clock-label">{label}</span>
      <div className="score-clock-digits">
        {units.map((u, i) => (
          <div className="score-clock-unit" key={u.label}>
            <span className="score-clock-value">{String(u.value).padStart(2, '0')}</span>
            <span className="score-clock-unit-label">{u.label}</span>
            {i < units.length - 1 && <span className="score-clock-colon">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
