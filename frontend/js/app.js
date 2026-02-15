// ===== KOTAK SARAN - FRONTEND APPLICATION =====

// API Base URL
const API_BASE = window.location.origin;

// Language translations
const translations = {
    id: {
        appTitle: '📬 Selamat Datang Di Kotak Saran Digital QM-TX!',
        tabInput: 'Input Saran',
        tabList: 'Daftar Saran',
        tabExport: 'Export',
        formTitle: '📝 Form Saran',
        labelNo: 'No',
        labelNama: 'Nama Pemberi Saran',
        labelMasalah: 'Masalah',
        labelLokasi: 'Lokasi Masalah',
        labelSaran: 'Saran Perbaikan',
        labelFoto: 'Foto Masalah',
        photoPlaceholder: 'Klik untuk pilih foto',
        photoHint: '( atau kamera )',
        btnRemoveFoto: 'Hapus Foto',
        btnKirim: 'KIRIM',
        listTitle: '📋 Daftar Saran',
        totalCount: 'Total:',
        realtimeText: 'Real-time Active',
        searchPlaceholder: '🔍 Cari saran...',
        emptyIcon: '📭',
        emptyText: 'Belum ada saran yang masuk',
        exportTitle: '📤 Export Data',
        exportDesc: 'Pilih format export yang diinginkan:',
        exportPDF: 'PDF',
        exportExcel: 'Excel',
        exportDate: 'Tanggal:',
        exportCount: 'Jumlah Data:',
        toastSuccess: '✅ Saran berhasil dikirim!',
        toastError: '❌ Gagal mengirim saran!',
        toastLoading: '⏳ Memproses...',
        loadingText: 'Loading...',
        modalClose: 'Tutup',
        noData: 'No',
        nama: 'Nama',
        masalah: 'Masalah',
        lokasi: 'Lokasi',
        saran: 'Saran',
        foto: 'Foto',
        deleteBtn: 'Hapus',
        confirmDelete: 'Yakin ingin menghapus saran ini?',
        yes: 'Ya',
        no: 'Tidak',
        welcome: 'Selamat datang',
        logout: 'Logout',
        login: 'Login'
    },
    cn: {
        appTitle: '📬 欢迎来到QM-TX数字意见箱',
        tabInput: '提交建议',
        tabList: '建议列表',
        tabExport: '导出',
        formTitle: '📝 建议表',
        labelNo: '编号',
        labelNama: '建议人姓名',
        labelMasalah: '问题',
        labelLokasi: '问题位置',
        labelSaran: '改进建议',
        labelFoto: '问题照片',
        photoPlaceholder: '点击选择照片',
        photoHint: '( 或相机 )',
        btnRemoveFoto: '删除照片',
        btnKirim: '提交',
        listTitle: '📋 建议列表',
        totalCount: '总计:',
        realtimeText: '实时活动',
        searchPlaceholder: '🔍 搜索建议...',
        emptyIcon: '📭',
        emptyText: '暂无建议',
        exportTitle: '📤 导出数据',
        exportDesc: '选择导出格式:',
        exportPDF: 'PDF',
        exportExcel: 'Excel',
        exportDate: '日期:',
        exportCount: '数据数量:',
        toastSuccess: '✅ 建议提交成功！',
        toastError: '❌ 提交建议失败！',
        toastLoading: '⏳ 处理中...',
        loadingText: '加载中...',
        modalClose: '关闭',
        noData: '编号',
        nama: '姓名',
        masalah: '问题',
        lokasi: '位置',
        saran: '建议',
        foto: '照片',
        deleteBtn: '删除',
        confirmDelete: '确定要删除此建议吗？',
        yes: '是',
        no: '否',
        welcome: '欢迎',
        logout: '退出登录',
        login: '登录'
    }
};

// Current language
let currentLanguage = 'id';

// Current data
let currentData = [];

// Current user
let currentUser = null;
let userRole = null;

// Sort configuration
let sortConfig = {
    column: null,
    direction: 'asc'
};

// ===== AUTHENTICATION =====
function getAuthToken() {
    return localStorage.getItem('authToken');
}

function getUserRole() {
    return localStorage.getItem('userRole');
}

function getUsername() {
    return localStorage.getItem('username');
}

