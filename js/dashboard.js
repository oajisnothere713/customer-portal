const DELIVERIES = [
  { id:'BL-2025-045', docket:'DKT-2026-5045', step:1, site:'Panna Pit A', date:'29 Jun 2026', time:'ETA 08:45', vehicle:'MH-12-BMD-01', operator:'Suresh Yadav', shotfirer:'Mahesh Verma', crew:['Suresh Yadav', 'Darrisivanne', 'Atam Verma'], departure:'07:30', arrival:'—', deliveredAt:'in transit',
    products:[{name:'Bulk Emulsion',cat:'BULK',qty:42,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:400,unit:'ea'}], services:[{name:'Down-the-hole charging',qty:120,unit:'holes'}] },
  { id:'BL-2025-046', docket:'DKT-2026-5046', step:0, site:'Panna Pit B', date:'29 Jun 2026', time:'14:00', vehicle:'MH-12-BMD-02', operator:'Ashok Kumar', shotfirer:'Dinesh Rao', crew:['Ashok Kumar', 'Arun Patel'], departure:'—', arrival:'—', deliveredAt:'scheduled',
    products:[{name:'ANFO',cat:'BULK',qty:18,unit:'t'},{name:'Cast Booster 400 g',cat:'IS&PE',qty:200,unit:'ea'}], services:[{name:'Stemming',qty:80,unit:'holes'}] },
  { id:'BL-2025-043', docket:'DKT-2026-5043', step:3, site:'Panna Pit A', date:'28 Jun 2026', time:'06:45', vehicle:'MH-12-BMD-01', operator:'Ramesh Patil', shotfirer:'Mahesh Verma', crew:['Ramesh Patil', 'Darrisivanne', 'Atam Verma'], departure:'05:10', arrival:'06:45', deliveredAt:'28 Jun 2026',
    products:[{name:'ANFO High Explosive',cat:'BULK',qty:24.0,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:300,unit:'ea'},{name:'Non-Electric Surface Connector',cat:'IS&PE',qty:45,unit:'ea'},{name:'Cast Booster (400g)',cat:'IS&PE',qty:120,unit:'ea'},{name:'Emulsion Matrix 100',cat:'BULK',qty:15.5,unit:'t'},{name:'Shock Tube Lead-in (500m)',cat:'IS&PE',qty:2,unit:'spool'}], services:[{name:'Down-the-hole charging',qty:96,unit:'holes'},{name:'Stemming & Preparation',qty:12,unit:'hrs'},{name:'Vibration Monitoring',qty:4,unit:'points'},{name:'Post-Blast Inspection',qty:1,unit:'unit'}] },
  { id:'BL-2025-044', docket:'DKT-2026-5044', step:3, site:'Itauri-Jharkua Block', date:'28 Jun 2026', time:'09:10', vehicle:'MH-12-BMD-03', operator:'Vikram Soni', shotfirer:'Sanjay Mishra', crew:['Vikram Soni', 'Gopal Krishnan'], departure:'07:20', arrival:'09:10', deliveredAt:'28 Jun 2026',
    products:[{name:'Bulk Emulsion',cat:'BULK',qty:15,unit:'t'},{name:'Detonating Cord 10 g/m',cat:'IS&PE',qty:500,unit:'m'}], services:[{name:'Blast initiation support',qty:1,unit:'blast'}] },
  { id:'BL-2025-042', docket:'DKT-2026-5042', step:4, site:'Panna Pit B', date:'24 Jun 2026', time:'14:32', vehicle:'MH-12-BMD-02', operator:'Ashok Kumar', shotfirer:'Dinesh Rao', crew:['Ashok Kumar', 'Arun Patel'], departure:'12:40', arrival:'14:02', deliveredAt:'24 Jun 2026',
    products:[{name:'ANFO',cat:'BULK',qty:20,unit:'t'},{name:'Cast Booster 400 g',cat:'IS&PE',qty:160,unit:'ea'}], services:[{name:'Stemming',qty:72,unit:'holes'}] },
  { id:'BL-2025-041', docket:'DKT-2026-5041', step:5, site:'Panna Pit A', date:'25 Jun 2026', time:'14:20', vehicle:'MH-12-BMD-01', operator:'Ramesh Patil', shotfirer:'Mahesh Verma', crew:['Ramesh Patil', 'Darrisivanne', 'Atam Verma'], departure:'05:30', arrival:'06:55', deliveredAt:'23 Jun 2026', invoiceRef:'INV-2026-0891',
    products:[{name:'Bulk Emulsion',cat:'BULK',qty:36,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:280,unit:'ea'}], services:[{name:'Down-the-hole charging',qty:88,unit:'holes'}] },
  { id:'BL-2025-040', docket:'DKT-2026-5040', step:5, site:'Itauri-Jharkua Block', date:'22 Jun 2026', time:'11:48', vehicle:'MH-12-BMD-03', operator:'Vikram Soni', shotfirer:'Sanjay Mishra', crew:['Vikram Soni', 'Gopal Krishnan'], departure:'09:15', arrival:'11:05', deliveredAt:'21 Jun 2026', invoiceRef:'INV-2026-0890',
    products:[{name:'ANFO',cat:'BULK',qty:28,unit:'t'},{name:'Detonating Cord 10 g/m',cat:'IS&PE',qty:600,unit:'m'}], services:[{name:'Blast initiation support',qty:1,unit:'blast'}] },
];

