import os

html_path = 'c:/Users/DELL/.gemini/antigravity/scratch/rent-management-app/index.html'
js_path = 'c:/Users/DELL/.gemini/antigravity/scratch/rent-management-app/app.js'

with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

replacements_html = {
    '<title>RentTrack Pro | Management Dashboard</title>': '<title data-i18n="appTitle">RentTrack Pro | Management Dashboard</title>',
    '<button id="theme-toggle" class="theme-btn" title="Toggle Dark/Light Mode">': '''<select id="lang-select" class="lang-dropdown" style="margin-right: 10px; padding: 0.25rem 0.5rem; border-radius: 4px; background: var(--card-bg); color: var(--text-color); border: 1px solid var(--border-color); cursor: pointer; outline: none; -webkit-appearance: none; -moz-appearance: none; appearance: none; font-weight: 500;">
                <option value="en">EN</option>
                <option value="vi">VI</option>
            </select>
            <button id="theme-toggle" class="theme-btn" title="Toggle Dark/Light Mode">''',
    '<span class="brand-name">RentTrack</span>': '<span class="brand-name" data-i18n="brandName">RentTrack</span>',
    '<h1>Management Dashboard</h1>': '<h1 data-i18n="pageTitle">Management Dashboard</h1>',
    '<p class="subtitle">Securely track and manage your rent payments</p>': '<p class="subtitle" data-i18n="pageSubtitle">Securely track and manage your rent payments</p>',
    '<label for="entry-date">Entry Date</label>': '<label for="entry-date" data-i18n="entryDate">Entry Date</label>',
    '<label for="tenant-name">Tenant Name</label>': '<label for="tenant-name" data-i18n="tenantName">Tenant Name</label>',
    'placeholder="Enter tenant name"': 'data-i18n-placeholder="tenantNamePlaceholder" placeholder="Enter tenant name"',
    '<label for="tenant-id">Tenant ID (CCCD)</label>': '<label for="tenant-id" data-i18n="tenantId">Tenant ID (CCCD)</label>',
    'placeholder="Optional ID number"': 'data-i18n-placeholder="tenantIdPlaceholder" placeholder="Optional ID number"',
    '<label for="rent-start">Rent Start Date</label>': '<label for="rent-start" data-i18n="rentStart">Rent Start Date</label>',
    '<label for="rent-end">Rent End Date</label>': '<label for="rent-end" data-i18n="rentEnd">Rent End Date</label>',
    '<label for="amount-paid">Amount Paid (VND)</label>': '<label for="amount-paid" data-i18n="amountPaid">Amount Paid (VND)</label>',
    'placeholder="Enter amount"': 'data-i18n-placeholder="amountPaidPlaceholder" placeholder="Enter amount"',
    '</svg> Save Record': '</svg> <span data-i18n="saveRecordBtn">Save Record</span>',
    '<h2>Rent Records</h2>': '<h2 data-i18n="rentRecords">Rent Records</h2>',
    'placeholder="Search tenant..."': 'data-i18n-placeholder="searchPlaceholder" placeholder="Search tenant..."',
    '<option value="date-desc">Newest First</option>': '<option value="date-desc" data-i18n="sortNewest">Newest First</option>',
    '<option value="date-asc">Oldest First</option>': '<option value="date-asc" data-i18n="sortOldest">Oldest First</option>',
    '<option value="name-asc">Tenant (A-Z)</option>': '<option value="name-asc" data-i18n="sortTenantAsc">Tenant (A-Z)</option>',
    '<option value="name-desc">Tenant (Z-A)</option>': '<option value="name-desc" data-i18n="sortTenantDesc">Tenant (Z-A)</option>',
    '<option value="amount-desc">Amount (Highest)</option>': '<option value="amount-desc" data-i18n="sortAmountDesc">Amount (Highest)</option>',
    '<option value="amount-asc">Amount (Lowest)</option>': '<option value="amount-asc" data-i18n="sortAmountAsc">Amount (Lowest)</option>',
    '</svg> Import': '</svg> <span data-i18n="importBtn">Import</span>',
    '</svg> Export': '</svg> <span data-i18n="exportBtn">Export</span>',
    '</svg> PDF': '</svg> <span data-i18n="pdfBtn">PDF</span>',
    '<th>Entry Date</th>': '<th data-i18n="thEntryDate">Entry Date</th>',
    '<th>Tenant Name</th>': '<th data-i18n="thTenantName">Tenant Name</th>',
    '<th>Tenant ID</th>': '<th data-i18n="thTenantId">Tenant ID</th>',
    '<th>Rent Start Date</th>': '<th data-i18n="thRentStart">Rent Start Date</th>',
    '<th>Rent End Date</th>': '<th data-i18n="thRentEnd">Rent End Date</th>',
    '<th class="text-right">Amount of Rent Paid</th>': '<th class="text-right" data-i18n="thAmountPaid">Amount of Rent Paid</th>',
    '<th class="text-center">Actions</th>': '<th class="text-center" data-i18n="thActions">Actions</th>',
    '<td colspan="5" class="text-right footer-label font-bold text-muted">Total:</td>': '<td colspan="5" class="text-right footer-label font-bold text-muted" data-i18n="total">Total:</td>',
    '<span id="toast-message">Record Saved!</span>': '<span id="toast-message" data-i18n="toastSaved">Record Saved!</span>'
}

