// Placeholder pages for modules not yet built (Permanently Check Out / Missing / Scrap)

const ModulePlaceholder = ({ moduleId }) => {
  const m = window.MODULES.find(x => x.id === moduleId);
  if (!m) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: '#8a94a8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4, fontWeight: 700 }}>Module</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: '#1a2230', letterSpacing: -0.2 }}>{m.label}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7587' }}>{m.desc}</p>
        </div>
      </div>

      <div style={{
        background: '#fff', border: '1px dashed #d1d6df', borderRadius: 8,
        padding: '64px 32px', textAlign: 'center',
      }}>
        <div style={{
          width: 56, height: 56, margin: '0 auto 16px',
          borderRadius: 12, background: '#f4f6fa',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name={m.icon} size={28} color="#8a94a8" />
        </div>
        <div style={{
          display: 'inline-block', fontSize: 10, fontWeight: 700, color: '#8a5a00',
          background: '#fff6e5', border: '1px solid #f5dca6',
          padding: '3px 8px', borderRadius: 3, letterSpacing: 0.6, textTransform: 'uppercase',
          marginBottom: 12,
        }}>Coming soon</div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#1a2230' }}>{m.label} module is in design</h2>
        <p style={{ margin: '8px auto 0', fontSize: 13, color: '#6b7587', maxWidth: 460, lineHeight: 1.55 }}>
          {moduleId === 'checkout' && 'Permanently issue assets to an external party — outside the internal-transfer ledger.'}
          {moduleId === 'missing'  && 'Report a missing asset and trigger an investigation workflow with the Central Library.'}
          {moduleId === 'scrap'    && 'Decommission and dispose of assets at end of life, with chain-of-custody capture.'}
        </p>
        <div style={{ marginTop: 20 }}>
          <Button onClick={() => window.useApp().setModule('transfer')}>Back to Transfer</Button>
        </div>
      </div>
    </div>
  );
};

window.ModulePlaceholder = ModulePlaceholder;
