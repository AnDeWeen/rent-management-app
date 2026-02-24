document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const rentForm = document.getElementById('rent-form');
    const tableBody = document.getElementById('rent-table-body');
    const totalAmountSpan = document.getElementById('total-amount');
    const backupBtn = document.getElementById('backup-btn');
    const importCsvBtn = document.getElementById('import-csv-btn');
    const csvFileInput = document.getElementById('csv-file-input');
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    const saveBtn = document.getElementById('save-btn');
    const sortSelect = document.getElementById('sort-select');
    const searchInput = document.getElementById('search-input');
    const toast = document.getElementById('toast');

    // Offline Icons
    const ICONS = {
        moon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
        sun: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
        plus: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
        check: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
        xmark: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
        pen: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>`,
        trash: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
        circleCheck: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
        folderOpen: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>`
    };

    // STORAGE UPGRADE: IndexedDB initialization
    const DB_NAME = 'RentTrackDB';
    const DB_VERSION = 1;
    let db;

    function initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = (event) => {
                console.error("IndexedDB error:", event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                db = event.target.result;
                resolve(db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('Tenants')) {
                    db.createObjectStore('Tenants', { keyPath: 'id' });
                }
            };
        });
    }

    // IndexedDB CRUD Wrappers
    function addTenant(tenant) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['Tenants'], 'readwrite');
            const store = transaction.objectStore('Tenants');
            const request = store.add(tenant);
            request.onsuccess = () => resolve();
            request.onerror = (e) => reject(e.target.error);
        });
    }

    function updateTenant(tenant) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['Tenants'], 'readwrite');
            const store = transaction.objectStore('Tenants');
            const request = store.put(tenant);
            request.onsuccess = () => resolve();
            request.onerror = (e) => reject(e.target.error);
        });
    }

    function deleteTenant(id) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['Tenants'], 'readwrite');
            const store = transaction.objectStore('Tenants');
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = (e) => reject(e.target.error);
        });
    }

    function getAllTenants() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['Tenants'], 'readonly');
            const store = transaction.objectStore('Tenants');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = (e) => reject(e.target.error);
        });
    }

    let inlineEditingId = null; // Track which row is being functionally edited inline

    // --- TRANSLATIONS ---
    const TRANSLATIONS = {
        en: {
            appTitle: "RentTrack Pro | Management Dashboard",
            pageTitle: "Management Dashboard",
            pageSubtitle: "Securely track and manage your rent payments",
            entryDate: "Entry Date",
            tenantName: "Tenant Name",
            tenantNamePlaceholder: "Enter tenant name",
            tenantId: "CCCD ID",
            tenantIdPlaceholder: "Optional CCCD number",
            rentStart: "Rent Start Date",
            rentEnd: "Rent End Date",
            amountPaid: "Amount Paid (VND)",
            amountPaidPlaceholder: "Enter amount",
            saveRecordBtn: "Save Record",
            rentRecords: "Rent Records",
            searchPlaceholder: "Search tenant...",
            sortEntryDesc: "Entry Date (Newest)",
            sortEntryAsc: "Entry Date (Oldest)",
            sortNewest: "Rent Start (Newest)",
            sortOldest: "Rent Start (Oldest)",
            sortTenantAsc: "Tenant (A-Z)",
            sortTenantDesc: "Tenant (Z-A)",
            sortAmountDesc: "Amount (Highest)",
            sortAmountAsc: "Amount (Lowest)",
            importBtn: "Import",
            exportBtn: "Export",
            pdfBtn: "PDF",
            thNo: "#",
            thEntryDate: "Entry Date",
            thTenantName: "Tenant Name",
            thTenantId: "CCCD ID",
            thRentStart: "Rent Start Date",
            thRentEnd: "Rent End Date",
            thAmountPaid: "Amount of Rent Paid",
            thActions: "Actions",
            total: "Total:",
            modalCCCD: "CCCD ID:",
            modalTotal: "Total Paid:",
            tabHistory: "Rent History",
            tabDocs: "Documents",
            toastSaved: "Record Saved!",
            toastUpdated: "Record Updated!",
            emptyRecords: "No records found. Add your first tenant above to get started.",
            emptySearch: "No records matching search.",
            alertRequired: "Please fill in all required fields correctly in DD/MM/YYYY format.",
            confirmDelete: "Are you sure you want to delete this record?",
            btnSave: "Save",
            btnCancel: "Cancel",
            btnEdit: "Edit",
            btnDelete: "Delete",
            pdfTitle: "Rent Management - Output Report",
            pdfGeneratedOn: "Generated on: ",
            pdfTotalPaid: "Total Paid:",
            alertNoBackup: "No records available to backup.",
            alertNoImport: "No valid records found to import.",
            alertEmptyCsv: "The CSV file appears to be empty or invalid.",
            toastImported: "Successfully imported {n} records!",
            alertNoPdf: "No records available to export.",
            csvNo: "#",
            csvEntryDate: "Entry Date",
            csvTenantName: "Tenant Name",
            csvTenantId: "CCCD ID",
            csvRentStart: "Rent Start Date",
            csvRentEnd: "Rent End Date",
            csvAmountPaid: "Amount Paid (VND)",
            csvTotalPaid: "Total Paid",
            brandName: "RentTrack"
        },
        vi: {
            appTitle: "RentTrack Pro | Bảng Điều Khiển Quản Lý",
            pageTitle: "Bảng Điều Khiển Quản Lý",
            pageSubtitle: "Theo dõi và quản lý các khoản thanh toán tiền thuê an toàn",
            entryDate: "Ngày Nhập",
            tenantName: "Tên Người Thuê",
            tenantNamePlaceholder: "Nhập tên người thuê",
            tenantId: "CCCD / CMND",
            tenantIdPlaceholder: "Số CCCD (Tùy chọn)",
            rentStart: "Ngày Bắt Đầu Thuê",
            rentEnd: "Ngày Kết Thúc Thuê",
            amountPaid: "Số Tiền Đã Trả (VND)",
            amountPaidPlaceholder: "Nhập số tiền",
            saveRecordBtn: "Lưu Bản Ghi",
            rentRecords: "Hồ Sơ Thuê",
            searchPlaceholder: "Tìm kiếm người thuê...",
            sortEntryDesc: "Ngày Nhập (Mới Nhất)",
            sortEntryAsc: "Ngày Nhập (Cũ Nhất)",
            sortNewest: "Ngày Bắt Đầu (Mới Nhất)",
            sortOldest: "Ngày Bắt Đầu (Cũ Nhất)",
            sortTenantAsc: "Người Thuê (A-Z)",
            sortTenantDesc: "Người Thuê (Z-A)",
            sortAmountDesc: "Số Tiền (Cao Nhất)",
            sortAmountAsc: "Số Tiền (Thấp Nhất)",
            importBtn: "Nhập CSV",
            exportBtn: "Xuất CSV",
            pdfBtn: "PDF",
            thNo: "STT",
            thEntryDate: "Ngày Nhập",
            thTenantName: "Tên Người Thuê",
            thTenantId: "CCCD",
            thRentStart: "Ngày Bắt Đầu",
            thRentEnd: "Ngày Kết Thúc",
            thAmountPaid: "Số Tiền Đã Trả",
            thActions: "Thao Tác",
            total: "Tổng cộng:",
            modalCCCD: "CMND/CCCD:",
            modalTotal: "Đã Thanh Toán:",
            tabHistory: "Lịch Sử Thuê",
            tabDocs: "Tài Liệu",
            toastSaved: "Đã Lưu Bản Ghi!",
            toastUpdated: "Đã Cập Nhật Bản Ghi!",
            emptyRecords: "Không tìm thấy hồ sơ nào. Thêm người thuê đầu tiên của bạn ở trên để bắt đầu.",
            emptySearch: "Không tìm thấy hồ sơ nào khớp với tìm kiếm.",
            alertRequired: "Vui lòng điền đầy đủ các trường bắt buộc theo đúng định dạng ngày DD/MM/YYYY.",
            confirmDelete: "Bạn có chắc chắn muốn xóa bản ghi này không?",
            btnSave: "Lưu",
            btnCancel: "Hủy",
            btnEdit: "Sửa",
            btnDelete: "Xóa",
            pdfTitle: "Quản Lý Thuê - Báo Cáo Đầu Ra",
            pdfGeneratedOn: "Được tạo vào: ",
            pdfTotalPaid: "Tổng Tiền Đã Trả:",
            alertNoBackup: "Không có bản ghi nào để sao lưu.",
            alertNoImport: "Không tìm thấy bản ghi hợp lệ nào để nhập.",
            alertEmptyCsv: "File CSV có vẻ trống hoặc không hợp lệ.",
            toastImported: "Đã nhập thành công {n} bản ghi!",
            alertNoPdf: "Không có bản ghi nào để xuất.",
            csvNo: "STT",
            csvEntryDate: "Ngày Nhập",
            csvTenantName: "Tên Người Thuê",
            csvTenantId: "CCCD",
            csvRentStart: "Ngày Bắt Đầu Thuê",
            csvRentEnd: "Ngày Kết Thúc Thuê",
            csvAmountPaid: "Số Tiền Đã Trả (VND)",
            csvTotalPaid: "Tổng Tiền Đã Trả",
            brandName: "RentTrack"
        }
    };

    let currentLang = localStorage.getItem('rent_lang') || 'en';

    function t(key) {
        return TRANSLATIONS[currentLang][key] || key;
    }

    function updateLanguage() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = t(el.getAttribute('data-i18n'));
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
        });
        const langSelect = document.getElementById('lang-select');
        if (langSelect) langSelect.value = currentLang;
        document.title = t('appTitle');
        document.documentElement.setAttribute('lang', currentLang);
    }
    // --- END TRANSLATIONS ---

    // Theme Elements
    const themeToggle = document.getElementById('theme-toggle');
    const themeIconContainer = document.getElementById('theme-icon-container');
    const colorBtns = document.querySelectorAll('.color-btn');

    // Initialize Theme
    initTheme();

    // Initialize Lang
    updateLanguage();
    const langSelect = document.getElementById('lang-select');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            currentLang = e.target.value;
            localStorage.setItem('rent_lang', currentLang);
            updateLanguage();
            renderRecords();
        });
    }

    // Initialize App & DB
    initDB().then(() => {
        // Migration logic: If localStorage has data, move to IndexedDB
        migrateLocalStorage();
        loadRecords();
    }).catch(err => {
        console.error("Failed to initialize app DB", err);
    });

    async function migrateLocalStorage() {
        try {
            const oldData = localStorage.getItem('rent_records');
            if (oldData) {
                const records = JSON.parse(oldData);
                if (records && records.length > 0) {
                    console.log("Migrating", records.length, "records from LocalStorage to IndexedDB.");
                    for (let r of records) {
                        // In the future data model, rent records belog to a single tenant array.
                        // For now we persist them identically as root Tenant records for the master table parity.
                        // They will be refactored next into proper Tenant shapes.
                        try {
                            // We use .put so if they already exist it doesn't throw constraint errors
                            await updateTenant(r);
                        } catch (e) {
                            console.error('Migration skip', e);
                        }
                    }
                }
                localStorage.removeItem('rent_records'); // Clear after migration
                console.log("Migration complete.");
                renderRecords(); // refresh
            }
        } catch (e) {
            console.error("Migration error:", e);
        }
    }

    // Event Listeners for Theme
    themeToggle.addEventListener('click', toggleTheme);
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => changeColorTheme(btn.getAttribute('data-color')));
    });

    // Event Listeners for Data
    rentForm.addEventListener('submit', handleSaveRecord);
    backupBtn.addEventListener('click', handleBackupCSV);
    importCsvBtn.addEventListener('click', () => csvFileInput.click());
    csvFileInput.addEventListener('change', handleImportCSV);
    exportPdfBtn.addEventListener('click', handleExportPDF);
    if (sortSelect) sortSelect.addEventListener('change', () => {
        renderRecords();
    });
    if (searchInput) searchInput.addEventListener('input', () => {
        renderRecords();
    });

    // Render logic delegation for buttons
    tableBody.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        if (target.classList.contains('delete-btn')) {
            handleDeleteRecord(target.getAttribute('data-id'));
        } else if (target.classList.contains('edit-btn')) {
            inlineEditingId = target.getAttribute('data-id');
            renderRecords();
        } else if (target.classList.contains('inline-save-btn')) {
            handleInlineSaveRecord(target.getAttribute('data-id'));
        } else if (target.classList.contains('inline-cancel-btn')) {
            inlineEditingId = null;
            renderRecords();
        }
    });

    // Initialize date pickers
    function initDatePickers() {
        flatpickr("input[type='date']", {
            dateFormat: "Y-m-d",
            altInput: true,
            altFormat: "d/m/Y",
            allowInput: true,
            onReady: function (selectedDates, dateStr, instance) {
                // Add Today button
                const todayBtn = document.createElement("button");
                todayBtn.className = "flatpickr-today-btn";
                // Get the translation for Today or fallback to 'Today'
                todayBtn.innerHTML = currentLang === 'vi' ? 'Hôm nay' : 'Today';
                todayBtn.type = "button";
                todayBtn.addEventListener("click", function () {
                    instance.setDate(new Date(), true);
                    instance.close();
                });
                instance.calendarContainer.appendChild(todayBtn);
            },
            onChange: function (selectedDates, dateStr, instance) {
                // Keep mask behavior if needed or just trigger any change events
                instance.input.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // Initialize on page load
    initDatePickers();

    // Functions
    async function handleSaveRecord(e) {
        e.preventDefault();

        const entryDate = document.getElementById('entry-date').value;
        const tenantName = document.getElementById('tenant-name').value;
        const tenantId = document.getElementById('tenant-id').value || '';
        const rentStart = document.getElementById('rent-start').value;
        const rentEnd = document.getElementById('rent-end').value;
        const amountPaid = parseFloat(document.getElementById('amount-paid').value);

        if (!entryDate || !tenantName || !rentStart || !rentEnd || isNaN(amountPaid)) {
            alert(t('alertRequired'));
            return;
        }

        const newRecord = {
            id: Date.now().toString(),
            entryDate,
            tenantName,
            tenantId,
            rentStart,
            rentEnd,
            amountPaid,
            profilePic: null, // Placeholder for Phase 2/3
            documents: [],     // Placeholder for Phase 2/3
            rentHistory: []   // Placeholder for Phase 2/3
        };

        try {
            await addTenant(newRecord);

            document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
            document.getElementById('toast-message').textContent = t('toastSaved');

            // Reset form
            rentForm.reset();
            document.querySelectorAll('input[type="date"]').forEach(el => {
                if (el._flatpickr) el._flatpickr.clear();
            });

            // Update UI
            renderRecords();

            // Show toast
            showToast();
        } catch (err) {
            console.error('Save failed', err);
            alert('Failed to save record.');
        }
    }

    async function handleInlineSaveRecord(id) {
        const entryDate = document.getElementById(`inline-entry-${id}`).value;
        const tenantName = document.getElementById(`inline-name-${id}`).value;
        const tenantId = document.getElementById(`inline-id-${id}`).value || '';
        const rentStart = document.getElementById(`inline-start-${id}`).value;
        const rentEnd = document.getElementById(`inline-end-${id}`).value;
        const amountPaid = parseFloat(document.getElementById(`inline-amount-${id}`).value);

        if (!entryDate || !tenantName || !rentStart || !rentEnd || isNaN(amountPaid)) {
            alert(t('alertRequired'));
            return;
        }

        try {
            // First fetch the old one to keep any blobs/docs
            const all = await getAllTenants();
            const existing = all.find(r => r.id === id);

            if (existing) {
                existing.entryDate = entryDate;
                existing.tenantName = tenantName;
                existing.tenantId = tenantId;
                existing.rentStart = rentStart;
                existing.rentEnd = rentEnd;
                existing.amountPaid = amountPaid;

                await updateTenant(existing);

                inlineEditingId = null;
                renderRecords();
                document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
                document.getElementById('toast-message').textContent = t('toastUpdated');
                showToast();
            }
        } catch (err) {
            console.error('Update failed', err);
        }
    }

    async function handleDeleteRecord(id) {
        if (!confirm(t('confirmDelete'))) return;

        try {
            await deleteTenant(id);
            renderRecords();
        } catch (err) {
            console.error('Delete failed', err);
        }
    }

    function loadRecords() {
        renderRecords();
    }

    async function renderRecords() {
        let records = [];
        try {
            records = await getAllTenants();
        } catch (e) {
            console.error('Failed to load for render', e);
        }

        tableBody.innerHTML = '';

        if (records.length === 0 && (!searchInput || !searchInput.value)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="empty-state">
                            ${ICONS.folderOpen}
                            <p>${t('emptyRecords')}</p>
                        </div>
                    </td>
                </tr>
            `;
            updateTotal(0);
            return;
        }

        // Search Filter
        if (searchInput && searchInput.value) {
            const query = searchInput.value.toLowerCase();
            records = records.filter(r =>
                r.tenantName.toLowerCase().includes(query) ||
                (r.tenantId && r.tenantId.toLowerCase().includes(query))
            );
        }

        if (records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="empty-state">
                            ${ICONS.folderOpen}
                            <p>${t('emptySearch')}</p>
                        </div>
                    </td>
                </tr>
            `;
            updateTotal(0);
            return;
        }

        // Apply Sorting
        if (sortSelect) {
            const sortVal = sortSelect.value;
            records.sort((a, b) => {
                if (sortVal === 'entry-desc') {
                    return new Date(b.entryDate) - new Date(a.entryDate);
                } else if (sortVal === 'entry-asc') {
                    return new Date(a.entryDate) - new Date(b.entryDate);
                } else if (sortVal === 'date-desc') {
                    return new Date(b.rentStart) - new Date(a.rentStart);
                } else if (sortVal === 'date-asc') {
                    return new Date(a.rentStart) - new Date(b.rentStart);
                } else if (sortVal === 'name-asc') {
                    return a.tenantName.localeCompare(b.tenantName);
                } else if (sortVal === 'name-desc') {
                    return b.tenantName.localeCompare(a.tenantName);
                } else if (sortVal === 'amount-desc') {
                    return b.amountPaid - a.amountPaid;
                } else if (sortVal === 'amount-asc') {
                    return a.amountPaid - b.amountPaid;
                }
                return 0;
            });
        }

        records.forEach((record, index) => {
            const tr = document.createElement('tr');
            if (index === records.length - 1 && inlineEditingId === null) {
                tr.className = 'row-added';
            }

            if (inlineEditingId === record.id) {
                tr.innerHTML = `
                    <td class="text-center"><strong>${index + 1}</strong></td>
                    <td><input type="date" id="inline-entry-${record.id}" value="${record.entryDate}" data-date-format="${formatDate(record.entryDate) || 'DD/MM/YYYY'}" max="9999-12-31" class="inline-input"></td>
                    <td><input type="text" id="inline-name-${record.id}" value="${escapeHTML(record.tenantName)}" class="inline-input"></td>
                    <td><input type="text" id="inline-id-${record.id}" value="${escapeHTML(record.tenantId || '')}" class="inline-input" placeholder="Optional/CCCD"></td>
                    <td><input type="date" id="inline-start-${record.id}" value="${record.rentStart}" data-date-format="${formatDate(record.rentStart) || 'DD/MM/YYYY'}" max="9999-12-31" class="inline-input"></td>
                    <td><input type="date" id="inline-end-${record.id}" value="${record.rentEnd}" data-date-format="${formatDate(record.rentEnd) || 'DD/MM/YYYY'}" max="9999-12-31" class="inline-input"></td>
                    <td><input type="number" id="inline-amount-${record.id}" value="${record.amountPaid}" min="0" class="inline-input"></td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="btn-primary inline-save-btn" data-id="${record.id}" title="Save Record" style="padding: 0.375rem 0.6rem; font-size: 0.85rem;">
                                ${ICONS.check} ${t('btnSave')}
                            </button>
                            <button class="btn-secondary inline-cancel-btn" title="Cancel Edit" style="padding: 0.375rem 0.6rem; font-size: 0.85rem; background-color: var(--text-muted);">
                                ${ICONS.xmark} ${t('btnCancel')}
                            </button>
                        </div>
                    </td>
                `;
            } else {
                tr.style.cursor = 'pointer';
                tr.addEventListener('click', (e) => {
                    // Do not open if clicking inside actions column
                    if (!e.target.closest('button') && !e.target.closest('input')) {
                        openProfileModal(record);
                    }
                });

                tr.innerHTML = `
                    <td class="text-center text-muted">${index + 1}</td>
                    <td>${formatDate(record.entryDate)}</td>
                    <td><strong>${escapeHTML(record.tenantName)}</strong></td>
                    <td class="text-muted" style="font-size: 0.9em;">${escapeHTML(record.tenantId || '-')}</td>
                    <td>${formatDate(record.rentStart)}</td>
                    <td>${formatDate(record.rentEnd)}</td>
                    <td class="text-right">${formatCurrency(record.amountPaid)}</td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="btn-edit edit-btn" data-id="${record.id}" title="${t('editBtn')}" style="padding: 0.375rem 0.6rem; font-size: 0.85rem;">
                                ${ICONS.pen} ${t('btnEdit')}
                            </button>
                            <button class="btn-danger delete-btn" data-id="${record.id}" title="${t('deleteBtn')}" style="padding: 0.375rem 0.6rem; font-size: 0.85rem;">
                                ${ICONS.trash} ${t('btnDelete')}
                            </button>
                        </div>
                    </td>
                `;
            }
            tableBody.appendChild(tr);
        });

        // Ensure total updates
        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);
        updateTotal(total);



        // Re-init date pickers for any inline edits
        if (inlineEditingId !== null) {
            initDatePickers();
        }
    }

    function calculateAndDisplayTotal(records) {
        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);
        updateTotal(total);
    }

    function updateTotal(amount) {
        totalAmountSpan.textContent = formatCurrency(amount);
    }

    // =============== PROFILE MODAL LOGIC ===============
    const profileModal = document.getElementById('profile-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    let currentProfileTenant = null;

    closeModalBtn.addEventListener('click', () => {
        profileModal.classList.add('hidden');
        currentProfileTenant = null;
    });

    // Tab Switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hidden'));

            btn.classList.add('active');
            document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('hidden');
        });
    });

    window.openProfileModal = function (tenant) {
        currentProfileTenant = tenant;

        // Populate Header
        document.getElementById('modal-tenant-name').textContent = tenant.tenantName;
        document.getElementById('modal-tenant-cccd').textContent = tenant.tenantId || '-';

        let total = (tenant.rentHistory || []).reduce((sum, h) => sum + (parseFloat(h.amountPaid) || 0), 0);
        if (total === 0 && tenant.amountPaid) total = parseFloat(tenant.amountPaid) || 0; // Fallback for migrated flats
        document.getElementById('modal-tenant-total').textContent = formatCurrency(total);

        // Load Avatar
        const avatarImg = document.getElementById('profile-avatar-img');
        if (tenant.profilePic) {
            avatarImg.src = URL.createObjectURL(tenant.profilePic);
        } else {
            avatarImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'%3E%3C/path%3E%3Ccircle cx='12' cy='7' r='4'%3E%3C/circle%3E%3C/svg%3E";
        }

        renderProfileHistory();
        renderProfileDocs();

        profileModal.classList.remove('hidden');
    };

    // Avatar Upload logic
    document.getElementById('avatar-upload').addEventListener('change', async (e) => {
        if (!currentProfileTenant || !e.target.files[0]) return;

        const file = e.target.files[0];
        currentProfileTenant.profilePic = file; // Save Blob directly to IndexedDB object

        try {
            await updateTenant(currentProfileTenant);
            document.getElementById('profile-avatar-img').src = URL.createObjectURL(file);
        } catch (err) {
            console.error('Avatar save failed', err);
        }
    });

    // Documents Upload logic
    document.getElementById('doc-upload').addEventListener('change', async (e) => {
        if (!currentProfileTenant || !e.target.files.length) return;

        const files = Array.from(e.target.files);
        if (!currentProfileTenant.documents) currentProfileTenant.documents = [];

        files.forEach(f => {
            currentProfileTenant.documents.push({
                name: f.name,
                blob: f,
                date: new Date().toISOString()
            });
        });

        try {
            await updateTenant(currentProfileTenant);
            renderProfileDocs();
        } catch (err) {
            console.error('Docs save failed', err);
        }
    });

    function renderProfileDocs() {
        const list = document.getElementById('modal-docs-list');
        list.innerHTML = '';

        const docs = currentProfileTenant.documents || [];
        if (docs.length === 0) {
            list.innerHTML = `<p class="text-muted text-center" style="padding: 1rem 0;">No documents uploaded yet.</p>`;
            return;
        }

        docs.forEach((doc, index) => {
            const div = document.createElement('div');
            div.className = 'doc-item';

            const isPdf = doc.name.toLowerCase().endsWith('.pdf');
            const icon = isPdf ? ICONS.exportPdf : ICONS.folderOpen; // reuse svg icons

            div.innerHTML = `
                <div class="doc-name">${icon} <span>${doc.name}</span></div>
                <div class="doc-actions">
                    <button class="btn btn-secondary" onclick="viewDocument(${index})">View</button>
                    <button class="btn btn-danger" onclick="deleteDocument(${index})">${ICONS.trash}</button>
                </div>
            `;
            list.appendChild(div);
        });
    }

    window.viewDocument = (index) => {
        if (!currentProfileTenant || !currentProfileTenant.documents[index]) return;
        const rawBlob = currentProfileTenant.documents[index].blob;
        const url = URL.createObjectURL(rawBlob);
        window.open(url, '_blank');
    };

    window.deleteDocument = async (index) => {
        if (!confirm('Delete this document?')) return;
        currentProfileTenant.documents.splice(index, 1);
        await updateTenant(currentProfileTenant);
        renderProfileDocs();
    };

    function renderProfileHistory() {
        const tbody = document.getElementById('modal-history-body');
        tbody.innerHTML = '';

        let history = currentProfileTenant.rentHistory || [];
        if (history.length === 0 && currentProfileTenant.amountPaid) {
            history.push(currentProfileTenant); // fake the flat record for migrated data
        }

        if (history.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No rent history found.</td></tr>`;
            return;
        }

        history.forEach((h, i) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formatDate(h.entryDate)}</td>
                <td>${formatDate(h.rentStart)}</td>
                <td>${formatDate(h.rentEnd)}</td>
                <td class="text-right text-highlight">${formatCurrency(parseFloat(h.amountPaid) || 0)}</td>
                <td class="text-center">
                    <button class="btn btn-secondary" style="padding: 0.2rem 0.4rem;" title="${t('editBtn')}">${ICONS.edit}</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function showToast() {
        toast.classList.remove('hidden');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 2000);
    }

    // Theme Functions
    function initTheme() {
        // Change default logic: use saved or default to 'dark'
        const savedTheme = localStorage.getItem('rent_theme') || 'dark';
        const savedColor = localStorage.getItem('rent_color') || 'blue';

        document.documentElement.setAttribute('data-theme', savedTheme);
        document.documentElement.setAttribute('data-color', savedColor);

        updateThemeIcon(savedTheme);
        updateColorButtons(savedColor);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('rent_theme', newTheme);
        updateThemeIcon(newTheme);
    }

    function updateThemeIcon(theme) {
        if (!themeIconContainer) return;
        if (theme === 'dark') {
            themeIconContainer.innerHTML = ICONS.sun;
        } else {
            themeIconContainer.innerHTML = ICONS.moon;
        }
    }

    function changeColorTheme(color) {
        document.documentElement.setAttribute('data-color', color);
        localStorage.setItem('rent_color', color);
        updateColorButtons(color);
    }

    function updateColorButtons(activeColor) {
        colorBtns.forEach(btn => {
            if (btn.getAttribute('data-color') === activeColor) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // Backup to CSV
    async function handleBackupCSV() {
        let records = [];
        try {
            records = await getAllTenants();
        } catch (e) {
            return;
        }

        if (records.length === 0) {
            alert(t('alertNoBackup'));
            return;
        }

        const headers = [t('csvNo'), t('csvEntryDate'), t('csvTenantName'), t('csvTenantId'), t('csvRentStart'), t('csvRentEnd'), t('csvAmountPaid')];

        const rows = records.map((record, index) => [
            index + 1,
            `="${formatDate(record.entryDate)}"`,
            `"${record.tenantName.replace(/"/g, '""')}"`, // escape quotes in tenant name
            `="${record.tenantId ? record.tenantId.replace(/"/g, '""') : ''}"`, // export ID if exists (force string)
            `="${formatDate(record.rentStart)}"`,
            `="${formatDate(record.rentEnd)}"`,
            record.amountPaid
        ]);

        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);

        // Append a Total logic row structured to match columns
        rows.push(['', '', '', '', '', `"${t('csvTotalPaid')}:"`, total]);

        // Build CSV string with explicit commas
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Ensure BOM is right at the start so Excel recognizes UTF-8 correctly
        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.setAttribute('href', url);
        link.setAttribute('download', `rent_records_backup_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Import from CSV
    function handleImportCSV(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async function (event) {
            const result = event.target.result;
            // Handle optional BOM (\ufeff)
            const text = result.replace(/^\uFEFF/, '');

            const lines = text.split('\n');
            // Remove 'sep=,' if it exists on line 0 (from older exports)
            if (lines[0] && lines[0].startsWith('sep=')) {
                lines.shift();
            }

            if (lines.length < 2) {
                alert(t('alertEmptyCsv'));
                return;
            }

            // Skip Header row
            lines.shift();

            const importedRecords = [];
            const timestamp = Date.now();

            // Helper to parse string back to YYYY-MM-DD
            function parseDateFromCSV(dateStr) {
                let cleaned = dateStr.trim();
                if (cleaned.startsWith('="') && cleaned.endsWith('"')) {
                    cleaned = cleaned.substring(2, cleaned.length - 1);
                } else {
                    cleaned = cleaned.replace(/^"|"$/g, '');
                }
                if (!cleaned) return "";
                const parts = cleaned.split('/');
                if (parts.length === 3) {
                    const [day, month, year] = parts;
                    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                }
                // Fallback to internal format
                return cleaned;
            }

            lines.forEach((line, index) => {
                const trimmedLine = line.trim();
                // Skip empty lines or the 'Total Paid' footer row
                if (!trimmedLine || trimmedLine.includes('"Total Paid:"') || trimmedLine.includes('Total Paid:')) return;

                // Simple regex to split by comma, respecting quotes
                const columns = [];
                const regex = /(".*?"|[^",\s]+)(?=\s*,|\s*$)/g;
                let match;

                // If regex approach is brittle with empty columns, here's a stable manual parser:
                let inQuotes = false;
                let currentValue = '';
                const values = [];
                for (let i = 0; i < trimmedLine.length; i++) {
                    const char = trimmedLine[i];
                    if (char === '"') {
                        inQuotes = !inQuotes;
                    } else if (char === ',' && !inQuotes) {
                        values.push(currentValue);
                        currentValue = '';
                    } else {
                        currentValue += char;
                    }
                }
                values.push(currentValue); // push last value

                // We expect 7 columns because of the "#" column: '#', 'Entry Date', 'Tenant Name', 'Tenant ID', 'Rent Start Date', 'Rent End Date', 'Amount Paid (VND)'
                if (values.length >= 7) {
                    const tenantName = values[2].replace(/^"|"$/g, '').replace(/""/g, '"');
                    // ID export forced string ="(value)", remove =" and "
                    let tenantId = values[3];
                    if (tenantId.startsWith('="') && tenantId.endsWith('"')) {
                        tenantId = tenantId.substring(2, tenantId.length - 1).replace(/""/g, '"');
                    } else {
                        tenantId = tenantId.replace(/^"|"$/g, '').replace(/""/g, '"');
                    }

                    const amountPaidStr = values[6].replace(/[^0-9.-]+/g, ""); // Strip " VND" or quotes

                    importedRecords.push({
                        id: (timestamp + index).toString(),
                        entryDate: parseDateFromCSV(values[1]),
                        tenantName: tenantName,
                        tenantId: tenantId,
                        rentStart: parseDateFromCSV(values[4]),
                        rentEnd: parseDateFromCSV(values[5]),
                        amountPaid: parseFloat(amountPaidStr) || 0
                    });
                }
            });

            if (importedRecords.length > 0) {
                try {
                    // Update DB sequentially
                    for (let r of importedRecords) {
                        r.profilePic = null;
                        r.documents = [];
                        r.rentHistory = [];
                        await updateTenant(r);
                    }

                    renderRecords();
                    document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
                    document.getElementById('toast-message').textContent = t('toastImported').replace('{n}', importedRecords.length);
                    showToast();
                } catch (e) {
                    console.error("Import save error", e);
                }
            } else {
                alert(t('alertNoImport'));
            }
        };

        reader.readAsText(file);
        // Reset input so the same file can be selected again if needed
        e.target.value = '';
    }

    // Export to PDF
    async function handleExportPDF() {
        let records = [];
        try {
            records = await getAllTenants();
        } catch (e) {
            return;
        }

        if (records.length === 0) {
            alert(t('alertNoPdf'));
            return;
        }

        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text(t('pdfTitle'), 14, 22);

        // Utility to format today as DD/MM/YYYY
        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0'); // January is 0!
        const yyyy = today.getFullYear();
        const formattedToday = `${dd}/${mm}/${yyyy}`;

        // Generation Date
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`${t('pdfGeneratedOn')}${formattedToday}`, 14, 30);

        // AutoTable implementation
        const tableColumn = [t('thNo'), t('thEntryDate'), t('thTenantName'), t('thTenantId'), t('thRentStart'), t('thRentEnd'), t('thAmountPaid')];
        const tableRows = [];

        records.forEach((record, index) => {
            const rowData = [
                index + 1,
                formatDate(record.entryDate),
                record.tenantName,
                record.tenantId || '-',
                formatDate(record.rentStart),
                formatDate(record.rentEnd),
                formatCurrency(record.amountPaid)
            ];
            tableRows.push(rowData);
        });

        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            theme: 'striped',
            headStyles: { fillColor: [37, 99, 235] }, // Match Blue theme generally
            foot: [['', '', '', '', '', t('pdfTotalPaid'), formatCurrency(total)]],
            footStyles: { fillColor: [248, 250, 252], textColor: [30, 41, 59], fontStyle: 'bold' } // Emphasize Total
        });

        doc.save(`rent_report_${new Date().toISOString().split('T')[0]}.pdf`);
    }

    // Utility Functions
    function formatCurrency(amount) {
        // Use default vi-VN NumberFormat structure using a dot as a thousand separator
        return amount.toLocaleString('vi-VN') + ' VND';
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const parts = dateString.split('-');
        if (parts.length !== 3) return dateString; // Return as-is if it's not a standard YYYY-MM-DD
        const [year, month, day] = parts;
        return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
