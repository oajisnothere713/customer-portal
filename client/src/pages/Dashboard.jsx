import { useState, useEffect, useRef } from 'react';
import '../styles/dashboard.css';

const STAGES = ['Planned', 'In Progress', 'Delivered', 'Signed', 'Submitted to ERP'];

function getVisualStep(step) {
  if (step >= 2) return step + 1; 
  return step;
}

function statusMeta(step, isSigned) {
  if (isSigned && step === 2) return { key: 'signed', label: 'Signed', chipCls: 'chip-green' };
  switch (step) {
    case 0: return { key: 'planned', label: 'Planned', chipCls: 'chip-grey' };
    case 1: return { key: 'in_progress', label: 'In Progress', chipCls: 'chip-amber' };
    case 2: return { key: 'delivered', label: 'Delivered', chipCls: 'chip-navy' };
    case 3: return { key: 'signed', label: 'Signed', chipCls: 'chip-green' };
    default: return { key: 'submitted', label: 'Submitted to ERP', chipCls: 'chip-navy' };
  }
}

function buildTrack(step) {
  const vStep = getVisualStep(step);
  const items = [];
  const submitted = vStep === 5;
  for (let i = 0; i < 5; i++) {
    let nodeState = '';
    if (submitted) nodeState = 'done';
    else if (i < vStep) nodeState = 'done';
    else if (i === vStep) nodeState = 'active';
    items.push({ klass: 'step-node ' + nodeState });
    if (i < 4) {
      let segState = '';
      if (submitted) segState = 'done';
      else if (i < vStep) segState = 'done';
      items.push({ klass: 'step-seg ' + segState });
    }
  }
  return items;
}

function stepLabelInfo(step) {
  const vStep = getVisualStep(step);
  const map = { 0: '#1E3A5C', 1: '#D97706', 2: '#1E3A5C', 3: '#16A34A', 4: '#16A34A' };
  const m = statusMeta(step);
  let label = m.label;
  if (vStep === 5) label = 'Complete';
  return { label, color: map[vStep] };
}

function buildTimeline(step) {
  const vStep = getVisualStep(step);
  const submitted = vStep === 5;
  return STAGES.map((label, i) => {
    let st;
    if (submitted) st = 'done';
    else if (i < vStep) st = 'done';
    else if (i === vStep) st = 'active';
    else st = 'future';
    const dotMap = { done: '#16A34A', active: '#1E3A5C', future: '#E3E8EF' };
    const txtMap = { done: '#16A34A', active: '#1E3A5C', future: '#B0B8C4' };
    const capMap = { done: 'Completed', active: 'Pending', future: 'Pending' };
    const lineColor = (i < vStep || submitted) ? '#16A34A' : '#E3E8EF';
    const ring = st === 'active' ? 'box-shadow:0 0 0 3px #DCE6F2;' : '';
    return {
      label,
      caption: capMap[st],
      textStyle: `color:${txtMap[st]}`,
      dotStyle: `width:11px;height:11px;border-radius:50%;flex-shrink:0;background:${dotMap[st]};${ring}`,
      lineStyle: `width:2px;flex:1;min-height:14px;background:${lineColor}`,
      st,
    };
  });
}

const SkeletonRow = () => (
  <div style={{ padding: '16px 0', borderBottom: '1px solid #F5F7FA', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
    <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '8px', flexShrink: 0 }}></div>
    <div style={{ flex: 1 }}>
      <div className="skeleton skeleton-text" style={{ width: '150px' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '60%', height: '11px', marginTop: '10px' }}></div>
    </div>
  </div>
);

