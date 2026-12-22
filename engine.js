if (typeof window.Decimal === 'undefined') {
  class LocalDecimal {
    constructor(v) { this.v = v instanceof LocalDecimal ? v.v : Number(v || 0); }
    plus(x) { return new LocalDecimal(Number((this.v + new LocalDecimal(x).v).toFixed(10))); }
    minus(x) { return new LocalDecimal(Number((this.v - new LocalDecimal(x).v).toFixed(10))); }
    mul(x) { return new LocalDecimal(Number((this.v * new LocalDecimal(x).v).toFixed(10))); }
    div(x) { const d = new LocalDecimal(x).v; return new LocalDecimal(d === 0 ? 0 : Number((this.v / d).toFixed(10))); }
    gt(x) { return this.v > new LocalDecimal(x).v; }
    gte(x) { return this.v >= new LocalDecimal(x).v; }
    lt(x) { return this.v < new LocalDecimal(x).v; }
    lte(x) { return this.v <= new LocalDecimal(x).v; }
    eq(x) { return Math.abs(this.v - new LocalDecimal(x).v) < 1e-9; }
    abs() { return new LocalDecimal(Math.abs(this.v)); }
    comparedTo(x) { const b = new LocalDecimal(x).v; return this.v < b ? -1 : (this.v > b ? 1 : 0); }
    toFixed(d) { return this.v.toFixed(d); }
    toNumber() { return this.v; }
    static min(a, b) { return new LocalDecimal(Math.min(new LocalDecimal(a).v, new LocalDecimal(b).v)); }
    static max(a, b) { return new LocalDecimal(Math.max(new LocalDecimal(a).v, new LocalDecimal(b).v)); }
  }
  window.Decimal = LocalDecimal;
}

