// Shared UI primitives for the Asset Transfer prototype

const { useState, useEffect, useMemo, useRef, useCallback, createContext, useContext } = React;

// ---------------- Utilities ----------------
const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const now = new Date(window.MOCK_NOW);
  const diffMs = d - now;
  const absDays = Math.abs(diffMs) / (1000 * 60 * 60 * 24);
  const opts = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
  return d.toLocaleString('en-US', opts);
};

const daysBetween = (a, b) => (new Date(a) - new Date(b)) / (1000 * 60 * 60 * 24);

const relTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date(window.MOCK_NOW);
  const diffMin = Math.round((now - d) / 60000);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.round(diffH / 24);
  return `${diffD}d ago`;
};

const money = (n) => '$' + n.toLocaleString('en-US');

window.fmtDate = fmtDate;
window.daysBetween = daysBetween;
window.relTime = relTime;
window.money = money;

// ---------------- Status tokens ----------------
const STATUS = {
  draft:              { label: 'Draft',              tone: 'neutral' },
  pending_recipient:  { label: 'Pending Recipient',  tone: 'blue'    },
  pending_admin:      { label: 'Final Approval',     tone: 'amber'   },
  completed:          { label: 'Completed',          tone: 'green'   },
  rejected:           { label: 'Rejected',           tone: 'red'     },
  overdue:            { label: 'Overdue',            tone: 'red'     },
};
window.STATUS = STATUS;

// Status badge
const StatusBadge = ({ status, overdue }) => {
  const s = overdue ? STATUS.overdue : STATUS[status];
  const toneStyle = {
    neutral: { bg: '#eef1f5', fg: '#4a5468', border: '#d9dee5' },
    amber:   { bg: '#fff6e5', fg: '#8a5a00', border: '#f5dca6' },
    blue:    { bg: '#e7f0ff', fg: '#1e3a8a', border: '#c4d4f5' },
    green:   { bg: '#e7f5ec', fg: '#1a6b3a', border: '#b6debf' },
    red:     { bg: '#fdecec', fg: '#8f1d1d', border: '#f3c0c0' },
  }[s.tone];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: toneStyle.bg, color: toneStyle.fg,
      border: `1px solid ${toneStyle.border}`,
      padding: '2px 8px', borderRadius: 4,
      fontSize: 11, fontWeight: 600, lineHeight: '18px',
      letterSpacing: 0.1, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: toneStyle.fg, opacity: 0.8 }} />
      {s.label}
    </span>
  );
};
window.StatusBadge = StatusBadge;

// Avatar
const Avatar = ({ user, size = 28 }) => {
  if (!user) return null;
  // Deterministic pastel per user id
  const hash = user.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const hue = (hash * 37) % 360;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size, borderRadius: '50%',
      background: `oklch(0.82 0.06 ${hue})`,
      color: `oklch(0.30 0.08 ${hue})`,
      fontSize: size * 0.4, fontWeight: 600, letterSpacing: 0.3,
      flexShrink: 0,
    }}>
      {user.avatar}
    </span>
  );
};
window.Avatar = Avatar;

const UserChip = ({ user, showDept = true }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
    <Avatar user={user} size={26} />
    <span style={{ minWidth: 0 }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: '#1a2230', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
      {showDept && <div style={{ fontSize: 11, color: '#6b7587', lineHeight: 1.2 }}>{user.dept}</div>}
    </span>
  </span>
);
window.UserChip = UserChip;

// SN mono
const Mono = ({ children, style = {} }) => (
  <span style={{
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    fontSize: 12, color: '#1a2230', letterSpacing: -0.2,
    ...style,
  }}>{children}</span>
);
window.Mono = Mono;

// Button
const Button = ({ children, variant = 'secondary', size = 'md', onClick, disabled, style = {}, iconLeft, ...rest }) => {
  const variants = {
    primary:   { bg: '#2b4cb6', fg: '#fff',    border: '#2b4cb6', hover: '#24409a' },
    secondary: { bg: '#fff',    fg: '#1a2230', border: '#d1d6df', hover: '#f4f6fa' },
    ghost:     { bg: 'transparent', fg: '#3e485c', border: 'transparent', hover: '#eef1f5' },
    danger:    { bg: '#fff',    fg: '#a3221d', border: '#e6b4b2', hover: '#fdecec' },
    success:   { bg: '#1a6b3a', fg: '#fff',    border: '#1a6b3a', hover: '#155a30' },
  }[variant];
  const sizes = {
    sm: { pad: '4px 10px', fs: 12, h: 26 },
    md: { pad: '6px 14px', fs: 13, h: 32 },
    lg: { pad: '8px 18px', fs: 14, h: 38 },
  }[size];
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: disabled ? '#f4f6fa' : (hover ? variants.hover : variants.bg),
        color: disabled ? '#9aa3b4' : variants.fg,
        border: `1px solid ${disabled ? '#e3e7ee' : variants.border}`,
        padding: sizes.pad, height: sizes.h, fontSize: sizes.fs, fontWeight: 500,
        borderRadius: 4, cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit', lineHeight: 1,
        transition: 'background 80ms',
        ...style,
      }}
      {...rest}
    >
      {iconLeft}
      {children}
    </button>
  );
};
window.Button = Button;

