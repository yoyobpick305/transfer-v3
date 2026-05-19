// Create Transfer flow — the key "pick don't type" UX

const NewTransferModal = () => {
  const { showNewTransfer, setShowNewTransfer, currentUser, assets, users, submitTransfer } = window.useApp();
  const [step, setStep] = useState(1); // 1=assets 2=recipient 3=review
  const [selectedSNs, setSelectedSNs] = useState(new Set());
  const [recipient, setRecipient] = useState(null);
  const [reason, setReason] = useState('');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  useEffect(() => {
    if (showNewTransfer) {
      setStep(1); setSelectedSNs(new Set()); setRecipient(null); setReason(''); setQuery(''); setCatFilter('All');
    }
  }, [showNewTransfer]);

  if (!showNewTransfer) return null;

  const myAssets = assets.filter(a => a.owner === currentUser.id);
  const categories = ['All', ...new Set(myAssets.map(a => a.category))];
  const filtered = myAssets.filter(a => {
    if (catFilter !== 'All' && a.category !== catFilter) return false;
    if (query && !(a.sn.toLowerCase().includes(query.toLowerCase()) || a.model.toLowerCase().includes(query.toLowerCase()))) return false;
    return true;
  });

  const selected = myAssets.filter(a => selectedSNs.has(a.sn));
  const totalValue = selected.reduce((s, a) => s + a.value, 0);

  const toggle = (sn) => setSelectedSNs(prev => {
    const next = new Set(prev);
    if (next.has(sn)) next.delete(sn); else next.add(sn);
    return next;
  });
  const toggleAll = () => {
    if (filtered.every(a => selectedSNs.has(a.sn))) {
      setSelectedSNs(prev => { const n = new Set(prev); filtered.forEach(a => n.delete(a.sn)); return n; });
    } else {
      setSelectedSNs(prev => { const n = new Set(prev); filtered.forEach(a => n.add(a.sn)); return n; });
    }
  };

  const canNext = step === 1 ? selectedSNs.size > 0
    : step === 2 ? recipient && recipient !== currentUser.id && reason.trim().length > 4
    : true;

  const onSubmit = () => {
    submitTransfer({ assets: [...selectedSNs], recipient, reason });
    setShowNewTransfer(false);
  };

  const otherUsers = Object.values(users).filter(u => u.id !== currentUser.id);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(20,28,42,0.45)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32,
    }} onClick={() => setShowNewTransfer(false)}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#f8f9fc', borderRadius: 8, width: '100%', maxWidth: 1040, maxHeight: '92vh',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(10,20,40,0.25)',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 24px', background: '#fff', borderBottom: '1px solid #e3e7ee',
          display: 'flex', alignItems: 'center', gap: 24,
        }}>
          <div>
            <div style={{ fontSize: 11, color: '#8a94a8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 }}>New transfer</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1a2230' }}>Pre-transfer request</div>
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Stepper current={step} steps={['Select assets', 'Choose recipient', 'Review & submit']} />
          </div>
          <button onClick={() => setShowNewTransfer(false)} style={{
            width: 32, height: 32, borderRadius: 4, background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="x" size={18} color="#6b7587" />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          {step === 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Icon name="search" size={16} color="#8a94a8" style={{ position: 'absolute', left: 10, top: 10 }} />
                    <input
                      value={query} onChange={e => setQuery(e.target.value)}
                      placeholder="Search by SN or model…"
                      style={{
                        width: '100%', height: 36, paddingLeft: 34, paddingRight: 12,
                        background: '#fff', border: '1px solid #d1d6df', borderRadius: 4,
                        fontSize: 13, color: '#1a2230', fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{
                    height: 36, padding: '0 10px', background: '#fff', border: '1px solid #d1d6df',
                    borderRadius: 4, fontSize: 13, color: '#1a2230', fontFamily: 'inherit',
                  }}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6, overflow: 'hidden' }}>
                  <Table>
                    <thead>
                      <tr>
                        <Th w={36} style={{ paddingRight: 0 }}>
                          <input type="checkbox"
                            checked={filtered.length > 0 && filtered.every(a => selectedSNs.has(a.sn))}
                            onChange={toggleAll}
                            style={{ margin: 0, cursor: 'pointer' }} />
                        </Th>
                        <Th w={180}>Serial Number</Th>
                        <Th w={120}>Category</Th>
                        <Th>Model</Th>
                        <Th w={80} style={{ textAlign: 'right' }}>Value</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(a => {
                        const checked = selectedSNs.has(a.sn);
                        return (
                          <tr key={a.sn} onClick={() => toggle(a.sn)}
                              className="row-hover"
                              style={{ cursor: 'pointer', background: checked ? '#f3f6ff' : 'transparent' }}>
                            <Td style={{ paddingRight: 0 }}>
                              <input type="checkbox" checked={checked} onChange={() => toggle(a.sn)}
                                onClick={e => e.stopPropagation()}
                                style={{ margin: 0, cursor: 'pointer' }} />
                            </Td>
                            <Td><Mono>{a.sn}</Mono></Td>
                            <Td><CategoryChip category={a.category} /></Td>
                            <Td><div style={{ fontWeight: 500 }}>{a.model}</div><div style={{ fontSize: 11, color: '#8a94a8' }}>{a.spec}</div></Td>
                            <Td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#4a5468', fontSize: 12 }}>{money(a.value)}</Td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
                <div style={{ marginTop: 10, fontSize: 11, color: '#8a94a8', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="check" size={12} color="#1a6b3a" />
                  SN values are pulled from inventory — no manual entry, zero typos.
                </div>
              </div>

              {/* Selection summary */}
              <aside style={{
                background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6,
                padding: 16, alignSelf: 'flex-start', position: 'sticky', top: 0,
              }}>
                <div style={{ fontSize: 11, color: '#8a94a8', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 }}>Selected</div>
                <div style={{ fontSize: 30, fontWeight: 600, color: '#1a2230', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                  {selectedSNs.size}
                </div>
                <div style={{ fontSize: 12, color: '#6b7587', marginTop: 4 }}>assets · {money(totalValue)} total</div>
                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflow: 'auto' }}>
                  {selected.length === 0 && <div style={{ fontSize: 12, color: '#8a94a8', padding: '8px 0' }}>Tick items on the left to add them here.</div>}
                  {selected.map(a => (
                    <div key={a.sn} style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '6px 8px', background: '#f8f9fc', borderRadius: 4,
                    }}>
                      <CategoryChip category={a.category} />
                      <Mono style={{ flex: 1, fontSize: 11 }}>{a.sn.slice(-10)}</Mono>
                      <button onClick={() => toggle(a.sn)} style={{
                        background: 'transparent', border: 'none', cursor: 'pointer', padding: 2,
                        display: 'flex', alignItems: 'center', color: '#8a94a8',
                      }}><Icon name="x" size={12} /></button>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          )}

          {step === 2 && (
            <div style={{ maxWidth: 720, margin: '0 auto' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230', marginBottom: 8 }}>Recipient</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {otherUsers.map(u => {
                  const selected = recipient === u.id;
                  return (
                    <div key={u.id} onClick={() => setRecipient(u.id)} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                      background: selected ? '#f3f6ff' : '#fff',
                      border: `1px solid ${selected ? '#2b4cb6' : '#e3e7ee'}`,
                      borderRadius: 6, cursor: 'pointer',
                    }}>
                      <Avatar user={u} size={34} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#1a2230' }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: '#6b7587' }}>{u.title} · {u.dept}</div>
                      </div>
                      {selected && <Icon name="check" size={16} color="#2b4cb6" />}
                    </div>
                  );
                })}
              </div>

              <div style={{ fontSize: 13, fontWeight: 600, color: '#1a2230', margin: '22px 0 8px' }}>Reason / notes</div>
              <textarea value={reason} onChange={e => setReason(e.target.value)}
                placeholder="Brief context for the admin reviewer — e.g. ticket number, project, rationale."
                style={{
                  width: '100%', minHeight: 96, padding: 12, resize: 'vertical',
                  background: '#fff', border: '1px solid #d1d6df', borderRadius: 4,
                  fontSize: 13, color: '#1a2230', fontFamily: 'inherit', boxSizing: 'border-box',
                }} />
            </div>
          )}

          {step === 3 && (
            <div style={{ maxWidth: 780, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card title="Review">
                <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', rowGap: 12, columnGap: 24, alignItems: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7587' }}>From</div>
                  <UserChip user={currentUser} />
                  <div style={{ fontSize: 12, color: '#6b7587' }}>To</div>
                  <UserChip user={users[recipient]} />
                  <div style={{ fontSize: 12, color: '#6b7587' }}>Reason</div>
                  <div style={{ fontSize: 13, color: '#1a2230' }}>{reason}</div>
                  <div style={{ fontSize: 12, color: '#6b7587' }}>Assets</div>
                  <div style={{ fontSize: 13, color: '#1a2230' }}>{selectedSNs.size} items · {money(totalValue)} total</div>
                </div>
              </Card>
              <Card title={`Assets (${selected.length})`} noPad>
                <AssetTable assets={selected} />
              </Card>
              <div style={{
                background: '#e7f0ff', border: '1px solid #c4d4f5', borderRadius: 6, padding: 14,
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <Icon name="arrow" size={16} color="#1e3a8a" style={{ marginTop: 2 }} />
                <div style={{ fontSize: 12, color: '#1e3a8a', lineHeight: 1.55 }}>
                  <b>What happens next:</b> the request goes to {recipient && users[recipient].name.split(' ')[0]} first — they’ll accept and set an Estimated Return Date. Once they accept, Central Library reviews for final approval. You can track every step from your dashboard.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 24px', background: '#fff', borderTop: '1px solid #e3e7ee',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ fontSize: 12, color: '#6b7587' }}>
            Step {step} of 3
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {step > 1 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
            {step < 3 && <Button variant="primary" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</Button>}
            {step === 3 && <Button variant="primary" onClick={onSubmit} iconLeft={<Icon name="check" size={14} color="#fff" />}>Submit pre-transfer</Button>}
          </div>
        </div>
      </div>
    </div>
  );
};

const Stepper = ({ current, steps }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    {steps.map((s, i) => {
      const n = i + 1;
      const done = n < current, active = n === current;
      return (
        <React.Fragment key={s}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: done ? '#1a6b3a' : active ? '#2b4cb6' : '#e3e7ee',
              color: done || active ? '#fff' : '#6b7587',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 600,
            }}>
              {done ? <Icon name="check" size={12} color="#fff" /> : n}
            </div>
            <div style={{ fontSize: 12, color: active ? '#1a2230' : '#6b7587', fontWeight: active ? 600 : 500 }}>{s}</div>
          </div>
          {i < steps.length - 1 && <div style={{ width: 24, height: 1, background: '#d1d6df' }} />}
        </React.Fragment>
      );
    })}
  </div>
);

window.NewTransferModal = NewTransferModal;
