// Module picker modal — opens when user clicks "New Request" in sidebar.
// Lets the user pick which asset operation to start (Transfer / Check Out / Missing / Scrap).

const ModulePicker = () => {
  const { showModulePicker, setShowModulePicker, startNewTransfer, setModule, setView } = window.useApp();
  if (!showModulePicker) return null;

  const pick = (m) => {
    setShowModulePicker(false);
    if (m.id === 'transfer') {
      setModule('transfer');
      startNewTransfer();
    } else {
      // Navigate to the module's placeholder page
      setModule(m.id);
      setView('dashboard');
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(20,28,42,0.45)', zIndex: 110,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32,
    }} onClick={() => setShowModulePicker(false)}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 10, width: '100%', maxWidth: 620,
        boxShadow: '0 20px 60px rgba(10,20,40,0.28)', overflow: 'hidden',
      }}>
        <div style={{
          padding: '18px 24px', borderBottom: '1px solid #eef1f5',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 11, color: '#8a94a8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2, fontWeight: 700 }}>New Request</div>
            <div style={{ fontSize: 17, fontWeight: 600, color: '#1a2230' }}>What kind of request?</div>
            <div style={{ fontSize: 12, color: '#6b7587', marginTop: 4 }}>Pick the operation that matches your need. Each one runs its own approval workflow.</div>
          </div>
          <button onClick={() => setShowModulePicker(false)} style={{
            width: 32, height: 32, borderRadius: 4, background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="x" size={18} color="#6b7587" />
          </button>
        </div>

        <div style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {window.MODULES.map(m => <ModuleCard key={m.id} m={m} onClick={() => pick(m)} />)}
        </div>
      </div>
    </div>
  );
};

const ModuleCard = ({ m, onClick }) => {
  const [hover, setHover] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', flexDirection: 'column', gap: 10,
        padding: 16,
        background: hover ? '#f3f6ff' : '#fff',
        border: `1px solid ${hover ? '#2b4cb6' : '#e3e7ee'}`,
        borderRadius: 8, cursor: 'pointer',
        transition: 'border-color 100ms, background 100ms',
        opacity: m.ready ? 1 : 0.9,
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 8, flexShrink: 0,
          background: m.ready ? '#e7f0ff' : '#f4f6fa',
          border: `1px solid ${m.ready ? '#c4d4f5' : '#e3e7ee'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name={m.icon} size={20} color={m.ready ? '#2b4cb6' : '#8a94a8'} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2230' }}>{m.label}</span>
            {!m.ready && (
              <span style={{
                fontSize: 9, fontWeight: 700, color: '#8a5a00', background: '#fff6e5',
                border: '1px solid #f5dca6', padding: '1px 5px', borderRadius: 3, letterSpacing: 0.4, textTransform: 'uppercase',
              }}>Coming soon</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#6b7587', marginTop: 3, lineHeight: 1.4 }}>{m.desc}</div>
        </div>
        <Icon name="chevron" size={14} color={hover ? '#2b4cb6' : '#8a94a8'} />
      </div>
    </div>
  );
};

window.ModulePicker = ModulePicker;
