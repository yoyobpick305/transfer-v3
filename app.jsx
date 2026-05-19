// Main app — state, routing, glue

const { useState, useEffect, useMemo, useCallback, useRef } = React;

const App = () => {
  const [role, setRole] = useState('A');
  const [module, setModule] = useState('transfer');
  const [view, setView] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState(null); // sidebar status filter id
  const [transfers, setTransfers] = useState(() => JSON.parse(JSON.stringify(window.MOCK_TRANSFERS)));
  const [assets, setAssets] = useState(() => JSON.parse(JSON.stringify(window.MOCK_ASSETS)));
  const [users] = useState(window.MOCK_USERS);
  const [showNewTransfer, setShowNewTransfer] = useState(false);
  const [showModulePicker, setShowModulePicker] = useState(false);
  const [openTransferId, setOpenTransferId] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "overdueDays": 3,
    "initialRole": "A"
  }/*EDITMODE-END*/;
  const [overdueDays, setOverdueDaysState] = useState(TWEAK_DEFAULTS.overdueDays);

  const currentUser = users[window.ROLES[role].userId];

  // Reset view when role changes (audit only for B)
  useEffect(() => {
    if (view === 'audit' && role !== 'B') setView('dashboard');
  }, [role, view]);

  // Edit mode plumbing
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === '__activate_edit_mode') setEditMode(true);
      else if (e.data?.type === '__deactivate_edit_mode') setEditMode(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  const setOverdueDays = (n) => {
    setOverdueDaysState(n);
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { overdueDays: n } }, '*');
  };

  // Overdue = recipient hasn't accepted within overdueDays since submission
  const isOverdue = useCallback((t) => {
    if (t.status !== 'pending_recipient') return false;
    const submittedAt = t.timeline.find(e => e.event === 'submitted')?.at || t.createdAt;
    return daysBetween(window.MOCK_NOW, submittedAt) > overdueDays;
  }, [overdueDays]);

  const now = () => window.MOCK_NOW;

  const nextId = () => {
    const nums = transfers.map(t => parseInt(t.id.split('-').pop(), 10)).filter(n => !isNaN(n));
    const max = Math.max(0, ...nums);
    return `TR-2026-${String(max + 1).padStart(4, '0')}`;
  };

  const submitTransfer = ({ assets: sns, recipient, reason }) => {
    const id = nextId();
    const newT = {
      id, requestor: currentUser.id, recipient, assets: sns, reason,
      status: 'pending_recipient', createdAt: now(), updatedAt: now(),
      recipientDueAt: new Date(new Date(now()).getTime() + overdueDays * 86400000).toISOString(),
      timeline: [{ at: now(), by: currentUser.id, event: 'submitted', note: 'Pre-transfer submitted — awaiting recipient acceptance.' }],
    };
    setTransfers(prev => [newT, ...prev]);
    setView('transfers'); setStatusFilter(null);
  };

  // Step 2: recipient accepts + provides Estimated Return Date → status moves to pending_admin
  const acceptTransfer = (id, estimatedReturnDate) => {
    setTransfers(prev => prev.map(t => t.id === id ? {
      ...t, status: 'pending_admin', updatedAt: now(),
      estimatedReturnDate,
      timeline: [...t.timeline, { at: now(), by: currentUser.id, event: 'accepted', note: `Accepted. Estimated return: ${estimatedReturnDate}.` }],
    } : t));
  };

  // Step 3: Central Library final approval → status moves to completed; ownership flips
  const approveTransfer = (id) => {
    setTransfers(prev => prev.map(t => {
      if (t.id !== id) return t;
      setAssets(as => as.map(a => t.assets.includes(a.sn) ? { ...a, owner: t.recipient } : a));
      return {
        ...t, status: 'completed', updatedAt: now(),
        timeline: [...t.timeline, { at: now(), by: currentUser.id, event: 'approved', note: 'Final approval granted. Ownership transferred.' }],
      };
    }));
  };

  const rejectTransfer = (id, note = 'Rejected.') => {
    setTransfers(prev => prev.map(t => t.id === id ? {
      ...t, status: 'rejected', updatedAt: now(),
      timeline: [...t.timeline, { at: now(), by: currentUser.id, event: 'rejected', note }],
    } : t));
  };

  // Recipient declines
  const rejectReceipt = (id, note = 'Recipient declined.') => {
    setTransfers(prev => prev.map(t => t.id === id ? {
      ...t, status: 'rejected', updatedAt: now(),
      timeline: [...t.timeline, { at: now(), by: currentUser.id, event: 'rejected', note }],
    } : t));
  };

  const openTransfer = (t) => setOpenTransferId(t.id);
  const startNewTransfer = () => setShowNewTransfer(true);
  const resetDemo = () => {
    setTransfers(JSON.parse(JSON.stringify(window.MOCK_TRANSFERS)));
    setAssets(JSON.parse(JSON.stringify(window.MOCK_ASSETS)));
  };

  const ctx = {
    role, setRole, module, setModule, view, setView,
    statusFilter, setStatusFilter,
    transfers, setTransfers, assets, setAssets, users, currentUser,
    showNewTransfer, setShowNewTransfer,
    showModulePicker, setShowModulePicker,
    openTransferId, setOpenTransferId,
    openTransfer, startNewTransfer,
    submitTransfer, acceptTransfer, approveTransfer, rejectTransfer, rejectReceipt,
    isOverdue, overdueDays, setOverdueDays, editMode, resetDemo,
  };

  // Render content per active module
  let content = null;
  if (module !== 'transfer') {
    content = <window.ModulePlaceholder moduleId={module} />;
  } else if (view === 'dashboard') {
    if (role === 'A') content = <window.RequestorDashboard />;
    else if (role === 'B') content = <window.AdminDashboard />;
    else content = <window.RecipientDashboard />;
  } else if (view === 'assets') {
    content = <window.MyAssets />;
  } else if (view === 'transfers') {
    content = <window.TransfersPage />;
  } else if (view === 'audit') {
    content = <window.AuditLogPage />;
  }

  return (
    <window.AppCtx.Provider value={ctx}>
      <div data-screen-label={`${role} - ${module} - ${view}`} style={{
        minHeight: '100vh', background: '#f4f6fa',
        color: '#1a2230',
      }}>
        <window.TopBar />
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <window.Sidebar />
          <main style={{ flex: 1, minWidth: 0, padding: '24px 28px 80px', maxWidth: 1280 }}>
            {content}
          </main>
        </div>
        <window.NewTransferModal />
        <window.ModulePicker />
        <window.TransferDetailDrawer />
        <window.TweaksPanel />
      </div>
    </window.AppCtx.Provider>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
