/* Dashboard: KPIs computed from the real stored data */
const DashboardPage = (() => {
    const render = () => {
        const students = Storage.list('students');
        const payments = Storage.list('feePayments').filter(p => p.status !== 'Cancelled');
        const attendance = Storage.list('studentAttendance');
        const marks = Storage.list('marks');
        const expenses = Storage.list('expenses').filter(e => e.status !== 'Cancelled');
        const events = Storage.list('events').slice(0, 5);
        const audit = Storage.list('audit').slice(-6).reverse();

        const feeTotal = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
        const expenseTotal = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
        const present = attendance.filter(a => a.status === 'Present').length;
        const attPct = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
        const avgMarks = marks.length
            ? (marks.reduce((s, m) => s + (m.totalMarks ? (m.marksObtained / m.totalMarks) * 100 : 0), 0) / marks.length).toFixed(1)
            : '—';

        document.getElementById('main-content').innerHTML = `
            <div class="banner">
                <p><strong>This is a browser-only demo.</strong> All data lives in this browser's localStorage — nothing is sent anywhere.</p>
                <a class="btn-secondary" href="#/dynamic">Do you want to make this DYNAMIC?</a>
            </div>
            <div class="page-head"><div><h2>Dashboard</h2><p>Overview of your school, calculated live from the stored data.</p></div>
                <div class="form-actions" style="margin:0">
                    <button class="btn-secondary" id="export-btn">Export JSON</button>
                    <button class="btn-secondary" id="import-btn">Import JSON</button>
                </div>
            </div>
            <div class="kpi-grid">
                <div class="kpi"><div class="kpi-label">Students</div><div class="kpi-value">${students.length}</div><div class="kpi-note">active records</div></div>
                <div class="kpi"><div class="kpi-label">Fees collected</div><div class="kpi-value">${UI.money(feeTotal)}</div><div class="kpi-note">${payments.length} payments, cancelled excluded</div></div>
                <div class="kpi"><div class="kpi-label">Student attendance</div><div class="kpi-value">${attPct}%</div><div class="kpi-note">${present} present of ${attendance.length} entries</div></div>
                <div class="kpi"><div class="kpi-label">Average exam score</div><div class="kpi-value">${avgMarks}${avgMarks !== '—' ? '%' : ''}</div><div class="kpi-note">${marks.length} mark entries</div></div>
                <div class="kpi"><div class="kpi-label">Expenses</div><div class="kpi-value">${UI.money(expenseTotal)}</div><div class="kpi-note">${expenses.length} paid records</div></div>
                <div class="kpi"><div class="kpi-label">Net (fees − expenses)</div><div class="kpi-value">${UI.money(feeTotal - expenseTotal)}</div><div class="kpi-note">demo figures only</div></div>
            </div>
            <div class="grid-3">
                <div class="card"><h3>Upcoming events</h3>
                    ${events.length ? `<ul style="margin-top:.6rem;padding-left:1.1rem">${events.map(e => `<li>${UI.esc(e.title)} — ${UI.esc(e.date)}</li>`).join('')}</ul>` : '<p class="empty">No events yet.</p>'}
                </div>
                <div class="card"><h3>Recent activity</h3>
                    ${audit.length ? `<ul style="margin-top:.6rem;padding-left:1.1rem">${audit.map(a => `<li>${UI.esc(a.action)} in ${UI.esc(a.module)} by ${UI.esc(a.user)}</li>`).join('')}</ul>` : '<p class="empty">No activity yet — try adding a record.</p>'}
                </div>
                <div class="card"><h3>Quick actions</h3>
                    <div class="form-actions" style="flex-direction:column;align-items:stretch">
                        <a class="btn-secondary" href="#/students">Manage students</a>
                        <a class="btn-secondary" href="#/feeChallans">Create fee challans</a>
                        <a class="btn-secondary" href="#/marks">Enter exam marks</a>
                        <a class="btn-secondary" href="#/audit">View audit log</a>
                    </div>
                </div>
            </div>`;

        document.getElementById('export-btn').addEventListener('click', () => {
            const blob = new Blob([Storage.exportDB()], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'schooldemo-data.json';
            a.click();
            URL.revokeObjectURL(a.href);
            UI.toast('Data exported as JSON.');
        });
        document.getElementById('import-btn').addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'application/json';
            input.addEventListener('change', () => {
                const file = input.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    if (Storage.importDB(reader.result)) { UI.toast('Data imported.'); render(); }
                    else UI.toast('That file is not a valid export.', 'err');
                };
                reader.readAsText(file);
            });
            input.click();
        });
    };
    return { render };
})();