for k, v in replacements_html.items():
    html = html.replace(k, v)

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

with open(js_path, 'r', encoding='utf-8') as f:
    js = f.read()

translations_code = """
    // --- TRANSLATIONS ---
    const TRANSLATIONS = {
        en: {
            appTitle: "RentTrack Pro | Management Dashboard",
            brandName: "RentTrack",
            pageTitle: "Management Dashboard",
            pageSubtitle: "Securely track and manage your rent payments",
            entryDate: "Entry Date",
            tenantName: "Tenant Name",
            tenantNamePlaceholder: "Enter tenant name",
            tenantId: "Tenant ID (CCCD)",
            tenantIdPlaceholder: "Optional ID number",
            rentStart: "Rent Start Date",
            rentEnd: "Rent End Date",
            amountPaid: "Amount Paid (VND)",
            amountPaidPlaceholder: "Enter amount",
            saveRecordBtn: "Save Record",
            rentRecords: "Rent Records",
            searchPlaceholder: "Search tenant...",
            sortNewest: "Newest First",
            sortOldest: "Oldest First",
            sortTenantAsc: "Tenant (A-Z)",
            sortTenantDesc: "Tenant (Z-A)",
            sortAmountDesc: "Amount (Highest)",
            sortAmountAsc: "Amount (Lowest)",
            importBtn: "Import",
            exportBtn: "Export",
            pdfBtn: "PDF",
            thEntryDate: "Entry Date",
            thTenantName: "Tenant Name",
            thTenantId: "Tenant ID",
            thRentStart: "Rent Start Date",
            thRentEnd: "Rent End Date",
            thAmountPaid: "Amount of Rent Paid",
            thActions: "Actions",
            total: "Total:",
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
            csvEntryDate: "Entry Date",
            csvTenantName: "Tenant Name",
            csvTenantId: "Tenant ID",
            csvRentStart: "Rent Start Date",
            csvRentEnd: "Rent End Date",
            csvAmountPaid: "Amount Paid (VND)",
            csvTotalPaid: "Total Paid:"
        },
        vi: {
            appTitle: "RentTrack Pro | Bảng Điều Khiển Quản Lý",
            brandName: "RentTrack",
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
            sortNewest: "Mới Nhất Trước",
            sortOldest: "Cũ Nhất Trước",
            sortTenantAsc: "Người Thuê (A-Z)",
            sortTenantDesc: "Người Thuê (Z-A)",
            sortAmountDesc: "Số Tiền (Cao Nhất)",
            sortAmountAsc: "Số Tiền (Thấp Nhất)",
            importBtn: "Nhập CSV",
            exportBtn: "Xuất CSV",
            pdfBtn: "PDF",
            thEntryDate: "Ngày Nhập",
            thTenantName: "Tên Người Thuê",
            thTenantId: "CCCD",
            thRentStart: "Ngày Bắt Đầu",
            thRentEnd: "Ngày Kết Thúc",
            thAmountPaid: "Số Tiền Đã Trả",
            thActions: "Thao Tác",
            total: "Tổng cộng:",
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
            csvEntryDate: "Ngày Nhập",
            csvTenantName: "Tên Người Thuê",
            csvTenantId: "CCCD",
            csvRentStart: "Ngày Bắt Đầu Thuê",
            csvRentEnd: "Ngày Kết Thúc Thuê",
            csvAmountPaid: "Số Tiền Đã Trả (VND)",
            csvTotalPaid: "Tổng Tiền Đã Trả:"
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
"""

