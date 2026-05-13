/**
 * PETUNJUK PENGGUNAAN:
 * 1. Buka Google Spreadsheet baru.
 * 2. Buat kolom di baris pertama (Header) secara berurutan: Nama, Jabatan, Bio, URL Foto
 * 3. Isi data pada baris kedua dan seterusnya.
 * 4. Klik menu: Ekstensi > Apps Script.
 * 5. Hapus semua kode bawaan (function myFunction() {}), lalu paste semua kode di bawah ini.
 * 6. Klik tombol "Simpan" (ikon disket).
 * 7. Klik menu "Terapkan" (Deploy) > "Deployment baru".
 * 8. Pilih jenis: "Aplikasi Web" (Web App).
 * 9. Deskripsi: (Isi bebas, misalnya "API Siswa V1").
 * 10. Jalankan sebagai: "Saya" (akun email Anda).
 * 11. Siapa yang memiliki akses: "Siapa saja" (Anyone).
 * 12. Klik "Terapkan" (Deploy).
 * 13. Akan muncul peringatan otorisasi, klik "Beri Akses" (Authorize access).
 * 14. Jika muncul peringatan keamanan, klik "Lanjutan" (Advanced) > "Buka [Nama Project] (tidak aman)".
 * 15. Izinkan (Allow).
 * 16. Salin "URL Aplikasi Web" (Web App URL) yang diberikan.
 * 17. Buka file "app.js" di folder proyek Anda, lalu ganti nilai SCRIPT_URL dengan URL yang disalin tersebut.
 */

const SHEET_NAME = 'Sheet1'; // Ganti jika nama sheet di bawah (tab) bukan Sheet1

// Fungsi doGet dipanggil saat ada HTTP GET request ke URL Web App
function doGet(e) {
  try {
    const data = getSheetData();
    
    // Format response JSON dengan Header CORS
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        data: data
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Tangkap error jika ada kesalahan
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Fungsi untuk mengambil dan memformat data dari Spreadsheet
function getSheetData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    throw new Error(`Sheet dengan nama "${SHEET_NAME}" tidak ditemukan.`);
  }
  
  // Ambil semua data pada sheet (termasuk header)
  const rows = sheet.getDataRange().getValues();
  
  if (rows.length <= 1) {
    return []; // Sheet kosong atau hanya ada header
  }
  
  const headers = rows[0];
  const dataRows = rows.slice(1);
  const result = [];
  
  // Looping data baris dan jadikan Object/JSON
  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const rowData = {};
    
    // Abaikan baris kosong (misal kolom pertama/Nama kosong)
    if (!row[0] || row[0].toString().trim() === '') {
      continue; 
    }
    
    for (let j = 0; j < headers.length; j++) {
      const headerName = headers[j].toString().trim();
      rowData[headerName] = row[j];
    }
    result.push(rowData);
  }
  
  return result;
}

// Fungsi tambahan untuk menangani OPTIONS preflight requests (CORS)
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT);
}
