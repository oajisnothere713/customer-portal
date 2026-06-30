document.addEventListener('DOMContentLoaded', () => {
  const DELIVERIES = [
    { id:'BL-2025-045', docket:'DKT-2026-5045', step:1, site:'Panna Pit A', date:'29 Jun 2026', time:'ETA 08:45', vehicle:'MH-12-BMD-01', operator:'Suresh Yadav', shotfirer:'Mahesh Verma', departure:'07:30', arrival:'—', deliveredAt:'in transit',
      products:[{name:'Bulk Emulsion',cat:'BULK',qty:42,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:400,unit:'ea'}], services:[{name:'Down-the-hole charging',qty:120,unit:'holes'}] },
    { id:'BL-2025-046', docket:'DKT-2026-5046', step:0, site:'Panna Pit B', date:'29 Jun 2026', time:'14:00', vehicle:'MH-12-BMD-02', operator:'Ashok Kumar', shotfirer:'Dinesh Rao', departure:'—', arrival:'—', deliveredAt:'scheduled',
      products:[{name:'ANFO',cat:'BULK',qty:18,unit:'t'},{name:'Cast Booster 400 g',cat:'IS&PE',qty:200,unit:'ea'}], services:[{name:'Stemming',qty:80,unit:'holes'}] },
    { id:'BL-2025-043', docket:'DKT-2026-5043', step:3, site:'Panna Pit A', date:'28 Jun 2026', time:'06:45', vehicle:'MH-12-BMD-01', operator:'Ramesh Patil', shotfirer:'Mahesh Verma', departure:'05:10', arrival:'06:45', deliveredAt:'28 Jun 06:45',
      products:[{name:'ANFO',cat:'BULK',qty:24,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:300,unit:'ea'}], services:[{name:'Down-the-hole charging',qty:96,unit:'holes'}] },
    { id:'BL-2025-044', docket:'DKT-2026-5044', step:3, site:'Itauri-Jharkua Block', date:'28 Jun 2026', time:'09:10', vehicle:'MH-12-BMD-03', operator:'Vikram Soni', shotfirer:'Sanjay Mishra', departure:'07:20', arrival:'09:10', deliveredAt:'28 Jun 09:10',
      products:[{name:'Bulk Emulsion',cat:'BULK',qty:15,unit:'t'},{name:'Detonating Cord 10 g/m',cat:'IS&PE',qty:500,unit:'m'}], services:[{name:'Blast initiation support',qty:1,unit:'blast'}] },
    { id:'BL-2025-042', docket:'DKT-2026-5042', step:4, site:'Panna Pit B', date:'24 Jun 2026', time:'14:32', vehicle:'MH-12-BMD-02', operator:'Ashok Kumar', shotfirer:'Dinesh Rao', departure:'12:40', arrival:'14:02', deliveredAt:'24 Jun 14:02',
      products:[{name:'ANFO',cat:'BULK',qty:20,unit:'t'},{name:'Cast Booster 400 g',cat:'IS&PE',qty:160,unit:'ea'}], services:[{name:'Stemming',qty:72,unit:'holes'}] },
    { id:'BL-2025-041', docket:'DKT-2026-5041', step:5, site:'Panna Pit A', date:'25 Jun 2026', time:'14:20', vehicle:'MH-12-BMD-01', operator:'Ramesh Patil', shotfirer:'Mahesh Verma', departure:'05:30', arrival:'06:55', deliveredAt:'23 Jun 06:55', invoiceRef:'INV-2026-0891',
      products:[{name:'Bulk Emulsion',cat:'BULK',qty:36,unit:'t'},{name:'Electronic Detonators',cat:'IS&PE',qty:280,unit:'ea'}], services:[{name:'Down-the-hole charging',qty:88,unit:'holes'}] },
    { id:'BL-2025-040', docket:'DKT-2026-5040', step:5, site:'Itauri-Jharkua Block', date:'22 Jun 2026', time:'11:48', vehicle:'MH-12-BMD-03', operator:'Vikram Soni', shotfirer:'Sanjay Mishra', departure:'09:15', arrival:'11:05', deliveredAt:'21 Jun 11:05', invoiceRef:'INV-2026-0890',
      products:[{name:'ANFO',cat:'BULK',qty:28,unit:'t'},{name:'Detonating Cord 10 g/m',cat:'IS&PE',qty:600,unit:'m'}], services:[{name:'Blast initiation support',qty:1,unit:'blast'}] },
  ];

  const STAGES = ['Planned', 'In Progress', 'Delivered', 'Awaiting Signature', 'Signed', 'Submitted to ERP'];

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
    justSigned: null
  };

  let canvas, ctx;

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

  function buildStepTrack(step) {
    let html = '<div class="step-track">';
    for (let i = 0; i < 6; i++) {
      let nodeClass = '';
      if (i < step) nodeClass = 'done';
      else if (i === step) nodeClass = step === 3 ? 'blocked' : 'active';
      html += `<div class="step-node ${nodeClass}"></div>`;
      if (i < 5) {
        let segClass = '';
        if (i < step - 1) segClass = 'done';
        else if (i === step - 1) segClass = step === 3 ? 'blocked' : 'done';
        html += `<div class="step-seg ${segClass}"></div>`;
      }
    }
    html += '</div>';
    return html;
  }

  function render() {
    // Nav & Titles
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById('nav-' + state.screen)?.classList.add('active');
    
    document.getElementById('screen-dashboard').classList.toggle('hidden', state.screen !== 'dashboard');
    document.getElementById('screen-deliveries').classList.toggle('hidden', state.screen !== 'deliveries');
    document.getElementById('screen-sign').classList.toggle('hidden', state.screen !== 'sign');

    const titles = {
      dashboard: ['Dashboard', 'Welcome back, Rajesh · JK Cement Works, Panna'],
      deliveries: ['Site Deliveries', 'All deliveries to your mine sites'],
      sign: ['Sign Dockets', 'Dockets awaiting your digital signature']
    };
    document.getElementById('page-title').textContent = titles[state.screen][0];
    document.getElementById('page-subtitle').textContent = titles[state.screen][1];

    const pendingAll = DELIVERIES.filter(d => d.step === 3 && !state.signed[d.id]);
    document.getElementById('pending-count').textContent = pendingAll.length;
    document.getElementById('badge-sign').textContent = pendingAll.length;
    
    if (state.screen === 'dashboard') {
      const tb = document.getElementById('todays-deliveries');
      tb.innerHTML = '';
      DELIVERIES.slice(0,3).forEach(d => {
        const meta = statusMeta(d.step, state.signed[d.id]);
        tb.innerHTML += `
          <div class="del-row" onclick="openDetail('${d.id}')">
            <div>
              <div style="font-weight:700; margin-bottom:5px;">${d.id} <span class="chip ${meta.chipCls}">${meta.label}</span></div>
              <div style="font-size:12px; color:#6B7280;">${d.operator} · ${d.vehicle}</div>
            </div>
          </div>
        `;
      });

      const act = document.getElementById('action-items');
      act.innerHTML = '';
      pendingAll.forEach((d, index) => {
        const borderStyle = index < pendingAll.length - 1 ? 'border-bottom:1px solid #F5F7FA;' : '';
        act.innerHTML += `
          <div style="padding:14px 0; ${borderStyle}">
            <div style="display:flex;align-items:flex-start;gap:10px">
              <div style="width:30px;height:30px;background:#FEF2F2;border-radius:7px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px"><span style="font-size:14px;color:#DC2626">✍️</span></div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:700">${d.id}</div>
                <div style="font-size:11.5px;color:#6B7280;margin-top:3px;line-height:1.5">${d.site} · ${d.products[0].name} ${d.products[0].qty} ${d.products[0].unit}<br>Delivered by ${d.operator} · ${d.date}</div>
                <div style="font-size:10.5px;color:#DC2626;font-weight:600;margin-top:5px">Waiting signature · invoice on hold</div>
              </div>
            </div>
            <button class="btn-orange btn-sm" style="width:100%; margin-top:12px; justify-content:center; padding:9px" onclick="goToSign('${d.id}')">Sign docket</button>
          </div>
        `;
      });
    }

    if (state.screen === 'deliveries') {
      renderDeliveryRows();
      renderTabs();
    }

    if (state.screen === 'sign') {
      renderSignScreen(pendingAll);
    }
  }

  function renderDeliveryRows() {
    const list = document.getElementById('delivery-list');
    const empty = document.getElementById('empty-state');
    let rows = '';
    let count = 0;

    DELIVERIES.forEach(d => {
      const meta = statusMeta(d.step, state.signed[d.id]);
      let match = true;
      if (state.search && !d.id.toLowerCase().includes(state.search.toLowerCase()) && !d.operator.toLowerCase().includes(state.search.toLowerCase())) match = false;
      if (state.siteFilter !== 'all' && d.site !== state.siteFilter) match = false;
      if (state.catFilter !== 'all' && !d.products.some(p => p.cat === state.catFilter)) match = false;
      if (state.statusFilter !== 'all' && meta.key !== state.statusFilter) match = false;

      if (match) {
        count++;
        rows += `
          <div class="del-row" onclick="openDetail('${d.id}')">
            <div style="flex:1">
              <div style="font-weight:700; margin-bottom:5px;">${d.id} <span class="chip ${meta.chipCls}">${meta.label}</span></div>
              <div style="font-size:12px; color:#6B7280;">${d.site} · ${d.operator}</div>
              <div style="font-size:11px; color:#111827; font-weight:500; margin-top:3px;">${d.products.map(p=>p.name).join(' · ')}</div>
            </div>
            <div style="width:150px;">${buildStepTrack(state.signed[d.id] ? 4 : d.step)}</div>
            <div style="width:100px; text-align:right;">
              <div style="font-size:12px; font-weight:700;">${d.date}</div>
              <div style="font-size:11px; color:#9CA3AF;">${d.time}</div>
            </div>
          </div>
        `;
      }
    });

    list.innerHTML = rows;
    list.classList.toggle('hidden', count === 0);
    empty.classList.toggle('hidden', count > 0);
  }

  function renderTabs() {
    document.querySelectorAll('.tab-bar .tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.status === state.statusFilter);
    });
    // Assuming accurate counts are needed, we can just recount everything
    let counts = { all:0, in_progress:0, planned:0, awaiting:0, signed:0, submitted:0 };
    DELIVERIES.forEach(d => {
      if (state.siteFilter !== 'all' && d.site !== state.siteFilter) return;
      if (state.catFilter !== 'all' && !d.products.some(p => p.cat === state.catFilter)) return;
      if (state.search && !d.id.toLowerCase().includes(state.search.toLowerCase()) && !d.operator.toLowerCase().includes(state.search.toLowerCase())) return;
      const meta = statusMeta(d.step, state.signed[d.id]);
      counts.all++;
      counts[meta.key] = (counts[meta.key] || 0) + 1;
    });
    Object.keys(counts).forEach(k => {
      const el = document.getElementById('cnt-' + k);
      if(el) el.textContent = counts[k];
    });
  }

  function renderSignScreen(pendingAll) {
    const sc = document.getElementById('sign-content');
    if (state.justSigned) {
      sc.innerHTML = `
        <div class="success-banner">
          <div class="success-icon">✓</div>
          <div>
            <div style="font-weight:700; color:#14532D">${state.justSigned} signed successfully</div>
            <div style="font-size:12px; color:#15803D;">Solar Industries has been notified to proceed with invoicing.</div>
          </div>
        </div>
      `;
      state.justSigned = null;
      setTimeout(render, 3000);
      return;
    }

    if (pendingAll.length === 0) {
      sc.innerHTML = `<div class="empty-state"><div class="empty-icon">✓</div><h3>All dockets signed</h3><p>You have no dockets awaiting signature.</p></div>`;
      return;
    }

    if (!pendingAll.find(d => d.id === state.selectedSignId)) {
      state.selectedSignId = pendingAll[0].id;
    }
    const sel = pendingAll.find(d => d.id === state.selectedSignId);

    let rail = '<div style="display:flex; flex-direction:column; gap:10px;">';
    pendingAll.forEach(p => {
      rail += `
        <div class="pend-item ${p.id === state.selectedSignId ? 'active' : ''}" onclick="selectSign('${p.id}')">
          <div style="font-weight:700;">${p.id}</div>
          <div style="font-size:11px; color:#6B7280; margin-top:4px;">${p.site}</div>
        </div>
      `;
    });
    rail += '</div>';

    let prods = sel.products.map(p => `
      <div class="prod-row">
        <span class="cat-pill ${p.cat==='BULK'?'cat-bulk':'cat-ispe'}">${p.cat}</span>
        <span style="flex:1;">${p.name}</span>
        <span style="color:#1E3A5C;">${p.qty} ${p.unit}</span>
      </div>`).join('');

    const sigHas = state.hasSig[sel.id];
    const declOn = state.decl[sel.id];
    const canSign = sigHas && declOn;

    let work = `
      <div class="card workspace-card">
        <div class="workspace-head">
          <div><h2 style="font-size:17px; margin-bottom:5px;">${sel.id} <span class="chip chip-red">Awaiting Signature</span></h2>
          <div style="font-size:12px; color:#9CA3AF;">Docket ${sel.docket} · Delivered ${sel.deliveredAt}</div></div>
        </div>
        <div class="workspace-body">
          <div class="details-col">
            <div style="font-size:11px; font-weight:700; color:#9CA3AF; margin-bottom:8px;">DELIVERY DETAILS</div>
            <div class="kv-row"><span class="kv-k">Vehicle ID</span><span class="kv-v">${sel.vehicle}</span></div>
            <div class="kv-row"><span class="kv-k">Operator</span><span class="kv-v">${sel.operator}</span></div>
            <br>
            <div style="font-size:11px; font-weight:700; color:#9CA3AF; margin-bottom:8px;">PRODUCTS DELIVERED</div>
            ${prods}
          </div>
          <div class="sign-col">
            <div style="font-size:11px; font-weight:700; color:#9CA3AF; margin-bottom:8px;">DIGITAL SIGNATURE</div>
            <div class="sig-pad ${sigHas?'has':''}">
              <canvas id="sigpad"></canvas>
              ${!sigHas ? '<div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none; color:#B0B8C4;">Sign here</div>' : ''}
            </div>
            <div style="text-align:right;"><button class="link-sm" onclick="clearSignature()">Clear</button></div>
            <div class="check-row" onclick="toggleDecl('${sel.id}')">
              <div class="check ${declOn?'on':''}"><input type="checkbox" style="opacity:0" ${declOn?'checked':''}></div>
              <span>I declare that the above information is true and correct.</span>
            </div>
            <button class="btn-orange" style="width:100%; margin-top:20px;" ${canSign?'':'disabled'} onclick="openPwd()">Sign & Confirm</button>
          </div>
        </div>
      </div>
    `;

    sc.innerHTML = `<div class="sign-grid">${rail}${work}</div>`;
    setupSignaturePad();
  }

  function setupSignaturePad() {
    canvas = document.getElementById('sigpad');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1E3A5C';

    let drawing = false, last = null;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    };

    const start = (e) => { drawing = true; last = pos(e); e.preventDefault(); };
    const move = (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      state.hasSig[state.selectedSignId] = true;
      e.preventDefault();
      // debounce render to not disrupt drawing
      if(!canvas.dataset.rendering) {
        canvas.dataset.rendering = "true";
        setTimeout(()=>{
          const hasCls = document.querySelector('.sig-pad');
          if(hasCls && !hasCls.classList.contains('has')) { render(); }
          else { canvas.dataset.rendering = ""; }
        }, 500);
      }
    };
    const end = () => drawing = false;

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, {passive:false});
    canvas.addEventListener('touchmove', move, {passive:false});
    canvas.addEventListener('touchend', end);
  }

  window.clearSignature = () => {
    state.hasSig[state.selectedSignId] = false;
    render();
  };

  window.toggleDecl = (id) => {
    state.decl[id] = !state.decl[id];
    render();
  };

  window.openPwd = () => {
    document.getElementById('pwd-overlay').classList.remove('hidden');
  };

  window.goToSign = (id) => {
    state.screen = 'sign';
    state.selectedSignId = id;
    render();
  };

  window.selectSign = (id) => {
    state.selectedSignId = id;
    render();
  };

  window.openDetail = (id) => {
    const d = DELIVERIES.find(x => x.id === id);
    if (!d) return;
    const meta = statusMeta(d.step, state.signed[d.id]);
    document.getElementById('drawer-title').textContent = d.id;
    document.getElementById('drawer-chip').className = 'chip ' + meta.chipCls;
    document.getElementById('drawer-chip').textContent = meta.label;
    
    let html = `<div style="font-size:11px; font-weight:700; color:#9CA3AF; margin-bottom:14px">Status timeline</div>`;
    STAGES.forEach((stage, i) => {
      let st = 'future', dotColor = '#E3E8EF', lineColor = '#E3E8EF';
      const effStep = state.signed[d.id] ? 4 : d.step;
      if (effStep === 5 || i < effStep) { st = 'done'; dotColor = '#16A34A'; lineColor = '#16A34A'; }
      else if (i === effStep) { st = effStep === 3 ? 'blocked' : 'active'; dotColor = effStep === 3 ? '#DC2626' : '#1E3A5C'; }

      html += `
        <div style="display:flex; gap:12px;">
          <div style="display:flex; flex-direction:column; align-items:center;">
            <div style="width:11px; height:11px; border-radius:50%; background:${dotColor}; ${st==='active'?'box-shadow:0 0 0 3px #DCE6F2':(st==='blocked'?'box-shadow:0 0 0 3px #FEE2E2':'')}"></div>
            <div style="width:2px; flex:1; min-height:14px; background:${lineColor};"></div>
          </div>
          <div style="padding-bottom:12px;">
            <div style="font-weight:700; color:${dotColor}">${stage}</div>
          </div>
        </div>
      `;
    });
    
    document.getElementById('drawer-content').innerHTML = `
      <div class="card" style="padding:16px 18px; margin-bottom:10px;">${html}</div>
      <div class="card" style="padding:16px 18px;">
        <div class="kv-row"><span class="kv-k">Vehicle ID</span><span class="kv-v">${d.vehicle}</span></div>
        <div class="kv-row"><span class="kv-k">Operator</span><span class="kv-v">${d.operator}</span></div>
        <div class="kv-row"><span class="kv-k">Shotfirer</span><span class="kv-v">${d.shotfirer}</span></div>
      </div>
    `;

    document.getElementById('detail-overlay').classList.remove('hidden');
  };

  // Nav clicks
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      state.screen = e.currentTarget.dataset.nav;
      render();
    });
  });

  document.querySelectorAll('[data-action="view-deliveries"]').forEach(el => {
    el.addEventListener('click', () => { state.screen = 'deliveries'; render(); });
  });

  // Filter clicks
  document.querySelectorAll('.fchip[data-cat]').forEach(el => {
    el.addEventListener('click', (e) => {
      document.querySelectorAll('.fchip[data-cat]').forEach(c => c.classList.remove('active'));
      e.currentTarget.classList.add('active');
      state.catFilter = e.currentTarget.dataset.cat;
      render();
    });
  });
  document.querySelectorAll('.fchip[data-site]').forEach(el => {
    el.addEventListener('click', (e) => {
      document.querySelectorAll('.fchip[data-site]').forEach(c => c.classList.remove('active'));
      e.currentTarget.classList.add('active');
      state.siteFilter = e.currentTarget.dataset.site;
      render();
    });
  });
  document.querySelectorAll('.tab[data-status]').forEach(el => {
    el.addEventListener('click', (e) => {
      state.statusFilter = e.currentTarget.dataset.status;
      render();
    });
  });

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });

  // Overlays
  document.querySelector('.close-btn').addEventListener('click', () => {
    document.getElementById('detail-overlay').classList.add('hidden');
  });
  
  document.querySelector('[data-action="pwd-cancel"]').addEventListener('click', () => {
    document.getElementById('pwd-overlay').classList.add('hidden');
  });

  document.querySelector('[data-action="pwd-confirm"]').addEventListener('click', () => {
    const pwd = document.getElementById('pwd-input').value;
    if(pwd.length < 4) {
      document.getElementById('pwd-error').style.display = 'block';
      return;
    }
    document.getElementById('pwd-error').style.display = 'none';
    document.getElementById('pwd-overlay').classList.add('hidden');
    state.signed[state.selectedSignId] = true;
    state.justSigned = state.selectedSignId;
    render();
  });

  document.querySelectorAll('.overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      if(e.target === el) el.classList.add('hidden');
    });
  });

  document.querySelector('[data-sign]')?.addEventListener('click', (e) => {
    goToSign(e.target.dataset.sign);
  });

  // Init
  render();
});