export default function Dashboard() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [detailId, setDetailId] = useState(null);
  const [selectedSignId, setSelectedSignId] = useState('BL-2025-043');
  const [signed, setSigned] = useState({});
  const [hasSig, setHasSig] = useState({});
  const [decl, setDecl] = useState({});
  const [signerNames, setSignerNames] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [pwd, setPwd] = useState('');
  const [pwdError, setPwdError] = useState(false);
  const [justSigned, setJustSigned] = useState(null);

  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const lastPos = useRef(null);

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const res = await fetch('/api/deliveries');
        if (res.ok) {
          const data = await res.json();
          setDeliveries(data);
          
          const newSigned = { ...signed };
          const newHasSig = { ...hasSig };
          data.forEach(d => {
            if (d.step >= 4) {
              newSigned[d.id] = true;
              newHasSig[d.id] = true;
            }
          });
          setSigned(newSigned);
          setHasSig(newHasSig);
        }
      } catch (e) {
        console.error('Failed to fetch deliveries:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDeliveries();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const matchSearchSiteCat = (d) => {
    if (siteFilter !== 'all' && d.site !== siteFilter) return false;
    if (catFilter !== 'all' && (!d.products || !d.products.some(p => p.cat === catFilter || p.category === catFilter))) return false;
    if (monthFilter !== 'all' && (!d.date || !d.date.includes(monthFilter))) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = (d.id + ' ' + d.operator).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  const pendingAll = deliveries.filter(d => d.step < 3 && !signed[d.id]);
  const pendingCount = pendingAll.length;

  let selId = selectedSignId;
  if (!pendingAll.find(d => d.id === selId)) {
    selId = pendingAll[0] ? pendingAll[0].id : null;
  }
  const sel = pendingAll.find(d => d.id === selId) || null;

  useEffect(() => {
    if (selId !== selectedSignId) {
      setSelectedSignId(selId);
    }
  }, [selId, selectedSignId]);

  const clearCanvas = () => {
    if (ctxRef.current && canvasRef.current) {
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const handleSelectPending = (id) => {
    clearCanvas();
    setSelectedSignId(id);
  };

  const handleSignConfirm = async () => {
    if (pwd.length < 4) { setPwdError(true); return; }
    
    const dbName = sel?.signatureData?.signedBy;
    const inputName = signerNames[selId] !== undefined ? signerNames[selId] : (dbName || '');
    
    if (!inputName.trim()) {
      alert("Please enter the name of the person signing.");
      return;
    }
    
    if (dbName && dbName !== inputName) {
      if (!window.confirm(`Signed By is already recorded as "${dbName}". Do you want to update it to "${inputName}"?`)) {
        setShowPwd(false);
        setPwd('');
        return;
      }
    }
    
    try {
      const res = await fetch(`/api/deliveries/${selectedSignId}/sign`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signedBy: inputName,
          designation: 'Site Manager'
        })
      });
      
      if (res.ok) {
        clearCanvas();
        const updatedDeliveries = deliveries.map(d => {
          if (d.id === selectedSignId) return { ...d, step: 3 };
          return d;
        });
        setDeliveries(updatedDeliveries);
        setSigned({ ...signed, [selectedSignId]: true });
        setJustSigned(selectedSignId);
        setShowPwd(false);
        setPwd('');
      } else {
        alert('Failed to sign docket. Please try again.');
      }
    } catch(e) {
      console.error(e);
      alert('Error signing docket.');
    }
  };

  const getPos = (e) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };

  const handleCanvasMouseDown = (e) => {
    setDrawing(true);
    lastPos.current = getPos(e);
  };

  const handleCanvasMouseMove = (e) => {
    if (!drawing) return;
    const p = getPos(e);
    const ctx = ctxRef.current;
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastPos.current = p;
    
    if (!hasSig[selId]) {
      setHasSig({ ...hasSig, [selId]: true });
    }
  };

  const handleCanvasMouseUp = () => {
    setDrawing(false);
  };

  useEffect(() => {
    if (screen === 'sign' && selId && canvasRef.current) {
      const c = canvasRef.current;
      const ctx = c.getContext('2d');
      const ratio = window.devicePixelRatio || 1;
      const rect = c.getBoundingClientRect();
      if (rect.width > 0) {
        c.width = rect.width * ratio;
        c.height = rect.height * ratio;
        ctx.scale(ratio, ratio);
        ctx.strokeStyle = '#1E3A5C';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctxRef.current = ctx;
      }
    }
  }, [screen, selId]);

  useEffect(() => {
    window.addEventListener('mouseup', handleCanvasMouseUp);
    return () => window.removeEventListener('mouseup', handleCanvasMouseUp);
  }, []);

  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentMonthStr = `${months[now.getMonth()]} ${now.getFullYear()}`;
  const todayStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  const todayFullStr = `${days[now.getDay()]}, ${todayStr}`;
  
  const recentMonths = [0, 1, 2, 3].map(offset => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - offset);
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  });
  
  const deliveriesToday = deliveries.filter(d => d.date === todayStr);
  const deliveriesTodayCount = deliveriesToday.length;
  const deliveriesThisMonthCount = deliveries.filter(d => d.date && d.date.includes(currentMonthStr)).length;

  const todayStart = new Date(now);
  todayStart.setHours(0,0,0,0);
  const dayOfWeek = todayStart.getDay();
  
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const startOfWeek = new Date(todayStart);
  startOfWeek.setDate(todayStart.getDate() - daysSinceMonday);
  
  const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  const endOfWeek = new Date(todayStart);
  endOfWeek.setDate(todayStart.getDate() + daysUntilSunday);

  const upcomingGroups = {};
  deliveries.forEach(d => {
    if (!d.date) return;
    const dDate = new Date(d.date);
    dDate.setHours(0,0,0,0);
    
    if (dDate >= startOfWeek && dDate <= endOfWeek && d.step < 3 && !signed[d.id]) {
      if (!upcomingGroups[d.date]) upcomingGroups[d.date] = [];
      upcomingGroups[d.date].push(d);
    }
  });

  const upcomingList = Object.keys(upcomingGroups).map(dateStr => {
    const dDate = new Date(dateStr);
    const day = String(dDate.getDate()).padStart(2, '0');
    const month = months[dDate.getMonth()];
    return {
      dateStr,
      day,
      month,
      items: upcomingGroups[dateStr]
    };
  }).sort((a,b) => new Date(a.dateStr) - new Date(b.dateStr));

  const titleMap = { dashboard: ['Dashboard', todayFullStr], deliveries: ['Site Deliveries', 'All deliveries to your mine sites'], sign: ['Sign Dockets', 'Dockets awaiting your digital signature'] };
  const tt = titleMap[screen] || titleMap.dashboard;

  const baseForCounts = deliveries.filter(d => matchSearchSiteCat(d));
  const tabDefs = [
    { key: 'all', label: 'All' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'planned', label: 'Planned' },
    { key: 'awaiting', label: 'Awaiting Signature' },
    { key: 'signed', label: 'Signed' },
    { key: 'submitted', label: 'Submitted' },
  ];

  const rows = deliveries.filter(d => {
    if (!matchSearchSiteCat(d)) return false;
    if (statusFilter !== 'all') {
      if (statusMeta(d.step, signed[d.id]).key !== statusFilter) return false;
    }
    return true;
  });

  const detailData = deliveries.find(d => d.id === detailId);
  const detailEffStep = detailData ? (signed[detailData.id] && detailData.step === 2 ? 3 : detailData.step) : 0;
  const detailMeta = detailData ? statusMeta(detailEffStep, signed[detailData.id]) : {};

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', width: '100%' }}>
      {/* ══════════ SIDEBAR ══════════ */}
      <aside style={{ width: '236px', minWidth: '236px', background: '#fff', borderRight: '1px solid #E8EDF3', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0 }}>
        <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid #F3F5F8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: '#E8590C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11.5px', fontWeight: 800, color: '#fff', flexShrink: 0 }}>SI</div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#111827', letterSpacing: '-.2px' }}>Solar Industries</div>
              <div style={{ fontSize: '10.5px', color: '#9CA3AF', fontWeight: 500, marginTop: '1px' }}>Customer Portal</div>
            </div>
          </div>
        </div>

        <div style={{ margin: '12px 14px', padding: '11px 13px', background: '#F8FAFD', borderRadius: '10px', border: '1px solid #E8EDF3' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#B0B8C4', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: '4px' }}>Logged in as</div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>JK Cement Works</div>
          <div style={{ fontSize: '11px', color: '#6B7280', marginTop: '2px' }}>Panna, Madhya Pradesh · ID 6201</div>
        </div>

        <nav style={{ flex: 1, padding: '4px 10px', overflowY: 'auto' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: '#C8D0DA', textTransform: 'uppercase', letterSpacing: '1px', padding: '10px 8px 5px' }}>Main</div>
          <button className={`nav-item ${screen === 'dashboard' ? 'active' : ''}`} onClick={() => { setScreen('dashboard'); setDetailId(null); }}><i className="ti ti-layout-dashboard" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>Dashboard</button>
          <button className={`nav-item ${screen === 'deliveries' ? 'active' : ''}`} onClick={() => { setScreen('deliveries'); setDetailId(null); }}><i className="ti ti-truck-delivery" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>My Deliveries<span style={{ marginLeft: 'auto', fontSize: '10px', fontWeight: 700, background: '#FFF4EE', color: '#E8590C', padding: '2px 7px', borderRadius: '100px' }}>{deliveries.length}</span></button>
          <button className={`nav-item ${screen === 'sign' ? 'active' : ''}`} onClick={() => { setScreen('sign'); setDetailId(null); }}><i className="ti ti-signature" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>Sign Dockets<span style={{ display: pendingCount > 0 ? 'inline' : 'none', marginLeft: 'auto', fontSize: '10px', fontWeight: 700, background: '#FEF2F2', color: '#DC2626', padding: '2px 7px', borderRadius: '100px' }}>{pendingCount}</span></button>
          <div style={{ fontSize: '9px', fontWeight: 700, color: '#C8D0DA', textTransform: 'uppercase', letterSpacing: '1px', padding: '14px 8px 5px' }}>Finance</div>
          <button className="nav-item"><i className="ti ti-file-invoice" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>Invoices</button>
          <button className="nav-item"><i className="ti ti-chart-bar" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>Contract Usage</button>
          <div style={{ fontSize: '9px', fontWeight: 700, color: '#C8D0DA', textTransform: 'uppercase', letterSpacing: '1px', padding: '14px 8px 5px' }}>Account</div>
          <button className="nav-item"><i className="ti ti-map-pin" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>My Sites</button>
          <button className="nav-item"><i className="ti ti-settings" style={{ fontSize: '17px', color: '#9CA3AF', flexShrink: 0 }}></i>Settings</button>
        </nav>

        <div style={{ padding: '14px 16px', borderTop: '1px solid #F3F5F8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#1E3A5C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>RS</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#111827' }}>Rajesh Sharma</div>
              <div style={{ fontSize: '10.5px', color: '#9CA3AF' }}>Site Manager</div>
            </div>
            <i className="ti ti-logout" style={{ fontSize: '16px', color: '#C8D0DA', cursor: 'pointer' }}></i>
          </div>
        </div>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', minWidth: 0 }}>

        {/* Top bar */}
        <header style={{ background: '#fff', borderBottom: '1px solid #E8EDF3', padding: '14px 28px', display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '21px', fontWeight: 800, color: '#111827', letterSpacing: '-.5px' }}>{tt[0]}</div>
            <div style={{ fontSize: '12px', color: '#9CA3AF', fontWeight: 500, marginTop: '1px' }}>{tt[1]}</div>
          </div>
          <button className="btn-ghost" style={{ height: '38px' }}><i className="ti ti-download" style={{ fontSize: '15px', color: '#9CA3AF' }}></i>Export</button>
          <button style={{ width: '38px', height: '38px', border: '1.5px solid #E8EDF3', background: '#fff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', position: 'relative' }}>
            <i className="ti ti-bell" style={{ fontSize: '18px' }}></i>
            <span style={{ position: 'absolute', top: '7px', right: '7px', width: '7px', height: '7px', background: '#DC2626', borderRadius: '50%', border: '2px solid #fff' }}></span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 12px', border: '1.5px solid #E8EDF3', borderRadius: '8px', cursor: 'pointer' }}>
            <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#1E3A5C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#fff' }}>RS</div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>Rajesh Sharma</span>
            <i className="ti ti-chevron-down" style={{ fontSize: '13px', color: '#9CA3AF' }}></i>
          </div>
        </header>

        {/* ============ DASHBOARD SCREEN ============ */}
        <div style={{ display: screen === 'dashboard' ? 'flex' : 'none', flex: 1, overflowY: 'auto', padding: '24px 28px 32px', flexDirection: 'column', gap: '18px', minHeight: 0 }}>
          <div style={{ background: '#1E3A5C', borderRadius: '14px', padding: '17px 22px', display: pendingCount > 0 ? 'flex' : 'none', alignItems: 'center', gap: '18px' }}>
            <div style={{ width: '42px', height: '42px', background: 'rgba(232,89,12,.22)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="ti ti-signature" style={{ fontSize: '21px', color: '#E8590C' }}></i>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#fff', lineHeight: 1.3 }}>{pendingCount} delivery dockets require your signature</div>
              <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,.55)', marginTop: '4px', lineHeight: 1.5 }}>Dockets delivered yesterday. Invoicing is on hold until signed.</div>
            </div>
            <button className="btn-orange" onClick={() => { setScreen('sign'); setDetailId(null); }} style={{ flexShrink: 0, padding: '9px 18px', fontSize: '13px' }}><i className="ti ti-signature" style={{ fontSize: '15px' }}></i>Sign dockets</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' }}>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}><div style={{ width: '36px', height: '36px', background: '#EEF3FA', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="ti ti-truck-delivery" style={{ fontSize: '18px', color: '#1E3A5C' }}></i></div><span style={{ fontSize: '10.5px', fontWeight: 600, color: '#16A34A', background: '#F0FDF4', padding: '3px 9px', borderRadius: '6px' }}>Today</span></div>
              <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-.6px', lineHeight: 1 }}>{loading ? <div className="skeleton" style={{ width: '32px', height: '30px' }}></div> : deliveriesTodayCount}</div><div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '5px' }}>Deliveries today</div>
            </div>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}><div style={{ width: '36px', height: '36px', background: '#EEF3FA', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="ti ti-calendar-month" style={{ fontSize: '18px', color: '#1E3A5C' }}></i></div><span style={{ fontSize: '10.5px', fontWeight: 600, color: '#6B7280', background: '#F3F6FA', padding: '3px 9px', borderRadius: '6px' }}>{currentMonthStr}</span></div>
              <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-.6px', lineHeight: 1 }}>{loading ? <div className="skeleton" style={{ width: '32px', height: '30px' }}></div> : deliveriesThisMonthCount}</div><div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '5px' }}>Deliveries this month</div>
            </div>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}><div style={{ width: '36px', height: '36px', background: '#EEF3FA', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="ti ti-file-invoice" style={{ fontSize: '18px', color: '#1E3A5C' }}></i></div><span style={{ fontSize: '10.5px', fontWeight: 600, color: '#6B7280', background: '#F3F6FA', padding: '3px 9px', borderRadius: '6px' }}>{currentMonthStr}</span></div>
              <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-.6px', lineHeight: 1 }}>{loading ? <div className="skeleton" style={{ width: '90px', height: '30px' }}></div> : '₹38.4L'}</div><div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '5px' }}>Invoiced this month</div>
            </div>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}><div style={{ width: '36px', height: '36px', background: '#EEF3FA', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="ti ti-chart-bar" style={{ fontSize: '18px', color: '#1E3A5C' }}></i></div><span style={{ fontSize: '10.5px', fontWeight: 600, color: '#6B7280', background: '#F3F6FA', padding: '3px 9px', borderRadius: '6px' }}>YTD</span></div>
              <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-.6px', lineHeight: 1 }}>{loading ? <div className="skeleton" style={{ width: '70px', height: '30px' }}></div> : '64%'}</div><div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '5px' }}>Annual contract utilised</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card">
                <div className="card-head">
                  <div className="card-title"><i className="ti ti-calendar-today" style={{ fontSize: '17px', color: '#1E3A5C' }}></i>Today's Deliveries<span style={{ fontSize: '11.5px', fontWeight: 500, color: '#9CA3AF' }}>{todayStr}</span></div>
                  <a className="link-sm" style={{ cursor: 'pointer' }} onClick={() => setScreen('deliveries')}>View all <i className="ti ti-arrow-right" style={{ fontSize: '12px' }}></i></a>
                </div>
                <div>
                  {loading ? (
                    <div style={{ padding: '0 20px' }}>
                      <SkeletonRow />
                      <SkeletonRow />
                    </div>
                  ) : deliveriesToday.slice(0, 3).length === 0 ? (
                    <div style={{ padding: '30px 0', fontSize: '13px', color: '#6B7280', textAlign: 'center' }}>No deliveries today.</div>
                  ) : deliveriesToday.slice(0, 3).map(d => {
                    const meta = statusMeta(d.step, signed[d.id]);
                    return (
                      <div key={d.id} className="del-row" onClick={() => setDetailId(d.id)}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}><span style={{ fontSize: '14px', fontWeight: 700, color: '#1E3A5C' }}>{d.id}</span><span className={`chip ${meta.chipCls}`}>{meta.label}</span><span style={{ fontSize: '12px', color: '#9CA3AF' }}>{d.site}</span></div>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}><div style={{ fontSize: '13px', fontWeight: 700 }}>{d.time}</div></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="card-head"><div className="card-title"><i className="ti ti-calendar-week" style={{ fontSize: '17px', color: '#1E3A5C' }}></i>Upcoming this week</div><a className="link-sm" style={{ cursor: 'pointer' }} onClick={() => setScreen('deliveries')}>Full schedule <i className="ti ti-arrow-right" style={{ fontSize: '12px' }}></i></a></div>
                <div style={{ padding: '6px 20px 14px' }}>
                  {loading ? (
                    <div style={{ padding: '0 20px' }}>
                      <SkeletonRow />
                      <SkeletonRow />
                      <SkeletonRow />
                    </div>
                  ) : upcomingList.length === 0 ? (
                    <div style={{ padding: '30px 0', fontSize: '13px', color: '#6B7280', textAlign: 'center' }}>No upcoming deliveries scheduled for this week.</div>
                  ) : upcomingList.map((group, idx) => (
                    <div key={group.dateStr} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '13px 0', borderBottom: idx < upcomingList.length - 1 ? '1px solid #F5F7FA' : 'none' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '9px', background: '#F3F6FA', border: '1px solid #E8EDF3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <div style={{ fontSize: '16px', fontWeight: 800, lineHeight: 1 }}>{group.day}</div>
                        <div style={{ fontSize: '8.5px', color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase' }}>{group.month}</div>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700 }}>{group.items.length} {group.items.length === 1 ? 'delivery' : 'deliveries'} · {Array.from(new Set(group.items.map(i => i.site))).join(', ')}</div>
                        <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {group.items.map(i => i.id).join(' · ')} — {group.items.slice(0, 2).map(i => i.products?.[0]?.name).filter(Boolean).join(' + ')} {group.items.length > 2 ? '...' : ''}
                        </div>
                      </div>
                      <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#1E3A5C', background: '#EEF3FA', padding: '3px 10px', borderRadius: '6px', flexShrink: 0 }}>{group.items.length} {group.items.length === 1 ? 'docket' : 'dockets'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card" style={{ border: '1.5px solid #FECACA', display: (loading || pendingCount > 0) ? 'block' : 'none' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid #FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><i className="ti ti-alert-circle" style={{ fontSize: '17px', color: '#DC2626' }}></i><span style={{ fontSize: '13.5px', fontWeight: 700 }}>Requires your action</span></div><span style={{ fontSize: '10.5px', fontWeight: 700, background: '#DC2626', color: '#fff', padding: '2px 8px', borderRadius: '100px', display: loading ? 'none' : 'inline-block' }}>{pendingCount}</span></div>
                <div style={{ padding: '4px 18px 16px' }}>
                  {loading ? (
                    <div style={{ padding: '0 20px' }}>
                      <SkeletonRow />
                      <SkeletonRow />
                    </div>
                  ) : pendingAll.map(d => (
                    <div key={d.id} style={{ padding: '14px 0', borderBottom: '1px solid #F5F7FA' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}><div style={{ width: '30px', height: '30px', background: '#FEF2F2', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}><i className="ti ti-signature" style={{ fontSize: '14px', color: '#DC2626' }}></i></div><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: '13px', fontWeight: 700 }}>{d.id}</div><div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '3px', lineHeight: 1.5 }}>{d.site} · {d.products && d.products.length > 0 ? `${d.products[0].name} ${d.products[0].qty} ${d.products[0].unit}` : 'No products'}<br/>Delivered by {d.operator} · {d.date}</div><div style={{ fontSize: '10.5px', color: '#DC2626', fontWeight: 600, marginTop: '5px' }}>Waiting 1 day · invoice on hold</div></div></div>
                      <button className="btn-orange" onClick={() => { setScreen('sign'); setSelectedSignId(d.id); }} style={{ width: '100%', justifyContent: 'center', marginTop: '10px', padding: '8px' }}><i className="ti ti-signature" style={{ fontSize: '14px' }}></i>Sign docket</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}><div><div style={{ fontSize: '13.5px', fontWeight: 700 }}>Contract Utilisation</div><div style={{ fontSize: '11.5px', color: '#9CA3AF', marginTop: '2px' }}>C-JKC-24 · Expires 31 Mar 2027</div></div></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}><span style={{ fontSize: '12px', color: '#6B7280' }}>Volume consumed</span><span style={{ fontSize: '14px', fontWeight: 700 }}>64% <span style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: 400 }}>of annual</span></span></div>
                <div className="util-bar" style={{ marginBottom: '5px' }}><div className="util-fill" style={{ width: '64%' }}></div></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9CA3AF', marginBottom: '16px' }}><span>0</span><span style={{ color: '#111827', fontWeight: 700 }}>1,280 t / 2,000 t</span><span>2,000 t</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ background: '#F3F6FA', borderRadius: '10px', padding: '12px 13px' }}><div style={{ fontSize: '9.5px', color: '#9CA3AF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px' }}>This month</div><div style={{ fontSize: '19px', fontWeight: 800, marginTop: '5px' }}>₹38.4L</div><div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '3px' }}>↑ 12% vs May</div></div>
                  <div style={{ background: '#F3F6FA', borderRadius: '10px', padding: '12px 13px' }}><div style={{ fontSize: '9.5px', color: '#9CA3AF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px' }}>YTD total</div><div style={{ fontSize: '19px', fontWeight: 800, marginTop: '5px' }}>₹2.14Cr</div><div style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: 500, marginTop: '3px' }}>of ₹3.30Cr</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ SITE DELIVERIES SCREEN ============ */}
        <div style={{ display: screen === 'deliveries' ? 'flex' : 'none', flex: 1, flexDirection: 'column', minHeight: 0 }}>
          {/* Filter bar */}
          <div style={{ background: '#fff', borderBottom: '1px solid #E8EDF3', padding: '14px 28px 0', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '13px' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px', maxWidth: '340px' }}>
                <i className="ti ti-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', color: '#9CA3AF' }}></i>
                <input className="inp" style={{ paddingLeft: '34px' }} placeholder="Search blast no. or operator" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div style={{ position: 'relative' }}>
                <i className="ti ti-calendar" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', color: '#9CA3AF', pointerEvents: 'none' }}></i>
                <select 
                  className="btn-ghost" 
                  style={{ height: '38px', paddingLeft: '34px', paddingRight: '28px', appearance: 'none', outline: 'none', cursor: 'pointer' }}
                  value={monthFilter}
                  onChange={e => setMonthFilter(e.target.value)}
                >
                  <option value="all">All Months</option>
                  {recentMonths.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <i className="ti ti-chevron-down" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: '#9CA3AF', pointerEvents: 'none' }}></i>
              </div>
              <div style={{ flex: 1 }}></div>
              <span style={{ fontSize: '11.5px', color: '#9CA3AF', fontWeight: 500 }}>Category</span>
              <button className={`fchip ${catFilter === 'all' ? 'active' : ''}`} onClick={() => setCatFilter('all')}>All</button>
              <button className={`fchip ${catFilter === 'BULK' ? 'active' : ''}`} onClick={() => setCatFilter('BULK')}>BULK</button>
              <button className={`fchip ${catFilter === 'IS&PE' ? 'active' : ''}`} onClick={() => setCatFilter('IS&PE')}>IS&amp;PE</button>
              <div style={{ width: '1px', height: '24px', background: '#E8EDF3', margin: '0 2px' }}></div>
              <button className="btn-ghost" style={{ height: '38px' }}><i className="ti ti-file-export" style={{ fontSize: '15px', color: '#9CA3AF' }}></i>CSV</button>
              <button className="btn-ghost" style={{ height: '38px' }}><i className="ti ti-file-type-pdf" style={{ fontSize: '15px', color: '#9CA3AF' }}></i>PDF</button>
            </div>
            {/* site chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '13px' }}>
              <span style={{ fontSize: '11.5px', color: '#9CA3AF', fontWeight: 500, marginRight: '2px' }}>Site</span>
              <button className={`fchip ${siteFilter === 'all' ? 'active' : ''}`} onClick={() => setSiteFilter('all')}><i className="ti ti-map-pin" style={{ fontSize: '13px' }}></i>All sites</button>
              <button className={`fchip ${siteFilter === 'Panna Pit A' ? 'active' : ''}`} onClick={() => setSiteFilter('Panna Pit A')}>Panna Pit A</button>
              <button className={`fchip ${siteFilter === 'Panna Pit B' ? 'active' : ''}`} onClick={() => setSiteFilter('Panna Pit B')}>Panna Pit B</button>
              <button className={`fchip ${siteFilter === 'Itauri-Jharkua Block' ? 'active' : ''}`} onClick={() => setSiteFilter('Itauri-Jharkua Block')}>Itauri-Jharkua Block</button>
            </div>
            {/* status tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', overflowX: 'auto' }}>
              {tabDefs.map(t => {
                const count = t.key === 'all' ? baseForCounts.length : baseForCounts.filter(d => statusMeta(d.step, signed[d.id]).key === t.key).length;
                return (
                  <button key={t.key} className={`tab ${statusFilter === t.key ? 'active' : ''}`} onClick={() => setStatusFilter(t.key)}>
                    {t.label}<span className="tab-count">{count}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ height: '1px', background: '#E8EDF3', marginTop: 0 }}></div>
          </div>

          {/* Delivery list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '18px 28px 28px', minHeight: 0 }}>
            <div style={{ fontSize: '12px', color: '#9CA3AF', fontWeight: 600, marginBottom: '12px' }}>{rows.length} {rows.length === 1 ? 'delivery' : 'deliveries'}</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div>
                {loading ? (
                  <div style={{ padding: '0 20px' }}>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </div>
                ) : rows.length === 0 ? (
                  <div style={{ padding: '40px 0', fontSize: '13.5px', color: '#6B7280', textAlign: 'center' }}>No deliveries match your filters.</div>
                ) : rows.map(d => {
                  const meta = statusMeta(d.step, signed[d.id]);
                  const sl = stepLabelInfo(signed[d.id] ? 4 : d.step);
                  const trackItems = buildTrack(signed[d.id] ? 4 : d.step);
                  const prodSumm = d.products && d.products.length > 0 ? d.products.map(p => `${p.name} ${p.qty} ${p.unit}`).join(' · ') : 'No products';
                  return (
                    <div key={d.id} className="del-row" onClick={() => setDetailId(d.id)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '14.5px', fontWeight: 700, color: '#1E3A5C', letterSpacing: '-.2px' }}>{d.id}</span>
                            <span className={`chip ${meta.chipCls}`}>{meta.label}</span>
                            <span style={{ fontSize: '12px', color: '#6B7280', display: 'inline-flex', alignItems: 'center', gap: '4px' }}><i className="ti ti-map-pin" style={{ fontSize: '13px', color: '#C8D0DA' }}></i>{d.site}</span>
                          </div>
                        </div>
                        <div style={{ width: '200px', flexShrink: 0 }}>
                          <div className="step-track">
                            {trackItems.map((st, i) => <div key={i} className={st.klass}></div>)}
                          </div>
                          <div style={{ fontSize: '10.5px', fontWeight: 700, marginTop: '7px', textAlign: 'center', color: sl.color }}>{sl.label}</div>
                        </div>
                        <div style={{ width: '110px', flexShrink: 0, textAlign: 'right' }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#111827' }}>{d.date}</div>
                          <div style={{ fontSize: '11.5px', color: '#9CA3AF', marginTop: '2px' }}>{d.time}</div>
                        </div>
                        <i className="ti ti-chevron-right" style={{ fontSize: '18px', color: '#C8D0DA', flexShrink: 0 }}></i>
                      </div>
                    </div>
                  );
                })}
              </div>
              {rows.length === 0 && (
                <div style={{ padding: '48px', textAlign: 'center', color: '#9CA3AF' }}>
                  <i className="ti ti-package-off" style={{ fontSize: '32px', color: '#D8E0EA' }}></i>
                  <div style={{ fontSize: '13px', marginTop: '10px', fontWeight: 600 }}>No deliveries match your filters</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============ SIGN DOCKETS SCREEN ============ */}
        <div style={{ display: screen === 'sign' ? 'flex' : 'none', flex: 1, overflowY: 'auto', padding: '22px 28px 28px', minHeight: 0 }}>

          {justSigned && (
            <div style={{ display: 'flex', background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: '12px', padding: '14px 18px', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
              <div style={{ width: '38px', height: '38px', background: '#16A34A', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className="ti ti-check" style={{ fontSize: '20px', color: '#fff' }}></i></div>
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: '13.5px', fontWeight: 700, color: '#14532D' }}>{justSigned} signed successfully</div><div style={{ fontSize: '12px', color: '#15803D', marginTop: '2px' }}>Solar Industries has been notified to proceed with invoicing.</div></div>
              <button className="btn-ghost" style={{ borderColor: '#BBF7D0', color: '#15803D' }}><i className="ti ti-download" style={{ fontSize: '15px' }}></i>Download docket</button>
            </div>
          )}

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <SkeletonRow />
                <SkeletonRow />
              </div>
              <div className="card" style={{ padding: '30px 40px' }}>
                <div className="skeleton" style={{ width: '200px', height: '20px', marginBottom: '40px', borderRadius: '4px' }}></div>
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </div>
            </div>
          ) : pendingCount > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '.6px', padding: '0 2px 2px' }}>Awaiting your signature · {pendingCount}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {pendingAll.map(p => (
                    <button key={p.id} className={`pend-item ${p.id === selId ? 'active' : ''}`} onClick={() => handleSelectPending(p.id)}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E3A5C' }}>{p.id}</span><i className="ti ti-clock-exclamation" style={{ fontSize: '14px', color: '#DC2626' }}></i></div>
                      <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '4px' }}>{p.site}</div>
                      <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>Waiting 1 day · invoice on hold</div>
                    </button>
                  ))}
                </div>
              </div>

              {sel && (
                <div className="card" style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '18px 22px', borderBottom: '1px solid #F3F5F8', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FCFDFE' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ fontSize: '17px', fontWeight: 800, color: '#1E3A5C', letterSpacing: '-.3px' }}>{sel.id}</span>{sel.step === 2 && !signed[sel.id] && <span className="chip chip-red"><i className="ti ti-alert-circle" style={{ fontSize: '10px' }}></i>Awaiting Signature</span>}</div>
                      <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>Docket {sel.docket} · {sel.site} · Delivered {sel.deliveredAt}</div>
                    </div>
                    <button className="btn-ghost" style={{ color: '#B45309', borderColor: '#FDE68A' }}><i className="ti ti-flag" style={{ fontSize: '15px' }}></i>Raise a dispute</button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
                    <div style={{ padding: '20px 22px', borderRight: '1px solid #F3F5F8' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: '8px' }}>Delivery details</div>
                      <div>
                        <div className="kv-row"><span className="kv-k">Vehicle ID</span><span className="kv-v">{sel.vehicle}</span></div>
                        <div className="kv-row"><span className="kv-k">Operator</span><span className="kv-v">{sel.operator}</span></div>
                        <div className="kv-row"><span className="kv-k">Shotfirer</span><span className="kv-v">{sel.shotfirer}</span></div>
                        <div className="kv-row"><span className="kv-k">Departure</span><span className="kv-v">{sel.departure}</span></div>
                        <div className="kv-row"><span className="kv-k">Site arrival</span><span className="kv-v">{sel.arrival}</span></div>
                      </div>
                      
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '.6px', margin: '18px 0 4px' }}>Products delivered</div>
                      <div>
                        {sel.products && sel.products.map((pr, i) => (
                          <div key={i} className="prod-row"><span className={`cat-pill ${pr.cat === 'BULK' ? 'cat-bulk' : 'cat-ispe'}`}>{pr.cat}</span><span style={{ flex: 1, fontSize: '12.5px', fontWeight: 600, color: '#111827' }}>{pr.name}</span><span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E3A5C' }}>{pr.qty} {pr.unit}</span></div>
                        ))}
                      </div>

                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '.6px', margin: '18px 0 4px' }}>Services</div>
                      <div>
                        {sel.services && sel.services.map((sv, i) => (
                          <div key={i} className="prod-row"><i className="ti ti-tool" style={{ fontSize: '14px', color: '#9CA3AF' }}></i><span style={{ flex: 1, fontSize: '12.5px', fontWeight: 600, color: '#111827' }}>{sv.name}</span><span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E3A5C' }}>{sv.qty} {sv.unit}</span></div>
                        ))}
                      </div>
                    </div>

                    <div style={{ padding: '20px 22px', background: '#FCFDFE' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: '10px' }}>Digital signature</div>
                      <div style={{ background: '#F1F5FA', borderRadius: '10px', padding: '12px 14px', fontSize: '12px', color: '#475569', lineHeight: 1.5, marginBottom: '16px' }}>By signing, I confirm receipt of the products and services listed above at {sel.site} and accept the recorded quantities as accurate.</div>

                      <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '10.5px', color: '#9CA3AF', fontWeight: 600, marginBottom: '4px' }}>Signing as</div>
                          <input className="inp" placeholder="Signed by name" style={{ height: '32px', fontSize: '13px', fontWeight: 700 }} value={signerNames[selId] !== undefined ? signerNames[selId] : (sel.signatureData?.signedBy || '')} onChange={e => setSignerNames({...signerNames, [selId]: e.target.value})} />
                        </div>
                        <div style={{ flex: 1 }}><div style={{ fontSize: '10.5px', color: '#9CA3AF', fontWeight: 600, marginBottom: '4px' }}>Designation</div><div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', marginTop: '8px' }}>Site Manager</div></div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}><span style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280' }}>Draw your signature below</span><button className="link-sm" onClick={clearCanvas}><i className="ti ti-eraser" style={{ fontSize: '13px' }}></i>Clear</button></div>
                      <div className={`sig-pad ${hasSig[selId] ? 'has' : ''}`}>
                        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} onMouseDown={handleCanvasMouseDown} onMouseMove={handleCanvasMouseMove} onTouchStart={handleCanvasMouseDown} onTouchMove={handleCanvasMouseMove}></canvas>
                        <div style={{ position: 'absolute', inset: 0, display: hasSig[selId] ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                          <span style={{ fontSize: '12.5px', color: '#B0B8C4', fontStyle: 'italic' }}>Sign here</span>
                        </div>
                      </div>

                      <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginTop: '16px', cursor: 'pointer' }} onClick={() => setDecl({ ...decl, [selId]: !decl[selId] })}>
                        <span className={`check ${decl[selId] ? 'on' : ''}`}>
                          {decl[selId] && <i className="ti ti-check" style={{ fontSize: '13px', color: '#fff' }}></i>}
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>I declare that the above information is true and correct, and that I am authorised to sign on behalf of JK Cement Works.</span>
                      </label>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', fontSize: '11px', color: '#9CA3AF' }}><i className="ti ti-clock" style={{ fontSize: '13px' }}></i>Timestamp will be recorded as 29 Jun 2026, 10:24 IST</div>

                      <button className="btn-orange" disabled={!decl[selId] || !hasSig[selId] || sel.step < 2} onClick={() => setShowPwd(true)} style={{ width: '100%', justifyContent: 'center', padding: '11px', marginTop: '14px', fontSize: '13.5px', opacity: sel.step < 2 ? 0.6 : 1 }}><i className="ti ti-writing-sign" style={{ fontSize: '16px' }}></i>Sign &amp; Confirm</button>
                      <div style={{ fontSize: '10.5px', color: '#9CA3AF', textAlign: 'center', marginTop: '8px' }}>
                        {sel.step < 2 ? 'Cannot sign until docket is delivered' : (decl[selId] && hasSig[selId] ? 'Ready to sign' : 'Draw your signature and accept the declaration to continue')}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}><i className="ti ti-circle-check" style={{ fontSize: '34px', color: '#16A34A' }}></i></div>
              <div style={{ fontSize: '17px', fontWeight: 800, color: '#111827' }}>All dockets signed</div>
              <div style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '6px', maxWidth: '340px', lineHeight: 1.5 }}>You have no dockets awaiting signature. Solar Industries has been notified to proceed with invoicing.</div>
              <button className="btn-ghost" onClick={() => setScreen('deliveries')} style={{ marginTop: '18px' }}><i className="ti ti-truck-delivery" style={{ fontSize: '15px' }}></i>View all deliveries</button>
            </div>
          )}
        </div>

      </div>{/* /main */}

      {/* ============ DETAIL OVERLAY ============ */}
      {detailId && detailData && (
        <div className="overlay" style={{ display: 'flex' }} onClick={(e) => { if (e.target.classList.contains('overlay')) setDetailId(null); }}>
          <div className="modal-wide">
            <div style={{ padding: '24px 28px', background: '#fff', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid #E8EDF3', position: 'sticky', top: 0, zIndex: 10 }}>
              <div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#111827', letterSpacing: '-.5px' }}>Delivery Docket {detailData.id}</div>
                <div style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>Docket {detailData.docket} · {detailData.site}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div>
                  {detailEffStep === 2 && !signed[detailData?.id] ? (
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#DC2626', background: '#FEF2F2', border: '1px solid #FECACA', padding: '6px 16px', borderRadius: '100px' }}>Awaiting Signature</span>
                  ) : (
                    <span className={`chip ${detailMeta.chipCls}`} style={{ padding: '6px 16px', fontSize: '12px' }}>{detailMeta.label}</span>
                  )}
                </div>
                <button onClick={() => setDetailId(null)} style={{ width: '36px', height: '36px', border: 'none', background: '#F1F5FA', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', cursor: 'pointer' }}><i className="ti ti-x" style={{ fontSize: '18px' }}></i></button>
              </div>
            </div>

            <div className="ht-container">
              {buildTimeline(detailEffStep).map((t, idx) => {
                const isDone = t.st === 'done';
                const isActive = t.st === 'active';
                const textColor = isDone ? '#16A34A' : (isActive ? '#111827' : '#9CA3AF');
                const subColor = '#9CA3AF';
                const subText = isDone ? 'Completed' : 'Pending';
                return (
                  <div key={idx} className="ht-item">
                    {idx < 5 && (
                      <div className={`ht-line ${idx < detailEffStep ? 'done' : ''}`}></div>
                    )}
                    <div className={`ht-circle ${isDone ? 'done' : ''} ${isActive ? 'current' : ''}`}>
                      {isDone && <i className="ti ti-check"></i>}
                      {isActive && <i className="ti ti-circle-dot"></i>}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: textColor, marginTop: '12px' }}>{t.label}</div>
                    <div style={{ fontSize: '10.5px', fontWeight: 600, color: subColor, marginTop: '2px' }}>{subText}</div>
                  </div>
                );
              })}
            </div>

            <div className="info-card">
              <div className="info-grid">
                <div>
                  <div className="info-col-title">Delivery Information</div>
                  <div className="info-row"><span className="info-k">Vehicle ID</span><span className="info-v">{detailData.vehicle}</span></div>
                  <div className="info-row"><span className="info-k">Customer PO</span><span className="info-v">{detailData.customerPO}</span></div>
                  <div className="info-row"><span className="info-k">Contract ID</span><span className="info-v">{detailData.contractId}</span></div>
                  <div className="info-row"><span className="info-k">{detailEffStep >= 2 ? 'Delivered Date' : 'Delivery Date'}</span><span className="info-v">{detailEffStep >= 2 ? detailData.deliveredAt : detailData.date}</span></div>
                  <div className="info-row"><span className="info-k">Site Arrival</span><span className="info-v">{detailData.arrival}</span></div>
                </div>
                <div>
                  <div className="info-col-title">Crew Details</div>
                  <div>
                    <div className="info-row"><span className="info-k">Operator</span><span className="info-v">{detailData.operator === 'Unknown' ? '-' : detailData.operator}</span></div>
                    <div className="info-row"><span className="info-k">Crew Member</span><span className="info-v">{detailData.shotfirer === 'Unknown' ? '-' : detailData.shotfirer}</span></div>
                    {(detailData.crew || []).map((c, i) => <div key={i} className="info-row"><span className="info-k">Crew</span><span className="info-v">{c === 'Unknown' ? '-' : c}</span></div>)}
                  </div>
                </div>
              </div>
            </div>

            <div className="dark-table">
              <div className="dt-header">Products &amp; Services</div>
              <div className="dt-cols" style={{ gridTemplateColumns: detailEffStep >= 2 ? '100px 1fr 100px 100px' : '100px 1fr 120px' }}>
                <div>Category</div>
                <div>Item Description</div>
                <div style={{ textAlign: 'right' }}>{detailEffStep >= 2 ? 'Planned' : 'Quantity'}</div>
                {detailEffStep >= 2 && <div style={{ textAlign: 'right' }}>Actual</div>}
              </div>
              <div>
                {detailData.products && detailData.products.map((p, i) => (
                  <div key={`p-${i}`} className="dt-row" style={{ gridTemplateColumns: detailEffStep >= 2 ? '100px 1fr 100px 100px' : '100px 1fr 120px' }}>
                    <div><span className={`dt-pill ${p.cat === 'BULK' ? 'dt-pill-bulk' : 'dt-pill-ispe'}`}>{p.cat}</span></div>
                    <div className="dt-name">{p.name}</div>
                    <div className="dt-qty" style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}><span>{p.qty}</span><span className="dt-unit" style={{ width: '22px', textAlign: 'left' }}>{p.unit}</span></div>
                    {detailEffStep >= 2 && (
                      <div className="dt-qty" style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}><span>{p.actualQty != null ? p.actualQty : '-'}</span><span className="dt-unit" style={{ width: '22px', textAlign: 'left' }}>{p.unit}</span></div>
                    )}
                  </div>
                ))}
                {detailData.services && detailData.services.map((s, i) => (
                  <div key={`s-${i}`} className="dt-row" style={{ gridTemplateColumns: detailEffStep >= 2 ? '100px 1fr 100px 100px' : '100px 1fr 120px' }}>
                    <div><span className="dt-pill dt-pill-srv">SERVICE</span></div>
                    <div className="dt-name">{s.name}</div>
                    <div className="dt-qty" style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}><span>{s.qty}</span><span className="dt-unit" style={{ width: '22px', textAlign: 'left' }}>{s.unit}</span></div>
                    {detailEffStep >= 2 && (
                      <div className="dt-qty" style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}><span>{s.actualQty != null ? s.actualQty : '-'}</span><span className="dt-unit" style={{ width: '22px', textAlign: 'left' }}>{s.unit}</span></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            {detailEffStep === 3 && (
              <div style={{ padding: '20px 28px', background: '#F8FAFD', borderTop: '1px solid #E8EDF3', display: 'flex', justifyContent: 'flex-end', position: 'sticky', bottom: 0 }}>
                <button className="btn-orange" onClick={() => { setScreen('sign'); setSelectedSignId(detailData.id); setDetailId(null); }}><i className="ti ti-signature" style={{ fontSize: '15px' }}></i>Sign Docket</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ PASSWORD MODAL ============ */}
      {showPwd && (
        <div className="overlay" style={{ zIndex: 70, display: 'flex' }} onClick={(e) => { if (e.target.classList.contains('overlay')) setShowPwd(false); }}>
          <div className="modal-card">
            <div style={{ padding: '22px 24px 6px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '11px', background: '#EEF3FA', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}><i className="ti ti-shield-lock" style={{ fontSize: '22px', color: '#1E3A5C' }}></i></div>
              <div style={{ fontSize: '17px', fontWeight: 800, color: '#111827', letterSpacing: '-.3px' }}>Confirm your identity</div>
              <div style={{ fontSize: '12.5px', color: '#6B7280', marginTop: '5px', lineHeight: 1.5 }}>Re-enter your password to record your digital signature on <b style={{ color: '#111827' }}>{selectedSignId}</b>. This action is legally binding.</div>
            </div>
            <div style={{ padding: '16px 24px 0' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280', marginBottom: '6px' }}>Password</div>
              <input className="inp" type="password" value={pwd} onChange={(e) => { setPwd(e.target.value); setPwdError(false); }} placeholder="Enter your password" />
              {pwdError && <div style={{ fontSize: '11px', color: '#DC2626', fontWeight: 600, marginTop: '6px' }}>Please enter your password to continue.</div>}
            </div>
            <div style={{ padding: '20px 24px', display: 'flex', gap: '10px' }}>
              <button className="btn-ghost" onClick={() => setShowPwd(false)} style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>Cancel</button>
              <button className="btn-orange" onClick={handleSignConfirm} style={{ flex: 1.4, justifyContent: 'center', padding: '10px' }}><i className="ti ti-writing-sign" style={{ fontSize: '15px' }}></i>Record signature</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
