
let activeDataset = loadPersistentDataset();
let simulationLogs = [];
let currentMetrics = [];

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

const fmtTL = (v) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const fmtNum = (v, d=2) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

function initApp() {
  const keyInput = document.getElementById('evds-api-key');
  if (keyInput) keyInput.value = getSavedEvdsKey();
  refreshSavedScenariosDropdown();
  runFullSimulation();
}

function selectPresetPeriod() {
  const val = document.getElementById('preset-select').value;
  if (HISTORICAL_PRESETS[val]) {
    activeDataset = [...HISTORICAL_PRESETS[val].data];
    document.getElementById('preset-desc').innerText = HISTORICAL_PRESETS[val].desc;
  } else if (val === 'persistent') {
    activeDataset = loadPersistentDataset();
    document.getElementById('preset-desc').innerText = "Cihaz hafızasındaki güncel veri seti aktif.";
  } else {
    const saved = getSavedScenarios().find(s => s.id === val);
    if (saved) {
      activeDataset = [...saved.dataset];
      document.getElementById('init-mw').value = saved.config.initMW;
      document.getElementById('exp-mw').value = saved.config.expMW;
      document.getElementById('preset-desc').innerText = "Kayıtlı Özel Senaryo: " + saved.name;
    }
  }
  runFullSimulation();
}

function saveCurrentAsScenario() {
  const name = prompt("Bu özel senaryo için bir isim girin:");
  if (!name) return;
  saveCustomScenario(name, {
    mode: document.getElementById('calc-mode').value,
    initMW: document.getElementById('init-mw').value,
    expMW: document.getElementById('exp-mw').value,
    spreadPct: document.getElementById('spread-cost').value
  }, activeDataset);
  refreshSavedScenariosDropdown();
  alert("Senaryo kaydedildi.");
}

function refreshSavedScenariosDropdown() {
  const sel = document.getElementById('preset-select');
  if (!sel) return;
  const saved = getSavedScenarios();
  sel.innerHTML = `
    <option value="test1_2025_2026">Test 1: 2025–2026 (Dezenflasyon & Yüksek Faiz)</option>
    <option value="test2_2018_2020">Test 2: 2018–2020 (Kur Krizi, %24 Faiz & Pandemi)</option>
    <option value="test3_2013_2015">Test 3: 2013–2015 (Altın Ayı Piyasası & Fed Şoku)</option>
    <option value="test4_2021_2023">Test 4: 2021–2023 (Kur Şoku & Hiperenflasyon)</option>
    <option value="persistent">Kayıtlı Ana Veri Seti (EVDS / Eklenen Aylar)</option>
    ${saved.map(s => `<option value="${s.id}">[Özel] ${s.name}</option>`).join('')}
  `;
}

function runFullSimulation() {
  try {
    const cfg = {
      mode: document.getElementById('calc-mode').value,
      initMW: document.getElementById('init-mw').value || 100,
      expMW: document.getElementById('exp-mw').value || 1.5,
      spreadPct: document.getElementById('spread-cost').value || 0
    };
    simulationLogs = computeSimulation(activeDataset, cfg);
    currentMetrics = computeComprehensiveRiskMetrics(simulationLogs, Number(cfg.initMW));
    renderAllViews(cfg);
  } catch (err) {
    alert(err.message);
  }
}

