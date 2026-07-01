import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import './ProfileCard.css';

const clamp = (value, min = 0, max = 100) => Math.min(Math.max(value, min), max);
const round = (value, precision = 3) => parseFloat(value.toFixed(precision));
const adjust = (value, fromMin, fromMax, toMin, toMax) =>
  round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));

export default function ProfileCard({
  avatarUrl,
  iconUrl,
  grainUrl,
  miniAvatarUrl,
  name = '邹宗麟',
  title = '人工智能内容运营 / 智能视频探索者',
  handle = 'zou-zonglin',
  status = '深圳 / 可沟通',
  contactText = '联系我',
  onContactClick,
  innerGradient = 'linear-gradient(145deg, rgba(255,122,26,0.38), rgba(5,6,7,0.96) 58%, rgba(255,190,128,0.18))',
  behindGlowEnabled = true,
  behindGlowColor = 'rgba(255, 122, 26, 0.58)',
  behindGlowSize = '56%',
  className = '',
}) {
  const wrapRef = useRef(null);
  const shellRef = useRef(null);
  const frameRef = useRef(null);

  const setVarsFromEvent = useCallback((event) => {
    const shell = shellRef.current;
    const wrap = wrapRef.current;
    if (!shell || !wrap) return;

    const rect = shell.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const percentX = clamp((100 / (rect.width || 1)) * x);
    const percentY = clamp((100 / (rect.height || 1)) * y);
    const centerX = percentX - 50;
    const centerY = percentY - 50;

    const vars = {
      '--pointer-x': `${percentX}%`,
      '--pointer-y': `${percentY}%`,
      '--background-x': `${adjust(percentX, 0, 100, 35, 65)}%`,
      '--background-y': `${adjust(percentY, 0, 100, 35, 65)}%`,
      '--pointer-from-center': `${clamp(Math.hypot(percentY - 50, percentX - 50) / 50, 0, 1)}`,
      '--pointer-from-top': `${percentY / 100}`,
      '--pointer-from-left': `${percentX / 100}`,
      '--rotate-x': `${round(-(centerX / 8))}deg`,
      '--rotate-y': `${round(centerY / 7)}deg`,
    };

    for (const [key, value] of Object.entries(vars)) {
      wrap.style.setProperty(key, value);
    }
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return undefined;

    const handleEnter = (event) => {
      shell.classList.add('active');
      setVarsFromEvent(event);
    };
    const handleMove = (event) => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => setVarsFromEvent(event));
    };
    const handleLeave = () => {
      shell.classList.remove('active');
      wrapRef.current?.style.setProperty('--rotate-x', '0deg');
      wrapRef.current?.style.setProperty('--rotate-y', '0deg');
      wrapRef.current?.style.setProperty('--pointer-x', '50%');
      wrapRef.current?.style.setProperty('--pointer-y', '50%');
    };

    shell.addEventListener('pointerenter', handleEnter);
    shell.addEventListener('pointermove', handleMove);
    shell.addEventListener('pointerleave', handleLeave);

    return () => {
      shell.removeEventListener('pointerenter', handleEnter);
      shell.removeEventListener('pointermove', handleMove);
      shell.removeEventListener('pointerleave', handleLeave);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [setVarsFromEvent]);

  const cardStyle = useMemo(
    () => ({
      '--icon': iconUrl ? `url(${iconUrl})` : 'none',
      '--grain': grainUrl ? `url(${grainUrl})` : 'none',
      '--inner-gradient': innerGradient,
      '--behind-glow-color': behindGlowColor,
      '--behind-glow-size': behindGlowSize,
    }),
    [iconUrl, grainUrl, innerGradient, behindGlowColor, behindGlowSize],
  );

  return (
    <div ref={wrapRef} className={`pc-card-wrapper ${className}`.trim()} style={cardStyle}>
      {behindGlowEnabled && <div className="pc-behind" />}
      <div ref={shellRef} className="pc-card-shell">
        <section className="pc-card">
          <div className="pc-inside">
            <div className="pc-shine" />
            <div className="pc-icon-pattern" />
            <div className="pc-grain" />
            <div className="pc-glare" />
            <div className="pc-content pc-avatar-content">
              <img className="avatar" src={avatarUrl} alt={`${name} avatar`} loading="lazy" />
              <div className="pc-user-info">
                <div className="pc-user-details">
                  <div className="pc-mini-avatar">
                    <img src={miniAvatarUrl || avatarUrl} alt={`${name} mini avatar`} loading="lazy" />
                  </div>
                  <div className="pc-user-text">
                    <div className="pc-handle">{handle}</div>
                    <div className="pc-status">{status}</div>
                  </div>
                </div>
                <button className="pc-contact-btn" onClick={onContactClick} type="button">
                  {contactText}
                </button>
              </div>
            </div>
            <div className="pc-content pc-name-content">
              <div className="pc-details">
                <h3>{name}</h3>
                <p>{title}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
