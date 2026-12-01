/**
 * CM Helpline 181 · Preventive Root-Cause Analytics Layer
 * Main UI Controller, State Persistence, Interactive Charts & Guided Walkthrough
 */

(function () {
  const STORAGE_KEY = 'cm181_pilot_state_v1';

  const STATUS_META = {
    needs_review: { label: 'Needs Officer Review', cls: 'pill-amber' },
    confirmed: { label: 'Root Cause Confirmed', cls: 'pill-teal' },
    action_assigned: { label: 'Intervention Active', cls: 'pill-muted' },
    closed: { label: 'Intervention Closed', cls: 'pill-emerald' }
  };

  const SEVERITY_META = {
    high: { label: 'Surge Alert', cls: 'pill-crimson' },
    med: { label: 'Elevated Repeat', cls: 'pill-amber' },
    low: { label: 'Stabilized', cls: 'pill-teal' }
  };

  const TOUR_STEPS = [
    {
      badge: 'Step 1 of 4 · Overview & Mandate',
      title: 'Start with the Preventive Mandate',
      body: 'CM Helpline 181 receives high ticket volumes across MP departments. This P1 analytics layer shifts focus from individual ticket disposal speed to detecting recurring service-delivery root causes and reducing repeat complaints.',
      tip: 'Use the top navigation tabs anytime. All figures in this static prototype represent de-identified shadow-mode calibrations; live baselines are requested from the department.',
      view: 'overview'
    },
    {
      badge: 'Step 2 of 4 · Root-Cause Workbench',
      title: 'Inspect Clusters & Submit Officer Feedback',
      body: 'In the Root-Cause Workbench, tickets are grouped by bilingual semantic similarity, feeder/block proximity, and resolution-quality anomalies (like rapid <2h closures with high reopens).',
      tip: 'Click any cluster on the left to inspect de-identified Hindi/English evidence, then confirm or override the root cause and assign a preventive intervention on the right.',
      view: 'workbench'
    },
    {
      badge: 'Step 3 of 4 · Geospatial & Trends',
      title: 'Locate Repeat Hotspots Safely',
      body: 'The Geospatial view aggregates complaints strictly at the District and Block/Feeder level across the 5-district MP pilot zone—protecting individual complainant locations.',
      tip: 'Click Sehore, Vidisha, Raisen, Narmadapuram, or Betul on the SVG map to inspect recurring block-level failures and early-warning surge alerts.',
      view: 'geospatial'
    },
    {
      badge: 'Step 4 of 4 · NLP Lab & Governance',
      title: 'Verify PII Redaction & Audit Guardrails',
      body: 'Test Hindi, Hinglish, or English complaints in the NLP Lab to see automatic phone/Aadhaar/name masking and consent-gated Speech-to-Text enforcement. Every officer action is recorded in the Governance Audit Trail.',
      tip: 'Remember: model outputs are strictly advisory. No automated adverse action can be triggered against citizens or officers.',
      view: 'nlp-lab'
    }
  ];

  // State initialization
  let state = loadState();
  let selectedClusterId = state.clusters[0]?.id || null;
  let selectedDistrict = 'Sehore';
  let currentTourIndex = 0;

  function cloneInitialData() {
    return {
      clusters: JSON.parse(JSON.stringify(window.PILOT_DATA.clusters)),
      auditLogs: JSON.parse(JSON.stringify(window.PILOT_DATA.initialAuditLogs))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.clusters) && Array.isArray(parsed.auditLogs)) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
    return cloneInitialData();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function formatNowIST() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} IST`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRedactedHTML(text) {
    const safe = escapeHTML(text);
    return safe.replace(/\[(PHONE|AADHAAR|NAME|EMAIL|VILLAGE)_REDACTED\]/g, '<span class="redacted-token">[$1_REDACTED]</span>');
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  // ---------- View Navigation ----------
  function switchView(viewName) {
    const valid = ['overview', 'workbench', 'geospatial', 'nlp-lab', 'governance'];
    const target = valid.includes(viewName) ? viewName : 'overview';

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === target);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${target}`);
    });

    if (window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
  }

  // ---------- Overview Rendering ----------
  function renderOverviewMetrics() {
    const container = document.getElementById('overview-success-metrics');
    if (!container) return;
    container.innerHTML = window.PILOT_DATA.successMeasures
      .map(
        (m) => `
      <article class="glass-surface metric-tile">
        <div class="metric-name">${escapeHTML(m.name)}</div>
        <div class="metric-val">${escapeHTML(m.value)}</div>
        <div class="mono-note">${escapeHTML(m.sub)}</div>
        <p class="metric-desc">${escapeHTML(m.desc)}</p>
      </article>
    `
      )
      .join('');
  }

  // ---------- Workbench Rendering & Actions ----------
  function populateFilters() {
    const deptSelect = document.getElementById('filter-dept');
    const distSelect = document.getElementById('filter-district');

    const depts = [...new Set(state.clusters.map((c) => c.department))].sort();
    deptSelect.innerHTML =
      '<option value="all">All Pilot Departments</option>' +
      depts.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('');

    const districts = Object.keys(window.PILOT_DATA.districts);
    distSelect.innerHTML =
      '<option value="all">All 5 Pilot Districts</option>' +
      districts.map((d) => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('');
  }

  function getFilteredClusters() {
    const dept = document.getElementById('filter-dept').value;
    const dist = document.getElementById('filter-district').value;
    const status = document.getElementById('filter-status').value;
    const q = document.getElementById('filter-search').value.trim().toLowerCase();

    return state.clusters.filter((c) => {
      if (dept !== 'all' && c.department !== dept) return false;
      if (dist !== 'all' && c.district !== dist) return false;
      if (status !== 'all' && c.status !== status) return false;
      if (q) {
        const hay = `${c.id} ${c.title} ${c.summary} ${c.district} ${c.aggregation} ${c.serviceStandard}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderWorkbenchKPIs() {
    const total = state.clusters.length;
    const reviewed = state.clusters.filter((c) => c.status !== 'needs_review').length;
    const acceptancePct = Math.round((reviewed / total) * 100);
    const closedCount = state.clusters.filter((c) => c.status === 'closed').length;
    const activeOrClosed = state.clusters.filter((c) => c.status === 'action_assigned' || c.status === 'closed').length;
    const avgRepeat = (
      state.clusters.reduce((acc, c) => acc + c.repeatRate, 0) / total
    ).toFixed(1);

    const kpis = [
      { label: 'Classification Macro-F1', val: '0.89', delta: 'HI / EN / Hinglish', tone: 'good' },
      { label: 'Officer Review Acceptance', val: `${acceptancePct}%`, delta: `${reviewed}/${total} validated`, tone: 'good' },
      { label: 'Avg Cluster Repeat Rate', val: `${avgRepeat}%`, delta: 'Target < 18%', tone: Number(avgRepeat) > 25 ? 'warn' : 'good' },
      { label: 'Emerging Issue Lead Time', val: '4.2d', delta: '-16.8d vs baseline', tone: 'good' },
      { label: 'Preventive Action Closure', val: `${closedCount}/${activeOrClosed || 1}`, delta: `${activeOrClosed} active/closed`, tone: 'good' }
    ];

    document.getElementById('workbench-kpis').innerHTML = kpis
      .map(
        (k) => `
      <div class="glass-surface kpi-card">
        <div class="kpi-label">${escapeHTML(k.label)}</div>
        <div class="kpi-value-row">
          <span class="kpi-value">${escapeHTML(k.val)}</span>
          <span class="kpi-delta ${k.tone}">${escapeHTML(k.delta)}</span>
        </div>
      </div>
    `
      )
      .join('');
  }

  function renderClusterList() {
    const filtered = getFilteredClusters();
    const listEl = document.getElementById('cluster-list');
    document.getElementById('cluster-count-label').textContent = `Showing ${filtered.length} of ${state.clusters.length} root-cause clusters`;

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="glass-surface cluster-card">
          <p class="cluster-summary" style="margin:0;">No root-cause clusters match the current filters. Try clearing your search or selecting "All Pilot Districts".</p>
        </div>
      `;
      renderInspector(null);
      return;
    }

    if (!filtered.some((c) => c.id === selectedClusterId)) {
      selectedClusterId = filtered[0].id;
    }

    listEl.innerHTML = filtered
      .map((c) => {
        const st = STATUS_META[c.status] || STATUS_META.needs_review;
        const sv = SEVERITY_META[c.severity] || SEVERITY_META.med;
        const isSelected = c.id === selectedClusterId;
        return `
        <article class="glass-surface cluster-card ${isSelected ? 'selected' : ''}" data-cluster-id="${escapeHTML(c.id)}" role="listitem" tabindex="0">
          <div class="cluster-top">
            <span class="cluster-id">${escapeHTML(c.id)} · ${escapeHTML(c.district)}</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="pill ${sv.cls}">${escapeHTML(c.surgeVelocity)}</span>
              <span class="pill ${st.cls}">${escapeHTML(st.label)}</span>
            </div>
          </div>
          <h3 class="cluster-title">${escapeHTML(c.title)}</h3>
          <p class="cluster-summary">${escapeHTML(c.summary)}</p>
          <div class="cluster-meta-grid">
            <span>Dept: <strong>${escapeHTML(c.department)}</strong></span>
            <span>Tickets: <strong>${c.ticketCount}</strong></span>
            <span>Repeat Rate: <strong>${c.repeatRate}%</strong></span>
            <span>Confidence: <strong>${Math.round(c.confidence * 100)}%</strong></span>
          </div>
        </article>
      `;
      })
      .join('');

    const current = state.clusters.find((c) => c.id === selectedClusterId);
    renderInspector(current || null);
  }

  function renderInspector(cluster) {
    const panel = document.getElementById('cluster-inspector');
    if (!cluster) {
      panel.innerHTML = `<p class="muted-text">Select a root-cause cluster to inspect explainable evidence and submit officer feedback.</p>`;
      return;
    }

    const st = STATUS_META[cluster.status] || STATUS_META.needs_review;
    panel.innerHTML = `
      <div class="inspector-head">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="mono-badge">${escapeHTML(cluster.id)} · ${escapeHTML(cluster.district)}</span>
          <span class="pill ${st.cls}">${escapeHTML(st.label)}</span>
        </div>
        <h2>${escapeHTML(cluster.title)}</h2>
        <div class="muted-text">${escapeHTML(cluster.aggregation)}</div>
      </div>

      <div class="inspector-block">
        <h3>Explainable Clustering &amp; Rule Linkage</h3>
        <p style="font-size:0.86rem; color:var(--ink-secondary); margin:0 0 8px;">${escapeHTML(cluster.explainability)}</p>
        <div class="glass-inset" style="padding:9px 12px; font-size:0.8rem; color:var(--ink-secondary);">
          <strong>Service Standard:</strong> ${escapeHTML(cluster.serviceStandard)}
        </div>
      </div>

      <div class="inspector-block">
        <h3>Resolution-Quality Signals</h3>
        <div class="signal-bars">
          <div class="signal-row">
            <div class="signal-label-row"><span>30-Day Repeat / Reopen Rate</span><strong>${cluster.repeatRate}%</strong></div>
            <div class="signal-track"><div class="signal-fill ${cluster.repeatRate > 30 ? 'danger' : 'warn'}" style="width:${cluster.repeatRate}%"></div></div>
          </div>
          <div class="signal-row">
            <div class="signal-label-row"><span>Rapid Closure (&lt;2h without field note)</span><strong>${cluster.rapidClosurePct}%</strong></div>
            <div class="signal-track"><div class="signal-fill ${cluster.rapidClosurePct > 55 ? 'danger' : 'warn'}" style="width:${cluster.rapidClosurePct}%"></div></div>
          </div>
          <div class="signal-row">
            <div class="signal-label-row"><span>Callback Citizen Dissatisfaction</span><strong>${cluster.dissatisfactionPct}%</strong></div>
            <div class="signal-track"><div class="signal-fill ${cluster.dissatisfactionPct > 70 ? 'warn' : ''}" style="width:${cluster.dissatisfactionPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="inspector-block">
        <h3>De-Identified Bilingual Evidence Samples</h3>
        ${cluster.samples
          .map(
            (s) => `
          <div class="glass-inset snippet-card">
            <div class="snippet-meta">
              <span>${escapeHTML(s.ticketRef)} · ${escapeHTML(s.lang)}</span>
              <span>${s.sttConsent ? 'STT: Consented' : 'Text Channel'} · ${escapeHTML(s.date)}</span>
            </div>
            <div>${formatRedactedHTML(s.text)}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="inspector-block">
        <h3>Recommended Preventive Intervention</h3>
        <div class="glass-inset intervention-box">
          <strong>Advisory SOP Action (${escapeHTML(cluster.department)})</strong>
          <p>${escapeHTML(cluster.recommendedIntervention)}</p>
        </div>
      </div>

      <div class="inspector-block">
        <h3>Officer Feedback Loop (Human-in-the-Loop)</h3>
        <form class="glass-inset inspector-form" id="officer-feedback-form" data-cluster-id="${escapeHTML(cluster.id)}">
          <label style="font-size:0.78rem; font-weight:700; color:var(--ink-muted);">Preventive Action / Field Assignment</label>
          <input type="text" id="inp-assigned-action" value="${escapeHTML(cluster.assignedAction || cluster.recommendedIntervention)}" />

          <label style="font-size:0.78rem; font-weight:700; color:var(--ink-muted);">Officer Verification Note / Reclassification Reason</label>
          <input type="text" id="inp-officer-note" placeholder="e.g., Verified during Tuesday Jan Sunwai; crew dispatched..." value="${escapeHTML(cluster.officerNote || '')}" />

          <div class="form-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="confirm">Confirm Root Cause</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="assign">Assign Preventive Action</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="close">Mark Closed</button>
          </div>
        </form>
      </div>
    `;
  }

  function handleOfficerAction(actionType) {
    const cluster = state.clusters.find((c) => c.id === selectedClusterId);
    if (!cluster) return;

    const actionInput = document.getElementById('inp-assigned-action').value.trim();
    const noteInput = document.getElementById('inp-officer-note').value.trim();

    let auditLabel = '';
    if (actionType === 'confirm') {
      cluster.status = 'confirmed';
      auditLabel = 'Root Cause Confirmed';
    } else if (actionType === 'assign') {
      cluster.status = 'action_assigned';
      auditLabel = 'Preventive Action Assigned';
    } else if (actionType === 'close') {
      cluster.status = 'closed';
      cluster.repeatRate = Math.max(8, Math.round(cluster.repeatRate * 0.55));
      auditLabel = 'Intervention Closed (Repeat Rate Reduced)';
    }

    cluster.assignedAction = actionInput || cluster.recommendedIntervention;
    cluster.officerNote = noteInput || `${auditLabel} by Nodal Officer via P1 Workbench.`;

    state.auditLogs.unshift({
      timestamp: formatNowIST(),
      actor: `Nodal Officer · ${cluster.district}`,
      target: `${cluster.id} (${cluster.district})`,
      action: auditLabel,
      note: cluster.officerNote
    });

    saveState();
    renderWorkbenchKPIs();
    renderClusterList();
    renderAuditLog();
    showToast(`${cluster.id}: ${auditLabel}`);
  }

  // ---------- Geospatial & Trends Rendering ----------
  function renderGeoMapAndDetail() {
    const districts = window.PILOT_DATA.districts;

    Object.keys(districts).forEach((name) => {
      const d = districts[name];
      const statEl = document.getElementById(`map-stat-${name}`);
      if (statEl) {
        statEl.textContent = `${d.activeClusters} clusters · ${d.repeatRate} repeat`;
      }
      const shape = document.querySelector(`.district-shape[data-district="${name}"]`);
      if (shape) {
        shape.classList.remove('sev-low', 'sev-med', 'sev-high', 'active');
        shape.classList.add(`sev-${d.severity}`);
        if (name === selectedDistrict) {
          shape.classList.add('active');
        }
      }
    });

    const d = districts[selectedDistrict];
    const detailPanel = document.getElementById('district-detail-panel');
    if (!d || !detailPanel) return;

    const sevBadge = SEVERITY_META[d.severity] || SEVERITY_META.med;
    detailPanel.innerHTML = `
      <div class="card-head-inline">
        <div>
          <span class="section-kicker">Aggregated District Diagnostic</span>
          <h2>${escapeHTML(d.name)} District</h2>
        </div>
        <span class="pill ${sevBadge.cls}">${escapeHTML(d.surgeVelocity)}</span>
      </div>
      <p class="muted-text" style="margin-bottom:14px;"><strong>Privacy Aggregation:</strong> ${escapeHTML(d.aggregationUnit)}</p>

      <div class="glass-inset" style="padding:12px 14px; margin-bottom:14px;">
        <div style="font-size:0.76rem; font-weight:700; color:var(--teal-700); text-transform:uppercase;">Primary Systemic Root Cause</div>
        <div style="font-size:0.88rem; color:var(--ink-primary); margin-top:4px;">${escapeHTML(d.topIssue)}</div>
      </div>

      <h3 style="font-size:0.82rem; font-family:var(--font-mono); text-transform:uppercase; color:var(--ink-muted); margin-bottom:6px;">Block / Feeder Repeat Hotspots</h3>
      <div class="hotspot-list">
        ${d.hotspots
          .map(
            (h) => `
          <div class="glass-inset hotspot-item">
            <div>
              <strong>${escapeHTML(h.block)}</strong>
              <div class="muted-text" style="margin:0; font-size:0.78rem;">${escapeHTML(h.service)}</div>
            </div>
            <div style="text-align:right; font-family:var(--font-mono); font-size:0.78rem;">
              <div><strong>${h.tickets}</strong> tickets</div>
              <div style="color:var(--amber-700);">${escapeHTML(h.repeats)} repeat</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div style="margin-top:16px;">
        <button class="btn btn-primary btn-sm" id="btn-jump-district-wb">Filter Workbench for ${escapeHTML(d.name)} →</button>
      </div>
    `;

    document.getElementById('btn-jump-district-wb').addEventListener('click', () => {
      document.getElementById('filter-district').value = d.name;
      renderClusterList();
      switchView('workbench');
    });
  }

  function renderTrendChart() {
    const series = window.PILOT_DATA.trendSeries;
    const container = document.getElementById('trend-chart-container');
    if (!container) return;

    const w = 560;
    const h = 230;
    const padL = 42;
    const padR = 18;
    const padT = 24;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxY = 36;
    const minY = 10;
    const xAt = (i) => padL + (i / (series.length - 1)) * plotW;
    const yAt = (val) => padT + ((maxY - val) / (maxY - minY)) * plotH;

    const baselinePath = series
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(p.baselineRepeat).toFixed(1)}`)
      .join(' ');

    const pilotPath = series
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(p.pilotRepeat).toFixed(1)}`)
      .join(' ');

    const areaPath = `${pilotPath} L ${xAt(series.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridTicks = [15, 20, 25, 30, 35];

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="12-week repeat complaint rate comparison chart">
        <defs>
          <linearGradient id="pilotArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d9488" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#0d9488" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridTicks
          .map((t) => {
            const y = yAt(t).toFixed(1);
            return `
            <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="rgba(15,23,42,0.08)" stroke-dasharray="3 3"/>
            <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#5b6b82">${t}%</text>
          `;
          })
          .join('')}

        <path d="${areaPath}" fill="url(#pilotArea)"/>
        <path d="${baselinePath}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="${pilotPath}" fill="none" stroke="#0f766e" stroke-width="2.8" stroke-linecap="round"/>

        ${series
          .map((p, i) => {
            const x = xAt(i).toFixed(1);
            const yP = yAt(p.pilotRepeat).toFixed(1);
            return `
            <circle cx="${x}" cy="${yP}" r="3.4" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
            <text x="${x}" y="${h - 10}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#5b6b82">${p.week}</text>
          `;
          })
          .join('')}

        <g transform="translate(${padL}, 10)">
          <line x1="0" y1="0" x2="18" y2="0" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="24" y="4" font-size="10.5" fill="#475569" font-family="Plus Jakarta Sans, sans-serif">Unclustered Ticket Baseline (~30%)</text>
          <line x1="230" y1="0" x2="248" y2="0" stroke="#0f766e" stroke-width="2.8"/>
          <text x="254" y="4" font-size="10.5" font-weight="700" fill="#0f766e" font-family="Plus Jakarta Sans, sans-serif">P1 Intervention Pilot (16.2%)</text>
        </g>
      </svg>
    `;
  }

  function renderTrendAlerts() {
    const container = document.getElementById('trend-alerts-list');
    if (!container) return;

    const surging = [...state.clusters]
      .sort((a, b) => b.repeatRate - a.repeatRate)
      .slice(0, 4);

    container.innerHTML = surging
      .map((c) => {
        const sv = SEVERITY_META[c.severity] || SEVERITY_META.med;
        return `
        <div class="glass-inset alert-row">
          <div>
            <h4>${escapeHTML(c.district)} · ${escapeHTML(c.title)}</h4>
            <p>${escapeHTML(c.aggregation)} · ${c.ticketCount} linked tickets · ${c.rapidClosurePct}% rapid closures</p>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px; flex-shrink:0;">
            <span class="pill ${sv.cls}">${escapeHTML(c.surgeVelocity)}</span>
            <button class="btn-chip" data-inspect-cluster="${escapeHTML(c.id)}">Inspect →</button>
          </div>
        </div>
      `;
      })
      .join('');
  }

  // ---------- Bilingual NLP Lab ----------
  function runNLPLab() {
    const input = document.getElementById('nlp-input-text').value;
    const sttConsent = document.getElementById('nlp-stt-consent').checked;
    const isAudioSource = document.getElementById('nlp-audio-source').checked;
    const out = document.getElementById('nlp-output-panel');

    const res = window.NLPEngine.analyze(input, { sttConsent, isAudioSource });

    if (res.blockedByConsent) {
      out.innerHTML = `
        <div class="card-head-inline">
          <h2>2. Pipeline Output</h2>
          <span class="pill pill-crimson">Blocked by Guardrail</span>
        </div>
        <div class="glass-inset nlp-result-block" style="border-left:3px solid var(--crimson-700);">
          <h3>Consent-Gated Speech-to-Text</h3>
          <p style="margin:0; font-size:0.9rem; color:var(--crimson-700);">${escapeHTML(res.reason)}</p>
        </div>
      `;
      return;
    }

    if (res.empty) {
      out.innerHTML = `<p class="muted-text">Enter grievance text or select a sample CM Helpline 181 ticket on the left to inspect redaction and clustering.</p>`;
      return;
    }

    out.innerHTML = `
      <div class="card-head-inline">
        <h2>2. Redacted &amp; Classified Output</h2>
        <span class="pill pill-teal">${escapeHTML(res.language.label)} (${res.language.confidence})</span>
      </div>

      <div class="glass-inset nlp-result-block">
        <h3>Privacy Pre-Pass &amp; PII Redaction (${res.redactions.length} masked)</h3>
        <p class="redacted-preview">${formatRedactedHTML(res.redactedText)}</p>
        <div class="muted-text" style="margin-top:8px; font-size:0.78rem;">${escapeHTML(res.sttStatus)}</div>
      </div>

      <div class="glass-inset nlp-result-block">
        <h3>Taxonomy &amp; Service Standard Mapping</h3>
        <div style="font-size:0.88rem; margin-bottom:4px;"><strong>Department:</strong> ${escapeHTML(res.taxonomy.department)}</div>
        <div style="font-size:0.83rem; color:var(--ink-secondary); margin-bottom:6px;"><strong>Rule:</strong> ${escapeHTML(res.taxonomy.serviceStandard)}</div>
        <span class="pill pill-amber">${escapeHTML(res.taxonomy.nearDuplicateFlag)}</span>
      </div>

      <div class="glass-inset nlp-result-block">
        <h3>Near-Duplicate Cluster Match</h3>
        ${
          res.topMatch
            ? `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <strong>${escapeHTML(res.topMatch.cluster.id)} · ${escapeHTML(res.topMatch.cluster.title)}</strong>
            <span class="mono-badge">${Math.round(res.topMatch.similarity * 100)}% match</span>
          </div>
          <div class="tag-cloud" style="margin-bottom:10px;">
            ${res.topMatch.matchedTerms.map((t) => `<span class="pill pill-muted">matched: ${escapeHTML(t)}</span>`).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" data-inspect-cluster="${escapeHTML(res.topMatch.cluster.id)}">Open Matched Cluster in Workbench →</button>
        `
            : `<p class="muted-text" style="margin:0;">No high-confidence overlap with active pilot clusters. Queued as a candidate emerging-issue seed.</p>`
        }
      </div>
    `;
  }

  // ---------- Governance Audit Log ----------
  function renderAuditLog() {
    const tbody = document.getElementById('audit-log-tbody');
    const badge = document.getElementById('audit-count-badge');
    if (!tbody || !badge) return;

    badge.textContent = `${state.auditLogs.length} entries`;
    tbody.innerHTML = state.auditLogs
      .map(
        (row) => `
      <tr>
        <td style="font-family:var(--font-mono); white-space:nowrap;">${escapeHTML(row.timestamp)}</td>
        <td><strong>${escapeHTML(row.actor)}</strong></td>
        <td style="font-family:var(--font-mono);">${escapeHTML(row.target)}</td>
        <td><span class="pill pill-teal">${escapeHTML(row.action)}</span></td>
        <td>${escapeHTML(row.note)}</td>
      </tr>
    `
      )
      .join('');
  }

  // ---------- Guided Tour ----------
  function openTour(idx = 0) {
    currentTourIndex = idx;
    renderTourStep();
    document.getElementById('tour-overlay').classList.remove('hidden');
  }

  function closeTour() {
    document.getElementById('tour-overlay').classList.add('hidden');
  }

  function renderTourStep() {
    const step = TOUR_STEPS[currentTourIndex];
    switchView(step.view);

    document.getElementById('tour-step-badge').textContent = step.badge;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-body').textContent = step.body;
    document.getElementById('tour-tip').textContent = step.tip;

    document.getElementById('tour-prev').disabled = currentTourIndex === 0;
    document.getElementById('tour-next').textContent =
      currentTourIndex === TOUR_STEPS.length - 1 ? 'Finish Walkthrough' : 'Next Step';

    document.getElementById('tour-dots').innerHTML = TOUR_STEPS.map(
      (_, i) => `<span class="tour-dot ${i === currentTourIndex ? 'active' : ''}"></span>`
    ).join('');
  }

  // ---------- Export & Reset ----------
  function exportReportJSON() {
    const payload = {
      exportedAt: new Date().toISOString(),
      program: 'CM Helpline 181 Preventive Root-Cause Analytics (P1 Pilot)',
      note: 'De-identified shadow-mode state export',
      clusters: state.clusters,
      auditLogs: state.auditLogs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cm181-pilot-root-cause-report.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported de-identified pilot report JSON.');
  }

  function resetDemoState() {
    state = cloneInitialData();
    selectedClusterId = state.clusters[0]?.id || null;
    saveState();
    populateFilters();
    renderWorkbenchKPIs();
    renderClusterList();
    renderTrendAlerts();
    renderAuditLog();
    showToast('Shadow-mode demo state reset to initial baseline.');
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    // Top nav tabs & jump buttons
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.body.addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        switchView(jumpBtn.dataset.jump);
        return;
      }

      const inspectBtn = e.target.closest('[data-inspect-cluster]');
      if (inspectBtn) {
        selectedClusterId = inspectBtn.dataset.inspectCluster;
        document.getElementById('filter-dept').value = 'all';
        document.getElementById('filter-district').value = 'all';
        document.getElementById('filter-status').value = 'all';
        document.getElementById('filter-search').value = '';
        renderClusterList();
        switchView('workbench');
        return;
      }

      const clusterCard = e.target.closest('.cluster-card[data-cluster-id]');
      if (clusterCard) {
        selectedClusterId = clusterCard.dataset.clusterId;
        renderClusterList();
        return;
      }

      const actionBtn = e.target.closest('#officer-feedback-form [data-action]');
      if (actionBtn) {
        handleOfficerAction(actionBtn.dataset.action);
      }
    });

    // Workbench filters
    ['filter-dept', 'filter-district', 'filter-status'].forEach((id) => {
      document.getElementById(id).addEventListener('change', renderClusterList);
    });
    document.getElementById('filter-search').addEventListener('input', renderClusterList);

    // Export & Reset
    document.getElementById('btn-export-report').addEventListener('click', exportReportJSON);
    document.getElementById('btn-reset-demo').addEventListener('click', resetDemoState);

    // Map district clicks & keyboard access
    document.querySelectorAll('.district-shape').forEach((shape) => {
      const selectDist = () => {
        selectedDistrict = shape.dataset.district;
        renderGeoMapAndDetail();
      };
      shape.addEventListener('click', selectDist);
      shape.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectDist();
        }
      });
    });

    // NLP Lab presets & run
    document.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sample = window.NLPEngine.SAMPLES[btn.dataset.sample];
        if (!sample) return;
        document.getElementById('nlp-input-text').value = sample.text;
        document.getElementById('nlp-stt-consent').checked = sample.consent;
        document.getElementById('nlp-audio-source').checked = sample.isAudio;
        runNLPLab();
      });
    });

    document.getElementById('btn-run-nlp').addEventListener('click', runNLPLab);
    document.getElementById('nlp-stt-consent').addEventListener('change', runNLPLab);
    document.getElementById('nlp-audio-source').addEventListener('change', runNLPLab);

    // Tour controls
    document.getElementById('btn-start-tour').addEventListener('click', () => openTour(0));
    document.getElementById('hero-tour-btn').addEventListener('click', () => openTour(0));
    document.getElementById('tour-close').addEventListener('click', closeTour);
    document.getElementById('tour-prev').addEventListener('click', () => {
      if (currentTourIndex > 0) {
        currentTourIndex--;
        renderTourStep();
      }
    });
    document.getElementById('tour-next').addEventListener('click', () => {
      if (currentTourIndex < TOUR_STEPS.length - 1) {
        currentTourIndex++;
        renderTourStep();
      } else {
        closeTour();
      }
    });
    document.getElementById('tour-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'tour-overlay') closeTour();
    });
  }

  // ---------- Init ----------
  function init() {
    renderOverviewMetrics();
    populateFilters();
    renderWorkbenchKPIs();
    renderClusterList();
    renderGeoMapAndDetail();
    renderTrendChart();
    renderTrendAlerts();
    renderAuditLog();

    // Load default NLP sample
    const defSample = window.NLPEngine.SAMPLES.water_hi;
    document.getElementById('nlp-input-text').value = defSample.text;
    document.getElementById('nlp-stt-consent').checked = defSample.consent;
    document.getElementById('nlp-audio-source').checked = defSample.isAudio;
    runNLPLab();

    bindEvents();

    const hashView = window.location.hash.replace('#', '');
    if (hashView) switchView(hashView);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
