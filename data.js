// Shared mock data for the Internal Asset Transfer prototype
// Flow: requestor submits → recipient accepts (sets Estimated Return Date) → admin gives final approval → ownership flips
//
// Status mapping:
//   pending_recipient = waiting on recipient to accept + set return date (step 2)
//   pending_admin     = waiting on Central Library for final approval (step 3)
//   completed         = admin approved; ownership flipped
//   rejected          = closed at any stage

window.MOCK_USERS = {
  alice:   { id: 'alice',   name: 'Alice Chen',      dept: 'Platform Infra',    title: 'Senior SRE',       email: 'alice.chen@corp.com',   avatar: 'AC' },
  bob:     { id: 'bob',     name: 'Bob Huang',       dept: 'Central Library',   title: 'Asset Administrator', email: 'bob.huang@corp.com', avatar: 'BH' },
  carol:   { id: 'carol',   name: 'Carol Lin',       dept: 'HPC Research',      title: 'Research Engineer',email: 'carol.lin@corp.com',    avatar: 'CL' },
  david:   { id: 'david',   name: 'David Wu',        dept: 'Storage Team',      title: 'Storage Engineer', email: 'david.wu@corp.com',     avatar: 'DW' },
  emma:    { id: 'emma',    name: 'Emma Tsai',       dept: 'Network Ops',       title: 'Network Engineer', email: 'emma.tsai@corp.com',    avatar: 'ET' },
  frank:   { id: 'frank',   name: 'Frank Ortiz',     dept: 'AI Platform',       title: 'ML Infra Lead',    email: 'frank.ortiz@corp.com',  avatar: 'FO' },
  grace:   { id: 'grace',   name: 'Grace Park',      dept: 'Platform Infra',    title: 'Systems Engineer', email: 'grace.park@corp.com',   avatar: 'GP' },
  henry:   { id: 'henry',   name: 'Henry Schmidt',   dept: 'Lab Operations',    title: 'Lab Manager',      email: 'henry.s@corp.com',      avatar: 'HS' },
};

