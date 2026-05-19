// Requestor (A) — Alice's views

// Dashboard: now just the page header + searchable Recent Activity.
// Attention items live in the bell. Status counts live in the sidebar.
const RequestorDashboard = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader
        title="Dashboard"
        subtitle="Recent transfers — search, filter, and open any item."
      />
      <window.RecentActivity limit={25} />
    </div>
  );
};

const PageHeader = ({ title, subtitle, action }) => (
  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
    <div>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: '#1a2230', letterSpacing: -0.2 }}>{title}</h1>
      {subtitle && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7587' }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);
window.PageHeader = PageHeader;

const StatCard = ({ label, value, tone, icon }) => {
  const tones = {
    amber: { fg: '#8a5a00', bg: '#fff6e5' },
    blue:  { fg: '#1e3a8a', bg: '#e7f0ff' },
    red:   { fg: '#8f1d1d', bg: '#fdecec' },
    green: { fg: '#1a6b3a', bg: '#e7f5ec' },
  }[tone];
  return (
    <div style={{
      background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6,
      padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 14,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 6, background: tones.bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={icon} size={18} color={tones.fg} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: '#1a2230', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
        <div style={{ fontSize: 12, color: '#6b7587', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
};
window.StatCard = StatCard;

const BenefitCard = ({ icon, tone, title, body }) => {
  const tones = { green: '#1a6b3a', blue: '#1e3a8a', amber: '#8a5a00', red: '#8f1d1d' }[tone];
  return (
    <div style={{
      background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6, padding: 20,
      display: 'flex', gap: 14, alignItems: 'flex-start',
    }}>
      <Icon name={icon} size={20} color={tones} style={{ marginTop: 2 }} />
      <div>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#1a2230' }}>{title}</h4>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: '#4a5468', lineHeight: 1.55 }}>{body}</p>
      </div>
    </div>
  );
};
window.BenefitCard = BenefitCard;

// Transfer table (shared across roles)
const TransferTable = ({ transfers, showRequestor = true, onRowClick, emptyNote = 'No transfers yet.' }) => {
  const { users, isOverdue, openTransfer } = window.useApp();
  if (transfers.length === 0) {
    return <div style={{ padding: 32, textAlign: 'center', color: '#8a94a8', fontSize: 13 }}>{emptyNote}</div>;
  }
  return (
    <Table>
      <thead>
        <tr>
          <Th w={130}>Transfer ID</Th>
          <Th w={140}>Status</Th>
          {showRequestor && <Th>Requestor</Th>}
          <Th>Recipient</Th>
          <Th w={90}>Assets</Th>
          <Th w={130}>Last update</Th>
          <Th w={60}></Th>
        </tr>
      </thead>
      <tbody>
        {transfers.map(t => {
          const overdue = isOverdue(t);
          return (
            <tr key={t.id}
                onClick={() => (onRowClick || openTransfer)(t)}
                style={{ cursor: 'pointer' }}
                className="row-hover">
              <Td><Mono style={{ fontWeight: 500 }}>{t.id}</Mono></Td>
              <Td><StatusBadge status={t.status} overdue={overdue} /></Td>
              {showRequestor && <Td><UserChip user={users[t.requestor]} showDept={false} /></Td>}
              <Td><UserChip user={users[t.recipient]} showDept={false} /></Td>
              <Td><span style={{ fontWeight: 500 }}>{t.assets.length}</span> <span style={{ color: '#8a94a8', fontSize: 12 }}>items</span></Td>
              <Td>
                <div style={{ fontSize: 12, color: '#4a5468' }}>{relTime(t.updatedAt)}</div>
                {overdue && <div style={{ fontSize: 11, color: '#a3221d', fontWeight: 500, marginTop: 2 }}>Overdue {Math.floor(daysBetween(window.MOCK_NOW, t.recipientDueAt))}d</div>}
              </Td>
              <Td style={{ textAlign: 'right' }}><Icon name="chevron" size={14} color="#8a94a8" /></Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
};
window.TransferTable = TransferTable;

// My assets view — shown when Requestor picks "My Assets"
const MyAssets = () => {
  const { currentUser, assets } = window.useApp();
  const mine = assets.filter(a => a.owner === currentUser.id);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="My assets" subtitle={`${mine.length} items currently assigned to you.`} />
      <Card noPad>
        <AssetTable assets={mine} />
      </Card>
    </div>
  );
};
window.MyAssets = MyAssets;

const AssetTable = ({ assets, showOwner = false }) => {
  const { users } = window.useApp();
  return (
    <Table>
      <thead>
        <tr>
          <Th w={200}>Serial Number</Th>
          <Th w={140}>Category</Th>
          <Th>Model</Th>
          <Th w={180}>Spec</Th>
          {showOwner && <Th w={180}>Owner</Th>}
          <Th w={140}>Location</Th>
          <Th w={100} style={{ textAlign: 'right' }}>Value</Th>
        </tr>
      </thead>
      <tbody>
        {assets.map(a => (
          <tr key={a.sn} className="row-hover">
            <Td><Mono>{a.sn}</Mono></Td>
            <Td><CategoryChip category={a.category} /></Td>
            <Td style={{ fontWeight: 500 }}>{a.model}</Td>
            <Td style={{ color: '#4a5468', fontSize: 12 }}>{a.spec}</Td>
            {showOwner && <Td><UserChip user={users[a.owner]} showDept={false} /></Td>}
            <Td><Mono style={{ color: '#6b7587' }}>{a.location}</Mono></Td>
            <Td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#4a5468' }}>{money(a.value)}</Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
};
window.AssetTable = AssetTable;

const CATEGORY_COLORS = {
  'CPU':              { hue: 250 },
  'Memory':           { hue: 200 },
  'Drive':            { hue: 170 },
  'Power Supply':     { hue: 40  },
  'Cable':            { hue: 20  },
  'Networking Card':  { hue: 130 },
  'Controller':       { hue: 290 },
  'GPU':              { hue: 330 },
};

const CategoryChip = ({ category }) => {
  const hue = (CATEGORY_COLORS[category] || { hue: 220 }).hue;
  return (
    <span style={{
      display: 'inline-block',
      background: `oklch(0.95 0.04 ${hue})`,
      color: `oklch(0.35 0.08 ${hue})`,
      padding: '2px 8px', borderRadius: 3,
      fontSize: 11, fontWeight: 500, letterSpacing: 0.2,
    }}>{category}</span>
  );
};
window.CategoryChip = CategoryChip;

window.RequestorDashboard = RequestorDashboard;
