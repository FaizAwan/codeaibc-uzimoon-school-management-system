/* SaaS screens: pricing, login, signup, tenant dashboard, super admin, and the DYNAMIC page */
const SaasPages = (() => {
    const pricing = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Simple pricing</h2>
            <p>One plan, one price. This is a demo — no real payment is collected.</p></section>
            <div class="grid-3" style="max-width:900px;margin:0 auto">
                <div class="card price-card">
                    <h3>Growth</h3>
                    <div class="price">PKR 6,000<span style="font-size:.9rem;color:var(--color-muted)"> /month</span></div>
                    <ul>
                        <li>All 32 modules</li>
                        <li>Unlimited classes and sections</li>
                        <li>Printable reports</li>
                        <li>Data export and import</li>
                        <li>Audit log included</li>
                    </ul>
                    <a class="btn-primary" href="#/signup">Start with this plan</a>
                </div>
            </div>`;
    };

    const login = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Log in</h2><p>Demo only — pick a role and press log in. No password is collected.</p></section>
            <div class="card" style="max-width:420px;margin:0 auto">
                <form id="login-form">
                    <div class="form-group"><label for="role">Role</label>
                        <select id="role">
                            <option>Admin</option><option>Teacher</option><option>Student</option><option>Parent</option>
                        </select></div>
                    <div class="form-actions"><button class="btn-primary" type="submit">Log in</button>
                    <a class="btn-secondary" href="#/signup">Sign up</a></div>
                </form>
            </div>`;
        document.getElementById('login-form').addEventListener('submit', e => {
            e.preventDefault();
            const role = document.getElementById('role').value;
            sessionStorage.setItem('demo_role', role);
            UI.toast('Logged in as ' + role + ' (demo).');
            location.hash = '#/tenant';
        });
    };

    const signup = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Sign up</h2><p>Creates a demo tenant record in this browser. No real data is collected.</p></section>
            <div class="card" style="max-width:480px;margin:0 auto">
                <form id="signup-form" novalidate>
                    <div class="form-group"><label for="su-school">School name *</label><input id="su-school" required><div class="error" id="su-err"></div></div>
                    <div class="form-group"><label for="su-city">City *</label><input id="su-city" required></div>
                    <div class="form-actions"><button class="btn-primary" type="submit">Create demo tenant</button></div>
                </form>
            </div>`;
        document.getElementById('signup-form').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('su-school').value.trim();
            const city = document.getElementById('su-city').value.trim();
            if (!name || !city) { document.getElementById('su-err').textContent = 'School name and city are required.'; return; }
            Storage.create('tenants', { name, plan: 'Growth', status: 'Active' });
            Storage.create('branches', { name: name + ' — main campus', city, phone: '' });
            UI.toast('Demo tenant created. Find it under SaaS admin → Tenants.');
            location.hash = '#/tenant';
        });
    };

    const tenant = () => {
        const role = sessionStorage.getItem('demo_role') || 'Admin';
        const t = Storage.list('tenants')[0];
        document.getElementById('main-content').innerHTML = `
            <div class="page-head"><div><h2>Tenant dashboard</h2><p>Signed in as <strong>${UI.esc(role)}</strong> (demo). Tenant: ${UI.esc(t ? t.name : 'none yet')}</p></div>
            <button class="btn-secondary" id="logout">Log out</button></div>
            <div class="kpi-grid">
                <div class="kpi"><div class="kpi-label">Plan</div><div class="kpi-value">${UI.esc(t ? t.plan : '—')}</div><div class="kpi-note">PKR 6,000 per month</div></div>
                <div class="kpi"><div class="kpi-label">Students</div><div class="kpi-value">${Storage.list('students').length}</div></div>
                <div class="kpi"><div class="kpi-label">Staff</div><div class="kpi-value">${Storage.list('teachers').length}</div></div>
                <div class="kpi"><div class="kpi-label">Subscription</div><div class="kpi-value">${UI.esc(Storage.list('subscriptions')[0]?.status || '—')}</div></div>
            </div>
            <div class="card"><h3>What this role can do</h3>
            <p style="margin-top:.4rem">${role === 'Admin' ? 'Everything: all 32 modules, users, settings and finance.' :
                role === 'Teacher' ? 'Attendance, homework, marks and timetables.' :
                role === 'Student' ? 'View homework, marks, events and fee challans.' :
                'View child attendance, fee challans and school notices.'}
            <br><span style="color:var(--color-muted)">In this demo every screen stays open so you can explore.</span></p></div>`;
        document.getElementById('logout').addEventListener('click', () => {
            sessionStorage.removeItem('demo_role');
            UI.toast('Logged out.');
            location.hash = '#/home';
        });
    };

    const superAdmin = () => {
        const tenants = Storage.list('tenants');
        const subs = Storage.list('subscriptionPayments').filter(p => p.status !== 'Cancelled');
        const revenue = subs.reduce((s, p) => s + Number(p.amount || 0), 0);
        document.getElementById('main-content').innerHTML = `
            <div class="page-head"><div><h2>Super admin</h2><p>Platform overview across all tenants (demo data).</p></div></div>
            <div class="kpi-grid">
                <div class="kpi"><div class="kpi-label">Tenants</div><div class="kpi-value">${tenants.length}</div></div>
                <div class="kpi"><div class="kpi-label">Subscription revenue</div><div class="kpi-value">${UI.money(revenue)}</div><div class="kpi-note">${subs.length} payments, cancelled excluded</div></div>
                <div class="kpi"><div class="kpi-label">Active subscriptions</div><div class="kpi-value">${Storage.list('subscriptions').filter(s => s.status === 'Active').length}</div></div>
            </div>
            <p style="margin:1rem 0"><a class="btn-secondary" href="#/tenants">Manage tenants</a>
            <a class="btn-secondary" href="#/plans">Manage plans</a>
            <a class="btn-secondary" href="#/subscriptionPayments">Subscription payments</a></p>`;
    };

    const dynamic = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Do you want to make this DYNAMIC?</h2>
            <p>Right now everything lives only in this browser (localStorage). Clearing your browser data erases it, and two people cannot see each other's changes.</p></section>
            <section class="section card"><h3>The next step: Python + PostgreSQL</h3>
            <ol class="steps">
                <li>Keep the same screens — they already talk to one storage layer, so only that layer changes.</li>
                <li>Replace data.js with a small API (Flask or Django) and PostgreSQL tables for students, fees, exams and the rest.</li>
                <li>Add real logins with hashed passwords and roles (admin, teacher, student, parent).</li>
                <li>Move business rules to the server: fee totals, attendance and marks are calculated there so everyone sees the same numbers.</li>
                <li>Deploy to a live server, so many users work together on the same data at once.</li>
            </ol>
            <p style="margin-top:1rem"><a class="btn-primary" href="#/dashboard">Back to the dashboard</a></p></section>`;
    };

    return { pricing, login, signup, tenant, superAdmin, dynamic };
})();