function renderAllViews(cfg) {
  const last = simulationLogs[simulationLogs.length - 1];
  const initMW = Number(cfg.initMW);
  const totalProd = last.postMW + last.cumExpMW;

  document.getElementById('kpi-cards').innerHTML = `
    <div onclick="openMetricDetail(2)" class="bg-navy-900 border border-slate-800 hover:border-champagne p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Dönem Sonu Portföy</div>
      <div class="text-lg font-bold num text-slate-100 mt-1">${fmtNum(last.postMW)} A.Ü.</div>
      <div class="text-[11px] num text-slate-400">${fmtTL(last.postValTL)}</div>
    </div>
    <div class="bg-navy-900 border border-slate-800 p-3.5 rounded-lg">
      <div class="text-[11px] text-slate-400">Toplam Çekilen Gider</div>
      <div class="text-lg font-bold num text-mutedblue mt-1">${fmtNum(last.cumExpMW)} A.Ü.</div>
      <div class="text-[11px] text-slate-400">${simulationLogs.length - 1} Çekim Dönemi</div>
    </div>
    <div onclick="openMetricDetail(0)" class="bg-navy-900 border border-slate-800 hover:border-champagne p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Toplam Üretim</div>
      <div class="text-lg font-bold num ${totalProd >= initMW ? 'text-emerald-400' : 'text-rose-400'} mt-1">${fmtNum(totalProd)} A.Ü.</div>
      <div class="text-[11px] text-slate-400">Başlangıç: ${fmtNum(initMW)} A.Ü.</div>
    </div>
    <div onclick="openMetricDetail(3)" class="bg-navy-900 border border-slate-800 hover:border-champagne p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Maksimum Drawdown</div>
      <div class="text-lg font-bold num text-rose-400 mt-1">${currentMetrics[3]?.val || '%0'}</div>
      <div class="text-[11px] text-slate-400">A.Ü. Zirvesinden</div>
    </div>
    <div class="bg-navy-900 border border-slate-800 p-3.5 rounded-lg">
      <div class="text-[11px] text-slate-400">Dönem Sonu Dağılım</div>
      <div class="text-xs font-semibold num mt-1.5">
        <div class="text-champagne">Altın: %${fmtNum(last.goldShare,1)}</div>
        <div class="text-mutedblue">USD: %${fmtNum(last.usdShare,1)} | Mevd: %${fmtNum(last.depShare,1)}</div>
      </div>
    </div>`;

  const periods = simulationLogs.map(x => x.period);
  const cMain = echarts.init(document.getElementById('chart-main'));
  cMain.setOption({
    backgroundColor: 'transparent', tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 11 } },
    legend: { textStyle: { color: '#94a3b8', fontSize: 10 }, top: 0 }, grid: { left: 45, right: 20, top: 38, bottom: 28 },
    xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
    yAxis: { type: 'value', name: 'A.Ü.', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 10 } },
    series: [
      { name: 'Dinamik Algoritma', type: 'line', data: simulationLogs.map(x => Number(x.postMW.toFixed(2))), lineStyle: { width: 3, color: '#10b981' }, itemStyle: { color: '#10b981' } },
      { name: 'Toplam Üretim', type: 'line', data: simulationLogs.map(x => Number((x.postMW + x.cumExpMW).toFixed(2))), lineStyle: { width: 2, type: 'dashed', color: '#34d399' }, itemStyle: { color: '#34d399' } },
      { name: '%100 Gram Altın', type: 'line', data: simulationLogs.map(x => Number(x.benchGoldMW.toFixed(2))), lineStyle: { width: 1.5, color: '#d4af37' }, itemStyle: { color: '#d4af37' } },
      { name: '%100 TL Mevduat', type: 'line', data: simulationLogs.map(x => Number(x.benchDepMW.toFixed(2))), lineStyle: { width: 1.5, color: '#0d9488' }, itemStyle: { color: '#0d9488' } },
      { name: '%100 Dolar (USD)', type: 'line', data: simulationLogs.map(x => Number(x.benchUsdMW.toFixed(2))), lineStyle: { width: 1.5, color: '#60a5fa' }, itemStyle: { color: '#60a5fa' } },
      { name: 'Eşit Sepet (1/3)', type: 'line', data: simulationLogs.map(x => Number(x.benchMixMW.toFixed(2))), lineStyle: { width: 1.5, color: '#94a3b8' }, itemStyle: { color: '#94a3b8' } }
    ]
  });

  const cAlloc = echarts.init(document.getElementById('chart-allocation'));
  cAlloc.setOption({
    backgroundColor: 'transparent', tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 11 } },
    legend: { textStyle: { color: '#94a3b8', fontSize: 10 }, top: 0 }, grid: { left: 40, right: 15, top: 38, bottom: 28 },
    xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
    yAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 10 } },
    series: [
      { name: 'Gram Altın', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.goldShare.toFixed(1))), itemStyle: { color: '#d4af37' } },
      { name: 'ABD Doları', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.usdShare.toFixed(1))), itemStyle: { color: '#60a5fa' } },
      { name: 'TL Mevduat', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.depShare.toFixed(1))), itemStyle: { color: '#0d9488' } }
    ]
  });

  renderProCharts(activeDataset, simulationLogs);

  document.getElementById('risk-grid').innerHTML = currentMetrics.map((m, i) => `
    <div onclick="openMetricDetail(${i})" class="bg-navy-950 border border-slate-800 hover:border-champagne/60 p-3 rounded cursor-pointer">
      <div class="text-[11px] text-slate-400">${m.label}</div>
      <div class="text-sm font-bold num mt-1 ${m.good ? 'text-emerald-400' : 'text-rose-400'}">${m.val}</div>
    </div>`).join('');

  const strategies = [
    { name: "Sizin Algoritmanız (Dinamik)", end: last.postMW, hi: true },
    { name: "%100 Gram Altın", end: last.benchGoldMW },
    { name: "%100 TL Mevduat", end: last.benchDepMW },
    { name: "Sabit Eşit Sepet (1/3)", end: last.benchMixMW },
    { name: "%100 Dolar (USD)", end: last.benchUsdMW }
  ].sort((a, b) => (b.end + last.cumExpMW) - (a.end + last.cumExpMW));

  document.getElementById('benchmark-tbody').innerHTML = strategies.map((s, idx) => `
    <tr class="${s.hi ? 'bg-emerald-950/30 text-emerald-300 font-semibold' : 'text-slate-300'}">
      <td class="py-2 px-2">${idx + 1}. ${s.name}</td>
      <td class="py-2 px-2 text-right">${fmtNum(initMW)} A.Ü.</td>
      <td class="py-2 px-2 text-right">${fmtNum(last.cumExpMW)} A.Ü.</td>
      <td class="py-2 px-2 text-right">${fmtNum(s.end)} A.Ü.</td>
      <td class="py-2 px-2 text-right font-bold">${fmtNum(s.end + last.cumExpMW)} A.Ü.</td>
    </tr>`).join('');

  document.getElementById('history-tbody').innerHTML = simulationLogs.map((row, idx) => `
    <tr onclick="openRowDrawer(${idx})" class="hover:bg-slate-800/60 cursor-pointer transition">
      <td class="py-2 px-2 font-medium text-slate-200">${row.period}</td>
      <td class="py-2 px-2 text-slate-400">${row.decision_date}</td>
      <td class="py-2 px-2"><span class="px-1.5 py-0.5 rounded text-[10px] ${row.regime.includes('Rejim 1') ? 'bg-amber-950 text-amber-300' : 'bg-teal-950 text-teal-300'}">${row.regime}</span></td>
      <td class="py-2 px-2 font-semibold text-champagne">${row.scenario}</td>
      <td class="py-2 px-2 text-right ${row.gRet >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${fmtNum(row.gRet)}%</td>
      <td class="py-2 px-2 text-right ${row.uRet >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${fmtNum(row.uRet)}%</td>
      <td class="py-2 px-2 text-right text-teal-400">${fmtNum(row.mRet)}%</td>
      <td class="py-2 px-2 text-right text-slate-300">${fmtNum(row.cpi)}%</td>
      <td class="py-2 px-2 text-right font-semibold text-slate-100">${fmtTL(row.postValTL)}</td>
      <td class="py-2 px-2 text-right font-bold text-emerald-400">${fmtNum(row.postMW)} A.Ü.</td>
    </tr>`).join('');
}

