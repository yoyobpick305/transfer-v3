// Admin (B) views + Recipient (C) views + Transfer detail

// ------------- Admin (B) -------------
const AdminDashboard = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Dashboard"
        subtitle="Recent transfers across all teams — search, filter, and open any item." />
      <window.RecentActivity limit={30} />
    </div>
  );
};

// ------------- Recipient (C) -------------
const RecipientDashboard = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Dashboard"
        subtitle="Recent transfers addressed to you — search, filter, and open any item." />
      <window.RecentActivity limit={20} />
    </div>
  );
};

// ------------- Recipient Accept Form -------------
// Used by drawer + (optionally) inline on recipient dashboards.
const RecipientAcceptForm = ({ transfer, onDone }) => {
  const { acceptTransfer, rejectReceipt } = window.useApp();
  // Default ETA = MOCK_NOW + 90 days
  const defaultEta = (() => {
    const d = new Date(window.MOCK_NOW);
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  })();
  const [eta, setEta] = useState(transfer.estimatedReturnDate || defaultEta);
  const minDate = window.MOCK_NOW.slice(0, 10);

  return (
    <div style={{
      background: '#f3f6ff', border: '1px solid #c4d4f5', borderRadius: 6, padding: 14,
      display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6, background: '#e7f0ff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><Icon name="clock" size={15} color="#1e3a8a" /></div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230' }}>Accept & schedule return</div>
          <div style={{ fontSize: 11, color: '#4a5468', marginTop: 1 }}>
            Confirm receipt and set when you expect to return these assets. Central Library reviews after you accept.
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        <label style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: '#4a5468', fontWeight: 600, marginBottom: 4, letterSpacing: 0.3 }}>
            Estimated Return Date <span style={{ color: '#a3221d' }}>*</span>
          </div>
          <input type="date" value={eta} min={minDate}
            onChange={e => setEta(e.target.value)}
            style={{
              width: '100%', height: 36, padding: '0 10px',
              background: '#fff', border: '1px solid #d1d6df', borderRadius: 4,
              fontSize: 13, color: '#1a2230', fontFamily: 'inherit', boxSizing: 'border-box',
            }} />
        </label>
        <div style={{ display: 'flex', gap: 8, paddingBottom: 0 }}>
          <Button variant="danger" iconLeft={<Icon name="x" size={14} />}
            onClick={() => { rejectReceipt(transfer.id); onDone && onDone(); }}>
            Decline
          </Button>
          <Button variant="success" iconLeft={<Icon name="check" size={14} color="#fff" />}
            disabled={!eta}
            onClick={() => { acceptTransfer(transfer.id, eta); onDone && onDone(); }}>
            Accept & forward to Admin
          </Button>
        </div>
      </div>
    </div>
  );
};
window.RecipientAcceptForm = RecipientAcceptForm;

