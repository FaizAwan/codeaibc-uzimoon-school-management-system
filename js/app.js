/* App bootstrap: builds the sidebar, registers every route, wires the header */
(() => {
    const main = () => document.getElementById('main-content');

    /* ---- sidebar ---- */
    function buildSidebar() {
        const groups = { 'Overview': [], '': [] };
        Object.entries(MODULES).forEach(([key, m]) => {
            (groups[m.group] ||= []).push([key, m.label]);
        });
        const order = ['Overview', 'People', 'Academics', 'Attendance', 'Fees', 'Finance', 'Campus', 'Admin', 'SaaS admin'];
        const extra = {
            'Overview': [['dashboard', 'Dashboard']],
            '': [['home', 'Home'], ['about', 'About'], ['features', 'Features'], ['services', 'Services'], ['contact', 'Contact us'],
                 ['pricing', 'Pricing'], ['login', 'Login'], ['signup', 'Sign up'], ['tenant', 'Tenant dashboard'], ['superAdmin', 'Super admin'], ['dynamic', 'Make it dynamic']]
        };
        let html = extra['Overview'].map(([k, l]) => `<a href="#/${k}" data-route="/${k}">${UI.esc(l)}</a>`).join('');
        html += order.slice(1).map(g => `
            <div class="nav-group"><span class="nav-group-title">${UI.esc(g)}</span>
            ${(groups[g] || []).map(([k, l]) => `<a href="#/${k}" data-route="/${k}">${UI.esc(l)}</a>`).join('')}
            </div>`).join('');
        html += `<div class="nav-group"><span class="nav-group-title">Public and SaaS</span>
            ${extra[''].map(([k, l]) => `<a href="#/${k}" data-route="/${k}">${UI.esc(l)}</a>`).join('')}</div>`;
        document.getElementById('sidebar-nav').innerHTML = html;
    }

    /* ---- routes ---- */
    function registerRoutes() {
        Router.register('/dashboard', DashboardPage.render);
        Router.register('/home', PublicPages.home);
        Router.register('/about', PublicPages.about);
        Router.register('/features', PublicPages.features);
        Router.register('/services', PublicPages.services);
        Router.register('/contact', PublicPages.contact);
        Router.register('/pricing', SaasPages.pricing);
        Router.register('/login', SaasPages.login);
        Router.register('/signup', SaasPages.signup);
        Router.register('/tenant', SaasPages.tenant);
        Router.register('/superAdmin', SaasPages.superAdmin);
        Router.register('/dynamic', SaasPages.dynamic);
        MODULE_KEYS.forEach(key => Router.register('/' + key, () => CRUD.render(key)));
    }

    /* ---- active link highlight ---- */
    function highlight() {
        const current = (location.hash || '#/dashboard').slice(1).split('?')[0];
        document.querySelectorAll('#sidebar-nav a').forEach(a => {
            a.classList.toggle('active', a.dataset.route === current);
        });
    }
    window.addEventListener('hashchange', highlight);

    /* ---- header buttons ---- */
    function wireHeader() {
        const sidebar = document.getElementById('sidebar');
        document.getElementById('toggle-sidebar').addEventListener('click', () => sidebar.classList.toggle('visible'));
        document.getElementById('dynamic-btn').addEventListener('click', () => { location.hash = '#/dynamic'; });
        // close the mobile drawer when a link inside it is used
        sidebar.addEventListener('click', e => {
            if (e.target.tagName === 'A' && window.innerWidth < 900) sidebar.classList.remove('visible');
        });
    }

    buildSidebar();
    registerRoutes();
    wireHeader();
    highlight();
})();