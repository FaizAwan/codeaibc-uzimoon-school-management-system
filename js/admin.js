/* Admin dashboard: demo data in localStorage, KPIs, chart, members CRUD, fees, attendance */
const Admin = (() => {
    const KEY = 'ironflex_admin_demo';
    const today = () => new Date().toISOString().slice(0, 10);
    const monthKey = (d) => d.slice(0, 7);
    const rs = n => 'Rs ' + Number(n || 0).toLocaleString('en-PK');

    /* ---------- demo data ---------- */
    function seed() {
        const names = [
            ['Ahmed Raza', 'monthly'], ['Zainab Fatima', 'quarterly'], ['Usman Tariq', 'yearly'],
            ['Hira Shahid', 'monthly'], ['Faisal Mehmood', 'quarterly'], ['Maryam Aslam', 'monthly'],
            ['Shahzaib Ali', 'yearly'], ['Komal Saeed', 'quarterly'], ['Danish Iqbal', 'monthly'], ['Rabia Anwar', 'yearly']
        ];
        const members = names.map(([name, plan], i) => {
            const join = new Date(2025, i % 10, 1 + (i * 2) % 27).toISOString().slice(0, 10);
            const expiry = new Date(new Date(join).getTime() + (plan === 'yearly' ? 365 : plan === 'quarterly' ? 90 : 30) * 86400000).toISOString().slice(0, 10);
            return { id: 'm' + i, name, phone: '03' + (10 + i) + ' ' + String(1234567 + i * 111111).slice(0, 7), plan, join, expiry, status: expiry >= today() ? 'Active' : 'Expired' };
        });
        const payments = [];
        // last 6 months of collection history for the chart
        for (let m = 5; m >= 0; m--) {
            const d = new Date(); d.setMonth(d.getMonth() - m);
            const mk = monthKey(d.toISOString());
            members.forEach((mem, i) => {
                if ((i + m) % 2 === 0) return; // not everyone paid every month
                const amount = mem.plan === 'yearly' ? 2000 : mem.plan === 'quarterly' ? 2500 : 3000;
                payments.push({ id: 'p' + mk + i, member: mem.name, amount, month: mk, date: mk + '-05', method: 'Cash' });
            });
        }
        return { members, payments, attendance: {} };
    }

    const load = () => {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) { console.error('Admin data unreadable, reseeding.', e); }
        const db = seed();
        localStorage.setItem(KEY, JSON.stringify(db));
        return db;
    };
    const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

    /* ---------- helpers ---------- */
    const planPrice = (p) => p === 'yearly' ? 24000 : p === 'quarterly' ? 7500 : 3000;
    const planName = (p) => p === 'yearly' ? 'Yearly' : p === 'quarterly' ? '3 Months' : 'Monthly';

    function pendingFees(db) {
        const mk = monthKey(today());
        return db.members.filter(m => m.status === 'Active')
            .filter(m => !db.payments.some(p => p.member === m.name && p.month === mk))
            .map(m => ({ ...m, due: planPrice(m.plan) }));
    }

    let tab = 'overview';
    let search = '';

    /* ---------- render ---------- */
    function render() {
        const db = load();
        const shell = document.getElementById('app');
        shell.innerHTML = `
        <div class="admin-shell">
            <div class="admin-top">
                <div><h2>Admin Dashboard</h2><p class="muted">Demo mode — data is saved in this browser only.</p></div>
                <div class="tabs" role="tablist">
                    <button class="tab ${tab === 'overview' ? 'active' : ''}" data-tab="overview">Overview</button>
                    <button class="tab ${tab === 'members' ? 'active' : ''}" data-tab="members">Members</button>
                    <button class="tab ${tab === 'fees' ? 'active' : ''}" data-tab="fees">Fees</button>
                    <button class="tab ${tab === 'attendance' ? 'active' : ''}" data-tab="attendance">Attendance</button>
                </div>
            </div>
            <div id="admin-body"></div>
        </div>`;
        shell.querySelectorAll('[data-tab]').forEach(b =>
            b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
        ({ overview: overview, members: members, fees: fees, attendance: attendance })[tab](db);
    }

    /* ---------- overview ---------- */
    function overview(db) {
        const mk = monthKey(today());
        const collected = db.payments.filter(p => p.month === mk).reduce((s, p) => s + p.amount, 0);
        const pending = pendingFees(db).reduce((s, m) => s + m.due, 0);
        const presentToday = (db.attendance[today()] || []).length;

        // last 6 months chart
        const months = [];
        for (let m = 5; m >= 0; m--) {
            const d = new Date(); d.setMonth(d.getMonth() - m);
            months.push(monthKey(d.toISOString()));
        }
        const totals = months.map(mk2 => db.payments.filter(p => p.month === mk2).reduce((s, p) => s + p.amount, 0));
        const max = Math.max(...totals, 1);

        document.getElementById('admin-body').innerHTML = `
        <div class="kpis">
            <div class="kpi"><div class="label">Total Members</div><div class="value">${db.members.length}</div></div>
            <div class="kpi"><div class="label">Today's Attendance</div><div class="value">${presentToday}</div></div>
            <div class="kpi"><div class="label">This Month's Collection</div><div class="value">${rs(collected)}</div></div>
            <div class="kpi"><div class="label">Pending Fees</div><div class="value">${rs(pending)}</div></div>
        </div>
        <div class="card">
            <h3>Fee collection — last 6 months</h3>
            <div class="chart" role="img" aria-label="Bar chart of fee collections for the last six months">
                ${months.map((mk2, i) => `
                <div class="col">
                    <div class="bar" style="height:${Math.max(4, totals[i] / max * 100)}%"></div>
                    <small>${mk2.slice(5)}/${mk2.slice(2, 4)}</small>
                </div>`).join('')}
            </div>
        </div>`;
    }

    /* ---------- members ---------- */
    function members(db) {
        const q = search.toLowerCase();
        const rows = db.members
            .filter(m => !q || m.name.toLowerCase().includes(q) || m.phone.includes(q))
            .map(m => `<tr>
                <td>${Site.esc(m.name)}</td><td>${Site.esc(m.phone)}</td><td>${planName(m.plan)}</td>
                <td>${m.join}</td><td>${m.expiry}</td>
                <td><span class="badge ${m.status === 'Active' ? 'ok' : 'err'}">${m.status}</span></td>
                <td><div class="row-actions">
                    <button class="btn btn-outline btn-sm" data-edit="${m.id}">Edit</button>
                    <button class="btn btn-danger btn-sm" data-del="${m.id}">Delete</button>
                </div></td>
            </tr>`).join('');

        document.getElementById('admin-body').innerHTML = `
        <div class="toolbar">
            <button class="btn btn-lime btn-sm" id="add-member">Add Member</button>
            <input type="search" id="member-search" placeholder="Search name or phone…" aria-label="Search members" value="${Site.esc(search)}">
        </div>
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Name</th><th>Phone</th><th>Plan</th><th>Join date</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows || `<tr><td colspan="7"><div class="empty">No members match your search.</div></td></tr>`}</tbody>
        </table></div>`;

        document.getElementById('add-member').addEventListener('click', () => memberForm(null));
        document.getElementById('member-search').addEventListener('input', e => { search = e.target.value; members(load()); });
        document.getElementById('admin-body').querySelectorAll('[data-edit]').forEach(b =>
            b.addEventListener('click', () => memberForm(b.dataset.edit)));
        document.getElementById('admin-body').querySelectorAll('[data-del]').forEach(b =>
            b.addEventListener('click', () => {
                const db2 = load();
                const m = db2.members.find(x => x.id === b.dataset.del);
                Site.modal('Delete member', `
                    <p>Delete <strong>${Site.esc(m.name)}</strong>? This cannot be undone.</p>
                    <div class="form-actions">
                        <button class="btn btn-danger" id="del-yes">Delete</button>
                        <button class="btn btn-outline" id="del-no">Keep</button>
                    </div>`);
                document.getElementById('del-yes').addEventListener('click', () => {
                    const db3 = load();
                    db3.members = db3.members.filter(x => x.id !== m.id);
                    save(db3); Site.closeModal(); Site.toast('Member deleted.'); render();
                });
                document.getElementById('del-no').addEventListener('click', Site.closeModal);
            }));
    }

    function memberForm(editId) {
        const db = load();
        const m = editId ? db.members.find(x => x.id === editId) : { name: '', phone: '', plan: 'monthly', join: today(), expiry: today() };
        const back = Site.modal(editId ? 'Edit member' : 'Add member', `
            <form id="member-form" novalidate>
                <div class="field"><label for="m-name">Name *</label><input id="m-name" value="${Site.esc(m.name)}" required><div class="err" id="m-name-err"></div></div>
                <div class="field"><label for="m-phone">Phone *</label><input id="m-phone" type="tel" value="${Site.esc(m.phone)}" required><div class="err" id="m-phone-err"></div></div>
                <div class="field"><label for="m-plan">Plan</label>
                    <select id="m-plan">
                        <option value="monthly" ${m.plan === 'monthly' ? 'selected' : ''}>Monthly — Rs 3,000</option>
                        <option value="quarterly" ${m.plan === 'quarterly' ? 'selected' : ''}>3 Months — Rs 7,500</option>
                        <option value="yearly" ${m.plan === 'yearly' ? 'selected' : ''}>Yearly — Rs 24,000</option>
                    </select></div>
                <div class="field"><label for="m-join">Join date *</label><input id="m-join" type="date" value="${m.join}" required></div>
                <div class="field"><label for="m-expiry">Expiry date *</label><input id="m-expiry" type="date" value="${m.expiry}" required></div>
                <div class="form-actions">
                    <button class="btn btn-lime" type="submit">${editId ? 'Save changes' : 'Add member'}</button>
                    <button class="btn btn-outline" type="button" id="m-cancel">Cancel</button>
                </div>
            </form>`);
        document.getElementById('m-cancel').addEventListener('click', Site.closeModal);
        document.getElementById('member-form').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('m-name').value.trim();
            const phone = document.getElementById('m-phone').value.trim();
            const plan = document.getElementById('m-plan').value;
            const join = document.getElementById('m-join').value;
            const expiry = document.getElementById('m-expiry').value;
            document.getElementById('m-name-err').textContent = name ? '' : 'Name is required.';
            document.getElementById('m-phone-err').textContent = /^0?3\d{2}[\s-]?\d{7}$/.test(phone) ? '' : 'Enter a valid mobile number.';
            if (!name || !/^0?3\d{2}[\s-]?\d{7}$/.test(phone)) return;
            const db2 = load();
            const status = expiry >= today() ? 'Active' : 'Expired';
            if (editId) {
                const idx = db2.members.findIndex(x => x.id === editId);
                db2.members[idx] = { ...db2.members[idx], name, phone, plan, join, expiry, status };
                Site.toast('Member updated.');
            } else {
                db2.members.push({ id: 'm' + Date.now(), name, phone, plan, join, expiry, status });
                Site.toast('Member added.');
            }
            save(db2); Site.closeModal(); render();
        });
    }

    /* ---------- fees ---------- */
    function fees(db) {
        const mk = monthKey(today());
        const pending = pendingFees(db);
        document.getElementById('admin-body').innerHTML = `
        <div class="toolbar"><button class="btn btn-lime btn-sm" id="pay-btn">Record a Payment</button></div>
        <h3 style="margin-bottom:.6rem">Pending fees — ${mk}</h3>
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Member</th><th>Phone</th><th>Plan</th><th>Due</th><th>Remind</th></tr></thead>
            <tbody>${pending.length ? pending.map(p => `<tr>
                <td>${Site.esc(p.name)}</td><td>${Site.esc(p.phone)}</td><td>${planName(p.plan)}</td><td>${rs(p.due)}</td>
                <td><button class="btn btn-outline btn-sm" data-remind="${Site.esc(p.name)}" data-due="${p.due}">WhatsApp</button></td>
            </tr>`).join('') : `<tr><td colspan="5"><div class="empty">No pending fees this month — everyone paid.</div></td></tr>`}</tbody>
        </table></div>
        <h3 style="margin:1.4rem 0 .6rem">Payment history</h3>
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Member</th><th>Amount</th><th>Month</th><th>Date</th><th>Method</th></tr></thead>
            <tbody>${db.payments.slice().reverse().map(p => `<tr>
                <td>${Site.esc(p.member)}</td><td>${rs(p.amount)}</td><td>${p.month}</td><td>${p.date}</td><td>${Site.esc(p.method)}</td>
            </tr>`).join('') || `<tr><td colspan="5"><div class="empty">No payments recorded yet.</div></td></tr>`}</tbody>
        </table></div>`;

        document.getElementById('pay-btn').addEventListener('click', () => paymentForm());
        document.getElementById('admin-body').querySelectorAll('[data-remind]').forEach(b =>
            b.addEventListener('click', () => {
                const text = encodeURIComponent(`Assalam-o-Alaikum ${b.dataset.remind}, your IronFlex Gym fee of Rs ${Number(b.dataset.due).toLocaleString('en-PK')} is due for ${mk}. Please visit the gym to pay. Thank you!`);
                window.open(`https://wa.me/${Site.WHATSAPP}?text=${text}`, '_blank');
            }));
    }

    function paymentForm() {
        const db = load();
        const back = Site.modal('Record a payment', `
            <form id="pay-form" novalidate>
                <div class="field"><label for="pay-member">Member *</label>
                    <select id="pay-member">${db.members.map(m => `<option value="${Site.esc(m.name)}">${Site.esc(m.name)}</option>`).join('')}</select></div>
                <div class="field"><label for="pay-amount">Amount (Rs) *</label><input id="pay-amount" type="number" min="500" required inputmode="numeric"><div class="err" id="pay-amount-err"></div></div>
                <div class="field"><label for="pay-month">Month (YYYY-MM) *</label><input id="pay-month" value="${monthKey(today())}" required></div>
                <div class="field"><label for="pay-method">Method</label>
                    <select id="pay-method"><option>Cash</option><option>Bank transfer</option><option>JazzCash</option></select></div>
                <div class="form-actions">
                    <button class="btn btn-lime" type="submit">Save payment</button>
                    <button class="btn btn-outline" type="button" id="pay-cancel">Cancel</button>
                </div>
            </form>`);
        document.getElementById('pay-cancel').addEventListener('click', Site.closeModal);
        document.getElementById('pay-form').addEventListener('submit', e => {
            e.preventDefault();
            const member = document.getElementById('pay-member').value;
            const amount = Number(document.getElementById('pay-amount').value);
            const month = document.getElementById('pay-month').value;
            const method = document.getElementById('pay-method').value;
            const errEl = document.getElementById('pay-amount-err');
            errEl.textContent = '';
            if (!amount || amount < 500) { errEl.textContent = 'Enter an amount of at least Rs 500.'; return; }
            if (!/^\d{4}-\d{2}$/.test(month)) { errEl.textContent = 'Month must look like 2025-06.'; return; }
            const db2 = load();
            db2.payments.push({ id: 'p' + Date.now(), member, amount, month, date: today(), method });
            save(db2); Site.closeModal(); Site.toast('Payment recorded.'); render();
        });
    }

    /* ---------- attendance ---------- */
    function attendance(db) {
        const marked = db.attendance[today()] || [];
        document.getElementById('admin-body').innerHTML = `
        <div class="kpis">
            <div class="kpi"><div class="label">Present today</div><div class="value">${marked.length}</div></div>
            <div class="kpi"><div class="label">Absent / unmarked</div><div class="value">${db.members.length - marked.length}</div></div>
        </div>
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Member</th><th>Plan</th><th>Status</th><th>Mark</th></tr></thead>
            <tbody>${db.members.map(m => {
                const present = marked.includes(m.id);
                return `<tr>
                    <td>${Site.esc(m.name)}</td><td>${planName(m.plan)}</td>
                    <td><span class="badge ${present ? 'ok' : 'err'}">${present ? 'Present' : 'Absent'}</span></td>
                    <td><button class="btn ${present ? 'btn-outline' : 'btn-lime'} btn-sm" data-att="${m.id}">Mark ${present ? 'Absent' : 'Present'}</button></td>
                </tr>`;
            }).join('')}</tbody>
        </table></div>`;
        document.getElementById('admin-body').querySelectorAll('[data-att]').forEach(b =>
            b.addEventListener('click', () => {
                const db2 = load();
                const list = db2.attendance[today()] || (db2.attendance[today()] = []);
                const id = b.dataset.att;
                const idx = list.indexOf(id);
                if (idx === -1) list.push(id); else list.splice(idx, 1);
                save(db2); render();
            }));
    }

    return { render };
})();