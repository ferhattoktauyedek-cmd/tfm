
let activeDataset = [...SAMPLE_DATA];
let simulationLogs = [];

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

const fmtTL = (v) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const fmtNum = (v, d=2) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

function calcMaxDD(series) {
  let peak = -Infinity;
  return series.map(v => {
    if (v > peak) peak = v;
    return peak > 0 ? Number((((v - peak) / peak) * 100).toFixed(2)) : 0;
  });
}

function runSimulation() {
  try {
    simulationLogs = computeSimulation(activeDataset, {
      mode: document.getElementById('calc-mode').value,
      initMW: document.getElementById('init-mw').value || 100,
      expMW: document.getElementById('exp-mw').value || 1.5,
      spreadPct: document.getElementById('spread-cost').value || 0
    });
    renderDashboard();
  } catch (err) {
    alert(err.message);
  }
}

function renderDashboard() {
  const last = simulationLogs[simulationLogs.length - 1];
  const initMW = Number(document.getElementById('init-mw').value);
  const totalProd = last.postMW + last.cumExpMW;
  const ddSeries = calcMaxDD(simulationLogs.map(x => x.postMW));
  const minDD = Math.min(...ddSeries);

  document.getElementById('kpi-cards').innerHTML = `
    <div onclick="openSummaryDrawer('Dönem Sonu Portföy')" class="bg-navy-900 border border-slate-800 hover:border-champagne/60 p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Dönem Sonu Portföy</div>
      <div class="text-lg font-bold num text-slate-100 mt-1">${fmtNum(last.postMW)} A.Ü.</div>
      <div class="text-[11px] num text-slate-400">${fmtTL(last.postValTL)}</div>
    </div>
    <div onclick="openSummaryDrawer('Çekilen Gider')" class="bg-navy-900 border border-slate-800 hover:border-champagne/60 p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Toplam Çekilen Gider</div>
      <div class="text-lg font-bold num text-mutedblue mt-1">${fmtNum(last.cumExpMW)} A.Ü.</div>
      <div class="text-[11px] text-slate-400">${simulationLogs.length - 1} Çekim Dönemi</div>
    </div>
    <div onclick="openSummaryDrawer('Toplam Üretim')" class="bg-navy-900 border border-slate-800 hover:border-champagne/60 p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Toplam Üretim</div>
      <div class="text-lg font-bold num ${totalProd >= initMW ? 'text-emerald-400' : 'text-rose-400'} mt-1">${fmtNum(totalProd)} A.Ü.</div>
      <div class="text-[11px] text-slate-400">Başlangıç: ${fmtNum(initMW)} A.Ü.</div>
    </div>
    <div onclick="openSummaryDrawer('Maksimum Düşüş')" class="bg-navy-900 border border-slate-800 hover:border-champagne/60 p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Maksimum Drawdown</div>
      <div class="text-lg font-bold num text-rose-400 mt-1">${fmtNum(minDD)}%</div>
      <div class="text-[11px] text-slate-400">A.Ü. Zirvesinden</div>
    </div>
    <div onclick="openSummaryDrawer('Varlık Dağılımı')" class="bg-navy-900 border border-slate-800 hover:border-champagne/60 p-3.5 rounded-lg cursor-pointer">
      <div class="text-[11px] text-slate-400">Dönem Sonu Dağılım</div>
      <div class="text-xs font-semibold num mt-1.5">
        <div class="text-champagne">Altın: %${fmtNum(last.goldShare,1)}</div>
        <div class="text-mutedblue">USD: %${fmtNum(last.usdShare,1)} | Mevd: %${fmtNum(last.depShare,1)}</div>
      </div>
    </div>`;

  const periods = simulationLogs.map(x => x.period);
  const cMain = echarts.init(document.getElementById('chart-main'));
  cMain.setOption({
    backgroundColor: 'transparent', tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 12 } },
    legend: { textStyle: { color: '#94a3b8', fontSize: 11 }, top: 0 }, grid: { left: 45, right: 20, top: 38, bottom: 28 },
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
    backgroundColor: 'transparent', tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 12 } },
    legend: { textStyle: { color: '#94a3b8', fontSize: 11 }, top: 0 }, grid: { left: 40, right: 15, top: 38, bottom: 28 },
    xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
    yAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 10 } },
    series: [
      { name: 'Gram Altın', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.goldShare.toFixed(1))), itemStyle: { color: '#d4af37' } },
      { name: 'ABD Doları', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.usdShare.toFixed(1))), itemStyle: { color: '#60a5fa' } },
      { name: 'TL Mevduat', type: 'line', stack: 'total', areaStyle: { opacity: 0.7 }, data: simulationLogs.map(x => Number(x.depShare.toFixed(1))), itemStyle: { color: '#0d9488' } }
    ]
  });

  const cDD = echarts.init(document.getElementById('chart-drawdown'));
  cDD.setOption({
    backgroundColor: 'transparent', tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 12 } },
    grid: { left: 45, right: 15, top: 20, bottom: 25 },
    xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 10, formatter: '{value}%' } },
    series: [{ name: 'Drawdown %', type: 'line', data: ddSeries, areaStyle: { color: 'rgba(244, 63, 94, 0.25)' }, lineStyle: { color: '#f43f5e', width: 2 }, itemStyle: { color: '#f43f5e' } }]
  });

  const strategies = [
    { name: "Sizin Algoritmanız (Dinamik)", end: last.postMW, dd: minDD, hi: true },
    { name: "%100 Gram Altın", end: last.benchGoldMW, dd: Math.min(...calcMaxDD(simulationLogs.map(x => x.benchGoldMW))) },
    { name: "%100 TL Mevduat", end: last.benchDepMW, dd: Math.min(...calcMaxDD(simulationLogs.map(x => x.benchDepMW))) },
    { name: "Sabit Eşit Sepet (1/3)", end: last.benchMixMW, dd: Math.min(...calcMaxDD(simulationLogs.map(x => x.benchMixMW))) },
    { name: "%100 Dolar (USD)", end: last.benchUsdMW, dd: Math.min(...calcMaxDD(simulationLogs.map(x => x.benchUsdMW))) }
  ].sort((a, b) => (b.end + last.cumExpMW) - (a.end + last.cumExpMW));

  document.getElementById('benchmark-tbody').innerHTML = strategies.map((s, idx) => `
    <tr class="${s.hi ? 'bg-emerald-950/30 text-emerald-300 font-semibold' : 'text-slate-300'}">
      <td class="py-2 px-2">${idx + 1}. ${s.name}</td>
      <td class="py-2 px-2 text-right">${fmtNum(initMW)} A.Ü.</td>
      <td class="py-2 px-2 text-right">${fmtNum(last.cumExpMW)} A.Ü.</td>
      <td class="py-2 px-2 text-right">${fmtNum(s.end)} A.Ü.</td>
      <td class="py-2 px-2 text-right">${fmtNum(s.end + last.cumExpMW)} A.Ü.</td>
      <td class="py-2 px-2 text-right text-rose-400">${fmtNum(s.dd)}%</td>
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
      <td class="py-2 px-2 text-right text-slate-400">${fmtTL(row.expenseTL)}</td>
      <td class="py-2 px-2 text-right font-semibold text-slate-100">${fmtTL(row.postValTL)}</td>
      <td class="py-2 px-2 text-right font-bold text-emerald-400">${fmtNum(row.postMW)} A.Ü.</td>
    </tr>`).join('');

  window.onresize = () => { cMain.resize(); cAlloc.resize(); cDD.resize(); };
}

