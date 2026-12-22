
// TCMB EVDS OTOMATİK VERİ SENKRONİZASYONU VE VERİ DOĞRULAMA MOTORU

function getSavedEvdsKey() {
  return localStorage.getItem('quant_evds_api_key') || '';
}

function setSavedEvdsKey(key) {
  localStorage.setItem('quant_evds_api_key', key.trim());
}

// Kalıcı Veri Seti Yöneticisi (Yeni aylar eklendikçe cihaz hafızasında korunur)
function loadPersistentDataset() {
  const stored = localStorage.getItem('quant_master_dataset');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
    } catch (e) {}
  }
  return [...SAMPLE_DATA];
}

function savePersistentDataset(dataset) {
  localStorage.setItem('quant_master_dataset', JSON.stringify(dataset));
}

// Şartname Madde 13: Kapsamlı Veri Doğrulama Sistemi
function validateDatasetIntegrity(dataset) {
  const issues = [];
  const seenPeriods = new Set();

  for (let i = 0; i < dataset.length; i++) {
    const r = dataset[i];
    if (seenPeriods.has(r.period)) {
      issues.push(`Yinelenen dönem kaydı tespit edildi: ${r.period}`);
    }
    seenPeriods.add(r.period);

    if (r.decision_date < r.cpi_pub) {
      issues.push(`Look-Ahead Bias Riski (${r.period}): Karar tarihi (${r.decision_date}), TÜFE yayım tarihinden (${r.cpi_pub}) önce.`);
    }
    if (r.g_avg <= 0 || r.u_avg <= 0 || r.g_close <= 0 || r.u_close <= 0) {
      issues.push(`Geçersiz sıfır/negatif fiyat (${r.period}).`);
    }
    if (Math.abs(r.cpi) > 50 || Math.abs(r.net_dep) > 50) {
      issues.push(`Yüzde format anomalisi (${r.period}): TÜFE (${r.cpi}%) veya Mevduat (${r.net_dep}%) olağandışı.`);
    }
    if (i > 0) {
      const prevParts = dataset[i - 1].period.split('-').map(Number);
      const currParts = r.period.split('-').map(Number);
      const diffMonths = (currParts[0] - prevParts[0]) * 12 + (currParts[1] - prevParts[1]);
      if (diffMonths !== 1) {
        issues.push(`Eksik ay boşluğu: ${dataset[i - 1].period} -> ${r.period} (${diffMonths - 1} ay eksik).`);
      }
    }
  }
  return { valid: issues.length === 0, issues };
}

// TCMB EVDS Resmi API Üzerinden Otomatik Veri Çekme Köprüsü
async function syncFromTcmbEvds(apiKey, startDateStr, endDateStr) {
  if (!apiKey) {
    throw new Error("TCMB EVDS API anahtarı girilmedi. Lütfen evds2.tcmb.gov.tr üzerinden aldığınız anahtarı girin.");
  }
  // Seriler: TP.MK.KUL.YTL (Külçe Altın TL/Gr), TP.DK.USD.S.YTL (USD Satış), TP.TRY.MT02 (1-3 Ay TL Mevduat Faizi)
  const series = "TP.MK.KUL.YTL-TP.DK.USD.S.YTL-TP.TRY.MT02";
  const targetUrl = `https://tcmb.gov.tr{series}&startDate=${startDateStr}&endDate=${endDateStr}&type=json&aggregationTypes=avg-avg-avg&formulas=0-0-0&frequency=5`;

  // Tarayıcı CORS engelini aşmak için güvenli aracı geçit + doğrudan başlık denemesi
  const proxyUrl = `https://allorigins.win{encodeURIComponent(targetUrl)}`;

  const response = await fetch(proxyUrl, {
    headers: { 'key': apiKey }
  });

  if (!response.ok) {
    throw new Error(`TCMB EVDS bağlantı hatası (HTTP ${response.status}). API anahtarınızı kontrol edin.`);
  }

  const json = await response.json();
  if (!json.items || !Array.isArray(json.items)) {
    throw new Error("EVDS yanıt formatı beklenenden farklı veya seçilen aralıkta henüz veri yayımlanmamış.");
  }
  return json.items;
}
