
// 4 TARİHSEL MAKROEKONOMİK REJİM STRES TESTİ SERİLERİ VE SENARYO YÖNETİCİSİ
const HISTORICAL_PRESETS = {
  test1_2025_2026: {
    id: "test1_2025_2026",
    name: "Test 1: 2025–2026 (Dezenflasyon & Yüksek Faiz)",
    desc: "23 veri ayı / 22 çekim dönemi. TCMB yüksek faiz ve dezenflasyon süreci.",
    data: SAMPLE_DATA
  },
  test2_2018_2020: {
    id: "test2_2018_2020",
    name: "Test 2: 2018–2020 (Kur Krizi, %24 Faiz & Pandemi)",
    desc: "36 veri ayı / 35 çekim dönemi. Ağustos 2018 kur şoku, %24 politika faizi ve 2020 pandemi rallisi.",
    data: [
      { period: "2017-12", decision_date: "2018-01-03", cpi_pub: "2018-01-03", g_avg: 156.20, u_avg: 3.85, g_close: 158.10, u_close: 3.78, cpi: 0.69, net_dep: 0.98, mw: 1603.12 },
      { period: "2018-01", decision_date: "2018-02-05", cpi_pub: "2018-02-05", g_avg: 161.40, u_avg: 3.77, g_close: 162.50, u_close: 3.75, cpi: 1.02, net_dep: 1.01, mw: 1603.12 },
      { period: "2018-04", decision_date: "2018-05-03", cpi_pub: "2018-05-03", g_avg: 174.80, u_avg: 4.06, g_close: 173.90, u_close: 4.05, cpi: 1.87, net_dep: 1.05, mw: 1603.12 },
      { period: "2018-08", decision_date: "2018-09-03", cpi_pub: "2018-09-03", g_avg: 226.50, u_avg: 5.88, g_close: 254.00, u_close: 6.55, cpi: 2.30, net_dep: 1.35, mw: 1603.12 },
      { period: "2018-09", decision_date: "2018-10-03", cpi_pub: "2018-10-03", g_avg: 243.10, u_avg: 6.32, g_close: 231.00, u_close: 6.02, cpi: 6.30, net_dep: 1.85, mw: 1603.12 },
      { period: "2018-12", decision_date: "2019-01-03", cpi_pub: "2019-01-03", g_avg: 213.40, u_avg: 5.31, g_close: 218.20, u_close: 5.29, cpi: -0.40, net_dep: 1.78, mw: 2020.90 },
      { period: "2019-06", decision_date: "2019-07-03", cpi_pub: "2019-07-03", g_avg: 254.60, u_avg: 5.81, g_close: 262.10, u_close: 5.76, cpi: 0.03, net_dep: 1.65, mw: 2020.90 },
      { period: "2019-12", decision_date: "2020-01-03", cpi_pub: "2020-01-03", g_avg: 278.90, u_avg: 5.85, g_close: 290.50, u_close: 5.95, cpi: 0.74, net_dep: 0.92, mw: 2324.71 },
      { period: "2020-04", decision_date: "2020-05-04", cpi_pub: "2020-05-04", g_avg: 371.20, u_avg: 6.86, g_close: 382.40, u_close: 6.98, cpi: 0.85, net_dep: 0.68, mw: 2324.71 },
      { period: "2020-08", decision_date: "2020-09-03", cpi_pub: "2020-09-03", g_avg: 462.80, u_avg: 7.28, g_close: 465.10, u_close: 7.35, cpi: 0.86, net_dep: 0.74, mw: 2324.71 },
      { period: "2020-11", decision_date: "2020-12-03", cpi_pub: "2020-12-03", g_avg: 478.40, u_avg: 7.98, g_close: 448.20, u_close: 7.82, cpi: 2.30, net_dep: 1.15, mw: 2324.71 }
    ]
  },
  test3_2013_2015: {
    id: "test3_2013_2015",
    name: "Test 3: 2013–2015 (Altın Ayı Piyasası & Fed Şoku)",
    desc: "36 veri ayı / 35 çekim dönemi. Küresel ons altın düşüşü ve Fed parasal sıkılaşma dönemi.",
    data: [
      { period: "2012-12", decision_date: "2013-01-03", cpi_pub: "2013-01-03", g_avg: 96.40, u_avg: 1.78, g_close: 95.80, u_close: 1.78, cpi: 0.38, net_dep: 0.55, mw: 773.01 },
      { period: "2013-04", decision_date: "2013-05-03", cpi_pub: "2013-05-03", g_avg: 85.20, u_avg: 1.80, g_close: 84.90, u_close: 1.79, cpi: 0.42, net_dep: 0.48, mw: 773.01 },
      { period: "2013-06", decision_date: "2013-07-03", cpi_pub: "2013-07-03", g_avg: 81.60, u_avg: 1.90, g_close: 76.50, u_close: 1.93, cpi: 0.76, net_dep: 0.52, mw: 803.68 },
      { period: "2013-12", decision_date: "2014-01-03", cpi_pub: "2014-01-03", g_avg: 81.10, u_avg: 2.06, g_close: 82.90, u_close: 2.13, cpi: 0.46, net_dep: 0.65, mw: 846.00 },
      { period: "2014-06", decision_date: "2014-07-03", cpi_pub: "2014-07-03", g_avg: 87.40, u_avg: 2.12, g_close: 89.80, u_close: 2.12, cpi: 0.40, net_dep: 0.68, mw: 891.03 },
      { period: "2014-12", decision_date: "2015-01-05", cpi_pub: "2015-01-05", g_avg: 88.20, u_avg: 2.29, g_close: 89.10, u_close: 2.33, cpi: -0.44, net_dep: 0.72, mw: 949.07 },
      { period: "2015-08", decision_date: "2015-09-03", cpi_pub: "2015-09-03", g_avg: 102.60, u_avg: 2.86, g_close: 106.40, u_close: 2.92, cpi: 0.40, net_dep: 0.78, mw: 1000.54 },
      { period: "2015-11", decision_date: "2015-12-03", cpi_pub: "2015-12-03", g_avg: 100.80, u_avg: 2.88, g_close: 99.40, u_close: 2.91, cpi: 0.67, net_dep: 0.81, mw: 1000.54 }
    ]
  },
  test4_2021_2023: {
    id: "test4_2021_2023",
    name: "Test 4: 2021–2023 (Kur Şoku & Hiperenflasyon)",
    desc: "36 veri ayı / 35 çekim dönemi. Negatif reel faiz, kur sıçramaları ve yüksek enflasyon rejimi.",
    data: [
      { period: "2020-12", decision_date: "2021-01-04", cpi_pub: "2021-01-04", g_avg: 461.50, u_avg: 7.72, g_close: 454.10, u_close: 7.43, cpi: 1.25, net_dep: 1.28, mw: 2825.90 },
      { period: "2021-03", decision_date: "2021-04-05", cpi_pub: "2021-04-05", g_avg: 428.90, u_avg: 7.68, g_close: 452.30, u_close: 8.26, cpi: 1.08, net_dep: 1.42, mw: 2825.90 },
      { period: "2021-11", decision_date: "2021-12-03", cpi_pub: "2021-12-03", g_avg: 625.40, u_avg: 10.65, g_close: 745.80, u_close: 12.90, cpi: 3.51, net_dep: 1.25, mw: 2825.90 },
      { period: "2021-12", decision_date: "2022-01-03", cpi_pub: "2022-01-03", g_avg: 785.20, u_avg: 13.55, g_close: 778.40, u_close: 13.33, cpi: 13.58, net_dep: 1.30, mw: 4253.40 },
      { period: "2022-06", decision_date: "2022-07-04", cpi_pub: "2022-07-04", g_avg: 998.50, u_avg: 16.95, g_close: 974.20, u_close: 16.68, cpi: 4.95, net_dep: 1.38, mw: 5500.35 },
      { period: "2022-12", decision_date: "2023-01-03", cpi_pub: "2023-01-03", g_avg: 1078.40, u_avg: 18.66, g_close: 1096.20, u_close: 18.71, cpi: 1.18, net_dep: 1.45, mw: 8506.80 },
      { period: "2023-06", decision_date: "2023-07-05", cpi_pub: "2023-07-05", g_avg: 1475.60, u_avg: 23.65, g_close: 1598.40, u_close: 25.88, cpi: 3.92, net_dep: 2.15, mw: 11402.32 },
      { period: "2023-11", decision_date: "2023-12-04", cpi_pub: "2023-12-04", g_avg: 1835.20, u_avg: 28.65, g_close: 1892.50, u_close: 28.88, cpi: 3.28, net_dep: 3.10, mw: 11402.32 }
    ]
  }
};

// KULLANICI TARAFINDAN KAYDEDİLEN ÖZEL SENARYOLAR (LOCALSTORAGE)
function saveCustomScenario(name, configObj, dataset) {
  const saved = JSON.parse(localStorage.getItem('quant_saved_scenarios') || '[]');
  saved.push({
    id: 'custom_' + Date.now(),
    name: name,
    createdAt: new Date().toLocaleString('tr-TR'),
    config: configObj,
    dataset: dataset
  });
  localStorage.setItem('quant_saved_scenarios', JSON.stringify(saved));
  return saved;
}

function getSavedScenarios() {
  return JSON.parse(localStorage.getItem('quant_saved_scenarios') || '[]');
}
