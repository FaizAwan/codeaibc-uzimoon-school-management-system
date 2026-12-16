/* Public marketing pages */
const PublicPages = (() => {
    const home = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero">
                <h2>Run your whole school from one place</h2>
                <p>Students, attendance, fees, exams, library, transport and payroll — organised in one calm, fast interface. This demo runs entirely in your browser.</p>
                <div class="hero-actions">
                    <a class="btn-primary" href="#/dashboard">Open the dashboard</a>
                    <a class="btn-secondary" href="#/features">See the features</a>
                </div>
            </section>
            <section class="section">
                <h3>What you can do here</h3>
                <div class="grid-3">
                    <div class="card"><h3>Admissions to results</h3><p>Record admissions, classes, timetables, homework, exams and marks with automatic percentages.</p></div>
                    <div class="card"><h3>Money made clear</h3><p>Fee structures, challans, payments, scholarships, expenses and payroll — with totals you can trust.</p></div>
                    <div class="card"><h3>Everything auditable</h3><p>Every change is logged automatically, and financial records are never erased, only cancelled with a reason.</p></div>
                </div>
            </section>`;
    };

    const about = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>About SchoolDemo</h2>
            <p>A teaching project: a complete school management front end built with plain HTML, CSS and JavaScript, storing data in your browser so you can explore safely.</p></section>
            <section class="section card"><h3>How it works</h3>
            <ol class="steps">
                <li>All screens read and write through one storage layer (data.js), so a real server can replace it later.</li>
                <li>Every module is described in a registry, and one engine renders all screens the same way.</li>
                <li>The dashboard, attendance and fee totals are calculated from the actual stored records.</li>
            </ol></section>`;
    };

    const features = () => {
        const groups = {};
        Object.entries(MODULES).forEach(([k, m]) => { (groups[m.group] ||= []).push(m.label); });
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Features</h2>
            <p>32 management modules, grouped the way a school actually works.</p></section>
            <div class="grid-3">
            ${Object.entries(groups).map(([g, labels]) => `
                <div class="card"><h3>${UI.esc(g)}</h3>
                <ul style="margin-top:.5rem;padding-left:1.1rem">${labels.map(l => `<li>${UI.esc(l)}</li>`).join('')}</ul></div>`).join('')}
            </div>`;
    };

    const services = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Services</h2>
            <p>Beyond the software, a school needs setup, training and support. Here is what a real deployment would include.</p></section>
            <div class="grid-3">
                <div class="card"><h3>Setup and data entry</h3><p>Import your existing students, fee structures and staff records when you start.</p></div>
                <div class="card"><h3>Staff training</h3><p>Short sessions for admin, teachers and accounts staff on the modules they use.</p></div>
                <div class="card"><h3>Reports</h3><p>Printable lists for every module, plus export and import of all data as JSON.</p></div>
            </div>`;
    };

    const contact = () => {
        document.getElementById('main-content').innerHTML = `
            <section class="hero"><h2>Contact us</h2>
            <p>Messages sent here are saved to the Contact messages module — inside this browser only.</p></section>
            <div class="card" style="max-width:560px;margin:0 auto">
                <form id="contact-form" novalidate>
                    <div class="form-group"><label for="c-name">Your name *</label><input id="c-name" required><div class="error" data-err="name"></div></div>
                    <div class="form-group"><label for="c-email">Email *</label><input id="c-email" type="email" required><div class="error" data-err="email"></div></div>
                    <div class="form-group"><label for="c-msg">Message *</label><textarea id="c-msg" required></textarea><div class="error" data-err="message"></div></div>
                    <div class="form-actions"><button class="btn-primary" type="submit">Send message</button></div>
                </form>
            </div>`;
        document.getElementById('contact-form').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('c-name').value.trim();
            const email = document.getElementById('c-email').value.trim();
            const message = document.getElementById('c-msg').value.trim();
            let ok = true;
            const err = k => { document.querySelector(`[data-err="${k}"]`).textContent = ''; return { set t(v) { if (v) { document.querySelector(`[data-err="${k}"]`).textContent = v; ok = false; } } }; };
            err('name').t = name ? '' : 'Please enter your name.';
            err('email').t = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? '' : 'Please enter a valid email.';
            err('message').t = message ? '' : 'Please write a message.';
            if (!ok) return;
            Storage.create('contactMessages', { name, email, message, date: new Date().toISOString().slice(0, 10), handled: 'No' });
            UI.toast('Message saved. See it under Admin → Contact messages.');
            e.target.reset();
        });
    };

    return { home, about, features, services, contact };
})();