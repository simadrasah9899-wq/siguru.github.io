/**
 * SIGURU AI - Generator Perangkat Pembelajaran
 * Backend Server: Google Apps Script
 * SIAP DEPLOY (READY TO DEPLOY)
 */

// ==========================================
// KONFIGURASI APLIKASI
// ==========================================
// (OPSIONAL) Masukkan ID Spreadsheet untuk mencatat riwayat penggunaan guru.
// Jika dikosongkan (''), aplikasi tetap berjalan normal tanpa mencatat riwayat.
const SPREADSHEET_ID = ''; 

// ==========================================
// 1. ROUTING WEB APP (Membangun Antarmuka)
// ==========================================

/**
 * Fungsi doGet dipanggil secara otomatis saat URL Web App diakses.
 * Berfungsi untuk merender file HTML ke layar pengguna.
 */
function doGet(e) {
  // Pastikan nama file sesuai dengan nama file HTML Anda (biasanya 'index' atau 'Index')
  var template = HtmlService.createTemplateFromFile('index');
  
  return template.evaluate()
    .setTitle('SIGURU AI - Generator Perangkat')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no') // PWA/Mobile Friendly
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL) // Mengizinkan embed (jika diperlukan)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
}

// ==========================================
// 2. FUNGSI DATABASE (Google Spreadsheet Log)
// ==========================================

/**
 * Menyimpan data riwayat pembuatan perangkat ke Google Spreadsheet (Jika ID diisi).
 * Dipanggil dari Frontend secara asinkron menggunakan google.script.run
 * 
 * @param {Object} dataObj - Objek data yang dikirim dari form Frontend
 */
function saveHistoryToSheet(dataObj) {
  // Batalkan jika SPREADSHEET_ID tidak diisi
  if (!SPREADSHEET_ID || SPREADSHEET_ID.trim() === '') {
    return { success: true, message: "Penyimpanan dilewati (Tidak ada ID Sheet)." };
  }

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName("Riwayat_Aktivitas");
    
    // Jika sheet belum ada, buat baru dan berikan header
    if (!sheet) {
      sheet = ss.insertSheet("Riwayat_Aktivitas");
      sheet.appendRow([
        "Waktu Eksekusi", "Nama Guru", "Sekolah", "Mata Pelajaran", 
        "Fase/Kelas", "Kurikulum", "Materi/Topik", "Model Pembelajaran"
      ]);
      // Styling Header
      sheet.getRange("A1:H1").setFontWeight("bold").setBackground("#4f46e5").setFontColor("white");
      sheet.setFrozenRows(1);
    }
    
    // Simpan data riwayat
    sheet.appendRow([
      new Date(), 
      dataObj.guru, 
      dataObj.sekolah, 
      dataObj.mapel, 
      `${dataObj.fase} / ${dataObj.kelas}`, 
      dataObj.kurikulum, 
      dataObj.materi,
      dataObj.model
    ]);
    
    return { success: true, message: "Aktivitas berhasil diarsipkan." };
  } catch (error) {
    // Tangkap error agar tidak membuat aplikasi crash
    Logger.log(error);
    return { success: false, message: error.toString() };
  }
}