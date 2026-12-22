
// GÖRSEL KARAR AĞACI VE KAPSAMLI RİSK/PERFORMANS ANALİZ MOTORU (MADDE 9 & 11)

function computeComprehensiveRiskMetrics(logs, initMW) {
  if (!logs || logs.length < 2) return [];
  const totalMonths = logs.length - 1;
  const last = logs[logs.length - 1];

  const monthlyReturns = [];
  let cpiBeatCount = 0;
  let negMonthCount = 0;
  let shortfallMonths = 0;
  let peak = -Infinity;
  let maxDD = 0;

  for (let i = 1; i < logs.length; i++) {
    const prevProd = logs[i - 1].postMW + logs[i - 1].cumExpMW;
    const currProd = logs[i].postMW + logs[i].cumExpMW;
    const mRet = prevProd > 0 ? ((currProd - prevProd) / prevProd) * 100 : 0;
    monthlyReturns.push(mRet);

    if (mRet > 0) cpiBeatCount++;
    if (mRet < 0) negMonthCount++;
    if (logs[i].postMW <= 0) shortfallMonths++;

    if (logs[i].postMW > peak) peak = logs[i].postMW;
    const dd = peak > 0 ? ((logs[i].postMW - peak) / peak) * 100 : 0;
    if (dd < maxDD) maxDD = dd;
  }

  const meanRet = monthlyReturns.reduce((a, b) => a + b, 0) / monthlyReturns.length;
  const variance = monthlyReturns.reduce((a, b) => a + Math.pow(b - meanRet, 2), 0) / monthlyReturns.length;
  const volatility = Math.sqrt(variance);
  const bestMonth = Math.max(...monthlyReturns);
  const worstMonth = Math.min(...monthlyReturns);

  const totalProd = last.postMW + last.cumExpMW;
  const totalRealReturnPct = ((totalProd - initMW) / initMW) * 100;
  const cagrPct = (Math.pow(Math.max(0.01, totalProd / initMW), 12 / totalMonths) - 1) * 100;
  const capitalPreservationPct = (last.postMW / initMW) * 100;

  return [
    { id: "total_ret", label: "Toplam Reel Üretim Getirisi", val: `%${fmtNum(totalRealReturnPct)}`, good: totalRealReturnPct >= 0, desc: "((Dönem Sonu Portföy + Çekilen Gider) - Başlangıç) / Başlangıç. Enflasyondan arındırılmış A.Ü. bazlı toplam değer artışı." },
    { id: "cagr", label: "Yıllıklandırılmış Reel Getiri (CAGR)", val: `%${fmtNum(cagrPct)}`, good: cagrPct >= 0, desc: "Toplam üretimin yıllık bileşik büyüme oranı: ((Toplam Üretim / Başlangıç)^(12 / Ay Sayısı)) - 1." },
    { id: "cap_pres", label: "Ana Para Koruma Oranı", val: `%${fmtNum(capitalPreservationPct)}`, good: capitalPreservationPct >= 100, desc: "Dönem sonunda portföyde kalan sermayenin başlangıç 100 A.Ü. sermayesine oranı. %100 üzeri ana paranın korunduğunu gösterir." },
    { id: "max_dd", label: "Maksimum Düşüş (Max Drawdown)", val: `%${fmtNum(maxDD)}`, good: maxDD > -15, desc: "Simülasyon boyunca portföy A.Ü. değerinin gördüğü en yüksek zirveden yaşadığı en derin yüzdesel geri çekilme." },
    { id: "vol", label: "Aylık Reel Getiri Oynaklığı (Std)", val: `%${fmtNum(volatility)}`, good: volatility < 5, desc: "Aylık toplam üretim getirilerinin standart sapması. Portföy dalgalanma şiddetini ölçer." },
    { id: "avg_m", label: "Ortalama Aylık Reel Getiri", val: `%${fmtNum(meanRet)}`, good: meanRet >= 0, desc: "Simülasyon ayları boyunca elde edilen aylık ortalama A.Ü. bazlı getiri." },
    { id: "best_m", label: "En İyi Ay (Reel Üretim)", val: `%${fmtNum(bestMonth)}`, good: true, desc: "Tek bir ayda kaydedilen en yüksek pozitif reel üretim artışı." },
    { id: "worst_m", label: "En Kötü Ay (Reel Üretim)", val: `%${fmtNum(worstMonth)}`, good: false, desc: "Tek bir ayda kaydedilen en derin reel üretim kaybı." },
    { id: "beat_cpi", label: "TÜFE'yi Aşan Ay Sayısı", val: `${cpiBeatCount} / ${totalMonths} Ay`, good: cpiBeatCount >= totalMonths / 2, desc: "Portföyün aylık yaşam gideri çekimine rağmen A.Ü. bazında reel pozitif getiri sağladığı ay sayısı." },
    { id: "neg_m", label: "Negatif Getirili Ay Sayısı", val: `${negMonthCount} / ${totalMonths} Ay`, good: negMonthCount < totalMonths / 2, desc: "Reel üretim değerinin bir önceki aya göre gerilediği ay sayısı." },
    { id: "depletion", label: "Sermaye Tükenme / Karşılanamayan Ay", val: `${shortfallMonths} Ay`, good: shortfallMonths === 0, desc: "Portföy bakiyesinin aylık 1,5 A.Ü. yaşam giderini karşılayamayacak seviyeye düştüğü ay sayısı." }
  ];
}