function openRowDrawer(idx) {
  const row = simulationLogs[idx];
  document.getElementById('drawer-title').innerText = `${row.period} — Karar Ağacı`;
  document.getElementById('drawer-content').innerHTML = `
    ${renderVisualDecisionTree(row)}
    <div class="bg-navy-950 p-3 rounded border border-slate-800 text-xs mt-3">
      <div class="font-semibold mb-1.5 text-slate-200">Yürütme Kaydı:</div>
      <ol class="list-decimal list-inside space-y-1 text-slate-300">${row.trace.map(t => `<li>${t}</li>`).join('')}</ol>
    </div>`;
  document.getElementById('detail-drawer').classList.remove('hidden');
  document.getElementById('detail-drawer').classList.add('flex');
}

function openMetricDetail(idx) {
  const m = currentMetrics[idx];
  if (!m) return;
  document.getElementById('drawer-title').innerText = m.label;
  document.getElementById('drawer-content').innerHTML = `
    <div class="bg-navy-950 p-4 rounded border border-slate-800 space-y-2">
      <div class="text-xl font-bold num text-champagne">${m.val}</div>
      <p class="text-xs text-slate-300 leading-relaxed">${m.desc}</p>
    </div>`;
  document.getElementById('detail-drawer').classList.remove('hidden');
  document.getElementById('detail-drawer').classList.add('flex');
}

