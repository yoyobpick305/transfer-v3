// Visual approval-flow stepper.
// NEW flow: Submitted → Recipient Accepts (sets Estimated Return Date) → Admin Final Approval → Completed
// Current step is outlined in blue; completed steps are green; rejected step is red.

const ApprovalFlow = ({ transfer, compact = false }) => {
  const { users } = window.useApp();
  const isOverdue = window.useApp().isOverdue(transfer);

  const submittedEvt = transfer.timeline.find(e => e.event === 'submitted');
  const acceptedEvt  = transfer.timeline.find(e => e.event === 'accepted');
  const approvedEvt  = transfer.timeline.find(e => e.event === 'approved');
  const rejectedEvt  = transfer.timeline.find(e => e.event === 'rejected');

  // Step indices: 0=Submitted, 1=Recipient, 2=Admin, 3=Completed
  let currentIdx;
  if (transfer.status === 'pending_recipient')   currentIdx = 1;
  else if (transfer.status === 'pending_admin')  currentIdx = 2;
  else if (transfer.status === 'completed')      currentIdx = 3;
  else if (transfer.status === 'rejected')       currentIdx = acceptedEvt ? 2 : 1;
  else                                           currentIdx = 0;

  const rejectedAt = transfer.status === 'rejected' ? (acceptedEvt ? 2 : 1) : null;

  const steps = [
    {
      key: 'submitted', label: 'Submitted',
      sub: submittedEvt ? users[submittedEvt.by]?.name : 'Pending',
      at: submittedEvt?.at, icon: 'plus',
    },
    {
      key: 'recipient', label: 'Recipient Accepts',
      sub: acceptedEvt
        ? `Accepted · ${users[acceptedEvt.by]?.name}${transfer.estimatedReturnDate ? ` · ETA ${transfer.estimatedReturnDate}` : ''}`
        : rejectedAt === 1 ? `Declined · ${users[rejectedEvt?.by]?.name || 'Recipient'}`
        : transfer.status === 'pending_recipient'
            ? (isOverdue ? 'Overdue — reminded' : 'Awaiting acceptance + return date')
            : 'Pending',
      at: acceptedEvt?.at || (rejectedAt === 1 ? rejectedEvt?.at : null), icon: 'inbox',
    },
    {
      key: 'admin', label: 'Admin Final Approval',
      sub: approvedEvt ? `Approved · ${users[approvedEvt.by]?.name || 'Admin'}` :
           rejectedAt === 2 ? `Rejected · ${users[rejectedEvt?.by]?.name || 'Admin'}` :
           transfer.status === 'pending_admin' ? 'Awaiting Central Library' :
           'Pending',
      at: approvedEvt?.at || (rejectedAt === 2 ? rejectedEvt?.at : null), icon: 'user',
    },
    {
      key: 'completed', label: 'Completed',
      sub: transfer.status === 'completed' ? 'Ownership transferred' :
           transfer.status === 'rejected' ? 'Closed' : 'Pending',
      at: approvedEvt?.at, icon: 'check',
    },
  ];

  return (
    <div style={{
      display: 'flex', alignItems: 'stretch', gap: 0,
      background: '#fff', border: '1px solid #e3e7ee', borderRadius: 6,
      padding: compact ? '14px 16px' : '18px 20px',
      overflowX: 'auto',
    }}>
      {steps.map((s, i) => {
        const isCurrent  = i === currentIdx && transfer.status !== 'completed' && transfer.status !== 'rejected';
        const isDone     = i < currentIdx || (transfer.status === 'completed' && i <= 3);
        const isRejected = rejectedAt === i;
        const isFuture   = !isCurrent && !isDone && !isRejected;
        const isOverdueStep = isCurrent && isOverdue;
        return (
          <React.Fragment key={s.key}>
            <Step step={s} index={i}
              isCurrent={isCurrent} isDone={isDone}
              isRejected={isRejected} isFuture={isFuture}
              isOverdue={isOverdueStep} compact={compact}
            />
            {i < steps.length - 1 && (
              <Connector
                done={i < currentIdx || (transfer.status === 'completed')}
                rejected={isRejected || (rejectedAt !== null && i >= rejectedAt)}
                future={i >= currentIdx && transfer.status !== 'completed'}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Step = ({ step, index, isCurrent, isDone, isRejected, isFuture, isOverdue, compact }) => {
  let circleBg, circleFg, circleBorder, labelColor, subColor, ring;
  if (isRejected) {
    circleBg = '#fdecec'; circleFg = '#a3221d'; circleBorder = '#e6b4b2';
    labelColor = '#8f1d1d'; subColor = '#a3221d'; ring = 'transparent';
  } else if (isCurrent) {
    circleBg = '#fff'; circleFg = '#2b4cb6'; circleBorder = '#2b4cb6';
    labelColor = '#1a2230'; subColor = isOverdue ? '#a3221d' : '#2b4cb6';
    ring = isOverdue ? '#a3221d' : '#2b4cb6';
  } else if (isDone) {
    circleBg = '#1a6b3a'; circleFg = '#fff'; circleBorder = '#1a6b3a';
    labelColor = '#1a2230'; subColor = '#1a6b3a'; ring = 'transparent';
  } else {
    circleBg = '#f4f6fa'; circleFg = '#8a94a8'; circleBorder = '#d1d6df';
    labelColor = '#8a94a8'; subColor = '#8a94a8'; ring = 'transparent';
  }

  const icon = isRejected ? 'x' : isDone ? 'check' : step.icon;

  return (
    <div style={{
      flex: 1, minWidth: compact ? 130 : 160,
      padding: compact ? '6px 4px' : '4px 6px',
      borderRadius: 6,
      border: `1.5px solid ${ring}`,
      background: isCurrent ? (isOverdue ? '#fff8f8' : '#f3f6ff') : 'transparent',
      transition: 'background 120ms',
      boxShadow: isCurrent ? `0 0 0 3px ${isOverdue ? 'rgba(163,34,29,0.08)' : 'rgba(43,76,182,0.10)'}` : 'none',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 8 : 10 }}>
        <div style={{
          width: compact ? 28 : 32, height: compact ? 28 : 32, borderRadius: '50%',
          background: circleBg, border: `1.5px solid ${circleBorder}`, color: circleFg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {isDone || isRejected
            ? <Icon name={icon} size={compact ? 14 : 16} color={circleFg} />
            : isCurrent
              ? <Icon name={step.icon} size={compact ? 14 : 16} color={circleFg} />
              : (index + 1)}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{
            fontSize: 10, fontWeight: 700, letterSpacing: 0.6, textTransform: 'uppercase',
            color: subColor, lineHeight: 1.2, marginBottom: 2,
          }}>
            Step {index + 1}{isCurrent && !isOverdue ? ' · current' : ''}{isOverdue ? ' · overdue' : ''}{isRejected ? ' · rejected' : ''}
          </div>
          <div style={{
            fontSize: compact ? 12 : 13, fontWeight: 600, color: labelColor, lineHeight: 1.25,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{step.label}</div>
          <div style={{
            fontSize: 11, color: subColor, marginTop: 2, lineHeight: 1.3,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {step.sub}
          </div>
          {step.at && (isDone || isRejected) && (
            <div style={{ fontSize: 10, color: '#8a94a8', marginTop: 1, fontVariantNumeric: 'tabular-nums' }}>
              {window.fmtDate(step.at)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Connector = ({ done, rejected, future }) => {
  const color = rejected ? '#e6b4b2' : done ? '#1a6b3a' : '#d1d6df';
  return (
    <div style={{
      width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <svg width="32" height="14" viewBox="0 0 32 14">
        <line x1="2" y1="7" x2="24" y2="7" stroke={color} strokeWidth="1.6"
              strokeDasharray={future ? '3 3' : 'none'} />
        <path d="M22 3l5 4-5 4" fill="none" stroke={color} strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

window.ApprovalFlow = ApprovalFlow;