// GÖRSEL KARAR AĞACI OLUŞTURUCU (MADDE 9)
function renderVisualDecisionTree(log) {
  if (!log) return "<div class='text-slate-400 text-xs'>Karar ağacı için bir dönem seçin.</div>";
  const isInitial = log.scenario === "BAŞLANGIÇ";
  const isR1 = log.regime.includes("Rejim 1");
  const isTypeI = log.scenario.endsWith("-I");

  const nodeClass = (active) => active
    ? "border-emerald-500 bg-emerald-950/40 text-emerald-200 shadow-sm"
    : "border-slate-800 bg-navy-950/60 text-slate-500 opacity-50";

  if (isInitial) {
    return `
      <div class="space-y-3 text-xs">
        <div class="p-3 rounded border border-emerald-500 bg-emerald-950/30 text-emerald-200">
          <div class="font-bold">ADIM 1: Başlangıç Sermayesi ve İlk Dağıtım</div>
          <div class="mt-1">Sisteme 100 A.Ü. ile giriş yapıldı. Başlangıç ayında gider çekimi yapılmadı; Altın (%${fmtNum(log.goldShare,1)}) ve USD (%${fmtNum(log.usdShare,1)}) dağıtıldı.</div>
        </div>
      </div>`;
  }

  return `
    <div class="space-y-3 text-xs">
      <div class="p-2.5 rounded border border-emerald-500/70 bg-navy-950 text-slate-200">
        <span class="text-emerald-400 font-bold">1. VERİ & LOOK-AHEAD KONTROLÜ:</span> ${log.period} verileri (${log.decision_date} karar tarihi) doğrulandı.
        <div class="mt-1 text-[11px] text-slate-400">Altın: %${fmtNum(log.gRet)} | USD: %${fmtNum(log.uRet)} | Net Mevd: %${fmtNum(log.mRet)} | TÜFE: %${fmtNum(log.cpi)}</div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <div class="p-2.5 rounded border ${nodeClass(isR1)}">
          <div class="font-bold">2A. ANA REJİM 1 (Enflasyonist)</div>
          <div class="text-[11px] mt-0.5">TÜFE ≥ Net Mevduat. Mevduat kapatılır, yeni giriş yapılmaz.</div>
        </div>
        <div class="p-2.5 rounded border ${nodeClass(!isR1)}">
          <div class="font-bold">2B. ANA REJİM 2 (Pozitif Reel)</div>
          <div class="text-[11px] mt-0.5">Net Mevduat > TÜFE. Mevduat yoksa İlk Geçiş (A/B/C) kontrol edilir.</div>
        </div>
      </div>

      <div class="p-2.5 rounded border border-champagne bg-amber-950/20 text-amber-200">
        <div class="font-bold">3. TETİKLENEN SENARYO DALI: ${log.scenario}</div>
        <div class="text-[11px] mt-0.5">Varlık getirileri TÜFE ile kıyaslanarak en zayıf varlık belirlendi.</div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <div class="p-2.5 rounded border ${nodeClass(isTypeI)}">
          <div class="font-bold">4A. FARK > TÜFE (I-Tipi Dengeleme)</div>
          <div class="text-[11px] mt-0.5">Zayıf varlıktan Fark (%) kadar bozum → 1,5 A.Ü. harcama → Kalan %75 Lider / %25 Ortanca.</div>
        </div>
        <div class="p-2.5 rounded border ${nodeClass(!isTypeI)}">
          <div class="font-bold">4B. FARK ≤ TÜFE (II-Tipi Sadece Çekim)</div>
          <div class="text-[11px] mt-0.5">Ekstra dengeleme yok; doğrudan zayıf varlıktan 1,5 A.Ü. harcama bozulur.</div>
        </div>
      </div>
    </div>`;
}