window.MOCK_ASSETS = [
  { sn: 'SN-A7F3-90K1-2240', category: 'CPU',        model: 'Intel Xeon Platinum 8480+',      spec: '56C/112T · 2.0GHz',      owner: 'alice', location: 'DC1-R14-U22', value: 12400, acquired: '2024-03-11' },
  { sn: 'SN-M2D9-4411-8817', category: 'Memory',     model: 'Samsung DDR5-5600 RDIMM 64GB',   spec: '64GB · ECC',             owner: 'alice', location: 'DC1-R14-U22', value: 420,   acquired: '2024-03-11' },
  { sn: 'SN-M2D9-4411-8818', category: 'Memory',     model: 'Samsung DDR5-5600 RDIMM 64GB',   spec: '64GB · ECC',             owner: 'alice', location: 'DC1-R14-U22', value: 420,   acquired: '2024-03-11' },
  { sn: 'SN-M2D9-4411-8819', category: 'Memory',     model: 'Samsung DDR5-5600 RDIMM 64GB',   spec: '64GB · ECC',             owner: 'alice', location: 'DC1-R14-U22', value: 420,   acquired: '2024-03-11' },
  { sn: 'SN-DR44-1120-9901', category: 'Drive',      model: 'Micron 7450 MAX NVMe 3.2TB',     spec: '3.2TB · PCIe 4.0',       owner: 'alice', location: 'DC1-R14-U22', value: 980,   acquired: '2024-05-02' },
  { sn: 'SN-DR44-1120-9902', category: 'Drive',      model: 'Micron 7450 MAX NVMe 3.2TB',     spec: '3.2TB · PCIe 4.0',       owner: 'alice', location: 'DC1-R14-U22', value: 980,   acquired: '2024-05-02' },
  { sn: 'SN-GP77-0034-1188', category: 'GPU',        model: 'NVIDIA H100 SXM5 80GB',          spec: '80GB HBM3 · 700W',       owner: 'alice', location: 'DC1-R14-U22', value: 28600, acquired: '2024-06-18' },
  { sn: 'SN-GP77-0034-1189', category: 'GPU',        model: 'NVIDIA H100 SXM5 80GB',          spec: '80GB HBM3 · 700W',       owner: 'alice', location: 'DC1-R14-U22', value: 28600, acquired: '2024-06-18' },
  { sn: 'SN-PS55-7722-3301', category: 'Power Supply', model: 'Delta DPS-2000AB 2000W Platinum', spec: '2000W · 80+ Platinum', owner: 'alice', location: 'DC1-R14-U22', value: 310,   acquired: '2024-03-11' },
  { sn: 'SN-NC88-4455-6691', category: 'Networking Card', model: 'Mellanox ConnectX-7 400GbE',spec: 'Dual 400GbE · PCIe 5.0', owner: 'alice', location: 'DC1-R14-U22', value: 1850,  acquired: '2025-01-07' },
  { sn: 'SN-CB12-0098-4412', category: 'Cable',      model: 'NVIDIA InfiniBand NDR 2m',       spec: 'NDR · 2m · QSFP-DD',     owner: 'alice', location: 'DC1-R14-U22', value: 180,   acquired: '2025-01-07' },
  { sn: 'SN-CT33-7788-9911', category: 'Controller', model: 'Broadcom MegaRAID 9560-16i',     spec: '16-port · PCIe 4.0',     owner: 'alice', location: 'DC1-R14-U22', value: 640,   acquired: '2024-07-22' },

  { sn: 'SN-A7F3-90K1-5501', category: 'CPU',        model: 'AMD EPYC 9654 96-Core',          spec: '96C/192T · 2.4GHz',      owner: 'david', location: 'DC2-R03-U08', value: 11200, acquired: '2024-02-19' },
  { sn: 'SN-GP77-9912-2201', category: 'GPU',        model: 'NVIDIA L40S 48GB',               spec: '48GB · 350W',            owner: 'frank', location: 'DC1-R22-U14', value: 9400,  acquired: '2025-02-03' },
  { sn: 'SN-DR44-5510-7700', category: 'Drive',      model: 'Solidigm D7-P5520 15.36TB',      spec: '15.36TB · PCIe 4.0',     owner: 'david', location: 'DC2-R03-U08', value: 2100,  acquired: '2024-11-14' },
  { sn: 'SN-NC88-3344-1100', category: 'Networking Card', model: 'Intel E810-CQDA2 100GbE',   spec: 'Dual 100GbE · PCIe 4.0', owner: 'emma',  location: 'NOC-CAB-A',   value: 720,   acquired: '2024-08-30' },
  { sn: 'SN-M2D9-8821-0044', category: 'Memory',     model: 'Micron DDR5-4800 RDIMM 128GB',   spec: '128GB · ECC',            owner: 'grace', location: 'DC1-R14-U18', value: 780,   acquired: '2025-03-12' },
  { sn: 'SN-PS55-0011-8899', category: 'Power Supply', model: 'Supermicro PWS-2K21A 2200W',   spec: '2200W · Titanium',       owner: 'henry', location: 'LAB-BENCH-3',  value: 340,   acquired: '2024-09-02' },
];

