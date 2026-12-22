
// PROFESYONEL PDF RAPORU VE EXCEL DIŞA AKTARMA MOTORU (MADDE 19)

function exportProfessionalPDF(logs, metrics, configInfo) {
  if (!logs || logs.length === 0) {
    alert("Önce bir simülasyon çalıştırın.");
    return;
  }
  const last = logs[logs.length - 1];
  const totalProd = last.postMW + last.cumExpMW;
  const nowStr = new Date().toLocaleString('tr-TR');

  const printWindow = window.open('', '_blank', 'width=1000,height=800');
  if (!printWindow) {
    alert("Açılır pencere (Popup) engellendi. Lütfen tarayıcı ayarlarından izin verin.");
    return;
  }

  const metricsHtml = metrics.map(m => `
    <tr>
      <td style="padding:5px;border:1px solid #cbd5e1;"><strong>${m.label}</strong></td>
      <td style="padding:5px;border:1px solid #cbd5e1;text-align:right;font-family:monospace;">${m.val}</td>
      <td style="padding:5px;border:1px solid #cbd5e1;font-size:10px;color:#475569;">${m.desc}</td>
    </tr>`).join('');

  const rowsHtml = logs.map(r => `
    <tr>
      <td style="padding:4px;border:1px solid #cbd5e1;">${r.period}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;">${r.decision_date}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;">${r.regime}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;font-weight:bold;">${r.scenario}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;">%${fmtNum(r.gRet)}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;">%${fmtNum(r.uRet)}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;">%${fmtNum(r.mRet)}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;">%${fmtNum(r.cpi)}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;">${fmtTL(r.postValTL)}</td>
      <td style="padding:4px;border:1px solid #cbd5e1;text-align:right;font-weight:bold;">${fmtNum(r.postMW)}</td>
    </tr>`).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <title>Quant Araştırma Raporu - ${nowStr}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 11px; }
        h1 { font-size: 16px; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 4px; }
        h2 { font-size: 13px; margin-top: 18px; margin-bottom: 6px; color: #1e293b; border-left: 4px solid #0d9488; padding-left: 8px; }
        .meta { font-size: 10px; color: #475569; margin-bottom: 14px; }
        .grid { display: flex; gap: 12px; margin-bottom: 12px; }
        .box { flex: 1; border: 1px solid #cbd5e1; padding: 8px; border-radius: 4px; background: #f8fafc; }
        table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 10px; }
        th { background: #e2e8f0; padding: 5px; border: 1px solid #cbd5e1; text-align: left; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom:15px;padding:10px;background:#fef3c7;border:1px solid #f59e0b;">
        <strong>PDF Olarak Kaydetmek İçin:</strong> Sağ üstteki "PDF Olarak Yazdır / Kaydet" butonuna basın ve hedef olarak <em>"PDF olarak kaydet"</em> seçeneğini seçin.
        <button onclick="window.print()" style="margin-left:12px;padding:6px 12px;background:#0f172a;color:#fff;border:none;border-radius:4px;cursor:pointer;">PDF Olarak Yazdır / Kaydet</button>
      </div>

      <h1>DİNAMİK ENFLASYON VE VARLIK YÖNETİMİ — TEKNİK SİMÜLASYON RAPORU</h1>
      <div class="meta">
        Rapor Tarihi: ${nowStr} | Algoritma Sürümü: QuantLab v2.0 (Decimal Precision) | Mod: ${configInfo.mode} | Veri Kaynakları: TÜİK, TCMB EVDS, ÇSGB, GİB
      </div>

      <div class="grid">
        <div class="box"><strong>Başlangıç Sermayesi</strong><br/>${fmtNum(configInfo.initMW)} A.Ü.</div>
        <div class="box"><strong>Aylık Yaşam Gideri</strong><br/>${fmtNum(configInfo.expMW)} A.Ü. (${logs.length - 1} Çekim)</div>
        <div class="box"><strong>Dönem Sonu Portföy</strong><br/>${fmtNum(last.postMW)} A.Ü. (${fmtTL(last.postValTL)})</div>
        <div class="box"><strong>Toplam Üretim</strong><br/>${fmtNum(totalProd)} A.Ü. (Çekilen: ${fmtNum(last.cumExpMW)} A.Ü.)</div>
      </div>

      <h2>1. Risk ve Performans Analizi Özeti</h2>
      <table>
        <thead><tr><th>Metrik</th><th style="text-align:right;">Değer</th><th>Hesaplama Metodolojisi</th></tr></thead>
        <tbody>${metricsHtml}</tbody>
      </table>

      <h2>2. Adım Adım Karar ve İşlem Geçmişi</h2>
      <table>
        <thead>
          <tr><th>Ay</th><th>Karar Tarihi</th><th>Makro Rejim</th><th>Senaryo</th><th>Altın</th><th>USD</th><th>Mevd.</th><th>TÜFE</th><th>Portföy (TL)</th><th>A.Ü.</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <p style="margin-top:16px;font-size:9px;color:#64748b;">
        <strong>Doğrulama & Yasal Not:</strong> Bu rapor look-ahead bias (veri sızıntısı) koruması ve kayan nokta hatasını önleyen Decimal hassasiyetiyle üretilmiştir. Geçmiş dönem simülasyon sonuçları gelecekteki getirilerin garantisi değildir.
      </p>
    </body>
    </html>
  `);
  printWindow.document.close();
}

function exportExcelTable(logs) {
  if (!logs || logs.length === 0) return;
  let tableHtml = `<table border="1"><thead><tr>
    <th>Donem</th><th>Karar Tarihi</th><th>Rejim</th><th>Senaryo</th>
    <th>Altin Getiri %</th><th>USD Getiri %</th><th>Net Mevduat %</th><th>TUFE %</th>
    <th>Harcama (TL)</th><th>Portfoy Degeri (TL)</th><th>Asgari Ucret Karsiligi</th>
  </tr></thead><tbody>`;

  logs.forEach(r => {
    tableHtml += `<tr>
      <td>${r.period}</td><td>${r.decision_date}</td><td>${r.regime}</td><td>${r.scenario}</td>
      <td>${r.gRet.toFixed(2)}</td><td>${r.uRet.toFixed(2)}</td><td>${r.mRet.toFixed(2)}</td><td>${r.cpi.toFixed(2)}</td>
      <td>${r.expenseTL.toFixed(2)}</td><td>${r.postValTL.toFixed(2)}</td><td>${r.postMW.toFixed(2)}</td>
    </tr>`;
  });
  tableHtml += `</tbody></table>`;

  const blob = new Blob(['\uFEFF' + tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Quant_Simulasyon_Analizi.xls';
  a.click();
}