function isLoggedIn() {
    return !!getAuthToken();
}

function isAdministrator() {
    return getUserRole() === 'Administrator';
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

async function verifyAuth() {
    const token = getAuthToken();
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const result = await response.json();
        
        if (!result.success) {
            logout();
            return false;
        }
        
        currentUser = result.user;
        userRole = result.user.role;
        return true;
    } catch (error) {
        console.error('Auth verification error:', error);
        logout();
        return false;
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    showLoading(true);
    try {
        // Verify authentication first
        const isAuth = await verifyAuth();
        if (!isAuth) return;
        
        // Apply role-based access
        applyRoleAccess();
        
        // Update user info in UI
        updateUserInfo();
        
        // Load initial data
        await loadData();
        
        // Start real-time updates (every 3 seconds)
        startRealTimeUpdates();
        
        // Update datetime every second
        updateDateTime();
        setInterval(updateDateTime, 1000);
        
        // Setup form submission
        setupFormSubmission();
        
        // Setup export info
        updateExportInfo();
        
        console.log('🚀 Aplikasi Kotak Saran initialized');
        console.log('👤 User:', getUsername(), '| Role:', userRole);
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('❌ Gagal menginisialisasi aplikasi', 'error');
    } finally {
        showLoading(false);
    }
}

// Apply role-based access control
function applyRoleAccess() {
    const tabList = document.querySelector('[data-tab="list"]');
    const tabExport = document.querySelector('[data-tab="export"]');
    const userInfo = document.getElementById('user-info');
    
    if (userRole === 'Administrator') {
        // Administrator can see all tabs
        if (tabList) tabList.style.display = 'inline-flex';
        if (tabExport) tabExport.style.display = 'inline-flex';
        
        // Show Aksi column header for Administrator
        const tableHeader = document.querySelector('.data-table thead tr');
        if (tableHeader && tableHeader.children.length === 6) {
            // Add Aksi column if not exists
            const aksiHeader = document.createElement('th');
            aksiHeader.textContent = 'Aksi';
            tableHeader.appendChild(aksiHeader);
        }
    } else {
        // Admin can only see Input tab
        if (tabList) tabList.style.display = 'none';
        if (tabExport) tabExport.style.display = 'none';
        
        // Remove Aksi column header for Admin
        const tableHeader = document.querySelector('.data-table thead tr');
        if (tableHeader && tableHeader.children.length === 7) {
            tableHeader.removeChild(tableHeader.lastChild);
        }
    }
}

// Update user info in header
function updateUserInfo() {
    const userInfoContainer = document.getElementById('user-info');
    const username = getUsername();
    const role = getUserRole();
    const t = translations[currentLanguage];
    
    if (userInfoContainer) {
        userInfoContainer.innerHTML = `
            <span>${t.welcome}, <strong>${username}</strong> (${role})</span>
            <button class="btn btn-logout" onclick="logout()">🚪 ${t.logout}</button>
        `;
    }
}

// ===== LANGUAGE TOGGLE =====
function toggleLanguage() {
    currentLanguage = currentLanguage === 'id' ? 'cn' : 'id';
    updateLanguageUI();
    
    // Save preference
    localStorage.setItem('preferredLanguage', currentLanguage);
}

function updateLanguageUI() {
    const t = translations[currentLanguage];
    
    // Update static texts
    document.getElementById('app-title').textContent = t.appTitle;
    document.getElementById('language-text').textContent = 'IDN/CHN';
    document.getElementById('language-icon').textContent = currentLanguage === 'id' ? '🇮🇩' : '🇨🇳';
    document.getElementById('tab-input').textContent = t.tabInput;
    document.getElementById('tab-list').textContent = t.tabList;
    document.getElementById('tab-export').textContent = t.tabExport;
    document.getElementById('form-title').textContent = t.formTitle;
    document.getElementById('label-no').textContent = t.labelNo;
    document.getElementById('label-nama').textContent = t.labelNama;
    document.getElementById('label-masalah').textContent = t.labelMasalah;
    document.getElementById('label-lokasi').textContent = t.labelLokasi;
    document.getElementById('label-saran').textContent = t.labelSaran;
    document.getElementById('label-foto').textContent = t.labelFoto;
    document.getElementById('photo-placeholder-text').textContent = t.photoPlaceholder;
    document.querySelector('.photo-hint').textContent = t.photoHint;
    document.getElementById('btn-remove-foto').textContent = t.btnRemoveFoto;
    document.getElementById('btn-kirim').textContent = t.btnKirim;
    document.getElementById('list-title').textContent = t.listTitle;
    document.getElementById('realtime-text').textContent = t.realtimeText;
    document.getElementById('search-input').placeholder = t.searchPlaceholder;
    document.getElementById('empty-text').textContent = t.emptyText;
    document.getElementById('export-title').textContent = t.exportTitle;
    document.getElementById('export-desc').textContent = t.exportDesc;
    document.getElementById('loading-text').textContent = t.loadingText;
    
    // Update user info
    updateUserInfo();
    
    // Update table headers
    const headers = document.querySelectorAll('.data-table th');
    if (headers.length >= 6) {
        headers[0].textContent = t.noData + ' ↕';
        headers[1].textContent = t.nama + ' ↕';
        headers[2].textContent = t.masalah + ' ↕';
        headers[3].textContent = t.lokasi + ' ↕';
        headers[4].textContent = t.saran + ' ↕';
        headers[5].textContent = t.foto;
    }
    
    // Update export buttons
    const pdfBtn = document.querySelector('.btn-export-pdf');
    const excelBtn = document.querySelector('.btn-export-excel');
    if (pdfBtn) pdfBtn.innerHTML = `📄 ${t.exportPDF}`;
    if (excelBtn) excelBtn.innerHTML = `📊 ${t.exportExcel}`;
    
    // Re-render table with new language
    renderTable(currentData);
}

// Load preferred language
const savedLanguage = localStorage.getItem('preferredLanguage');
if (savedLanguage) {
    currentLanguage = savedLanguage;
}

// ===== REAL-TIME CLOCK =====
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    
    let formattedDate;
    if (currentLanguage === 'id') {
        formattedDate = now.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } else {
        formattedDate = now.toLocaleDateString('zh-CN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }
    
    document.getElementById('current-datetime').textContent = formattedDate;
}

// ===== TAB NAVIGATION =====
function switchTab(tabName) {
    // Check role-based access
    if ((tabName === 'list' || tabName === 'export') && userRole !== 'Administrator') {
        showToast('❌ Akses ditolak. Hanya Administrator yang dapat mengakses fitur ini.', 'error');
        return;
    }
    
    // Update nav tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`tab-${tabName}-section`).classList.add('active');
    
    // If switching to list tab, refresh data
    if (tabName === 'list') {
        loadData();
    }
}

// ===== DATA LOADING =====
let realTimeInterval = null;

function startRealTimeUpdates() {
    if (realTimeInterval) {
        clearInterval(realTimeInterval);
    }
    
    // Update every 3 seconds for real-time feel
    realTimeInterval = setInterval(() => {
        loadData();
    }, 3000);
}

async function loadData() {
    try {
        const response = await fetch(`${API_BASE}/api/saran`);
        const result = await response.json();
        
        if (result.success) {
            currentData = result.data;
            renderTable(currentData);
            updateExportInfo();
        }
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

function renderTable(data) {
    const tbody = document.getElementById('dataTableBody');
    const emptyState = document.getElementById('empty-state');
    const table = document.getElementById('dataTable');
    const t = translations[currentLanguage];
    
    if (data.length === 0) {
        table.style.display = 'none';
        emptyState.style.display = 'block';
        document.getElementById('total-count').textContent = `${t.totalCount} 0`;
        return;
    }
    
    table.style.display = 'table';
    emptyState.style.display = 'none';
    document.getElementById('total-count').textContent = `${t.totalCount} ${data.length}`;
    
    // Update table header based on role
    const tableHeader = document.querySelector('.data-table thead tr');
    if (tableHeader) {
        if (isAdministrator() && tableHeader.children.length === 6) {
            // Add Aksi column for Administrator
            const aksiHeader = document.createElement('th');
            aksiHeader.textContent = 'Aksi';
            tableHeader.appendChild(aksiHeader);
        } else if (!isAdministrator() && tableHeader.children.length === 7) {
            // Remove Aksi column for Admin
            tableHeader.removeChild(tableHeader.lastChild);
        }
    }
    
    tbody.innerHTML = data.map((item, index) => {
        let row = `
            <td><strong>${item.row_num || index + 1}</strong></td>
            <td>${escapeHtml(item.nama_pemberi_saran)}</td>
            <td>${escapeHtml(item.masalah)}</td>
            <td>${escapeHtml(item.lokasi_masalah)}</td>
            <td>${escapeHtml(item.saran_perbaikan)}</td>
            <td>
                ${item.foto ? `
                    <button class="btn btn-view-photo" 
                            onclick="viewPhoto('${API_BASE}${item.foto}')"
                            style="padding: 6px 12px; font-size: 0.8rem;">
                        📷 ${t.foto}
                    </button>
                ` : '-'}
            </td>
        `;
        
        // Add delete button for Administrator
        if (isAdministrator()) {
            row += `
                <td>
                    <button class="btn btn-delete" 
                            onclick="deleteSaran(${item.id})"
                            style="padding: 6px 12px; font-size: 0.8rem; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        🗑️ ${t.deleteBtn}
                    </button>
                </td>
            `;
        }
        
        return `<tr>${row}</tr>`;
    }).join('');
}

// Delete suggestion (Administrator only)
async function deleteSaran(id) {
    const t = translations[currentLanguage];
    
    if (!confirm(t.confirmDelete)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/saran/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('✅ Saran berhasil dihapus', 'success');
            await loadData();
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showToast('❌ Gagal menghapus saran: ' + error.message, 'error');
    }
}

// XSS prevention
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== SORTING =====
function sortTable(columnIndex) {
    const columns = ['no', 'nama_pemberi_saran', 'masalah', 'lokasi_masalah', 'saran_perbaikan'];
    
    // Toggle direction if same column
    if (sortConfig.column === columns[columnIndex]) {
        sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } else {
        sortConfig.column = columns[columnIndex];
        sortConfig.direction = 'asc';
    }
    
    // Sort data
    currentData.sort((a, b) => {
        const aVal = a[sortConfig.column] || '';
        const bVal = b[sortConfig.column] || '';
        
        if (sortConfig.direction === 'asc') {
            return aVal.localeCompare(bVal, undefined, { numeric: true });
        } else {
            return bVal.localeCompare(aVal, undefined, { numeric: true });
        }
    });
    
    // Re-render
    renderTable(currentData);
}

// ===== FILTERING =====
function filterData() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    
    const filteredData = currentData.filter(item => {
        return (
            (item.no && item.no.toString().includes(searchTerm)) ||
            (item.nama_pemberi_saran && item.nama_pemberi_saran.toLowerCase().includes(searchTerm)) ||
            (item.masalah && item.masalah.toLowerCase().includes(searchTerm)) ||
            (item.lokasi_masalah && item.lokasi_masalah.toLowerCase().includes(searchTerm)) ||
            (item.saran_perbaikan && item.saran_perbaikan.toLowerCase().includes(searchTerm))
        );
    });
    
    renderTable(filteredData);
}

// ===== FORM SUBMISSION =====
async function setupFormSubmission() {
    const form = document.getElementById('saranForm');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('btn-submit');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '⏳ ' + translations[currentLanguage].toastLoading;
        
        showToast(translations[currentLanguage].toastLoading, 'info');
        
        try {
            const formData = new FormData(form);
            
            // Add auth token if logged in
            const headers = {};
            const token = getAuthToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            
            const response = await fetch(`${API_BASE}/api/saran`, {
                method: 'POST',
                headers: headers,
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast(translations[currentLanguage].toastSuccess, 'success');
                
                // Reset form
                form.reset();
                removePhoto();
                
                // Refresh data
                await loadData();
                
                // If Admin, show notification. If Administrator, switch to list
                if (isAdministrator()) {
                    switchTab('list');
                } else {
                    showToast('📝 Saran telah disimpan. Silakan mengisi saran berikutnya.', 'info');
                }
            } else {
                throw new Error(result.error || 'Unknown error');
            }
        } catch (error) {
            console.error('Submit error:', error);
            showToast(translations[currentLanguage].toastError + ': ' + error.message, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

// ===== PHOTO UPLOAD =====
function previewPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('photoPreview');
        const placeholder = document.querySelector('.photo-placeholder');
        const removeBtn = document.getElementById('removePhotoBtn');
        
        preview.src = e.target.result;
        preview.style.display = 'block';
        placeholder.style.display = 'none';
        removeBtn.style.display = 'inline-block';
    };
    reader.readAsDataURL(file);
}

function removePhoto() {
    const fileInput = document.getElementById('foto');
    const preview = document.getElementById('photoPreview');
    const placeholder = document.querySelector('.photo-placeholder');
    const removeBtn = document.getElementById('removePhotoBtn');
    
    fileInput.value = '';
    preview.src = '';
    preview.style.display = 'none';
    placeholder.style.display = 'flex';
    removeBtn.style.display = 'none';
}

// ===== PHOTO MODAL =====
function viewPhoto(photoUrl) {
    const modal = document.getElementById('photoModal');
    const modalImg = document.getElementById('modalImage');
    
    modal.style.display = 'block';
    modalImg.src = photoUrl;
}

function closePhotoModal() {
    document.getElementById('photoModal').style.display = 'none';
}

// Close modal on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closePhotoModal();
    }
});

// ===== EXPORT FUNCTIONS =====
function updateExportInfo() {
    const t = translations[currentLanguage];
    const now = new Date();
    
    let dateStr;
    if (currentLanguage === 'id') {
        dateStr = now.toLocaleDateString('id-ID');
    } else {
        dateStr = now.toLocaleDateString('zh-CN');
    }
    
    document.getElementById('export-date').textContent = `${t.exportDate} ${dateStr}`;
    document.getElementById('export-count').textContent = `${t.exportCount} ${currentData.length}`;
}

function exportPDF() {
    // Check role
    if (!isAdministrator()) {
        showToast('❌ Akses ditolak. Hanya Administrator yang dapat mengekspor data.', 'error');
        return;
    }

    const t = translations[currentLanguage];
    const { jsPDF } = window.jspdf;

    if (currentData.length === 0) {
        showToast('❌ Tidak ada data untuk di-export', 'error');
        return;
    }

    showToast('⏳ Membuat PDF...', 'info');

    // Create PDF with portrait orientation
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // Title based on language
    doc.setFontSize(16);
    const pdfTitle = currentLanguage === 'cn' ? 'KOTAK SARAN QM-TX! (数字意见箱)' : 'KOTAK SARAN QM-TX!';
    doc.text(pdfTitle, 105, 15, { align: 'center' });

    // Date based on language
    doc.setFontSize(10);
    const now = new Date();
    let dateStr;
    if (currentLanguage === 'id') {
        dateStr = now.toLocaleDateString('id-ID');
    } else {
        dateStr = now.toLocaleDateString('zh-CN');
    }
    doc.text(`${t.exportDate} ${dateStr}`, 14, 22);
    doc.text(`${t.exportCount} ${currentData.length}`, 14, 28);

    // Column headers based on language
    const pdfHeaders = currentLanguage === 'cn' ? [
        '编号',
        '建议人姓名',
        '问题',
        '问题位置',
        '改进建议',
        '照片'
    ] : [
        'No',
        'Nama Pemberi Saran',
        'Masalah',
        'Lokasi Masalah',
        'Saran Perbaikan',
        'Foto'
    ];

    // Build table body with placeholder for images
    const tableBody = currentData.map((item, index) => {
        return [
            item.row_num || index + 1,
            item.nama_pemberi_saran,
            item.masalah,
            item.lokasi_masalah,
            item.saran_perbaikan,
            { 
                content: item.foto ? 'img' : '-',
                fotoPath: item.foto,
                rowId: item.id
            }
        ];
    });

    // Generate table with images in cells
    doc.autoTable({
        head: [pdfHeaders],
        body: tableBody,
        startY: 35,
        styles: {
            fontSize: 9,
            cellPadding: 2,
            valign: 'middle',
            halign: 'center'
        },
        headStyles: {
            fillColor: [37, 99, 235],
            textColor: 255,
            fontSize: 9,
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252]
        },
        columnStyles: {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: 20 },
            2: { cellWidth: 28 },
            3: { cellWidth: 20 },
            4: { cellWidth: 28 },
            5: { cellWidth: 22, halign: 'center', valign: 'middle' }
        },
        didParseCell: function(data) {
            // Mark the foto column for processing
            if (data.column.index === 5 && data.section === 'body' && data.cell.raw && typeof data.cell.raw === 'object' && data.cell.raw.content === 'img') {
                data.cell.raw._ready = false;
            }
        },
        didDrawCell: function(data) {
            // Add image to foto column
            if (data.column.index === 5 && data.section === 'body') {
                const cellData = data.cell.raw;
                if (cellData && cellData.fotoPath) {
                    const cellWidth = data.cell.width;
                    const cellHeight = data.cell.height;
                    
                    // Fetch and add image
                    fetch(API_BASE + cellData.fotoPath)
                        .then(res => res.blob())
                        .then(blob => {
                            return new Promise(resolve => {
                                const reader = new FileReader();
                                reader.onload = () => resolve(reader.result);
                                reader.readAsDataURL(blob);
                            });
                        })
                        .then(imgData => {
                            try {
                                // Get original image dimensions
                                const imgProps = doc.getImageProperties(imgData);
                                let imgWidth = imgProps.width;
                                let imgHeight = imgProps.height;
                                
                                // Use most of the cell space while maintaining aspect ratio
                                const maxWidth = cellWidth - 2;
                                const maxHeight = cellHeight - 2;
                                
                                // Calculate scale to fit within cell
                                const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
                                imgWidth = imgWidth * scale;
                                imgHeight = imgHeight * scale;
                                // Center in cell
                                const x = data.cell.x + (cellWidth - imgWidth) / 2;
                                const y = data.cell.y + (cellHeight - imgHeight) / 2;
                                
                                doc.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
                            } catch(e) {
                                console.log('Error adding image:', e.message);
                            }
                        })
                        .catch(err => {
                            console.log('Error loading image:', err);
                        });
                }
            }
        }
    });

    // Save PDF
    setTimeout(() => {
        doc.save(`kotak-saran-${dateStr.replace(/\//g, '-')}.pdf`);
        showToast('✅ PDF berhasil di-export!', 'success');
    }, 500);
}