const STAGES = ['Planned','In Progress','Delivered','Awaiting Signature','Signed','Submitted to ERP'];

const state = {
  screen: 'dashboard',
  search: '',
  statusFilter: 'all',
  siteFilter: 'all',
  catFilter: 'all',
  detailId: null,
  selectedSignId: 'BL-2025-043',
  decl: {},
  hasSig: {},
  signed: {},
  showPwd: false,
  pwd: '',
  pwdError: false,
  justSigned: null,
};

function statusMeta(step, signedOverride) {
  if (signedOverride) return { key:'signed', label:'Signed', chipCls:'chip-green' };
  switch(step){
    case 0: return { key:'planned', label:'Planned', chipCls:'chip-grey' };
    case 1: return { key:'in_progress', label:'In Progress', chipCls:'chip-amber' };
    case 2: return { key:'delivered', label:'Delivered', chipCls:'chip-navy' };
    case 3: return { key:'awaiting', label:'Awaiting Signature', chipCls:'chip-red' };
    case 4: return { key:'signed', label:'Signed', chipCls:'chip-green' };
    default: return { key:'submitted', label:'Submitted to ERP', chipCls:'chip-navy' };
  }
}

function buildTrack(step) {
  const items = [];
  const awaiting = step === 3;
  const submitted = step === 5;
  for (let i=0;i<6;i++){
    let nodeState='';
    if (submitted) nodeState='done';
    else if (i<step) nodeState='done';
    else if (i===step) nodeState = awaiting ? 'blocked' : 'active';
    items.push({ klass:'step-node '+nodeState });
    if (i<5){
      let segState='';
      if (submitted) segState='done';
      else if (i<step-1) segState='done';
      else if (i===step-1) segState = awaiting ? 'blocked' : 'done';
      items.push({ klass:'step-seg '+segState });
    }
  }
  return items;
}

function stepLabelInfo(step){
  const map = {0:'#1E3A5C',1:'#D97706',2:'#1E3A5C',3:'#DC2626',4:'#16A34A',5:'#16A34A'};
  const m = statusMeta(step);
  let label = m.label;
  if (step===3) label = 'Sign needed';
  if (step===5) label = 'Complete';
  return { label, color: map[step] };
}

function buildTimeline(step){
  const awaiting = step===3;
  const submitted = step===5;
  return STAGES.map((label,i)=>{
    let st;
    if (submitted) st='done';
    else if (i<step) st='done';
    else if (i===step) st = awaiting ? 'blocked':'active';
    else st='future';
    const dotMap={done:'#16A34A',active:'#1E3A5C',blocked:'#DC2626',future:'#E3E8EF'};
    const txtMap={done:'#16A34A',active:'#1E3A5C',blocked:'#DC2626',future:'#B0B8C4'};
    const capMap={done:'Completed',active:'Current stage',blocked:'Action required',future:'Pending'};
    const lineColor = (i<step||submitted) ? '#16A34A' : '#E3E8EF';
    const ring = st==='active' ? 'box-shadow:0 0 0 3px #DCE6F2;' : (st==='blocked' ? 'box-shadow:0 0 0 3px #FEE2E2;' : '');
    return {
      label,
      caption: capMap[st],
      textStyle:`color:${txtMap[st]}`,
      dotStyle:`width:11px;height:11px;border-radius:50%;flex-shrink:0;background:${dotMap[st]};${ring}`,
      lineStyle:`width:2px;flex:1;min-height:14px;background:${lineColor}`,
      st,
    };
  });
}

