import { useState } from 'react';
import { getTeamAccentColor, getTeamInitials, getTeamShieldSrc } from '../lib/teamAssets';

export default function TeamBadge({ team, size = 40, showName = false, nameClassName = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = getTeamShieldSrc(team);
  const initials = getTeamInitials(team?.name);
  const accent = getTeamAccentColor(team?.name);
  const dim = `${size}px`;
  const showImg = src && !imgFailed;

  return (
    <div className={`team-badge ${showName ? 'team-badge--with-name' : ''}`}>
      <span
        className="team-badge-shield"
        style={{ width: dim, height: dim, '--team-accent': accent }}
      >
        {showImg ? (
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="team-badge-fallback">{initials}</span>
        )}
      </span>
      {showName && team?.name && (
        <span className={`team-badge-name ${nameClassName}`.trim()}>{team.name}</span>
      )}
    </div>
  );
}