// ------------- Transfer detail drawer (shared) -------------
const TransferDetailDrawer = () => {
  const { openTransferId, setOpenTransferId, transfers, users, assets, currentUser, role,
    approveTransfer, rejectTransfer, isOverdue } = window.useApp();

  const t = transfers.find(x => x.id === openTransferId);
  if (!t) return null;
  const snSet = new Set(t.assets);
  const items = assets.filter(a => snSet.has(a.sn));
  const overdue = isOverdue(t);
  const totalValue = items.reduce((s, a) => s + a.value, 0);

  const canApproveAsAdmin = role === 'B' && t.status === 'pending_admin';
  const canAcceptAsRecipient = role === 'C' && t.status === 'pending_recipient' && t.recipient === currentUser.id;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(20,28,42,0.25)', zIndex: 90,
      display: 'flex', justifyContent: 'flex-end',
    }} onClick={() => setOpenTransferId(null)}>
      <div onClick={e => e.stopPropagation()} style={{
        width: 680, background: '#f8f9fc', height: '100vh', overflow: 'auto',
        boxShadow: '-20px 0 60px rgba(10,20,40,0.2)',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #e3e7ee', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: '#8a94a8', letterSpacing: 1, textTransform: 'uppercase' }}>Transfer</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1a2230', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Mono style={{ fontSize: 14, fontWeight: 600 }}>{t.id}</Mono>
              <StatusBadge status={t.status} overdue={overdue} />
            </div>
          </div>
          <button onClick={() => setOpenTransferId(null)} style={{
            width: 32, height: 32, borderRadius: 4, background: 'transparent', border: 'none', cursor: 'pointer',
          }}><Icon name="x" size={18} color="#6b7587" /></button>
        </div>

        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <window.ApprovalFlow transfer={t} />

          {canAcceptAsRecipient && (
            <RecipientAcceptForm transfer={t} onDone={() => setOpenTransferId(null)} />
          )}

          <Card>
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', rowGap: 12, alignItems: 'center' }}>
              <div style={{ fontSize: 12, color: '#6b7587' }}>From</div>
              <UserChip user={users[t.requestor]} />
              <div style={{ fontSize: 12, color: '#6b7587' }}>To</div>
              <UserChip user={users[t.recipient]} />
              <div style={{ fontSize: 12, color: '#6b7587' }}>Reason</div>
              <div style={{ fontSize: 13, color: '#1a2230' }}>{t.reason}</div>
              <div style={{ fontSize: 12, color: '#6b7587' }}>Assets</div>
              <div style={{ fontSize: 13 }}>{items.length} items · <span style={{ color: '#6b7587' }}>{money(totalValue)}</span></div>
              {t.estimatedReturnDate && (
                <>
                  <div style={{ fontSize: 12, color: '#6b7587' }}>Estimated Return Date</div>
                  <div style={{ fontSize: 13, color: '#1a2230', fontWeight: 500 }}>
                    <Mono>{t.estimatedReturnDate}</Mono>
                    <span style={{ color: '#6b7587', marginLeft: 8, fontWeight: 400 }}>(set by recipient)</span>
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card title={`Assets (${items.length})`} noPad>
            <AssetTable assets={items} />
          </Card>

          <Card title="Timeline" noPad>
            <div style={{ padding: '8px 16px' }}>
              {t.timeline.map((e, i) => <TimelineEvent key={i} event={e} />)}
            </div>
          </Card>

          {canApproveAsAdmin && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="danger" iconLeft={<Icon name="x" size={14} />}
                onClick={() => { rejectTransfer(t.id, 'Please attach PO.'); setOpenTransferId(null); }}>
                Reject
              </Button>
              <Button variant="success" iconLeft={<Icon name="check" size={14} color="#fff" />}
                onClick={() => { approveTransfer(t.id); setOpenTransferId(null); }}>
                Grant Final Approval
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TimelineEvent = ({ event }) => {
  const { users } = window.useApp();
  const eventMeta = {
    submitted: { label: 'Submitted',                    tone: '#1e3a8a', dot: '#2b4cb6' },
    accepted:  { label: 'Recipient accepted',           tone: '#1a6b3a', dot: '#1a6b3a' },
    approved:  { label: 'Final approval (admin)',       tone: '#1a6b3a', dot: '#1a6b3a' },
    rejected:  { label: 'Rejected',                     tone: '#8f1d1d', dot: '#a3221d' },
    reminded:  { label: 'Overdue reminder sent',        tone: '#8a5a00', dot: '#b8860b' },
  }[event.event] || { label: event.event, tone: '#4a5468', dot: '#6b7587' };
  const actor = event.by === 'system' ? { name: 'System', id: 'system', avatar: 'SY' } : users[event.by];
  return (
    <div style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid #f4f6fa' }}>
      <div style={{ width: 10, height: 10, borderRadius: '50%', background: eventMeta.dot, marginTop: 5, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, color: '#1a2230' }}>
          <b style={{ color: eventMeta.tone }}>{eventMeta.label}</b>
          <span style={{ color: '#6b7587' }}> · {actor.name}</span>
        </div>
        <div style={{ fontSize: 12, color: '#6b7587', marginTop: 2 }}>{event.note}</div>
        <div style={{ fontSize: 11, color: '#8a94a8', marginTop: 2 }}>{fmtDate(event.at)} · {relTime(event.at)}</div>
      </div>
    </div>
  );
};

// ------------- Shared pages -------------
const TransfersPage = () => {
  const { transfers, currentUser, role, isOverdue, statusFilter } = window.useApp();
  const [tab, setTab] = useState('all');

  useEffect(() => {
    if (statusFilter === 'pending_recipient') setTab('pending_recipient');
    else if (statusFilter === 'pending_admin')   setTab('pending_admin');
    else if (statusFilter === 'overdue')         setTab('overdue');
    else if (statusFilter === 'completed')       setTab('completed');
    else if (statusFilter === 'rejected')        setTab('rejected');
    else if (statusFilter === null)              setTab('all');
  }, [statusFilter, role]);

  let list = transfers;
  if (role === 'A') list = list.filter(t => t.requestor === currentUser.id);
  if (role === 'C') list = list.filter(t => t.recipient === currentUser.id);

  const tabs = role === 'B'
    ? [
        { id: 'all',               label: 'All',                 n: list.length },
        { id: 'pending_recipient', label: 'Awaiting recipient',  n: list.filter(t => t.status === 'pending_recipient').length },
        { id: 'pending_admin',     label: 'Final approval queue',n: list.filter(t => t.status === 'pending_admin').length },
        { id: 'overdue',           label: 'Overdue',             n: list.filter(isOverdue).length },
        { id: 'completed',         label: 'Completed',           n: list.filter(t => t.status === 'completed').length },
      ]
    : [
        { id: 'all',      label: 'All',         n: list.length },
        { id: 'active',   label: 'Active',      n: list.filter(t => t.status === 'pending_admin' || t.status === 'pending_recipient').length },
        { id: 'completed',label: 'Completed',   n: list.filter(t => t.status === 'completed').length },
        { id: 'rejected', label: 'Rejected',    n: list.filter(t => t.status === 'rejected').length },
      ];

  const filtered = tab === 'all' ? list
    : tab === 'active' ? list.filter(t => t.status === 'pending_admin' || t.status === 'pending_recipient')
    : tab === 'overdue' ? list.filter(isOverdue)
    : list.filter(t => t.status === tab);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Transfers" subtitle="Complete, auditable history of asset movements." />
      <Card noPad>
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #eef1f5', padding: '0 12px' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              padding: '12px 14px', fontSize: 13, fontFamily: 'inherit',
              color: tab === t.id ? '#1a2230' : '#6b7587',
              fontWeight: tab === t.id ? 600 : 500,
              borderBottom: tab === t.id ? '2px solid #2b4cb6' : '2px solid transparent',
              marginBottom: -1,
            }}>
              {t.label}
              <span style={{
                marginLeft: 6, fontSize: 11, color: '#6b7587',
                background: '#eef1f5', padding: '1px 6px', borderRadius: 8,
              }}>{t.n}</span>
            </button>
          ))}
        </div>
        <TransferTable transfers={filtered} showRequestor={true} />
      </Card>
    </div>
  );
};

