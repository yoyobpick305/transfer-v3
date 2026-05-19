// Dashboards: attention-builder (used by bell) + searchable Recent Activity table.

// -------- Shared attention builder (used by bell notifications + anywhere else) --------
window.buildAttentionItems = ({ role, currentUser, transfers, isOverdue, users, assets, ctx }) => {
  const items = [];
  if (role === 'A') {
    transfers.forEach(t => {
      if (t.requestor !== currentUser.id) return;
      if (t.status === 'rejected') {
        const last = t.timeline[t.timeline.length - 1];
        items.push({
          id: t.id, transfer: t, severity: 'red', icon: 'alert',
          title: 'Rejected — needs revision',
          body: last?.note || 'Request was rejected.',
        });
      } else if (t.status === 'pending_recipient' && isOverdue(t)) {
        items.push({
          id: t.id, transfer: t, severity: 'red', icon: 'clock',
          title: `Recipient hasn't accepted`,
          body: `${users[t.recipient].name} is past the due date. A reminder was auto-sent.`,
        });
      }
    });
  } else if (role === 'B') {
    // Admin sees final-approval queue
    transfers.filter(t => t.status === 'pending_admin').forEach(t => {
      const total = assets.filter(a => t.assets.includes(a.sn)).reduce((s, a) => s + a.value, 0);
      items.push({
        id: t.id, transfer: t, severity: 'amber', icon: 'clock',
        title: `Final approval — ${users[t.requestor].name} → ${users[t.recipient].name}`,
        body: `${t.assets.length} item${t.assets.length === 1 ? '' : 's'} · ${window.money(total)} · ETA ${t.estimatedReturnDate || '—'}`,
      });
    });
    transfers.filter(t => t.status === 'pending_recipient' && isOverdue(t)).forEach(t => {
      items.push({
        id: t.id, transfer: t, severity: 'red', icon: 'alert',
        title: `Overdue · ${users[t.recipient].name}`,
        body: `Submitted ${window.relTime(t.timeline.find(e => e.event === 'submitted')?.at)} — recipient has not accepted.`,
      });
    });
  } else if (role === 'C') {
    transfers.filter(t => t.recipient === currentUser.id && t.status === 'pending_recipient').forEach(t => {
      const overdue = isOverdue(t);
      items.push({
        id: t.id, transfer: t, severity: overdue ? 'red' : 'blue',
        icon: overdue ? 'alert' : 'inbox',
        title: `Accept transfer — ${users[t.requestor].name}`,
        body: `${t.assets.length} item${t.assets.length === 1 ? '' : 's'} from ${users[t.requestor].dept} · set Estimated Return Date${overdue ? ' · OVERDUE' : ''}`,
      });
    });
  }
  return items;
};