async function exportExcel() {
    // Check role
    if (!isAdministrator()) {
        showToast('❌ Akses ditolak. Hanya Administrator yang dapat mengekspor data.', 'error');
        return;
    }
    
    const t = translations[currentLanguage];
    
    if (currentData.length === 0) {
        showToast('❌ Tidak ada data untuk di-export', 'error');
        return;
    }
    
    showToast('⏳ Membuat Excel dengan gambar...', 'info');
    
    // Create workbook with ExcelJS
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Kotak Saran QM-TX';
    workbook.created = new Date();
    
    const worksheet = workbook.addWorksheet('Kotak Saran', {
        properties: {
            tabColor: { argb: '2563EB' }
        }
    });
    
    // Set column widths (proportional to table appearance)
    worksheet.columns = [
        { key: 'no', width: 8 },
        { key: 'nama', width: 20 },
        { key: 'masalah', width: 25 },
        { key: 'lokasi', width: 20 },
        { key: 'saran', width: 25 },
        { key: 'foto', width: 18 }
    ];
    
    // Get translations for current language
    const translationsData = translations[currentLanguage];
    
    // Add title row based on language
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    // Title changes based on language
    titleCell.value = currentLanguage === 'cn' ? 'KOTAK SARAN QM-TX! (数字意见箱)' : 'KOTAK SARAN QM-TX!';
    titleCell.font = { size: 16, bold: true, color: { argb: '1F2937' } };
    titleCell.alignment = { horizontal: 'center' };
    
    // Add date row
    const now = new Date();
    let dateStr;
    if (currentLanguage === 'id') {
        dateStr = now.toLocaleDateString('id-ID');
    } else {
        dateStr = now.toLocaleDateString('zh-CN');
    }
    
    worksheet.mergeCells('A2:F2');
    const dateCell = worksheet.getCell('A2');
    dateCell.value = `${translationsData.exportDate} ${dateStr} | ${translationsData.exportCount} ${currentData.length}`;
    dateCell.font = { size: 10, color: { argb: '6B7280' } };
    dateCell.alignment = { horizontal: 'center' };
    
    // Add header row (row 3) - Column headers based on current language
    const headerRow = worksheet.getRow(3);
    headerRow.values = currentLanguage === 'cn' ? [
        '编号',
        '建议人姓名',
        '问题',
        '问题位置',
        '改进建议',
        '照片'
    ] : [
        'No',
        'Nama Pemberi Saran',
        'Masalah',
        'Lokasi Masalah',
        'Saran Perbaikan',
        'Foto'
    ];
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '2563EB' }
    };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.height = 25;
    
    // Add borders to header
    headerRow.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = {
            top: { style: 'medium' },
            left: { style: 'medium' },
            bottom: { style: 'medium' },
            right: { style: 'medium' }
        };
    });
    
    // Image configuration for 1:1 ratio
    const IMAGE_SIZE = 80; // pixels for 1:1 ratio
    
    // First, add all data rows without images
    for (let i = 0; i < currentData.length; i++) {
        const item = currentData[i];
        
        // Add data row first (row 4 onwards)
        const dataRow = worksheet.addRow({
            no: item.row_num || i + 1,
            nama: item.nama_pemberi_saran,
            masalah: item.masalah,
            lokasi: item.lokasi_masalah,
            saran: item.saran_perbaikan,
            foto: item.foto ? '' : '-'
        });
        
        // Set default row height
        dataRow.height = 60;
        
        // Style cells
        dataRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
            
            if (colNumber === 1) { // No column
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
            } else if (colNumber === 6) { // Foto column
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
            } else {
                cell.alignment = { vertical: 'middle', wrapText: true };
            }
        });
    }
    
    // Now add images after all rows are created
    // This ensures correct row positioning
    for (let i = 0; i < currentData.length; i++) {
        const item = currentData[i];
        const dataRowIndex = i + 4; // Row 4 is first data row (rows 1-3 are title, date, header)
        
        if (item.foto) {
            try {
                const response = await fetch(API_BASE + item.foto);
                const blob = await response.blob();
                const base64 = await blobToBase64(blob);
                
                // Get image dimensions
                const imgDimensions = await getImageDimensions(base64);
                
                // Calculate 1:1 ratio scaling
                const maxSize = IMAGE_SIZE;
                let imgWidth = imgDimensions.width;
                let imgHeight = imgDimensions.height;
                
                // Scale to 1:1 ratio
                const scale = Math.min(maxSize / imgWidth, maxSize / imgHeight);
                imgWidth = Math.round(imgWidth * scale);
                imgHeight = Math.round(imgHeight * scale);
                
                // Adjust row height to fit image
                const rowHeight = Math.max(60, imgHeight / 0.75); // Convert to Excel row height units
                worksheet.getRow(dataRowIndex).height = rowHeight;
                
                // Add image to worksheet - positioned in column F (index 5)
                const imageId = workbook.addImage({
                    base64: base64,
                    extension: 'jpeg'
                });
                
                worksheet.addImage(imageId, {
                    tl: { col: 5, row: dataRowIndex - 1 },
                    br: { col: 6, row: dataRowIndex },
                    editAs: 'oneCell'
                });
                
            } catch (err) {
                console.error('Error loading image:', err);
                worksheet.getCell(`F${dataRowIndex}`).value = '-';
            }
        }
    }
    
    // Generate and download file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `kotak-saran-${dateStr.replace(/\//g, '-')}.xlsx`;
    link.click();
    URL.revokeObjectURL(link.href);
    
    showToast('✅ Excel berhasil di-export dengan gambar!', 'success');
}

// Helper function to get image dimensions
function getImageDimensions(base64) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = function() {
            resolve({ width: this.width, height: this.height });
        };
        img.src = base64;
    });
}

// Helper function to convert blob to base64
function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toast.className = 'toast ' + type;
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== LOADING OVERLAY =====
function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.add('show');
    } else {
        loading.classList.remove('show');
    }
}

// ===== UTILITY FUNCTIONS =====

// Check if running on mobile
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.innerWidth < 768);
}

// Add mobile-specific optimizations
if (isMobile()) {
    document.body.classList.add('mobile-device');
    console.log('📱 Mobile device detected');
}