const AuditLogPage = () => {
  const { transfers, users } = window.useApp();
  const events = transfers.flatMap(t => t.timeline.map(e => ({ ...e, transferId: t.id })))
    .sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Audit log" subtitle="Every state change, captured automatically. No manual reconciliation needed." />
      <Card noPad>
        <Table>
          <thead>
            <tr>
              <Th w={160}>Timestamp</Th>
              <Th w={140}>Transfer</Th>
              <Th w={150}>Event</Th>
              <Th w={160}>Actor</Th>
              <Th>Note</Th>
            </tr>
          </thead>
          <tbody>
            {events.map((e, i) => {
              const actor = e.by === 'system' ? { name: 'System', id: 'system', avatar: 'SY' } : users[e.by];
              return (
                <tr key={i} className="row-hover">
                  <Td><Mono style={{ color: '#6b7587' }}>{fmtDate(e.at)}</Mono></Td>
                  <Td><Mono>{e.transferId}</Mono></Td>
                  <Td><EventBadge event={e.event} /></Td>
                  <Td>{e.by === 'system' ? <span style={{ fontSize: 12, color: '#6b7587' }}>System</span> : <UserChip user={actor} showDept={false} />}</Td>
                  <Td style={{ color: '#4a5468', fontSize: 12 }}>{e.note}</Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </div>
  );
};

const EventBadge = ({ event }) => {
  const map = {
    submitted: { l: 'Submitted',       t: '#1e3a8a', bg: '#e7f0ff' },
    accepted:  { l: 'Accepted',        t: '#1a6b3a', bg: '#e7f5ec' },
    approved:  { l: 'Final approval',  t: '#1a6b3a', bg: '#e7f5ec' },
    rejected:  { l: 'Rejected',        t: '#8f1d1d', bg: '#fdecec' },
    reminded:  { l: 'Reminded',        t: '#8a5a00', bg: '#fff6e5' },
  }[event] || { l: event, t: '#4a5468', bg: '#eef1f5' };
  return <span style={{
    display: 'inline-block', padding: '2px 8px', fontSize: 11, fontWeight: 600,
    color: map.t, background: map.bg, borderRadius: 3,
  }}>{map.l}</span>;
};

Object.assign(window, {
  AdminDashboard, RecipientDashboard, TransferDetailDrawer, TransfersPage, AuditLogPage,
});