// -------- Recent Activity — searchable table --------
const RecentActivity = ({ limit = 25 }) => {
  const { role, currentUser, transfers, users, openTransfer, isOverdue } = window.useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const isMine = (t) =>
    role === 'A' ? t.requestor === currentUser.id :
    role === 'B' ? true :
    role === 'C' ? t.recipient === currentUser.id : false;

  const mine = transfers.filter(isMine);

  // Flatten: each row = a transfer (most-recent event surfaced)
  const rows = useMemo(() => {
    return mine.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map(t => {
        const last = t.timeline[t.timeline.length - 1];
        return { transfer: t, lastEvt: last };
      });
  }, [mine]);

  // Filter
  const filtered = useMemo(() => rows.filter(({ transfer: t, lastEvt }) => {
    if (statusFilter !== 'all') {
      if (statusFilter === 'overdue') {
        if (!(t.status === 'pending_recipient' && isOverdue(t))) return false;
      } else if (t.status !== statusFilter) return false;
    }
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const haystack = [
      t.id,
      users[t.requestor]?.name, users[t.requestor]?.dept,
      users[t.recipient]?.name, users[t.recipient]?.dept,
      lastEvt.event, lastEvt.note,
      t.reason,
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  }).slice(0, limit), [rows, query, statusFilter, isOverdue, users, limit]);

  return (
    <Card noPad title="Recent activity" right={
      <span style={{ fontSize: 11, color: '#8a94a8', fontVariantNumeric: 'tabular-nums' }}>
        {filtered.length} of {rows.length}
      </span>
    }>
      {/* Toolbar row — search + status filter */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
        borderBottom: '1px solid #eef1f5', background: '#fafbfd',
      }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <Icon name="search" size={15} color="#8a94a8" style={{ position: 'absolute', left: 10, top: 9 }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by ID, person, dept, status, note…"
            style={{
              width: '100%', height: 32, paddingLeft: 32, paddingRight: query ? 30 : 12,
              background: '#fff', border: '1px solid #d1d6df', borderRadius: 4,
              fontSize: 13, color: '#1a2230', fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
          />
          {query && (
            <button onClick={() => setQuery('')} style={{
              position: 'absolute', right: 6, top: 6, width: 20, height: 20, borderRadius: 3,
              background: 'transparent', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="x" size={12} color="#8a94a8" />
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {[
            { id: 'all',               label: 'All' },
            { id: 'pending_recipient', label: 'Awaiting recipient' },
            { id: 'pending_admin',     label: 'Final approval' },
            { id: 'overdue',           label: 'Overdue' },
            { id: 'completed',         label: 'Completed' },
            { id: 'rejected',          label: 'Rejected' },
          ].map(s => (            <button key={s.id} onClick={() => setStatusFilter(s.id)} style={{
              fontSize: 12, padding: '6px 10px', height: 32,
              background: statusFilter === s.id ? '#1a2230' : '#fff',
              color: statusFilter === s.id ? '#fff' : '#4a5468',
              border: `1px solid ${statusFilter === s.id ? '#1a2230' : '#d1d6df'}`,
              borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500,
            }}>{s.label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Table>
        <thead>
          <tr>
            <Th w={130}>Transfer ID</Th>
            <Th w={140}>Status</Th>
            <Th>Requestor → Recipient</Th>
            <Th w={170}>Progress</Th>
            <Th w={130}>Last event</Th>
            <Th w={110}>When</Th>
            <Th w={36}></Th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan="7" style={{ padding: 40, textAlign: 'center', color: '#8a94a8', fontSize: 13 }}>
              No matching activity. {query && <button onClick={() => { setQuery(''); setStatusFilter('all'); }} style={{
                background: 'transparent', border: 'none', color: '#2b4cb6', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
              }}>Clear filters</button>}
            </td></tr>
          )}
          {filtered.map(({ transfer: t, lastEvt }) => {
            const overdue = isOverdue(t);
            const evtMeta = {
              submitted: { label: 'Submitted',       fg: '#1e3a8a', bg: '#e7f0ff' },
              accepted:  { label: 'Accepted',        fg: '#1a6b3a', bg: '#e7f5ec' },
              approved:  { label: 'Final approval',  fg: '#1a6b3a', bg: '#e7f5ec' },
              rejected:  { label: 'Rejected',        fg: '#8f1d1d', bg: '#fdecec' },
              reminded:  { label: 'Reminded',        fg: '#8a5a00', bg: '#fff6e5' },
            }[lastEvt.event] || { label: lastEvt.event, fg: '#4a5468', bg: '#eef1f5' };

            const acceptedEvt = t.timeline.find(e => e.event === 'accepted');
            let currentIdx;
            if (t.status === 'pending_recipient')   currentIdx = 1;
            else if (t.status === 'pending_admin')  currentIdx = 2;
            else if (t.status === 'completed')      currentIdx = 4;
            else if (t.status === 'rejected')       currentIdx = acceptedEvt ? 2 : 1;
            else                                    currentIdx = 0;
            const rejectedAt = t.status === 'rejected' ? (acceptedEvt ? 2 : 1) : null;

            return (
              <tr key={t.id} className="row-hover"
                  onClick={() => openTransfer(t)}
                  style={{ cursor: 'pointer' }}>
                <Td><Mono style={{ fontWeight: 500 }}>{t.id}</Mono></Td>
                <Td><StatusBadge status={t.status} overdue={overdue} /></Td>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Avatar user={users[t.requestor]} size={22} />
                    <span style={{ fontSize: 12, color: '#4a5468' }}>{users[t.requestor]?.name.split(' ')[0]}</span>
                    <Icon name="arrow" size={12} color="#8a94a8" />
                    <Avatar user={users[t.recipient]} size={22} />
                    <span style={{ fontSize: 12, color: '#4a5468' }}>{users[t.recipient]?.name.split(' ')[0]}</span>
                  </div>
                </Td>
                <Td>
                  <MiniSteps currentIdx={currentIdx} rejectedAt={rejectedAt} completed={t.status === 'completed'} overdue={overdue} />
                </Td>
                <Td>
                  <span style={{
                    display: 'inline-block', padding: '1px 7px', fontSize: 11, fontWeight: 600,
                    color: evtMeta.fg, background: evtMeta.bg, borderRadius: 3,
                  }}>{evtMeta.label}</span>
                </Td>
                <Td style={{ color: '#6b7587', fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
                  {window.relTime(lastEvt.at)}
                </Td>
                <Td style={{ textAlign: 'right' }}><Icon name="chevron" size={14} color="#8a94a8" /></Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
};

// Compact 4-step indicator: dot per step, current = blue ring, done = green fill, rejected = red X
const MiniSteps = ({ currentIdx, rejectedAt, completed, overdue }) => {
  const stepLabels = ['Submitted', 'Recipient accepts', 'Admin final approval', 'Completed'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexShrink: 0 }}>
      {[0, 1, 2, 3].map(i => {
        const done = completed || i < currentIdx;
        const isCurrent = !completed && rejectedAt === null && i === currentIdx;
        const isRejected = rejectedAt === i;
        let bg, border;
        if (isRejected) { bg = '#a3221d'; border = '#a3221d'; }
        else if (done) { bg = '#1a6b3a'; border = '#1a6b3a'; }
        else if (isCurrent) {
          bg = '#fff';
          border = overdue ? '#a3221d' : '#2b4cb6';
        } else { bg = '#fff'; border = '#d1d6df'; }
        return (
          <React.Fragment key={i}>
            <div title={stepLabels[i]} style={{
              width: 10, height: 10, borderRadius: '50%',
              background: bg, border: `1.5px solid ${border}`,
              flexShrink: 0,
              boxShadow: isCurrent ? `0 0 0 3px ${overdue ? 'rgba(163,34,29,0.18)' : 'rgba(43,76,182,0.20)'}` : 'none',
            }}>
              {isRejected && <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 3l4 4M7 3l-4 4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg>}
            </div>
            {i < 3 && <div style={{
              width: 14, height: 1.5,
              background: (completed || i < currentIdx) && rejectedAt === null ? '#1a6b3a'
                : (rejectedAt !== null && i >= rejectedAt) ? '#e6b4b2'
                : '#e3e7ee',
            }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

window.RecentActivity = RecentActivity;
