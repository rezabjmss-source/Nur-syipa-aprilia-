// --- KONFIGURASI ---
// Menggunakan data.json lokal karena Google Sheets belum siap
const SCRIPT_URL = 'data.json';

// Elemen DOM
const studentGrid = document.getElementById('student-grid');
const loaderGrid = document.getElementById('loader-grid');
const errorState = document.getElementById('error-state');
const errorMessage = document.getElementById('error-message');
const emptyState = document.getElementById('empty-state');
const totalStudentsEl = document.getElementById('total-students');
const statsContainer = document.getElementById('stats-container');
const searchInput = document.getElementById('searchInput');

let studentsData = [];

// Inisialisasi Aplikasi
document.addEventListener('DOMContentLoaded', () => {
    generateSkeletons();
    
    fetchData();

    // Event listener untuk pencarian
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterStudents(searchTerm);
    });
});

// Fungsi untuk membuat efek loading skeleton
function generateSkeletons(count = 8) {
    loaderGrid.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'glass-card rounded-2xl overflow-hidden shadow-sm flex flex-col p-5';
        skeleton.innerHTML = `
            <div class="flex items-center gap-4 mb-4">
                <div class="w-16 h-16 rounded-full shimmer"></div>
                <div class="flex-1 space-y-2">
                    <div class="h-4 bg-slate-200 shimmer rounded w-3/4"></div>
                    <div class="h-3 bg-slate-200 shimmer rounded w-1/2"></div>
                </div>
            </div>
            <div class="space-y-2 mt-2">
                <div class="h-3 bg-slate-200 shimmer rounded w-full"></div>
                <div class="h-3 bg-slate-200 shimmer rounded w-5/6"></div>
            </div>
        `;
        loaderGrid.appendChild(skeleton);
    }
}

// Mengambil data dari API Apps Script atau local JSON
async function fetchData() {
    hideError();
    hideEmptyState();
    studentGrid.classList.add('opacity-0');
    loaderGrid.classList.remove('hidden');

    try {
        const response = await fetch(SCRIPT_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data && data.status === 'success') {
            studentsData = data.data;
            if (studentsData.length === 0) {
                showEmptyState();
            } else {
                renderStudents(studentsData);
                updateStats(studentsData.length);
            }
        } else {
            throw new Error('Format data tidak sesuai atau terjadi kesalahan di server.');
        }
        
    } catch (error) {
        console.error('Fetch error:', error);
        
        // Fallback data jika fetch gagal (misal karena CORS policy saat buka file lokal di Chrome)
        studentsData = [
            {
                "Nama": "Bu Herliana",
                "Jabatan": "Wali Kelas",
                "Bio": "Membimbing dan mendampingi siswa-siswi kelas dengan penuh dedikasi.",
                "URL Foto": "Bu HERLIANA.jpeg"
            },
            {
                "Nama": "RAISA",
                "Jabatan": "Ketua Kelas",
                "Bio": "Pemimpin kelas yang bertanggung jawab dan siap membantu teman-teman.",
                "URL Foto": "RAISA.jpeg"
            },
            {
                "Nama": "NUR SYIPA APRILIA",
                "Jabatan": "Wakil Ketua",
                "Bio": "Mendukung ketua kelas dan memastikan semua program kelas berjalan lancar.",
                "URL Foto": "SYIPA.jpeg"
            },
            {
                "Nama": "MAHDIYAH",
                "Jabatan": "Sekretaris",
                "Bio": "Mengurus pencatatan absensi, agenda, dan administrasi kelas.",
                "URL Foto": "MAHDIYAH.jpeg"
            }
        ];
        
        renderStudents(studentsData);
        updateStats(studentsData.length);
        
        // showError('Gagal memuat data. Periksa koneksi internet Anda atau pastikan URL Apps Script benar (harus mendukung CORS/metode GET).');
    } finally {
        loaderGrid.classList.add('hidden');
    }
}