function matchSearchSiteCat(d){
  if (state.siteFilter!=='all' && d.site!==state.siteFilter) return false;
  if (state.catFilter!=='all' && !d.products.some(p=>p.cat===state.catFilter)) return false;
  const q = (state.search||'').trim().toLowerCase();
  if (q){
    const hay = (d.id+' '+d.operator).toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

// Global Canvas references
let _ctx, _canvas, _bound = false;

function setupSignaturePad() {
  if (state.screen !== 'sign') return;
  const c = document.getElementById('sigpad');
  if (!c || _bound) return;
  _bound = true;
  const ctx = c.getContext('2d');
  const ratio = window.devicePixelRatio||1;
  const rect = c.getBoundingClientRect();
  if (rect.width===0) { _bound=false; return; }
  c.width = rect.width*ratio; c.height = rect.height*ratio;
  ctx.scale(ratio,ratio);
  ctx.strokeStyle='#1E3A5C'; ctx.lineWidth=2.2; ctx.lineCap='round'; ctx.lineJoin='round';
  _ctx = ctx; _canvas = c;
  let drawing=false, last=null;
  const pos=(e)=>{ const r=c.getBoundingClientRect(); const p=e.touches?e.touches[0]:e; return {x:p.clientX-r.left,y:p.clientY-r.top}; };
  const start=(e)=>{ drawing=true; last=pos(e); e.preventDefault(); };
  const move=(e)=>{ 
    if(!drawing) return; 
    const p=pos(e); ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last=p;
    const id=state.selectedSignId; 
    if(!state.hasSig[id]) {
      state.hasSig[id] = true;
      render();
    }
    e.preventDefault(); 
  };
  const end=()=>{ drawing=false; };
  c.addEventListener('mousedown',start); c.addEventListener('mousemove',move); window.addEventListener('mouseup',end);
  c.addEventListener('touchstart',start,{passive:false}); c.addEventListener('touchmove',move,{passive:false}); c.addEventListener('touchend',end);
}

function clearCanvas(){ 
  if(_ctx&&_canvas){ _ctx.clearRect(0,0,_canvas.width,_canvas.height); } 
}

// Ensure global functions for inline onclicks work
window.openDetail = (id) => { state.detailId = id; render(); };
window.selectPending = (id) => {
  clearCanvas();
  if(_canvas) _bound = false;
  state.selectedSignId = id;
  render();
};

function render() {
  const s = state;
  const all = DELIVERIES;
  const signedMap = s.signed;

  const pendingAll = all.filter(d=>d.step===3 && !signedMap[d.id]);
  const pendingCount = pendingAll.length;

  let selId = s.selectedSignId;
  if (!pendingAll.find(d=>d.id===selId)) selId = pendingAll[0] ? pendingAll[0].id : null;
  state.selectedSignId = selId;
  const sel = pendingAll.find(d=>d.id===selId) || null;

  // Header and Navigation
  const titleMap = { dashboard:['Dashboard','Friday, 29 June 2026'], deliveries:['Site Deliveries','All deliveries to your mine sites'], sign:['Sign Dockets','Dockets awaiting your digital signature'] };
  const tt = titleMap[s.screen] || titleMap.dashboard;
  
  document.getElementById('pageTitle').innerText = tt[0];
  document.getElementById('pageSub').innerText = tt[1];

  document.getElementById('navDash').className = `nav-item ${s.screen==='dashboard'?'active':''}`;
  document.getElementById('navDeliveries').className = `nav-item ${s.screen==='deliveries'?'active':''}`;
  document.getElementById('navSign').className = `nav-item ${s.screen==='sign'?'active':''}`;

  document.getElementById('navSignBadge').innerText = pendingCount;
  document.getElementById('navSignBadge').style.display = pendingCount > 0 ? 'inline' : 'none';

  // Toggle screens
  document.getElementById('screen-dashboard').style.display = s.screen==='dashboard'?'flex':'none';
  document.getElementById('screen-deliveries').style.display = s.screen==='deliveries'?'flex':'none';
  document.getElementById('screen-sign').style.display = s.screen==='sign'?'flex':'none';

  // ================= Dashboard =================
  if (s.screen === 'dashboard') {
    const alertBanner = document.getElementById('dashAlertBanner');
    if (pendingCount > 0) {
      alertBanner.style.display = 'flex';
      document.getElementById('dashAlertTitle').innerText = `${pendingCount} delivery dockets require your signature`;
      document.getElementById('dashAlertDesc').innerText = `Dockets delivered yesterday. Invoicing is on hold until signed.`;
    } else {
      alertBanner.style.display = 'none';
    }

    const todayHtml = all.slice(0,3).map(d => {
      const meta = statusMeta(d.step, signedMap[d.id]);
      let rt = `<div class="del-row" onclick="openDetail('${d.id}')">
        <div style="display:flex;align-items:flex-start;gap:14px">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:14px;font-weight:700;color:#1E3A5C">${d.id}</span><span class="chip ${meta.chipCls}">${meta.label}</span><span style="font-size:12px;color:#9CA3AF">${d.site}</span></div>
            <div style="font-size:12px;color:#6B7280;margin-top:5px">${d.operator} · ${d.vehicle} &nbsp;·&nbsp; ${d.products.map(p=>`${p.name} ${p.qty} ${p.unit}`).join(' · ')}</div>
          </div>
          <div style="text-align:right;flex-shrink:0"><div style="font-size:13px;font-weight:700">${d.time}</div></div>
        </div>
      </div>`;
      return rt;
    }).join('');
    document.getElementById('dashTodaysDeliveries').innerHTML = todayHtml;

    const reqHtml = pendingAll.map(d => `
      <div style="padding:14px 0;border-bottom:1px solid #F5F7FA">
        <div style="display:flex;align-items:flex-start;gap:10px"><div style="width:30px;height:30px;background:#FEF2F2;border-radius:7px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px"><i class="ti ti-signature" style="font-size:14px;color:#DC2626"></i></div><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:700">${d.id}</div><div style="font-size:11.5px;color:#6B7280;margin-top:3px;line-height:1.5">${d.site} · ${d.products[0].name} ${d.products[0].qty} ${d.products[0].unit}<br>Delivered by ${d.operator} · ${d.date}</div><div style="font-size:10.5px;color:#DC2626;font-weight:600;margin-top:5px">Waiting 1 day · invoice on hold</div></div></div>
        <button class="btn-orange" onclick="state.screen='sign'; state.selectedSignId='${d.id}'; render();" style="width:100%;justify-content:center;margin-top:10px;padding:8px"><i class="ti ti-signature" style="font-size:14px"></i>Sign docket</button>
      </div>
    `).join('');
    
    document.getElementById('dashRequiresAction').innerHTML = reqHtml;
    document.getElementById('dashRequiresCount').innerText = pendingCount;
    document.getElementById('dashRequiresActionWrapper').style.display = pendingCount > 0 ? 'block' : 'none';
  }

  // ================= Deliveries =================
  if (s.screen === 'deliveries') {
    const baseForCounts = all.filter(d=> matchSearchSiteCat(d));
    const tabDefs = [
      {key:'all', label:'All'},
      {key:'in_progress', label:'In Progress'},
      {key:'planned', label:'Planned'},
      {key:'awaiting', label:'Awaiting Signature'},
      {key:'signed', label:'Signed'},
      {key:'submitted', label:'Submitted'},
    ];
    
    document.getElementById('statusTabsContainer').innerHTML = tabDefs.map(t=>{
      const count = t.key==='all' ? baseForCounts.length : baseForCounts.filter(d=>statusMeta(d.step, signedMap[d.id]).key===t.key).length;
      const cls = s.statusFilter===t.key ? 'active':'';
      return `<button class="tab ${cls}" onclick="state.statusFilter='${t.key}'; render();">${t.label}<span class="tab-count">${count}</span></button>`;
    }).join('');

    const btnSite = (id, val, filter) => {
      document.getElementById(id).className = `fchip ${s.siteFilter===filter?'active':''}`;
    };
    btnSite('siteAll', 'all', 'all'); btnSite('siteA', 'Panna Pit A', 'Panna Pit A'); btnSite('siteB', 'Panna Pit B', 'Panna Pit B'); btnSite('siteI', 'Itauri-Jharkua Block', 'Itauri-Jharkua Block');

    const btnCat = (id, filter) => {
      document.getElementById(id).className = `fchip ${s.catFilter===filter?'active':''}`;
    };
    btnCat('catAll', 'all'); btnCat('catBulk', 'BULK'); btnCat('catIspe', 'IS&PE');

    const rows = all.filter(d=>{
      if (!matchSearchSiteCat(d)) return false;
      if (s.statusFilter!=='all'){
        if (statusMeta(d.step, signedMap[d.id]).key !== s.statusFilter) return false;
      }
      return true;
    });

    document.getElementById('resultLabel').innerText = `${rows.length} ${rows.length===1?'delivery':'deliveries'}`;
    
    document.getElementById('deliveryRowsContainer').innerHTML = rows.map(d=>{
      const meta = statusMeta(d.step, signedMap[d.id]);
      const sl = stepLabelInfo(signedMap[d.id]?4:d.step);
      const trackItems = buildTrack(signedMap[d.id]?4:d.step).map(st => `<div class="${st.klass}"></div>`).join('');
      const prodSumm = d.products.map(p=>`${p.name} ${p.qty} ${p.unit}`).join(' · ');

      return `
        <div class="del-row" onclick="openDetail('${d.id}')">
          <div style="display:flex;align-items:center;gap:16px">
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap">
                <span style="font-size:14.5px;font-weight:700;color:#1E3A5C;letter-spacing:-.2px">${d.id}</span>
                <span class="chip ${meta.chipCls}">${meta.label}</span>
                <span style="font-size:12px;color:#6B7280;display:inline-flex;align-items:center;gap:4px"><i class="ti ti-map-pin" style="font-size:13px;color:#C8D0DA"></i>${d.site}</span>
              </div>
              <div style="font-size:12px;color:#6B7280;margin-top:6px">${d.operator} · ${d.vehicle}</div>
              <div style="font-size:12px;color:#374151;margin-top:3px;font-weight:500">${prodSumm}</div>
            </div>
            <div style="width:200px;flex-shrink:0">
              <div class="step-track">${trackItems}</div>
              <div style="font-size:10.5px;font-weight:700;margin-top:7px;text-align:center;color:${sl.color}">${sl.label}</div>
            </div>
            <div style="width:110px;flex-shrink:0;text-align:right">
              <div style="font-size:12.5px;font-weight:700;color:#111827">${d.date}</div>
              <div style="font-size:11.5px;color:#9CA3AF;margin-top:2px">${d.time}</div>
            </div>
            <i class="ti ti-chevron-right" style="font-size:18px;color:#C8D0DA;flex-shrink:0"></i>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('noRowsState').style.display = rows.length === 0 ? 'block' : 'none';
  }

  // ================= Sign =================
  if (s.screen === 'sign') {
    if (s.justSigned) {
      document.getElementById('justSignedBanner').style.display = 'flex';
      document.getElementById('justSignedText').innerText = `${s.justSigned} signed successfully`;
    } else {
      document.getElementById('justSignedBanner').style.display = 'none';
    }

    if (pendingCount > 0) {
      document.getElementById('hasPendingState').style.display = 'grid';
      document.getElementById('allDoneState').style.display = 'none';
      document.getElementById('signRailTitle').innerText = `Awaiting your signature · ${pendingCount}`;
      
      document.getElementById('signPendingContainer').innerHTML = pendingAll.map(p=>`
        <button class="pend-item ${p.id===selId?'active':''}" onclick="selectPending('${p.id}')">
          <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13.5px;font-weight:700;color:#1E3A5C">${p.id}</span><i class="ti ti-clock-exclamation" style="font-size:14px;color:#DC2626"></i></div>
          <div style="font-size:11.5px;color:#6B7280;margin-top:4px">${p.site}</div>
          <div style="font-size:11px;color:#9CA3AF;margin-top:2px">Waiting 1 day · invoice on hold</div>
        </button>
      `).join('');

      if (sel) {
        document.getElementById('signWorkspaceHeader').innerHTML = `
          <div style="display:flex;align-items:center;gap:10px"><span style="font-size:17px;font-weight:800;color:#1E3A5C;letter-spacing:-.3px">${sel.id}</span><span class="chip chip-red"><i class="ti ti-alert-circle" style="font-size:10px"></i>Awaiting Signature</span></div>
          <div style="font-size:12px;color:#9CA3AF;margin-top:4px">Docket ${sel.docket} · ${sel.site} · Delivered ${sel.deliveredAt}</div>
        `;

        document.getElementById('signWorkspaceKv').innerHTML = `
          <div class="kv-row"><span class="kv-k">Vehicle ID</span><span class="kv-v">${sel.vehicle}</span></div>
          <div class="kv-row"><span class="kv-k">Operator</span><span class="kv-v">${sel.operator}</span></div>
          <div class="kv-row"><span class="kv-k">Shotfirer</span><span class="kv-v">${sel.shotfirer}</span></div>
          <div class="kv-row"><span class="kv-k">Departure</span><span class="kv-v">${sel.departure}</span></div>
          <div class="kv-row"><span class="kv-k">Site arrival</span><span class="kv-v">${sel.arrival}</span></div>
        `;

        document.getElementById('signWorkspaceProducts').innerHTML = sel.products.map(pr=>`
          <div class="prod-row"><span class="cat-pill ${pr.cat==='BULK'?'cat-bulk':'cat-ispe'}">${pr.cat}</span><span style="flex:1;font-size:12.5px;font-weight:600;color:#111827">${pr.name}</span><span style="font-size:12.5px;font-weight:700;color:#1E3A5C">${pr.qty} ${pr.unit}</span></div>
        `).join('');

        document.getElementById('signWorkspaceServices').innerHTML = sel.services.map(sv=>`
          <div class="prod-row"><i class="ti ti-tool" style="font-size:14px;color:#9CA3AF"></i><span style="flex:1;font-size:12.5px;font-weight:600;color:#111827">${sv.name}</span><span style="font-size:12.5px;font-weight:700;color:#1E3A5C">${sv.qty} ${sv.unit}</span></div>
        `).join('');

        document.getElementById('signLegalText').innerText = `By signing, I confirm receipt of the products and services listed above at ${sel.site} and accept the recorded quantities as accurate.`;

        const decl = !!s.decl[selId];
        const hasSig = !!s.hasSig[selId];
        const confirmOk = decl && hasSig && !!sel;

        document.getElementById('declCheck').className = decl ? 'check on' : 'check';
        document.getElementById('declCheck').innerHTML = decl ? '<i class="ti ti-check" style="font-size:13px;color:#fff"></i>' : '';

        document.getElementById('sigPadWrap').className = hasSig ? 'sig-pad has' : 'sig-pad';
        document.getElementById('sigHint').style.display = hasSig ? 'none' : 'flex';

        document.getElementById('btnOpenPwd').disabled = !confirmOk;
        document.getElementById('gateHint').innerText = confirmOk ? 'Ready to sign' : 'Draw your signature and accept the declaration to continue';
        
        setupSignaturePad();
      }
    } else {
      document.getElementById('hasPendingState').style.display = 'none';
      document.getElementById('allDoneState').style.display = 'flex';
    }
  }

  // ================= Detail Overlay =================
  const detOverlay = document.getElementById('detailOverlay');
  if (s.detailId) {
    detOverlay.style.display = 'flex';
    const d = all.find(x=>x.id === s.detailId);
    if (d) {
      const effStep = signedMap[d.id]?4:d.step;
      const meta = statusMeta(effStep, signedMap[d.id]);
      
      document.getElementById('detailHeaderTitle').innerText = `Delivery Docket ${d.id}`;
      document.getElementById('detailHeaderSub').innerText = `Docket ${d.docket} · ${d.site}`;
      
      let badgeHtml = '';
      if (effStep === 3) {
        badgeHtml = `<span style="font-size:12px;font-weight:700;color:#DC2626;background:#FEF2F2;border:1px solid #FECACA;padding:6px 16px;border-radius:100px">Awaiting Signature</span>`;
      } else {
        badgeHtml = `<span class="chip ${meta.chipCls}" style="padding:6px 16px;font-size:12px">${meta.label}</span>`;
      }
      document.getElementById('detailHeaderBadge').innerHTML = badgeHtml;

      const hlTimeline = buildTimeline(effStep).map((t, idx) => {
        const isAwaiting = t.st === 'blocked';
        const isDone = t.st === 'done';
        const isActive = t.st === 'active';
        
        let cClass = 'ht-circle';
        let iconHtml = '';
        if (isDone) { cClass += ' done'; iconHtml = '<i class="ti ti-check"></i>'; }
        else if (isAwaiting) { cClass += ' active'; iconHtml = '<i class="ti ti-exclamation-circle"></i>'; }
        else if (isActive) { cClass += ' current'; iconHtml = '<i class="ti ti-circle-dot"></i>'; }

        let lineHtml = '';
        if (idx < 5) {
          let lineClass = 'ht-line';
          if (idx < effStep) lineClass += ' done';
          else if (idx === effStep - 1 && isAwaiting) lineClass += ' blocked';
          lineHtml = `<div class="${lineClass}"></div>`;
        }

        const textColor = isAwaiting ? '#F97316' : (isDone ? '#16A34A' : (isActive ? '#111827' : '#9CA3AF'));
        const subColor = isAwaiting ? '#F97316' : '#9CA3AF';
        const subText = isAwaiting ? 'Action required' : (isDone ? 'Completed' : 'Pending');

        return `
          <div class="ht-item">
            ${lineHtml}
            <div class="${cClass}">${iconHtml}</div>
            <div style="font-size:12px;font-weight:700;color:${textColor};margin-top:12px">${t.label}</div>
            <div style="font-size:10.5px;font-weight:600;color:${subColor};margin-top:2px">${subText}</div>
          </div>
        `;
      }).join('');
      document.getElementById('detailTimelineHorizontal').innerHTML = hlTimeline;

      document.getElementById('detailInfoVeh').innerText = d.vehicle;
      document.getElementById('detailInfoOp').innerText = d.operator;
      if (effStep >= 2) {
        document.getElementById('detailInfoDateLabel').innerText = 'Delivered Date';
        document.getElementById('detailInfoDate').innerText = d.deliveredAt;
      } else {
        document.getElementById('detailInfoDateLabel').innerText = 'Delivery Date';
        document.getElementById('detailInfoDate').innerText = d.date;
      }
      document.getElementById('detailInfoArr').innerText = d.arrival;

      const crewHtml = [`<div class="info-row"><span class="info-k">Shotfirer</span><span class="info-v">${d.shotfirer}</span></div>`];
      (d.crew || []).forEach(c => {
        crewHtml.push(`<div class="info-row"><span class="info-k">Crew</span><span class="info-v">${c}</span></div>`);
      });
      let awaitingText = '—';
      if (effStep === 3) {
        awaitingText = 'from 3 days';
      }
      crewHtml.push(`<div class="info-row"><span class="info-k">Awaiting signature</span><span class="info-v" style="color:${effStep===3?'#F97316':'inherit'}">${awaitingText}</span></div>`);
      
      document.getElementById('detailInfoCrew').innerHTML = crewHtml.join('');

      // Build unified Products and Services rows
      const items = [];
      d.products.forEach(p => {
        const pclass = p.cat === 'BULK' ? 'dt-pill-bulk' : 'dt-pill-ispe';
        items.push(`<div class="dt-row">
          <div><span class="dt-pill ${pclass}">${p.cat}</span></div>
          <div class="dt-name">${p.name}</div>
          <div class="dt-qty">${p.qty} <span class="dt-unit">${p.unit}</span></div>
        </div>`);
      });
      d.services.forEach(s => {
        items.push(`<div class="dt-row">
          <div><span class="dt-pill dt-pill-srv">SERVICE</span></div>
          <div class="dt-name">${s.name}</div>
          <div class="dt-qty">${s.qty} <span class="dt-unit">${s.unit}</span></div>
        </div>`);
      });
      document.getElementById('detailTableBody').innerHTML = items.join('');
    }
  } else {
    detOverlay.style.display = 'none';
  }

  // ================= Pwd Overlay =================
  const pwdOverlay = document.getElementById('pwdOverlay');
  if (s.showPwd) {
    pwdOverlay.style.display = 'flex';
    document.getElementById('pwdDocket').innerText = sel ? sel.id : '';
    document.getElementById('pwdError').style.display = s.pwdError ? 'block' : 'none';
    document.getElementById('inpPwd').value = s.pwd;
  } else {
    pwdOverlay.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  render();

  // Navigation Event Listeners
  document.getElementById('navDash').addEventListener('click', () => { state.screen='dashboard'; state.detailId=null; render(); });
  document.getElementById('navDeliveries').addEventListener('click', () => { state.screen='deliveries'; state.detailId=null; render(); });
  document.getElementById('navSign').addEventListener('click', () => { state.screen='sign'; state.detailId=null; render(); });
  
  // Dashboard Action Buttons
  document.getElementById('btnDashSign').addEventListener('click', () => { state.screen='sign'; state.detailId=null; render(); });
  document.getElementById('linkAllToday').addEventListener('click', () => { state.screen='deliveries'; render(); });
  document.getElementById('linkFullSched').addEventListener('click', () => { state.screen='deliveries'; render(); });

  // Deliveries Filters
  document.getElementById('inpSearch').addEventListener('input', (e) => { state.search = e.target.value; render(); });
  ['siteAll','siteA','siteB','siteI'].forEach(id => {
    document.getElementById(id).addEventListener('click', (e) => {
      const map = {'siteAll':'all', 'siteA':'Panna Pit A', 'siteB':'Panna Pit B', 'siteI':'Itauri-Jharkua Block'};
      state.siteFilter = map[id];
      render();
    });
  });
  ['catAll','catBulk','catIspe'].forEach(id => {
    document.getElementById(id).addEventListener('click', (e) => {
      const map = {'catAll':'all', 'catBulk':'BULK', 'catIspe':'IS&PE'};
      state.catFilter = map[id];
      render();
    });
  });

  // Sign Screen Events
  document.getElementById('btnToggleDecl').addEventListener('click', (e) => {
    if (state.selectedSignId) {
      state.decl[state.selectedSignId] = !state.decl[state.selectedSignId];
      render();
    }
  });
  document.getElementById('btnClearSig').addEventListener('click', () => {
    clearCanvas();
    if (state.selectedSignId) {
      state.hasSig[state.selectedSignId] = false;
      render();
    }
  });
  document.getElementById('btnOpenPwd').addEventListener('click', () => {
    state.showPwd = true;
    state.pwd = '';
    state.pwdError = false;
    render();
  });
  document.getElementById('btnDispute').addEventListener('click', () => {
    alert('Raise a dispute — opens a quantity-discrepancy form for ' + (state.selectedSignId || '') + '.');
  });
  document.getElementById('btnDownloadSigned').addEventListener('click', () => {
    alert('Downloading signed docket '+state.justSigned+' (PDF).');
  });
  document.getElementById('btnGoDeliveriesFromDone').addEventListener('click', () => { state.screen='deliveries'; render(); });

  // Pwd Modal Events
  document.getElementById('inpPwd').addEventListener('input', (e) => { state.pwd = e.target.value; state.pwdError = false; render(); });
  document.getElementById('btnClosePwd').addEventListener('click', () => { state.showPwd = false; render(); });
  document.getElementById('btnConfirmSign').addEventListener('click', () => {
    if ((state.pwd||'').length < 4) { state.pwdError = true; render(); return; }
    clearCanvas();
    if (_canvas) _bound = false;
    state.signed[state.selectedSignId] = true;
    state.justSigned = state.selectedSignId;
    state.showPwd = false;
    state.pwd = '';
    render();
  });
  document.getElementById('pwdOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'pwdOverlay') { state.showPwd = false; render(); }
  });

  // Detail Drawer Events
  document.getElementById('btnCloseDetail').addEventListener('click', () => { state.detailId = null; render(); });
  document.getElementById('detailOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'detailOverlay') { state.detailId = null; render(); }
  });
  document.getElementById('btnDetailToSign').addEventListener('click', () => {
    state.screen = 'sign';
    state.selectedSignId = state.detailId;
    state.detailId = null;
    render();
  });
});
