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

    // Storage Key
    const STORAGE_KEY = 'rent_records';
    let inlineEditingId = null; // Track which row is being functionally edited inline

    // Theme Elements
    const themeToggle = document.getElementById('theme-toggle');
    const themeIconContainer = document.getElementById('theme-icon-container');
    const colorBtns = document.querySelectorAll('.color-btn');

    // Initialize Theme
    initTheme();

    // Initialize App
    loadRecords();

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

    // Date Masking Logic (Delegated)
    document.addEventListener('input', (e) => {
        if (e.target.classList.contains('date-input')) {
            let v = e.target.value.replace(/\D/g, '');
            let formatted = '';
            if (v.length > 0) {
                formatted += v.substring(0, 2);
            }
            if (v.length > 2) {
                formatted += '/' + v.substring(2, 4);
            }
            if (v.length > 4) {
                formatted += '/' + v.substring(4, 8);
            }
            e.target.value = formatted;
        }
    });

    // Formatting CSS calendar placeholders dynamically
    document.addEventListener('change', (e) => {
        if (e.target.type === 'date') {
            updateDateMask(e.target);
        }
    });

    function updateDateMask(input) {
        if (input.value) {
            const [year, month, day] = input.value.split('-');
            const formattedDate = `${day}/${month}/${year}`;
            input.setAttribute('data-date-format', formattedDate);
        } else {
            input.setAttribute('data-date-format', 'DD/MM/YYYY');
        }
    }

    // Initialize masks on page load
    document.querySelectorAll('input[type="date"]').forEach(updateDateMask);

    // Functions
    function handleSaveRecord(e) {
        e.preventDefault();

        const entryDate = document.getElementById('entry-date').value;
        const tenantName = document.getElementById('tenant-name').value;
        const tenantId = document.getElementById('tenant-id').value || '';
        const rentStart = parseDateToISO(document.getElementById('rent-start').value);
        const rentEnd = parseDateToISO(document.getElementById('rent-end').value);
        const amountPaid = parseFloat(document.getElementById('amount-paid').value);

        if (!entryDate || !tenantName || !rentStart || !rentEnd || isNaN(amountPaid)) {
            alert('Please fill in all required fields correctly in DD/MM/YYYY format.');
            return;
        }

        let records = getRecords();

        const newRecord = {
            id: Date.now().toString(),
            entryDate,
            tenantName,
            tenantId,
            rentStart,
            rentEnd,
            amountPaid
        };
        records.push(newRecord);

        document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
        document.getElementById('toast-message').textContent = 'Record Saved!';

        saveRecords(records);

        // Reset form
        rentForm.reset();
        document.querySelectorAll('input[type="date"]').forEach(updateDateMask);

        // Update UI
        renderRecords();

        // Show toast
        showToast();
    }

    function handleInlineSaveRecord(id) {
        const entryDate = document.getElementById(`inline-entry-${id}`).value;
        const tenantName = document.getElementById(`inline-name-${id}`).value;
        const tenantId = document.getElementById(`inline-id-${id}`).value || '';
        const rentStart = parseDateToISO(document.getElementById(`inline-start-${id}`).value);
        const rentEnd = parseDateToISO(document.getElementById(`inline-end-${id}`).value);
        const amountPaid = parseFloat(document.getElementById(`inline-amount-${id}`).value);

        if (!entryDate || !tenantName || !rentStart || !rentEnd || isNaN(amountPaid)) {
            alert('Please fill in all required fields correctly in DD/MM/YYYY format.');
            return;
        }

        let records = getRecords();
        const index = records.findIndex(r => r.id === id);
        if (index !== -1) {
            records[index] = {
                id,
                entryDate,
                tenantName,
                tenantId,
                rentStart,
                rentEnd,
                amountPaid
            };

            saveRecords(records);
            inlineEditingId = null;
            renderRecords();
            document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
            document.getElementById('toast-message').textContent = 'Record Updated!';
            showToast();
        }
    }

    function handleDeleteRecord(id) {
        if (!confirm('Are you sure you want to delete this record?')) return;

        let records = getRecords();
        records = records.filter(record => record.id !== id);
        saveRecords(records);
        renderRecords();
    }

    function getRecords() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    function saveRecords(records) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }

    function loadRecords() {
        renderRecords();
    }

    function renderRecords() {
        let records = getRecords();
        tableBody.innerHTML = '';

        if (records.length === 0 && (!searchInput || !searchInput.value)) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            ${ICONS.folderOpen}
                            <p>No records found. Add your first tenant above to get started.</p>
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
                    <td colspan="7">
                        <div class="empty-state">
                            ${ICONS.folderOpen}
                            <p>No records matching search.</p>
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
                if (sortVal === 'date-desc') {
                    return new Date(b.entryDate) - new Date(a.entryDate);
                } else if (sortVal === 'date-asc') {
                    return new Date(a.entryDate) - new Date(b.entryDate);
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
                    <td><input type="date" id="inline-entry-${record.id}" value="${record.entryDate}" data-date-format="${formatDate(record.entryDate) || 'DD/MM/YYYY'}" max="9999-12-31" class="inline-input"></td>
                    <td><input type="text" id="inline-name-${record.id}" value="${escapeHTML(record.tenantName)}" class="inline-input"></td>
                    <td><input type="text" id="inline-id-${record.id}" value="${escapeHTML(record.tenantId || '')}" class="inline-input" placeholder="Optional/CCCD"></td>
                    <td><input type="text" id="inline-start-${record.id}" value="${formatDate(record.rentStart)}" class="date-input inline-input" placeholder="DD/MM/YYYY" maxlength="10"></td>
                    <td><input type="text" id="inline-end-${record.id}" value="${formatDate(record.rentEnd)}" class="date-input inline-input" placeholder="DD/MM/YYYY" maxlength="10"></td>
                    <td><input type="number" id="inline-amount-${record.id}" value="${record.amountPaid}" min="0" class="inline-input"></td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="btn-primary inline-save-btn" data-id="${record.id}" title="Save Record" style="padding: 0.375rem 0.6rem; font-size: 0.85rem;">
                                ${ICONS.check} Save
                            </button>
                            <button class="btn-secondary inline-cancel-btn" title="Cancel Edit" style="padding: 0.375rem 0.6rem; font-size: 0.85rem; background-color: var(--text-muted);">
                                ${ICONS.xmark} Cancel
                            </button>
                        </div>
                    </td>
                `;
            } else {
                tr.innerHTML = `
                    <td>${formatDate(record.entryDate)}</td>
                    <td><strong>${escapeHTML(record.tenantName)}</strong></td>
                    <td class="text-muted" style="font-size: 0.9em;">${escapeHTML(record.tenantId || '-')}</td>
                    <td>${formatDate(record.rentStart)}</td>
                    <td>${formatDate(record.rentEnd)}</td>
                    <td class="text-right">${formatCurrency(record.amountPaid)}</td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="btn-edit edit-btn" data-id="${record.id}" title="Edit Record">
                                ${ICONS.pen} Edit
                            </button>
                            <button class="btn-danger delete-btn" data-id="${record.id}" title="Delete Record">
                                ${ICONS.trash} Delete
                            </button>
                        </div>
                    </td>
                `;
            }

            tableBody.appendChild(tr);
        });

        calculateAndDisplayTotal(records);
    }

    function calculateAndDisplayTotal(records) {
        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);
        updateTotal(total);
    }

    function updateTotal(amount) {
        totalAmountSpan.textContent = formatCurrency(amount);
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
    function handleBackupCSV() {
        const records = getRecords();

        if (records.length === 0) {
            alert('No records available to backup.');
            return;
        }

        const headers = ['Entry Date', 'Tenant Name', 'Tenant ID', 'Rent Start Date', 'Rent End Date', 'Amount Paid (VND)'];

        const rows = records.map(record => [
            record.entryDate,
            `"${record.tenantName.replace(/"/g, '""')}"`, // escape quotes in tenant name
            `"${record.tenantId ? record.tenantId.replace(/"/g, '""') : ''}"`, // export ID if exists
            record.rentStart,
            record.rentEnd,
            record.amountPaid
        ]);

        const total = records.reduce((sum, record) => sum + record.amountPaid, 0);

        // Append a Total logic row structured to match columns
        rows.push(['', '', '', '', '"Total Paid:"', total]);

        const csvContent = [
            'sep=,',
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob(["\ufeff", csvContent], { type: 'text/csv;charset=utf-8;' }); // \ufeff is BOM for Excel UTF-8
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
        reader.onload = function (event) {
            const result = event.target.result;
            // Handle optional BOM (\ufeff)
            const text = result.replace(/^\uFEFF/, '');

            const lines = text.split('\n');
            // Remove 'sep=,' if it exists on line 0
            if (lines[0] && lines[0].trim() === 'sep=,') {
                lines.shift();
            }

            if (lines.length < 2) {
                alert('The CSV file appears to be empty or invalid.');
                return;
            }

            // Skip Header row
            lines.shift();

            const importedRecords = [];
            const timestamp = Date.now();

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

                // We expect 6 columns based on our export: 'Entry Date', 'Tenant Name', 'Tenant ID', 'Rent Start Date', 'Rent End Date', 'Amount Paid (VND)'
                if (values.length >= 6) {
                    const rawEntryMode = values[0];
                    // Some dates might come in as YYYY-MM-DD from raw internal or DD/MM/YYYY from UI... Excel export uses the raw internal YYYY-MM-DD currently for EntryDate in our code (line 354: record.entryDate). Let's be safe.
                    // Wait, our backupCSV exports: record.entryDate (YYYY-MM-DD), record.rentStart (YYYY-MM-DD). Perfect.

                    const tenantName = values[1].replace(/^"|"$/g, '').replace(/""/g, '"');
                    const tenantId = values[2].replace(/^"|"$/g, '').replace(/""/g, '"');
                    const amountPaidStr = values[5].replace(/[^0-9.-]+/g, ""); // Strip " VND" or quotes

                    importedRecords.push({
                        id: (timestamp + index).toString(),
                        entryDate: values[0].replace(/^"|"$/g, ''),
                        tenantName: tenantName,
                        tenantId: tenantId,
                        rentStart: values[3].replace(/^"|"$/g, ''),
                        rentEnd: values[4].replace(/^"|"$/g, ''),
                        amountPaid: parseFloat(amountPaidStr) || 0
                    });
                }
            });

            if (importedRecords.length > 0) {
                let existingRecords = getRecords();
                // To prevent duplicates if they just downloaded and uploaded, we could check IDs, 
                // but since IDs are generated locally, merging everything is safest for a strict "restore".
                const finalRecords = [...existingRecords, ...importedRecords];
                saveRecords(finalRecords);
                renderRecords();

                document.getElementById('toast-icon').innerHTML = ICONS.circleCheck;
                document.getElementById('toast-message').textContent = `Successfully imported ${importedRecords.length} records!`;
                showToast();
            } else {
                alert('No valid records found to import.');
            }
        };

        reader.readAsText(file);
        // Reset input so the same file can be selected again if needed
        e.target.value = '';
    }

    // Export to PDF
    function handleExportPDF() {
        const records = getRecords();

        if (records.length === 0) {
            alert('No records available to export.');
            return;
        }

        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text('Rent Management - Output Report', 14, 22);

        // Generation Date
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

        // AutoTable implementation
        const tableColumn = ["Entry Date", "Tenant Name", "Tenant ID", "Rent Start", "Rent End", "Amount Paid"];
        const tableRows = [];

        records.forEach(record => {
            const rowData = [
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
            foot: [['', '', '', '', 'Total Paid:', formatCurrency(total)]],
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
        const [year, month, day] = dateString.split('-');
        return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }

    function parseDateToISO(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('/');
        if (parts.length === 3 && parts[2].length === 4) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`; // Stores safely back to YYYY-MM-DD format logically
        }
        return '';
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