// Table primitives
const Table = ({ children, style = {} }) => (
  <table style={{
    width: '100%', borderCollapse: 'separate', borderSpacing: 0,
    fontSize: 13, ...style,
  }}>{children}</table>
);
const Th = ({ children, style = {}, w }) => (
  <th style={{
    textAlign: 'left', padding: '8px 12px',
    fontSize: 11, fontWeight: 600, color: '#6b7587', letterSpacing: 0.4, textTransform: 'uppercase',
    borderBottom: '1px solid #e3e7ee', background: '#f8f9fc',
    width: w, whiteSpace: 'nowrap',
    ...style,
  }}>{children}</th>
);
const Td = ({ children, style = {} }) => (
  <td style={{
    padding: '10px 12px', borderBottom: '1px solid #eef1f5',
    color: '#1a2230', verticalAlign: 'middle',
    ...style,
  }}>{children}</td>
);
window.Table = Table; window.Th = Th; window.Td = Td;

// Card
const Card = ({ title, right, children, style = {}, bodyStyle = {}, noPad }) => (
  <section style={{
    background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6,
    ...style,
  }}>
    {title && (
      <header style={{
        padding: '12px 16px', borderBottom: '1px solid #eef1f5',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#1a2230', letterSpacing: 0.1 }}>{title}</h3>
        {right}
      </header>
    )}
    <div style={{ padding: noPad ? 0 : 16, ...bodyStyle }}>{children}</div>
  </section>
);
window.Card = Card;

// Icons (minimal inline SVGs — not fake logos, just glyphs)
const Icon = ({ name, size = 16, color = 'currentColor', style = {} }) => {
  const paths = {
    search:   <><circle cx="11" cy="11" r="7" fill="none" stroke={color} strokeWidth="1.6"/><path d="M20 20l-3.5-3.5" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></>,
    filter:   <path d="M4 5h16M7 12h10M10 19h4" stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none"/>,
    plus:     <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>,
    check:    <path d="M5 12l4 4 10-10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>,
    x:        <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>,
    clock:    <><circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth="1.6"/><path d="M12 7v5l3.5 2" stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none"/></>,
    alert:    <><path d="M12 3l10 18H2z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M12 10v5" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="17.5" r="1" fill={color}/></>,
    chevron:  <path d="M9 6l6 6-6 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>,
    chevronD: <path d="M6 9l6 6 6-6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>,
    arrow:    <path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>,
    bell:     <><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M10 20a2 2 0 004 0" stroke={color} strokeWidth="1.6" fill="none"/></>,
    history:  <><circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth="1.6"/><path d="M12 7v5l3 2M4 7V3h4" stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none"/></>,
    package:  <><path d="M3 7l9-4 9 4v10l-9 4-9-4z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M3 7l9 4 9-4M12 11v10" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></>,
    queue:    <><rect x="3" y="5" width="18" height="4" fill="none" stroke={color} strokeWidth="1.6"/><rect x="3" y="11" width="18" height="4" fill="none" stroke={color} strokeWidth="1.6"/><rect x="3" y="17" width="18" height="4" fill="none" stroke={color} strokeWidth="1.6"/></>,
    inbox:    <><path d="M3 13l3-8h12l3 8v6H3z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M3 13h5l1 3h6l1-3h5" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></>,
    user:     <><circle cx="12" cy="8" r="4" fill="none" stroke={color} strokeWidth="1.6"/><path d="M4 21a8 8 0 0116 0" fill="none" stroke={color} strokeWidth="1.6"/></>,
    settings: <><circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="1.6"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></>,
    dot:      <circle cx="12" cy="12" r="3" fill={color}/>,
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0, ...style }}>{paths}</svg>
  );
};
window.Icon = Icon;

// App context so children can trigger state updates
window.AppCtx = createContext(null);
window.useApp = () => useContext(window.AppCtx);

Object.assign(window, { StatusBadge, Avatar, UserChip, Mono, Button, Table, Th, Td, Card, Icon });