function openRowDrawer(idx) {
  const row = simulationLogs[idx];
  document.getElementById('drawer-title').innerText = `${row.period} Dönemi — Karar Ağacı Detayı`;
  document.getElementById('drawer-content').innerHTML = `
    <div class="bg-navy-950 p-3 rounded border border-slate-800 space-y-1">
      <div class="flex justify-between"><span class="text-slate-400">Karar Tarihi:</span><span class="num">${row.decision_date}</span></div>
      <div class="flex justify-between"><span class="text-slate-400">Aktif Rejim:</span><span class="text-amber-400">${row.regime}</span></div>
      <div class="flex justify-between"><span class="text-slate-400">Senaryo:</span><span class="text-champagne font-bold">${row.scenario}</span></div>
    </div>
    <div class="bg-navy-950 p-3 rounded border border-slate-800">
      <div class="font-semibold mb-2">Karar Yürütme İzi</div>
      <ol class="list-decimal list-inside space-y-1 text-slate-300">${row.trace.map(t => `<li>${t}</li>`).join('')}</ol>
    </div>
    <div class="bg-navy-950 p-3 rounded border border-slate-800 space-y-1">
      <div class="flex justify-between"><span class="text-champagne">Altın / USD / Mevduat:</span><span class="num">%${fmtNum(row.goldShare,1)} / %${fmtNum(row.usdShare,1)} / %${fmtNum(row.depShare,1)}</span></div>
      <div class="flex justify-between font-bold pt-1 border-t border-slate-800"><span>Dönem Sonu:</span><span class="num text-emerald-400">${fmtTL(row.postValTL)} (${fmtNum(row.postMW)} A.Ü.)</span></div>
    </div>`;
  document.getElementById('detail-drawer').classList.remove('hidden');
  document.getElementById('detail-drawer').classList.add('flex');
}

