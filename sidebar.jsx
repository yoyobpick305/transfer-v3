// Left sidebar with status filters + role-aware item categorization

const Sidebar = () => {
  const { role, currentUser, transfers, isOverdue, view, setView, statusFilter, setStatusFilter, setShowModulePicker } = window.useApp();

  // Filter to "mine" based on role
  const isMine = (t) =>
    role === 'A' ? t.requestor === currentUser.id :
    role === 'B' ? true :
    role === 'C' ? t.recipient === currentUser.id : false;
  const mine = transfers.filter(isMine);

  // Unified status categories (same labels regardless of role).
  // "Mine" means: I'm the requestor, recipient, or (for admin) I see all.
  const pendingRecipient = mine.filter(t => t.status === 'pending_recipient');
  const pendingAdmin     = mine.filter(t => t.status === 'pending_admin');
  const overdue          = mine.filter(t => t.status === 'pending_recipient' && isOverdue(t));
  const completed        = mine.filter(t => t.status === 'completed');
  const rejected         = mine.filter(t => t.status === 'rejected');

  const filters = [
    { id: 'pending_recipient', label: 'Pending Recipient',      sub: 'Recipient must accept + set ETA',   count: pendingRecipient.length, tone: 'blue',  icon: 'inbox' },
    { id: 'pending_admin',     label: 'Pending Final Approval', sub: 'Central Library reviewing',         count: pendingAdmin.length,     tone: 'amber', icon: 'clock' },
    { id: 'overdue',           label: 'Overdue',                sub: 'Recipient past due date',           count: overdue.length,          tone: 'red',   icon: 'alert' },
    { id: 'completed',         label: 'Completed',              sub: 'Ownership transferred',             count: completed.length,        tone: 'green', icon: 'check' },
    { id: 'rejected',          label: 'Rejected',               sub: 'Closed / declined',                 count: rejected.length,         tone: 'gray',  icon: 'x' },
  ];

  const isActive = (id) => view === 'transfers' && statusFilter === id;
  const goto = (id) => { setView('transfers'); setStatusFilter(id); };

  return (
    <aside style={{
      width: 248, flexShrink: 0,
      background: '#fff', borderRight: '1px solid #e3e7ee',
      padding: '20px 0', display: 'flex', flexDirection: 'column', gap: 18,
      position: 'sticky', top: 52, alignSelf: 'flex-start',
      maxHeight: 'calc(100vh - 52px)', overflowY: 'auto',
    }}>
      <div style={{ padding: '0 16px' }}>
        <Button variant="primary" size="md" onClick={() => setShowModulePicker(true)}
          iconLeft={<Icon name="plus" size={14} color="#fff" />}
          style={{ width: '100%', justifyContent: 'center', height: 36 }}>
          New Request
        </Button>
      </div>

      <div>
        <SidebarHeader>Workspace</SidebarHeader>
        <SidebarItem
          active={view === 'dashboard'}
          icon="package"
          label="Dashboard"
          onClick={() => setView('dashboard')}
        />
        <SidebarItem
          active={view === 'assets'}
          icon="queue"
          label={role === 'B' ? 'All Assets' : 'My Assets'}
          onClick={() => setView('assets')}
        />
        <SidebarItem
          active={view === 'transfers' && !statusFilter}
          icon="history"
          label="All Requests"
          count={mine.length}
          onClick={() => { setView('transfers'); setStatusFilter(null); }}
        />
        {role === 'B' && (
          <SidebarItem
            active={view === 'audit'}
            icon="settings"
            label="Audit Log"
            onClick={() => setView('audit')}
          />
        )}
      </div>

      <div>
        <SidebarHeader>Status</SidebarHeader>
        {filters.map(f => (
          <SidebarItem key={f.id}
            active={isActive(f.id)}
            icon={f.icon} label={f.label} sub={f.sub}
            count={f.count} tone={f.tone}
            onClick={() => goto(f.id)}
          />
        ))}
      </div>
    </aside>
  );
};

const SidebarHeader = ({ children }) => (
  <div style={{
    padding: '0 20px 6px', fontSize: 10, color: '#8a94a8',
    letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: 700,
  }}>{children}</div>
);

const TONE_BG = {
  amber: { fg: '#8a5a00', bg: '#fff6e5' },
  blue:  { fg: '#1e3a8a', bg: '#e7f0ff' },
  red:   { fg: '#8f1d1d', bg: '#fdecec' },
  green: { fg: '#1a6b3a', bg: '#e7f5ec' },
  gray:  { fg: '#4a5468', bg: '#eef1f5' },
};

const SidebarItem = ({ active, icon, label, sub, count, tone, onClick }) => {
  const [hover, setHover] = React.useState(false);
  const tinted = tone && count > 0;
  const t = TONE_BG[tone] || TONE_BG.gray;
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 16px', cursor: 'pointer',
        background: active ? '#f3f6ff' : (hover ? '#f8f9fc' : 'transparent'),
        borderLeft: `3px solid ${active ? '#2b4cb6' : 'transparent'}`,
        paddingLeft: 13,
      }}>
      <Icon name={icon} size={15} color={active ? '#2b4cb6' : '#6b7587'} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: active ? 600 : 500,
          color: active ? '#1a2230' : '#1a2230', lineHeight: 1.2,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: '#8a94a8', marginTop: 1, lineHeight: 1.2 }}>{sub}</div>}
      </div>
      {count != null && count > 0 && (
        <span style={{
          fontSize: 11, fontWeight: 700,
          background: tinted ? t.bg : (active ? '#e7f0ff' : '#eef1f5'),
          color: tinted ? t.fg : (active ? '#2b4cb6' : '#6b7587'),
          padding: '1px 7px', borderRadius: 10,
          fontVariantNumeric: 'tabular-nums', minWidth: 20, textAlign: 'center',
        }}>{count}</span>
      )}
    </div>
  );
};

window.Sidebar = Sidebar;
