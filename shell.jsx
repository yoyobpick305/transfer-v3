// App shell: top bar (logo, role, notifications bell)

const ROLES = {
  A: { id: 'A', userId: 'alice', label: 'Requestor',       sublabel: 'Alice Chen · Platform Infra' },
  B: { id: 'B', userId: 'bob',   label: 'Central Library', sublabel: 'Bob Huang · Asset Admin' },
  C: { id: 'C', userId: 'carol', label: 'Recipient',       sublabel: 'Carol Lin · HPC Research' },
};
window.ROLES = ROLES;

const MODULES = [
  { id: 'transfer',  label: 'Transfer',              desc: 'Move assets between owners',     icon: 'arrow',  ready: true  },
  { id: 'checkout',  label: 'Permanently Check Out', desc: 'Issue assets out for keeps',     icon: 'package', ready: false },
  { id: 'missing',   label: 'Missing',               desc: 'Report a lost or unfound asset',  icon: 'alert',  ready: false },
  { id: 'scrap',     label: 'Scrap',                 desc: 'Decommission and dispose',        icon: 'x',      ready: false },
];
window.MODULES = MODULES;

const TopBar = () => {
  return (
    <header style={{
      height: 52, background: '#fff', borderBottom: '1px solid #e3e7ee',
      display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16,
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 4,
          background: 'linear-gradient(135deg, #2b4cb6, #4770d6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 13, fontWeight: 700, letterSpacing: -0.5,
        }}>AT</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230', letterSpacing: 0.1 }}>AssetTrack</div>
          <div style={{ fontSize: 10, color: '#8a94a8', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: -1 }}>Asset Operations</div>
        </div>
      </div>

      <div style={{ flex: 1 }} />

      <RolePill />
      <NotificationsBell />
    </header>
  );
};

const RolePill = () => {
  const { role, currentUser } = window.useApp();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '4px 10px 4px 6px',
      background: '#f4f6fa', border: '1px solid #e3e7ee', borderRadius: 20,
    }}>
      <span style={{
        fontSize: 10, fontWeight: 700, color: '#2b4cb6',
        background: '#e7f0ff', padding: '2px 6px', borderRadius: 10, letterSpacing: 0.5,
      }}>ROLE {role}</span>
      <Avatar user={currentUser} size={22} />
      <div style={{ fontSize: 12, fontWeight: 500, color: '#1a2230' }}>{currentUser.name}</div>
    </div>
  );
};

const NotificationsBell = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const ctx = window.useApp();
  const { role, currentUser, transfers, isOverdue, users, assets } = ctx;

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  // Build attention items based on role
  const items = useMemo(
    () => window.buildAttentionItems({ role, currentUser, transfers, isOverdue, users, assets, ctx }),
    [role, currentUser, transfers, isOverdue, users, assets]
  );
  const count = items.length;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        position: 'relative', width: 34, height: 34, borderRadius: 4,
        background: open ? '#f3f6ff' : 'transparent',
        border: `1px solid ${open ? '#c4d4f5' : 'transparent'}`,
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name="bell" size={18} color={open ? '#2b4cb6' : '#6b7587'} />
        {count > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            background: '#d23535', color: '#fff',
            fontSize: 10, fontWeight: 700, lineHeight: '14px',
            minWidth: 16, height: 16, padding: '0 4px',
            borderRadius: 8, textAlign: 'center',
            boxShadow: '0 0 0 2px #fff',
          }}>{count}</span>
        )}
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 42, right: 0, width: 420,
          background: '#fff', border: '1px solid #d1d6df', borderRadius: 8,
          boxShadow: '0 16px 40px rgba(10,20,40,0.14)', overflow: 'hidden', zIndex: 60,
        }}>
          <div style={{
            padding: '12px 16px', borderBottom: '1px solid #eef1f5',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230' }}>Notifications</div>
              <div style={{ fontSize: 11, color: '#8a94a8', marginTop: 1 }}>
                {count === 0 ? 'You\'re all caught up' : `${count} item${count === 1 ? '' : 's'} need your attention`}
              </div>
            </div>
            {count > 0 && (
              <span style={{
                fontSize: 11, fontWeight: 700, color: '#a3221d', background: '#fdecec',
                padding: '2px 8px', borderRadius: 10,
              }}>{count}</span>
            )}
          </div>
          <div style={{ maxHeight: 480, overflowY: 'auto' }}>
            {count === 0 ? (
              <div style={{ padding: '32px 20px', textAlign: 'center' }}>
                <div style={{
                  width: 44, height: 44, margin: '0 auto 10px', borderRadius: '50%',
                  background: '#e7f5ec', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}><Icon name="check" size={22} color="#1a6b3a" /></div>
                <div style={{ fontSize: 13, color: '#4a5468' }}>Nothing needs your attention right now.</div>
              </div>
            ) : items.map(it => <NotifRow key={it.id} item={it} onClose={() => setOpen(false)} />)}
          </div>
        </div>
      )}
    </div>
  );
};

const NotifRow = ({ item, onClose }) => {
  const { openTransfer } = window.useApp();
  const tone = {
    red:   { bg: '#fdecec', fg: '#a3221d', stripe: '#e6b4b2' },
    amber: { bg: '#fff6e5', fg: '#8a5a00', stripe: '#f5dca6' },
    blue:  { bg: '#e7f0ff', fg: '#1e3a8a', stripe: '#c4d4f5' },
  }[item.severity];
  return (
    <div onClick={() => { openTransfer(item.transfer); onClose(); }}
      className="row-hover"
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12,
        padding: '12px 16px', cursor: 'pointer',
        borderLeft: `3px solid ${tone.stripe}`,
        borderBottom: '1px solid #eef1f5',
      }}>
      <div style={{
        width: 30, height: 30, borderRadius: 6, background: tone.bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon name={item.icon} size={14} color={tone.fg} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <Mono style={{ fontSize: 11, color: '#6b7587', fontWeight: 500 }}>{item.transfer.id}</Mono>
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230', lineHeight: 1.3 }}>{item.title}</div>
        <div style={{ fontSize: 12, color: '#6b7587', marginTop: 3, lineHeight: 1.4 }}>{item.body}</div>
      </div>
      <Icon name="chevron" size={14} color="#8a94a8" style={{ marginTop: 8, flexShrink: 0 }} />
    </div>
  );
};

window.TopBar = TopBar;