// Menampilkan data siswa ke dalam grid
function renderStudents(data) {
    studentGrid.innerHTML = '';
    
    if(data.length === 0) {
        studentGrid.classList.add('hidden');
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    studentGrid.classList.remove('hidden');
    
    data.forEach((student, index) => {
        // Fallback untuk foto jika kosong atau tidak valid
        const photoUrl = student['URL Foto'] || `https://ui-avatars.com/api/?name=${encodeURIComponent(student['Nama'])}&background=0ea5e9&color=fff&size=128`;
        const nama = student['Nama'] || 'Tanpa Nama';
        const jabatan = student['Jabatan'] || 'Siswa';
        const bio = student['Bio'] || '-';

        const card = document.createElement('div');
        // Tambahkan efek animasi berurutan (stagger)
        card.style.animationDelay = `${index * 50}ms`;
        card.className = 'glass-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-fade-in-up group flex flex-col h-full border-rose-100';
        
        card.innerHTML = `
            <div class="p-6 flex flex-col flex-grow relative">
                <!-- Dekorasi latar belakang kartu -->
                <div class="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-300"></div>
                
                <div class="flex items-start gap-4 mb-4">
                    <div class="relative">
                        <!-- Dekorasi bunga mawar di sekitar bingkai -->
                        <div class="absolute -top-2 -left-2 text-rose-500 text-xl z-20 drop-shadow-md rotate-[-15deg] group-hover:rotate-[-25deg] transition-transform duration-300">🌹</div>
                        <div class="absolute -bottom-2 -right-2 text-rose-500 text-xl z-20 drop-shadow-md rotate-[15deg] group-hover:rotate-[25deg] transition-transform duration-300">🌹</div>
                        
                        <img src="${photoUrl}" alt="${nama}" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(nama)}&background=881337&color=fff'" class="w-16 h-16 rounded-full object-cover border-[3px] border-rose-300 shadow-md z-10 relative bg-rose-50">
                    </div>
                    <div class="pt-1 flex-1">
                        <h3 class="text-lg font-bold text-slate-800 leading-tight group-hover:text-rose-700 transition-colors line-clamp-1" title="${nama}">${nama}</h3>
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold mt-1">
                            ${jabatan}
                        </span>
                    </div>
                </div>
                
                <div class="mt-2 text-slate-600 text-sm leading-relaxed flex-grow">
                    <p class="line-clamp-3" title="${bio}">"${bio}"</p>
                </div>
                
                <div class="mt-5 pt-4 border-t border-rose-100 flex justify-between items-center text-xs text-rose-400">
                    <span>${jabatan}</span>
                    <button class="text-rose-600 hover:text-rose-800 font-medium transition-colors">
                        Lihat Profil
                    </button>
                </div>
            </div>
        `;
        
        studentGrid.appendChild(card);
    });
    
    // Tampilkan grid setelah dirender
    setTimeout(() => {
        studentGrid.classList.remove('opacity-0');
    }, 50);
}

// Fungsi Pencarian/Filter
function filterStudents(searchTerm) {
    if(!studentsData || studentsData.length === 0) return;
    
    const filteredData = studentsData.filter(student => {
        const namaMatch = (student['Nama'] || '').toLowerCase().includes(searchTerm);
        const jabatanMatch = (student['Jabatan'] || '').toLowerCase().includes(searchTerm);
        return namaMatch || jabatanMatch;
    });
    
    renderStudents(filteredData);
}

// Update UI Statistik
function updateStats(count) {
    totalStudentsEl.textContent = count;
    statsContainer.classList.remove('hidden');
}

// Utilities untuk Error & Empty State
function showError(msg) {
    errorMessage.textContent = msg;
    errorState.classList.remove('hidden');
    studentGrid.classList.add('hidden');
}

function hideError() {
    errorState.classList.add('hidden');
}

function showEmptyState() {
    emptyState.classList.remove('hidden');
}

function hideEmptyState() {
    emptyState.classList.add('hidden');
}