const SAMPLE_DATA = [
  { period: "2024-12", decision_date: "2025-01-03", cpi_pub: "2025-01-03", g_avg: 2980.00, u_avg: 34.95, g_close: 3010.00, u_close: 35.30, cpi: 1.03, net_dep: 3.65, mw: 22104.67 },
  { period: "2025-01", decision_date: "2025-02-03", cpi_pub: "2025-02-03", g_avg: 3115.00, u_avg: 35.55, g_close: 3227.14, u_close: 35.83, cpi: 5.03, net_dep: 3.55, mw: 22104.67 },
  { period: "2025-02", decision_date: "2025-03-03", cpi_pub: "2025-03-03", g_avg: 3340.00, u_avg: 36.15, g_close: 3385.00, u_close: 36.45, cpi: 2.27, net_dep: 3.45, mw: 22104.67 },
  { period: "2025-03", decision_date: "2025-04-03", cpi_pub: "2025-04-03", g_avg: 3590.00, u_avg: 37.20, g_close: 3710.00, u_close: 37.95, cpi: 2.46, net_dep: 3.40, mw: 22104.67 },
  { period: "2025-04", decision_date: "2025-05-05", cpi_pub: "2025-05-05", g_avg: 3987.41, u_avg: 38.10, g_close: 4015.00, u_close: 38.45, cpi: 3.00, net_dep: 3.50, mw: 22104.67 },
  { period: "2025-05", decision_date: "2025-06-03", cpi_pub: "2025-06-03", g_avg: 4080.00, u_avg: 38.85, g_close: 4110.00, u_close: 39.15, cpi: 1.53, net_dep: 3.60, mw: 22104.67 },
  { period: "2025-06", decision_date: "2025-07-03", cpi_pub: "2025-07-03", g_avg: 4185.00, u_avg: 39.50, g_close: 4210.00, u_close: 39.80, cpi: 1.37, net_dep: 3.55, mw: 22104.67 },
  { period: "2025-07", decision_date: "2025-08-04", cpi_pub: "2025-08-04", g_avg: 4240.00, u_avg: 40.15, g_close: 4275.00, u_close: 40.50, cpi: 2.06, net_dep: 3.45, mw: 22104.67 },
  { period: "2025-08", decision_date: "2025-09-03", cpi_pub: "2025-09-03", g_avg: 4360.00, u_avg: 40.80, g_close: 4420.00, u_close: 41.10, cpi: 2.04, net_dep: 3.35, mw: 22104.67 },
  { period: "2025-09", decision_date: "2025-10-03", cpi_pub: "2025-10-03", g_avg: 4780.00, u_avg: 41.35, g_close: 4920.00, u_close: 41.60, cpi: 3.23, net_dep: 3.10, mw: 22104.67 },
  { period: "2025-10", decision_date: "2025-11-03", cpi_pub: "2025-11-03", g_avg: 5150.00, u_avg: 41.90, g_close: 5260.00, u_close: 42.15, cpi: 2.55, net_dep: 3.15, mw: 22104.67 },
  { period: "2025-11", decision_date: "2025-12-03", cpi_pub: "2025-12-03", g_avg: 5168.54, u_avg: 42.45, g_close: 5340.00, u_close: 42.70, cpi: 0.87, net_dep: 3.10, mw: 22104.67 },
  { period: "2025-12", decision_date: "2026-01-05", cpi_pub: "2026-01-05", g_avg: 5350.00, u_avg: 43.05, g_close: 5480.00, u_close: 43.30, cpi: 0.89, net_dep: 3.05, mw: 28075.50 },
  { period: "2026-01", decision_date: "2026-02-03", cpi_pub: "2026-02-03", g_avg: 5980.00, u_avg: 43.75, g_close: 6150.00, u_close: 44.00, cpi: 4.84, net_dep: 2.95, mw: 28075.50 },
  { period: "2026-02", decision_date: "2026-03-03", cpi_pub: "2026-03-03", g_avg: 6592.35, u_avg: 44.30, g_close: 6680.00, u_close: 44.60, cpi: 2.96, net_dep: 2.85, mw: 28075.50 },
  { period: "2026-03", decision_date: "2026-04-03", cpi_pub: "2026-04-03", g_avg: 6410.00, u_avg: 44.85, g_close: 6320.00, u_close: 45.10, cpi: 1.95, net_dep: 2.90, mw: 28075.50 },
  { period: "2026-04", decision_date: "2026-05-04", cpi_pub: "2026-05-04", g_avg: 5986.94, u_avg: 45.40, g_close: 6050.00, u_close: 45.65, cpi: 3.18, net_dep: 2.85, mw: 28075.50 },
  { period: "2026-05", decision_date: "2026-06-03", cpi_pub: "2026-06-03", g_avg: 6040.00, u_avg: 46.08, g_close: 6090.00, u_close: 46.30, cpi: 1.71, net_dep: 2.90, mw: 28075.50 },
  { period: "2026-06", decision_date: "2026-07-03", cpi_pub: "2026-07-03", g_avg: 5696.92, u_avg: 46.91, g_close: 5720.00, u_close: 47.15, cpi: 0.99, net_dep: 2.85, mw: 28075.50 },
  { period: "2026-07", decision_date: "2026-08-03", cpi_pub: "2026-08-03", g_avg: 5740.00, u_avg: 47.55, g_close: 5810.00, u_close: 47.80, cpi: 1.45, net_dep: 3.23, mw: 28075.50 },
  { period: "2026-08", decision_date: "2026-09-03", cpi_pub: "2026-09-03", g_avg: 6343.85, u_avg: 48.10, g_close: 6420.00, u_close: 48.35, cpi: 1.80, net_dep: 2.80, mw: 28075.50 },
  { period: "2026-09", decision_date: "2026-10-05", cpi_pub: "2026-10-05", g_avg: 6265.18, u_avg: 48.65, g_close: 6240.00, u_close: 48.90, cpi: 1.95, net_dep: 2.75, mw: 28075.50 },
  { period: "2026-10", decision_date: "2026-11-03", cpi_pub: "2026-11-03", g_avg: 6069.08, u_avg: 49.20, g_close: 6050.00, u_close: 49.45, cpi: 2.10, net_dep: 2.70, mw: 28075.50 },
  { period: "2026-11", decision_date: "2026-12-03", cpi_pub: "2026-12-03", g_avg: 6150.00, u_avg: 50.15, g_close: 6210.00, u_close: 50.40, cpi: 1.40, net_dep: 2.65, mw: 28075.50 }
];

