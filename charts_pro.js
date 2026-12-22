
// GELİŞMİŞ FİNANSAL FİYAT, HEATMAP VE REJİM ZAMAN ÇİZELGESİ GRAFİKLERİ

function renderProCharts(dataset, logs) {
  if (!logs || logs.length === 0) return;
  const periods = logs.map(x => x.period);
  const subData = dataset.slice(1); // İlk ay referans olduğu için simülasyon ayları

  // 1. ALTIN & USD FİYAT GRAFİĞİ (AYLIK ORTALAMA vs KAPANIŞ + İŞLEM İŞARETLERİ)
  const priceEl = document.getElementById('chart-prices');
  if (priceEl) {
    const cPrice = echarts.init(priceEl);
    const buySellMarkers = logs.map((l, idx) => {
      if (l.scenario === "BAŞLANGIÇ") return null;
      const isI = l.scenario.endsWith("-I");
      return {
        coord: [idx, subData[idx]?.g_close || 0],
        value: l.scenario,
        itemStyle: { color: isI ? '#f59e0b' : '#64748b' }
      };
    }).filter(Boolean);

    cPrice.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 11 } },
      legend: { textStyle: { color: '#94a3b8', fontSize: 11 }, top: 0 },
      grid: { left: 50, right: 45, top: 38, bottom: 28 },
      xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
      yAxis: [
        { type: 'value', name: 'Altın (TL/Gr)', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#d4af37', fontSize: 10 } },
        { type: 'value', name: 'USD/TRY', splitLine: { show: false }, axisLabel: { color: '#60a5fa', fontSize: 10 } }
      ],
      series: [
        {
          name: 'Altın Aylık Ort. (Karar)', type: 'line', yAxisIndex: 0,
          data: subData.map(x => x.g_avg), lineStyle: { width: 2, type: 'dashed', color: '#facc15' }, itemStyle: { color: '#facc15' }
        },
        {
          name: 'Altın Kapanış (İşlem)', type: 'line', yAxisIndex: 0,
          data: subData.map(x => x.g_close), lineStyle: { width: 2.5, color: '#d4af37' }, itemStyle: { color: '#d4af37' },
          markPoint: { symbolSize: 36, label: { fontSize: 9, color: '#000', fontWeight: 'bold' }, data: buySellMarkers }
        },
        {
          name: 'USD Kapanış (İşlem)', type: 'line', yAxisIndex: 1,
          data: subData.map(x => x.u_close), lineStyle: { width: 2, color: '#60a5fa' }, itemStyle: { color: '#60a5fa' }
        }
      ]
    });
  }

  // 2. AYLIK PERFORMANS ISI HARİTASI (HEATMAP - YIL x AY)
  const heatEl = document.getElementById('chart-heatmap');
  if (heatEl) {
    const cHeat = echarts.init(heatEl);
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const years = [...new Set(logs.map(l => l.period.split('-')[0]))];
    const heatData = [];

    for (let i = 1; i < logs.length; i++) {
      const [y, m] = logs[i].period.split('-');
      const yIdx = years.indexOf(y);
      const mIdx = parseInt(m, 10) - 1;
      const prevTotal = logs[i - 1].postMW + logs[i - 1].cumExpMW;
      const currTotal = logs[i].postMW + logs[i].cumExpMW;
      const pctChange = prevTotal > 0 ? Number((((currTotal - prevTotal) / prevTotal) * 100).toFixed(2)) : 0;
      heatData.push([mIdx, yIdx, pctChange, logs[i].scenario]);
    }

    cHeat.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        position: 'top',
        backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 11 },
        formatter: (p) => `${years[p.value[1]]} ${months[p.value[0]]}<br/>Reel Üretim Değişimi: <b>%${p.value[2]}</b><br/>Senaryo: <b>${p.value[3]}</b>`
      },
      grid: { left: 45, right: 20, top: 15, bottom: 35 },
      xAxis: { type: 'category', data: months, splitArea: { show: true }, axisLabel: { color: '#94a3b8', fontSize: 10 } },
      yAxis: { type: 'category', data: years, splitArea: { show: true }, axisLabel: { color: '#94a3b8', fontSize: 10 } },
      visualMap: {
        min: -5, max: 5, calculable: false, orient: 'horizontal', left: 'center', bottom: 0,
        inRange: { color: ['#e11d48', '#1e293b', '#10b981'] },
        textStyle: { color: '#94a3b8', fontSize: 10 }
      },
      series: [{
        name: 'Aylık Reel Değişim', type: 'heatmap', data: heatData,
        label: { show: true, fontSize: 9, color: '#f8fafc', formatter: (p) => p.value[2] + '%' }
      }]
    });
  }

  // 3. ALGORİTMA REJİM & KARAR ZAMAN ÇİZELGESİ
  const regimeEl = document.getElementById('chart-regime');
  if (regimeEl) {
    const cRegime = echarts.init(regimeEl);
    const barData = logs.map(l => ({
      value: l.regime.includes('Rejim 1') ? -1 : 1,
      itemStyle: { color: l.regime.includes('Rejim 1') ? '#f59e0b' : '#0d9488' },
      scenario: l.scenario,
      regime: l.regime
    }));

    cRegime.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis', backgroundColor: '#0f172a', borderColor: '#334155', textStyle: { color: '#f8fafc', fontSize: 11 },
        formatter: (params) => {
          const d = params[0].data;
          return `${params[0].name}<br/>Durum: <b>${d.regime}</b><br/>Karar: <b>${d.scenario}</b>`;
        }
      },
      grid: { left: 65, right: 15, top: 20, bottom: 25 },
      xAxis: { type: 'category', data: periods, axisLabel: { color: '#64748b', fontSize: 10 } },
      yAxis: {
        type: 'value', min: -1.5, max: 1.5, interval: 1,
        axisLabel: {
          color: '#94a3b8', fontSize: 10,
          formatter: (v) => v === 1 ? 'Rejim 2 (+Reel)' : (v === -1 ? 'Rejim 1 (Enf.)' : '')
        },
        splitLine: { lineStyle: { color: '#1e293b' } }
      },
      series: [{ type: 'bar', data: barData, barWidth: '60%' }]
    });
  }
}
