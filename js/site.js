/* Public website: router, shared helpers, and all public sections */
const Site = (() => {
    /* ---- tiny helpers ---- */
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    const app = () => document.getElementById('app');

    const toast = (msg, type = '') => {
        const el = document.createElement('div');
        el.className = 'toast ' + type;
        el.textContent = msg;
        document.getElementById('toast-root').appendChild(el);
        setTimeout(() => el.remove(), 3200);
    };

    const modal = (title, html) => {
        const root = document.getElementById('modal-root');
        root.innerHTML = '';
        const back = document.createElement('div');
        back.className = 'modal-backdrop';
        back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${html}</div>`;
        back.addEventListener('click', e => { if (e.target === back) root.innerHTML = ''; });
        document.addEventListener('keydown', function onKey(e) {
            if (e.key === 'Escape') { root.innerHTML = ''; document.removeEventListener('keydown', onKey); }
        });
        root.appendChild(back);
        back.querySelector('input, select, textarea, button')?.focus();
        return back;
    };
    const closeModal = () => { document.getElementById('modal-root').innerHTML = ''; };

    /* ---- shared data ---- */
    const PLANS = [
        { id: 'monthly', name: 'Monthly', price: 3000, label: 'Rs 3,000', popular: false,
          features: ['Full gym access', 'Locker room', 'Fitness assessment', 'Cancel anytime'] },
        { id: 'quarterly', name: '3 Months', price: 7500, label: 'Rs 7,500', popular: true,
          features: ['Everything in Monthly', '2 personal training sessions', 'Diet plan included', 'Save Rs 1,500'] },
        { id: 'yearly', name: 'Yearly', price: 24000, label: 'Rs 24,000', popular: false,
          features: ['Everything in 3 Months', '12 personal training sessions', 'Free massage session', 'Best value — 2 months free'] }
    ];

    const TRAINERS = [
        { name: 'Hamza Sheikh', spec: 'Bodybuilding', tone: '#233018' },
        { name: 'Ayesha Khan', spec: 'Yoga & Flexibility', tone: '#1d2a2f' },
        { name: 'Bilal Ahmed', spec: 'CrossFit', tone: '#2f2318' },
        { name: 'Fatima Noor', spec: 'Weight Loss', tone: '#25182b' }
    ];

    const SCHEDULE = [
        ['Monday',    '6:00 AM',  'Strength Training', 'Hamza Sheikh'],
        ['Monday',    '7:00 PM',  'CrossFit',          'Bilal Ahmed'],
        ['Tuesday',   '7:00 AM',  'Yoga',              'Ayesha Khan'],
        ['Wednesday', '6:00 PM',  'HIIT Burn',         'Fatima Noor'],
        ['Thursday',  '6:00 AM',  'Strength Training', 'Hamza Sheikh'],
        ['Friday',    '7:00 PM',  'Yoga',              'Ayesha Khan'],
        ['Saturday',  '9:00 AM',  'CrossFit',          'Bilal Ahmed']
    ];

    const WHATSAPP = '923001234567';

    /* ---- SVG photo placeholders (labelled for replacement with real photos) ---- */
    const photo = (tone, label) =>
        `<svg viewBox="0 0 400 500" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid slice">
            <rect width="400" height="500" fill="${tone}"/>
            <circle cx="200" cy="190" r="70" fill="${'rgba(182,245,66,.18)'}"/>
            <path d="M80 500c0-90 54-150 120-150s120 60 120 150z" fill="rgba(182,245,66,.12)"/>
            <rect x="60" y="440" width="280" height="44" rx="8" fill="rgba(0,0,0,.35)"/>
            <text x="200" y="468" text-anchor="middle" fill="#b6f542" font-family="sans-serif" font-size="17" font-weight="700">${esc(label)}</text>
        </svg>`;

    const heroPhoto = () =>
        `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-label="Gym floor with weights — replace with a real photo">
            <rect width="1440" height="900" fill="#141810"/>
            <g stroke="#2a3126" stroke-width="2">
                ${[0,1,2,3,4,5,6,7].map(i => `<rect x="${120 + i * 160}" y="360" width="70" height="330" rx="10" fill="#1c221a"/>`).join('')}
            </g>
            <circle cx="720" cy="180" r="120" fill="none" stroke="#b6f542" stroke-width="3" opacity=".25"/>
            <text x="720" y="820" text-anchor="middle" fill="#5c6656" font-family="sans-serif" font-size="20">Gym photo placeholder — replace with a real photo of your gym floor</text>
        </svg>`;

    /* ---- scroll reveal ---- */
    const reveal = () => {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: .12 });
        document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    };

    /* ---- animated counters ---- */
    const counters = () => {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                io.unobserve(e.target);
                const target = Number(e.target.dataset.count);
                const dur = 1200, t0 = performance.now();
                const tick = now => {
                    const p = Math.min(1, (now - t0) / dur);
                    e.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (e.target.dataset.suffix || '');
                    if (p < 1) requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
            });
        }, { threshold: .4 });
        document.querySelectorAll('[data-count]').forEach(el => io.observe(el));
    };

    /* ---- pages ---- */
    const home = () => {
        app().innerHTML = `
        <section class="hero">
            <div class="hero-bg">${heroPhoto()}</div>
            <div class="hero-inner">
                <h1>Train Hard. Stay Strong.</h1>
                <p class="sub">IronFlex Gym in Gulberg, Lahore — certified trainers, modern equipment and diet plans built around your body and your schedule.</p>
                <div class="hero-actions">
                    <a class="btn btn-lime" href="#/contact">Join Now</a>
                    <a class="btn btn-outline" href="#/packages">View Packages</a>
                </div>
                <div class="stats">
                    <div class="stat"><b data-count="500" data-suffix="+">0</b><span>Members</span></div>
                    <div class="stat"><b data-count="15" data-suffix="+">0</b><span>Trainers</span></div>
                    <div class="stat"><b data-count="10" data-suffix="+">0</b><span>Years of experience</span></div>
                </div>
            </div>
        </section>
        ${whyChooseUs()}
        ${packagesHTML()}
        ${trainersHTML()}`;
        counters(); reveal();
    };

    const whyChooseUs = () => `
        <section class="block reveal" id="why">
            <div class="block-head"><h2>Why choose us</h2><p>Everything a serious training routine needs, under one roof.</p></div>
            <div class="grid c4">
                ${[
                    ['Modern Equipment', 'Imported machines, free weights and cardio rows maintained daily.'],
                    ['Certified Trainers', 'Every trainer is certified and specialises in a discipline.'],
                    ['Personal Diet Plans', 'Nutrition plans built for your goal — cut, maintain or bulk.'],
                    ['Flexible Timings', 'Open Mon–Sat, 6 AM to 11 PM. Train before or after work.']
                ].map(([t, d]) => `
                <div class="card">
                    <div class="icon"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg></div>
                    <h3>${t}</h3><p>${d}</p>
                </div>`).join('')}
            </div>
        </section>`;

    const packagesHTML = () => `
        <section class="block reveal" id="packages">
            <div class="block-head"><h2>Packages</h2><p>Simple pricing in rupees. No hidden charges, no joining fee.</p></div>
            <div class="grid c3">
                ${PLANS.map(p => `
                <div class="card price-card ${p.popular ? 'popular' : ''}">
                    ${p.popular ? '<span class="popular-tag">Most Popular</span>' : ''}
                    <h3>${p.name}</h3>
                    <div class="price">${p.label}${p.id === 'monthly' ? ' <small>/month</small>' : ''}</div>
                    <ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
                    <button class="btn ${p.popular ? 'btn-lime' : 'btn-outline'}" data-plan="${p.id}">Choose Plan</button>
                </div>`).join('')}
            </div>
        </section>`;

    const trainersHTML = () => `
        <section class="block reveal" id="trainers">
            <div class="block-head"><h2>Our trainers</h2><p>Meet the team that keeps IronFlex members on track.</p></div>
            <div class="grid c4">
                ${TRAINERS.map(t => `
                <div class="card photo-card">
                    <div class="photo">${photo(t.tone, t.name)}</div>
                    <div class="caption"><h3>${t.name}</h3><p>${t.spec}</p></div>
                </div>`).join('')}
            </div>
        </section>`;

    const classesPage = () => {
        app().innerHTML = `
        <section class="block">
            <div class="block-head"><h2>Classes schedule</h2><p>Weekly group classes — included with every membership.</p></div>
            <div class="table-wrap"><table class="table">
                <thead><tr><th>Day</th><th>Time</th><th>Class</th><th>Trainer</th></tr></thead>
                <tbody>${SCHEDULE.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table></div>
        </section>`;
        reveal();
    };

    const bmiPage = () => {
        app().innerHTML = `
        <section class="block" style="max-width:640px">
            <div class="block-head"><h2>BMI Calculator</h2><p>Check your body mass index in seconds.</p></div>
            <div class="card">
                <form id="bmi-form" novalidate>
                    <div class="field"><label for="bmi-h">Height (cm)</label><input id="bmi-h" type="number" min="80" max="250" step="1" required inputmode="numeric"><div class="err" id="bmi-h-err"></div></div>
                    <div class="field"><label for="bmi-w">Weight (kg)</label><input id="bmi-w" type="number" min="25" max="300" step="0.1" required inputmode="decimal"><div class="err" id="bmi-w-err"></div></div>
                    <button class="btn btn-lime" type="submit">Calculate BMI</button>
                </form>
                <div class="bmi-result" id="bmi-result" hidden aria-live="polite">
                    <p>Your BMI: <strong id="bmi-val"></strong> — <span class="bmi-cat" id="bmi-cat"></span></p>
                    <div class="bmi-bar"><div class="bmi-fill" id="bmi-fill"></div></div>
                    <p class="muted" style="margin-top:.5rem;font-size:.85rem">BMI is a rough guide only — our trainers measure body composition during your free assessment.</p>
                </div>
            </div>
        </section>`;
        document.getElementById('bmi-form').addEventListener('submit', e => {
            e.preventDefault();
            const h = Number(document.getElementById('bmi-h').value);
            const w = Number(document.getElementById('bmi-w').value);
            const he = document.getElementById('bmi-h-err'), we = document.getElementById('bmi-w-err');
            he.textContent = we.textContent = '';
            let ok = true;
            if (!h || h < 80 || h > 250) { he.textContent = 'Enter a height between 80 and 250 cm.'; ok = false; }
            if (!w || w < 25 || w > 300) { we.textContent = 'Enter a weight between 25 and 300 kg.'; ok = false; }
            if (!ok) return;
            const bmi = w / Math.pow(h / 100, 2);
            const cats = [
                [18.5, 'Underweight', 'var(--warn)', 18.5 / 40 * 100],
                [25, 'Normal', 'var(--ok)', Math.min(bmi, 25) / 40 * 100],
                [30, 'Overweight', 'var(--warn)', Math.min(bmi, 30) / 40 * 100],
                [Infinity, 'Obese', 'var(--err)', Math.min(bmi, 40) / 40 * 100]
            ];
            const cat = cats.find(c => bmi < c[0]);
            document.getElementById('bmi-result').hidden = false;
            document.getElementById('bmi-val').textContent = bmi.toFixed(1);
            const catEl = document.getElementById('bmi-cat');
            catEl.textContent = cat[1];
            catEl.style.color = cat[2];
            const fill = document.getElementById('bmi-fill');
            fill.style.width = Math.max(4, Math.min(bmi / 40 * 100, 100)) + '%';
            fill.style.background = cat[2];
        });
        reveal();
    };

    const galleryPage = () => {
        const labels = ['Free weights area', 'Cardio deck', 'CrossFit rig', 'Yoga studio', 'Locker room', 'Reception'];
        const tones = ['#1c221a', '#1d2a2f', '#2f2318', '#25182b', '#22222b', '#1a2420'];
        app().innerHTML = `
        <section class="block">
            <div class="block-head"><h2>Gallery</h2><p>A look inside IronFlex. Hover a photo to zoom in.</p></div>
            <div class="grid c3">
                ${labels.map((l, i) => `
                <div class="card photo-card">
                    <div class="photo wide">${photo(tones[i], l)}</div>
                    <div class="caption"><h3>${l}</h3></div>
                </div>`).join('')}
            </div>
        </section>`;
        reveal();
    };

    const contactPage = (presetPlan = '') => {
        const selected = PLANS.find(p => p.id === presetPlan);
        app().innerHTML = `
        <section class="block">
            <div class="block-head"><h2>Contact &amp; Join</h2><p>Fill the form and we'll continue on WhatsApp${selected ? ' — the ' + selected.name + ' plan is pre-selected' : ''}.</p></div>
            <div class="split">
                <div class="card">
                    <form id="join-form" novalidate>
                        <div class="field"><label for="j-name">Name *</label><input id="j-name" required autocomplete="name"><div class="err" id="j-name-err"></div></div>
                        <div class="field"><label for="j-phone">Phone (03xx…) *</label><input id="j-phone" type="tel" required autocomplete="tel" placeholder="0300 1234567"><div class="err" id="j-phone-err"></div></div>
                        <div class="field"><label for="j-plan">Plan *</label>
                            <select id="j-plan">
                                ${PLANS.map(p => `<option value="${p.id}" ${p.id === (presetPlan || 'monthly') ? 'selected' : ''}>${p.name} — ${p.label}</option>`).join('')}
                            </select></div>
                        <button class="btn btn-lime" type="submit">Send on WhatsApp</button>
                    </form>
                </div>
                <div class="info-list">
                    <div><h3>Address</h3><p class="muted">12-B Main Boulevard, Gulberg III, Lahore</p></div>
                    <div><h3>Timings</h3><p class="muted">Monday – Saturday, 6:00 AM – 11:00 PM</p></div>
                    <div><h3>Phone</h3><p><a href="tel:+923001234567">0300 1234567</a></p></div>
                </div>
            </div>
        </section>`;
        document.getElementById('join-form').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('j-name').value.trim();
            const phone = document.getElementById('j-phone').value.trim();
            const plan = document.getElementById('j-plan').value;
            document.getElementById('j-name-err').textContent = name ? '' : 'Please enter your name.';
            document.getElementById('j-phone-err').textContent = /^0?3\d{2}[\s-]?\d{7}$/.test(phone) ? '' : 'Enter a valid Pakistani mobile number.';
            if (!name || !/^0?3\d{2}[\s-]?\d{7}$/.test(phone)) return;
            const planObj = PLANS.find(p => p.id === plan);
            const text = encodeURIComponent(`Assalam-o-Alaikum! I want to join IronFlex Gym.\nName: ${name}\nPhone: ${phone}\nPlan: ${planObj.name} (${planObj.label})`);
            window.open(`https://wa.me/${WHATSAPP}?text=${text}`, '_blank');
            toast('Opening WhatsApp with your details…');
        });
        reveal();
    };

    /* ---- router ---- */
    const routes = {
        '/home': home,
        '/packages': () => { app().innerHTML = packagesHTML(); wirePlanButtons(); reveal(); },
        '/trainers': () => { app().innerHTML = trainersHTML(); reveal(); },
        '/classes': classesPage,
        '/bmi': bmiPage,
        '/gallery': galleryPage,
        '/contact': (q) => contactPage(q),
        '/admin': () => Admin.render()
    };

    function wirePlanButtons() {
        document.querySelectorAll('[data-plan]').forEach(b =>
            b.addEventListener('click', () => { location.hash = '#/contact?plan=' + b.dataset.plan; }));
    }

    const resolve = () => {
        const hash = location.hash || '#/home';
        const [path, query] = hash.slice(1).split('?');
        const page = routes[path];
        if (page) page(query || '');
        else { app().innerHTML = '<section class="block"><h2>Page not found</h2><p class="muted"><a href="#/home">Back to home</a></p></section>'; }
        document.querySelectorAll('#topnav a').forEach(a =>
            a.classList.toggle('active', a.getAttribute('href') === '#' + path));
    };

    window.addEventListener('hashchange', resolve);

    return { esc, toast, modal, closeModal, reveal, resolve, wirePlanButtons, PLANS, TRAINERS, SCHEDULE, WHATSAPP };
})();