function closeDrawer() {
  document.getElementById('detail-drawer').classList.add('hidden');
  document.getElementById('detail-drawer').classList.remove('flex');
}

async function triggerEvdsAutoSync() {
  const key = document.getElementById('evds-api-key').value.trim();
  setSavedEvdsKey(key);
  const statusEl = document.getElementById('evds-status');
  statusEl.innerText = "TCMB EVDS sunucularına bağlanılıyor...";
  try {
    const items = await syncFromTcmbEvds(key, "01-01-2025", "31-12-2026");
    statusEl.innerText = `Bağlantı başarılı! ${items.length} dönemlik resmi seri doğrulandı.`;
  } catch (err) {
    statusEl.innerText = "Hata: " + err.message;
  }
}

function addManualMonthRecord() {
  const rec = {
    period: document.getElementById('m-period').value.trim(),
    decision_date: document.getElementById('m-dec').value.trim(),
    cpi_pub: document.getElementById('m-dec').value.trim(),
    g_avg: parseFloat(document.getElementById('m-gavg').value),
    u_avg: parseFloat(document.getElementById('m-uavg').value),
    g_close: parseFloat(document.getElementById('m-gclose').value),
    u_close: parseFloat(document.getElementById('m-uclose').value),
    cpi: parseFloat(document.getElementById('m-cpi').value),
    net_dep: parseFloat(document.getElementById('m-dep').value),
    mw: parseFloat(document.getElementById('m-mw').value)
  };
  if (!rec.period || isNaN(rec.g_avg)) { alert("Tüm alanları doldurun."); return; }
  const updated = [...activeDataset.filter(x => x.period !== rec.period), rec].sort((a, b) => a.period.localeCompare(b.period));
  const check = validateDatasetIntegrity(updated);
  if (!check.valid) alert("Veri Uyarısı:\n" + check.issues.join("\n"));
  activeDataset = updated;
  savePersistentDataset(activeDataset);
  alert(`${rec.period} dönemi kalıcı hafızaya eklendi!`);
  switchWorkspace('lab');
}

function switchWorkspace(ws) {
  ['lab', 'live', 'data', 'audit'].forEach(id => {
    document.getElementById('ws-' + id).classList.toggle('hidden', id !== ws);
    document.getElementById('tab-' + id).className = id === ws ? 'px-3 py-1.5 rounded bg-slate-800 text-white font-medium' : 'px-3 py-1.5 rounded text-slate-400 hover:text-white';
  });
  if (ws === 'lab') runFullSimulation();
}

function triggerPDFReport() {
  exportProfessionalPDF(simulationLogs, currentMetrics, {
    mode: document.getElementById('calc-mode').value,
    initMW: document.getElementById('init-mw').value,
    expMW: document.getElementById('exp-mw').value
  });
}

window.onload = initApp;