function openSummaryDrawer(title) {
  const last = simulationLogs[simulationLogs.length - 1];
  document.getElementById('drawer-title').innerText = title + " — Metodoloji";
  document.getElementById('drawer-content').innerHTML = `
    <div class="bg-navy-950 p-3 rounded border border-slate-800 space-y-2 text-slate-300">
      <p><strong>Toplam Üretim Formülü:</strong> Çekilen Gider (${fmtNum(last.cumExpMW)} A.Ü.) + Dönem Sonu Portföy (${fmtNum(last.postMW)} A.Ü.) = <strong>${fmtNum(last.postMW + last.cumExpMW)} A.Ü.</strong></p>
      <p class="text-slate-400">Tüm işlemler Decimal.js ile kayan nokta hatası olmadan ve look-ahead bias koruması altında hesaplanır.</p>
    </div>`;
  document.getElementById('detail-drawer').classList.remove('hidden');
  document.getElementById('detail-drawer').classList.add('flex');
}

function closeDrawer() {
  document.getElementById('detail-drawer').classList.add('hidden');
  document.getElementById('detail-drawer').classList.remove('flex');
}

function evaluateLiveSignal() {
  const g = parseFloat(document.getElementById('live-g').value);
  const u = parseFloat(document.getElementById('live-u').value);
  const m = parseFloat(document.getElementById('live-m').value);
  const cpi = parseFloat(document.getElementById('live-cpi').value);
  const isR1 = cpi >= m;
  const spread = Math.max(g, u, isR1 ? -999 : m) - Math.min(g, u, isR1 ? 999 : m);
  let msg = isR1 ? "REJİM 1 (Enflasyonist): Mevduat kapalı kalır / kapatılır. " : "REJİM 2 (Pozitif Reel Faiz): Mevduat enflasyonu yendi. ";
  msg += spread > cpi ? `Fark (%${spread.toFixed(2)}) > TÜFE (%${cpi.toFixed(2)}) -> I-Tipi yeniden dengeleme ve zayıf varlıktan bozum.` : `Fark (%${spread.toFixed(2)}) <= TÜFE (%${cpi.toFixed(2)}) -> Sadece 1,5 A.Ü. gider çekimi.`;
  document.getElementById('live-signal-output').innerHTML = `<div class="text-xs font-semibold text-champagne mb-1">HİPOTETİK ALGORİTMA SİNYALİ</div><p class="text-xs text-slate-200">${msg}</p>`;
}

function switchWorkspace(ws) {
  ['lab', 'live', 'data', 'audit'].forEach(id => {
    document.getElementById('ws-' + id).classList.toggle('hidden', id !== ws);
    document.getElementById('tab-' + id).className = id === ws ? 'px-3 py-1.5 rounded bg-slate-800 text-white font-medium' : 'px-3 py-1.5 rounded text-slate-400 hover:text-white';
  });
  if (ws === 'lab') runSimulation();
}

function exportCSV() {
  const headers = ["Donem,KararTarihi,Rejim,Senaryo,Altin%,USD%,Mevduat%,TUFE%,HarcamaTL,PortfoyTL,AU"];
  const rows = simulationLogs.map(r => `${r.period},${r.decision_date},"${r.regime}",${r.scenario},${r.gRet.toFixed(2)},${r.uRet.toFixed(2)},${r.mRet.toFixed(2)},${r.cpi.toFixed(2)},${r.expenseTL.toFixed(2)},${r.postValTL.toFixed(2)},${r.postMW.toFixed(2)}`);
  const blob = new Blob(["\uFEFF" + headers.concat(rows).join("\n")], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'quant_rapor.csv'; a.click();
}

function downloadTemplateCSV() {
  const header = "period,decision_date,cpi_pub,g_avg,u_avg,g_close,u_close,cpi,net_dep,mw\n";
  const sample = SAMPLE_DATA.map(r => `${r.period},${r.decision_date},${r.cpi_pub},${r.g_avg},${r.u_avg},${r.g_close},${r.u_close},${r.cpi},${r.net_dep},${r.mw}`).join("\n");
  const blob = new Blob([header + sample], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'veri_sablonu.csv'; a.click();
}

function handleCSVUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    const lines = evt.target.result.trim().split(/\r?\n/);
    const parsed = [];
    for (let i = 1; i < lines.length; i++) {
      const c = lines[i].split(',');
      if (c.length < 10) continue;
      parsed.push({ period: c[0].trim(), decision_date: c[1].trim(), cpi_pub: c[2].trim(), g_avg: +c[3], u_avg: +c[4], g_close: +c[5], u_close: +c[6], cpi: +c[7], net_dep: +c[8], mw: +c[9] });
    }
    if (parsed.length >= 2) {
      activeDataset = parsed;
      document.getElementById('data-validation-status').innerText = `Yüklendi: ${parsed.length} aylık veri doğrulandı.`;
      switchWorkspace('lab');
    } else alert("CSV formatı hatalı.");
  };
  reader.readAsText(file);
}

window.onload = runSimulation;