// Transfer requests — seeded to show every status under the new flow
window.MOCK_TRANSFERS = [
  // Just submitted, recipient hasn't accepted yet
  {
    id: 'TR-2026-0418',
    requestor: 'alice', recipient: 'carol',
    assets: ['SN-GP77-0034-1188', 'SN-GP77-0034-1189'],
    reason: 'Reassigned to HPC Research for Q2 training run — see ticket HPC-4421.',
    status: 'pending_recipient',
    createdAt: '2026-04-17T09:14:00', updatedAt: '2026-04-17T09:14:00',
    recipientDueAt: '2026-04-20T09:14:00',
    timeline: [
      { at: '2026-04-17T09:14:00', by: 'alice', event: 'submitted', note: 'Pre-transfer submitted — awaiting recipient acceptance.' },
    ],
  },
  // Recipient already accepted with return date; awaiting Central Library final approval
  {
    id: 'TR-2026-0411',
    requestor: 'alice', recipient: 'frank',
    assets: ['SN-M2D9-4411-8817', 'SN-M2D9-4411-8818', 'SN-M2D9-4411-8819', 'SN-DR44-1120-9901'],
    reason: 'Frank rebuilding AI-Platform training node; Alice\'s spares free to move.',
    status: 'pending_admin',
    estimatedReturnDate: '2026-10-15',
    createdAt: '2026-04-14T11:02:00', updatedAt: '2026-04-15T16:20:00',
    timeline: [
      { at: '2026-04-14T11:02:00', by: 'alice', event: 'submitted', note: 'Pre-transfer submitted — awaiting recipient acceptance.' },
      { at: '2026-04-15T16:20:00', by: 'frank', event: 'accepted',  note: 'Accepted. Estimated return: 2026-10-15.' },
    ],
  },
  // Recipient hasn't accepted — past due (overdue)
  {
    id: 'TR-2026-0402',
    requestor: 'alice', recipient: 'emma',
    assets: ['SN-NC88-4455-6691', 'SN-CB12-0098-4412'],
    reason: 'Spare NIC + IB cable moved to Network Ops cage.',
    status: 'pending_recipient',
    createdAt: '2026-04-12T08:31:00', updatedAt: '2026-04-12T08:31:00',
    recipientDueAt: '2026-04-15T08:31:00',
    timeline: [
      { at: '2026-04-12T08:31:00', by: 'alice',  event: 'submitted', note: 'Pre-transfer submitted — awaiting recipient acceptance.' },
      { at: '2026-04-17T10:12:00', by: 'system', event: 'reminded',  note: 'Overdue — auto reminder sent to recipient.' },
    ],
  },
  // Fully completed: requestor → recipient accepted → admin approved
  {
    id: 'TR-2026-0388',
    requestor: 'alice', recipient: 'henry',
    assets: ['SN-CT33-7788-9911'],
    reason: 'RAID controller loaned to Lab Ops for burn-in rig.',
    status: 'completed',
    estimatedReturnDate: '2026-07-31',
    createdAt: '2026-04-03T14:40:00', updatedAt: '2026-04-05T09:08:00',
    timeline: [
      { at: '2026-04-03T14:40:00', by: 'alice', event: 'submitted', note: 'Pre-transfer submitted.' },
      { at: '2026-04-04T08:20:00', by: 'henry', event: 'accepted',  note: 'Accepted. Estimated return: 2026-07-31.' },
      { at: '2026-04-05T09:08:00', by: 'bob',   event: 'approved',  note: 'Final approval granted. Ownership transferred.' },
    ],
  },
  // Rejected by admin during final approval
  {
    id: 'TR-2026-0375',
    requestor: 'alice', recipient: 'david',
    assets: ['SN-PS55-7722-3301'],
    reason: 'Spare PSU → Storage team rack.',
    status: 'rejected',
    estimatedReturnDate: '2026-12-31',
    createdAt: '2026-03-29T10:12:00', updatedAt: '2026-03-29T17:40:00',
    timeline: [
      { at: '2026-03-29T10:12:00', by: 'alice', event: 'submitted', note: 'Pre-transfer submitted.' },
      { at: '2026-03-29T13:10:00', by: 'david', event: 'accepted',  note: 'Accepted. Estimated return: 2026-12-31.' },
      { at: '2026-03-29T17:40:00', by: 'bob',   event: 'rejected',  note: 'Rejected by admin — please attach PO number.' },
    ],
  },
  // Incoming to Carol — waiting on her to accept
  {
    id: 'TR-2026-0419',
    requestor: 'grace', recipient: 'carol',
    assets: ['SN-M2D9-8821-0044'],
    reason: 'Extra 128GB DIMM → Carol\'s training cluster.',
    status: 'pending_recipient',
    createdAt: '2026-04-16T13:05:00', updatedAt: '2026-04-16T13:05:00',
    recipientDueAt: '2026-04-19T13:05:00',
    timeline: [
      { at: '2026-04-16T13:05:00', by: 'grace', event: 'submitted', note: 'Pre-transfer submitted.' },
    ],
  },
  // Pending admin (final-approval queue items for Bob)
  {
    id: 'TR-2026-0420',
    requestor: 'david', recipient: 'emma',
    assets: ['SN-DR44-5510-7700'],
    reason: 'Reassigning 15TB NVMe to Network Ops telemetry box.',
    status: 'pending_admin',
    estimatedReturnDate: '2026-09-30',
    createdAt: '2026-04-17T07:48:00', updatedAt: '2026-04-18T09:30:00',
    timeline: [
      { at: '2026-04-17T07:48:00', by: 'david', event: 'submitted', note: 'Pre-transfer submitted.' },
      { at: '2026-04-18T09:30:00', by: 'emma',  event: 'accepted',  note: 'Accepted. Estimated return: 2026-09-30.' },
    ],
  },
  {
    id: 'TR-2026-0421',
    requestor: 'frank', recipient: 'grace',
    assets: ['SN-GP77-9912-2201'],
    reason: 'L40S temporarily loaned to Platform Infra perf test.',
    status: 'pending_admin',
    estimatedReturnDate: '2026-06-15',
    createdAt: '2026-04-17T10:02:00', updatedAt: '2026-04-18T11:14:00',
    timeline: [
      { at: '2026-04-17T10:02:00', by: 'frank', event: 'submitted', note: 'Pre-transfer submitted.' },
      { at: '2026-04-18T11:14:00', by: 'grace', event: 'accepted',  note: 'Accepted. Estimated return: 2026-06-15.' },
    ],
  },
];

window.MOCK_NOW = '2026-04-18T14:30:00';