js = js.replace("let inlineEditingId = null;", "let inlineEditingId = null;\n" + translations_code)

js_replacements = {
    "alert('Please fill in all required fields correctly in DD/MM/YYYY format.');": "alert(t('alertRequired'));",
    "document.getElementById('toast-message').textContent = 'Record Saved!';": "document.getElementById('toast-message').textContent = t('toastSaved');",
    "document.getElementById('toast-message').textContent = 'Record Updated!';": "document.getElementById('toast-message').textContent = t('toastUpdated');",
    "if (!confirm('Are you sure you want to delete this record?')) return;": "if (!confirm(t('confirmDelete'))) return;",
    "<p>No records found. Add your first tenant above to get started.</p>": "<p>${t('emptyRecords')}</p>",
    "<p>No records matching search.</p>": "<p>${t('emptySearch')}</p>",
    "${ICONS.check} Save": "${ICONS.check} ${t('btnSave')}",
    "${ICONS.xmark} Cancel": "${ICONS.xmark} ${t('btnCancel')}",
    "${ICONS.pen} Edit": "${ICONS.pen} ${t('btnEdit')}",
    "${ICONS.trash} Delete": "${ICONS.trash} ${t('btnDelete')}",
    "alert('No records available to backup.');": "alert(t('alertNoBackup'));",
    "const headers = ['Entry Date', 'Tenant Name', 'Tenant ID', 'Rent Start Date', 'Rent End Date', 'Amount Paid (VND)'];": "const headers = [t('csvEntryDate'), t('csvTenantName'), t('csvTenantId'), t('csvRentStart'), t('csvRentEnd'), t('csvAmountPaid')];",
    "'\"Total Paid:\"'": "`\"${t('csvTotalPaid')}\"`",
    "alert('The CSV file appears to be empty or invalid.');": "alert(t('alertEmptyCsv'));",
    "document.getElementById('toast-message').textContent = `Successfully imported ${importedRecords.length} records!`;": "document.getElementById('toast-message').textContent = t('toastImported').replace('{n}', importedRecords.length);",
    "alert('No valid records found to import.');": "alert(t('alertNoImport'));",
    "alert('No records available to export.');": "alert(t('alertNoPdf'));",
    "doc.text('Rent Management - Output Report', 14, 22);": "doc.text(t('pdfTitle'), 14, 22);",
    "doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);": "doc.text(`${t('pdfGeneratedOn')}${new Date().toLocaleDateString()}`, 14, 30);",
    "const tableColumn = [\"Entry Date\", \"Tenant Name\", \"Tenant ID\", \"Rent Start\", \"Rent End\", \"Amount Paid\"];": "const tableColumn = [t('thEntryDate'), t('thTenantName'), t('thTenantId'), t('thRentStart'), t('thRentEnd'), t('thAmountPaid')];",
    "'Total Paid:'": "t('pdfTotalPaid')"
}

for k, v in js_replacements.items():
    if k in js:
        js = js.replace(k, v)
    else:
        print(f"Warning: {k} not found in app.js")

event_listener_init = """
    // Initialize Theme
    initTheme();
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
"""

js = js.replace('    // Initialize Theme\\n    initTheme();', event_listener_init)
# Handle potential newline mismatch
js = js.replace('    // Initialize Theme\n    initTheme();', event_listener_init)

with open(js_path, 'w', encoding='utf-8') as f:
    f.write(js)
print("Updated successfully")
