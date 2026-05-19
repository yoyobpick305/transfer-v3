// Tweaks panel — role switcher and overdue days slider

const TweaksPanel = () => {
  const { role, setRole, overdueDays, setOverdueDays, resetDemo } = window.useApp();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      {/* Toggle button always visible */}
      <button onClick={() => setOpen(o => !o)} style={{
        position: 'fixed', bottom: 20, right: 20, zIndex: 201,
        padding: '8px 14px', fontSize: 12, fontWeight: 600,
        background: '#1a2230', color: '#fff',
        border: 'none', borderRadius: 6, cursor: 'pointer',
        boxShadow: '0 4px 16px rgba(10,20,40,0.25)',
        display: open ? 'none' : 'flex', alignItems: 'center', gap: 6,
        fontFamily: 'inherit', letterSpacing: 0.3,
      }}>⚙ Tweaks</button>

    {open && <div style={{
      position: 'fixed', bottom: 20, right: 20, zIndex: 200,
      width: 320, background: '#fff', borderRadius: 8,
      border: '1px solid #d1d6df',
      boxShadow: '0 20px 50px rgba(10,20,40,0.18)',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '10px 14px', background: '#1a2230', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Tweaks</div>
        <div style={{ fontSize: 10, color: '#8a94a8' }}>Demo controls</div>
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: '#6b7587', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Role · workflow order</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {['A', 'C', 'B'].map((r, i) => (
              <button key={r} onClick={() => setRole(r)} style={{
                padding: '8px 6px', fontSize: 12, fontWeight: 500,
                background: role === r ? '#2b4cb6' : '#fff',
                color: role === r ? '#fff' : '#4a5468',
                border: `1px solid ${role === r ? '#2b4cb6' : '#d1d6df'}`,
                borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit',
                textAlign: 'left', paddingLeft: 10,
              }}>
                <div style={{ fontSize: 10, opacity: 0.8, marginBottom: 2 }}>Step {i + 1} · {r}</div>
                <div style={{ fontWeight: 600 }}>{window.ROLES[r].label}</div>
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#8a94a8', marginTop: 8, lineHeight: 1.5 }}>{window.ROLES[role].sublabel}</div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <div style={{ fontSize: 11, color: '#6b7587', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Overdue threshold</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230' }}>{overdueDays} day{overdueDays === 1 ? '' : 's'}</div>
          </div>
          <input type="range" min="1" max="14" value={overdueDays}
            onChange={e => setOverdueDays(parseInt(e.target.value, 10))}
            style={{ width: '100%', accentColor: '#2b4cb6' }}
          />
          <div style={{ fontSize: 11, color: '#8a94a8', marginTop: 4, lineHeight: 1.5 }}>
            Reminder fires when recipient hasn't accepted (and set ETA) within this window.
          </div>
        </div>

        <button onClick={resetDemo} style={{
          padding: '6px 10px', fontSize: 12, color: '#4a5468',
          background: '#f4f6fa', border: '1px solid #d1d6df', borderRadius: 4,
          cursor: 'pointer', fontFamily: 'inherit',
        }}>Reset demo data</button>
      </div>
      <button onClick={() => setOpen(false)} style={{
        position: 'absolute', top: 8, right: 10,
        background: 'transparent', border: 'none', cursor: 'pointer', color: '#8a94a8', fontSize: 16,
      }}>✕</button>
    </div>}
    </>
  );
};

window.TweaksPanel = TweaksPanel;