function computeSimulation(dataset, cfg) {
  const initMW = new Decimal(cfg.initMW);
  const expMW = new Decimal(cfg.expMW);
  const feeRate = cfg.mode === 'STRICT_PDF' ? new Decimal(0) : new Decimal(cfg.spreadPct).div(200);
  const logs = [];
  let goldGrams = new Decimal(0), usdAmt = new Decimal(0), depTL = new Decimal(0), cumExpenseMW = new Decimal(0);

  const r1 = dataset[1], initTL = initMW.mul(r1.mw);
  let bGold = initTL.div(r1.g_close), bUsd = initTL.div(r1.u_close), bDep = initTL;
  let bMixG = initTL.div(3).div(r1.g_close), bMixU = initTL.div(3).div(r1.u_close), bMixD = initTL.div(3);

  const sellAsset = (asset, targetTL, gP, uP) => {
    if (targetTL.lte(0)) return new Decimal(0);
    if (asset === 'GOLD') {
      const gross = Decimal.min(targetTL, goldGrams.mul(gP));
      goldGrams = Decimal.max(0, goldGrams.minus(gross.div(gP)));
      return gross.mul(new Decimal(1).minus(feeRate));
    } else if (asset === 'USD') {
      const gross = Decimal.min(targetTL, usdAmt.mul(uP));
      usdAmt = Decimal.max(0, usdAmt.minus(gross.div(uP)));
      return gross.mul(new Decimal(1).minus(feeRate));
    } else {
      const gross = Decimal.min(targetTL, depTL);
      depTL = Decimal.max(0, depTL.minus(gross));
      return gross;
    }
  };

  const buyAsset = (asset, grossTL, gP, uP) => {
    if (grossTL.lte(0)) return;
    const net = asset === 'DEPOSIT' ? grossTL : grossTL.mul(new Decimal(1).minus(feeRate));
    if (asset === 'GOLD') goldGrams = goldGrams.plus(net.div(gP));
    else if (asset === 'USD') usdAmt = usdAmt.plus(net.div(uP));
    else depTL = depTL.plus(net);
  };

  const distTwo = (gRet, uRet) => {
    if (gRet.gt(0) && uRet.gt(0)) { const tot = gRet.plus(uRet); return [gRet.div(tot), uRet.div(tot)]; }
    if (gRet.gt(0) && uRet.lte(0)) return [new Decimal(1), new Decimal(0)];
    if (uRet.gt(0) && gRet.lte(0)) return [new Decimal(0), new Decimal(1)];
    return gRet.gte(uRet) ? [new Decimal(1), new Decimal(0)] : [new Decimal(0), new Decimal(1)];
  };

  for (let i = 1; i < dataset.length; i++) {
    const prev = dataset[i - 1], curr = dataset[i];
    if (curr.decision_date < curr.cpi_pub) throw new Error("LOOK-AHEAD BIAS: " + curr.period);

    const gRet = new Decimal(curr.g_avg).minus(prev.g_avg).div(prev.g_avg).mul(100);
    const uRet = new Decimal(curr.u_avg).minus(prev.u_avg).div(prev.u_avg).mul(100);
    const mRet = new Decimal(curr.net_dep), cpi = new Decimal(curr.cpi);
    const gP = new Decimal(curr.g_close), uP = new Decimal(curr.u_close), mw = new Decimal(curr.mw);
    const trace = [];

    if (i === 1) {
      const [wG, wU] = distTwo(gRet, uRet);
      buyAsset('GOLD', initTL.mul(wG), gP, uP); buyAsset('USD', initTL.mul(wU), gP, uP);
      trace.push("Başlangıç: " + initTL.toFixed(2) + " TL | Altın %" + wG.mul(100).toFixed(1) + " / USD %" + wU.mul(100).toFixed(1));
      const postVal = goldGrams.mul(gP).plus(usdAmt.mul(uP)).plus(depTL);
      logs.push({
        period: curr.period, decision_date: curr.decision_date, regime: cpi.gte(mRet) ? "Rejim 1" : "Rejim 2",
        scenario: "BAŞLANGIÇ", gRet: gRet.toNumber(), uRet: uRet.toNumber(), mRet: mRet.toNumber(), cpi: cpi.toNumber(),
        expenseTL: 0, postValTL: postVal.toNumber(), postMW: postVal.div(mw).toNumber(), cumExpMW: 0,
        goldShare: goldGrams.mul(gP).div(postVal).mul(100).toNumber(), usdShare: usdAmt.mul(uP).div(postVal).mul(100).toNumber(), depShare: 0,
        benchGoldMW: bGold.mul(gP).div(mw).toNumber(), benchUsdMW: bUsd.mul(uP).div(mw).toNumber(),
        benchDepMW: bDep.div(mw).toNumber(), benchMixMW: bMixG.mul(gP).plus(bMixU.mul(uP)).plus(bMixD).div(mw).toNumber(), trace
      });
      continue;
    }

    if (depTL.gt(0)) { const intr = depTL.mul(mRet.div(100)); depTL = depTL.plus(intr); trace.push("Mevduat faizi: +" + intr.toFixed(2) + " TL"); }
    const expTL = expMW.mul(mw);
    bDep = bDep.mul(new Decimal(1).plus(mRet.div(100))); bMixD = bMixD.mul(new Decimal(1).plus(mRet.div(100)));
    bGold = Decimal.max(0, bGold.minus(expTL.div(gP))); bUsd = Decimal.max(0, bUsd.minus(expTL.div(uP))); bDep = Decimal.max(0, bDep.minus(expTL));
    bMixG = Decimal.max(0, bMixG.minus(expTL.div(3).div(gP))); bMixU = Decimal.max(0, bMixU.minus(expTL.div(3).div(uP))); bMixD = Decimal.max(0, bMixD.minus(expTL.div(3)));

    const isR1 = cpi.gte(mRet);
    let regimeLabel = isR1 ? "Rejim 1 (Enflasyonist)" : "Rejim 2 (Pozitif Reel)";
    let sc = "", loser = "", winner = "", runnerUp = "", spread = new Decimal(0);

    if (isR1) {
      if (depTL.gt(0)) {
        const ex = sellAsset('DEPOSIT', depTL, gP, uP); const [wG, wU] = distTwo(gRet, uRet);
        buyAsset('GOLD', ex.mul(wG), gP, uP); buyAsset('USD', ex.mul(wU), gP, uP);
        trace.push("Mevduattan tam çıkış yapıldı: " + ex.toFixed(2) + " TL");
      }
      const gB = gRet.gt(cpi), uB = uRet.gt(cpi);
      if (gB && uB) { sc = "1-a"; winner = gRet.gte(uRet) ? 'GOLD' : 'USD'; loser = winner === 'GOLD' ? 'USD' : 'GOLD'; spread = gRet.minus(uRet).abs(); }
      else if (gB && !uB) { sc = "1-b/1-e"; winner = 'GOLD'; loser = 'USD'; spread = gRet.minus(uRet); }
      else if (uB && !gB) { sc = "1-c"; winner = 'USD'; loser = 'GOLD'; spread = uRet.minus(gRet); }
      else { sc = "1-d"; winner = gRet.gte(uRet) ? 'GOLD' : 'USD'; loser = winner === 'GOLD' ? 'USD' : 'GOLD'; spread = gRet.minus(uRet).abs(); }
      runnerUp = winner;
    } else {
      if (depTL.eq(0)) {
        if (mRet.gt(gRet) && mRet.gt(uRet)) {
          const sG = sellAsset('GOLD', goldGrams.mul(gP).mul(0.25), gP, uP), sU = sellAsset('USD', usdAmt.mul(uP).mul(0.25), gP, uP);
          depTL = depTL.plus(sG).plus(sU); trace.push("İlk Geçiş C (%25 Altın + %25 USD mevduata)");
        } else if (mRet.gte(uRet) && mRet.lte(gRet)) {
          const sU = sellAsset('USD', usdAmt.mul(uP).mul(0.50), gP, uP); depTL = depTL.plus(sU); trace.push("İlk Geçiş B (USD %50 mevduata)");
        } else if (mRet.gte(gRet) && mRet.lte(uRet)) {
          const sG = sellAsset('GOLD', goldGrams.mul(gP).mul(0.50), gP, uP); depTL = depTL.plus(sG); trace.push("İlk Geçiş B (Altın %50 mevduata)");
        }
      }
      const items = [{ k: 'GOLD', r: gRet }, { k: 'USD', r: uRet }, { k: 'DEPOSIT', r: mRet }].sort((a, b) => a.r.comparedTo(b.r));
      const gB = gRet.gt(cpi), uB = uRet.gt(cpi);
      if (gB && uB) { sc = "2-a"; loser = items[0].k; winner = items[2].k; runnerUp = items[1].k; spread = items[2].r.minus(items[0].r); }
      else if (gB && !uB) { sc = "2-b"; loser = 'USD'; winner = items[2].k; runnerUp = items[1].k; spread = items[2].r.minus(uRet); }
      else if (uB && !gB) { sc = "2-c"; loser = 'GOLD'; winner = items[2].k; runnerUp = items[1].k; spread = items[2].r.minus(gRet); }
      else { sc = "2-d"; loser = items[0].k; winner = 'DEPOSIT'; runnerUp = items[1].k; spread = mRet.minus(items[0].r); }
    }

    const isAbove = spread.gt(cpi); sc += isAbove ? "-I" : "-II";
    const getBal = (k) => k === 'GOLD' ? goldGrams.mul(gP) : (k === 'USD' ? usdAmt.mul(uP) : depTL);

    if (isAbove) {
      let raised = sellAsset(loser, getBal(loser).mul(spread.div(100)), gP, uP);
      if (raised.lt(expTL)) raised = raised.plus(sellAsset(runnerUp, expTL.minus(raised), gP, uP));
      const rem = Decimal.max(0, raised.minus(expTL));
      if (rem.gt(0)) {
        if (sc.startsWith("2-d")) buyAsset('DEPOSIT', rem, gP, uP);
        else { buyAsset(winner, rem.mul(0.75), gP, uP); buyAsset(runnerUp, rem.mul(0.25), gP, uP); }
      }
      trace.push(sc + ": Fark %" + spread.toFixed(2) + " > TÜFE. " + loser + " bozuldu, kalan dağıtıldı.");
    } else {
      let raised = sellAsset(loser, expTL, gP, uP);
      if (raised.lt(expTL)) raised = raised.plus(sellAsset(runnerUp, expTL.minus(raised), gP, uP));
      trace.push(sc + ": Fark %" + spread.toFixed(2) + " <= TÜFE. Doğrudan " + loser + " varlığından gider çekildi.");
    }

    cumExpenseMW = cumExpenseMW.plus(expMW);
    const postVal = goldGrams.mul(gP).plus(usdAmt.mul(uP)).plus(depTL);
    logs.push({
      period: curr.period, decision_date: curr.decision_date, regime: regimeLabel, scenario: sc,
      gRet: gRet.toNumber(), uRet: uRet.toNumber(), mRet: mRet.toNumber(), cpi: cpi.toNumber(),
      expenseTL: expTL.toNumber(), postValTL: postVal.toNumber(), postMW: postVal.div(mw).toNumber(), cumExpMW: cumExpenseMW.toNumber(),
      goldShare: postVal.gt(0) ? goldGrams.mul(gP).div(postVal).mul(100).toNumber() : 0,
      usdShare: postVal.gt(0) ? usdAmt.mul(uP).div(postVal).mul(100).toNumber() : 0,
      depShare: postVal.gt(0) ? depTL.div(postVal).mul(100).toNumber() : 0,
      benchGoldMW: bGold.mul(gP).div(mw).toNumber(), benchUsdMW: bUsd.mul(uP).div(mw).toNumber(),
      benchDepMW: bDep.div(mw).toNumber(), benchMixMW: bMixG.mul(gP).plus(bMixU.mul(uP)).plus(bMixD).div(mw).toNumber(), trace
    });
  }
  return logs;
}
