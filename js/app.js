/* Bootstrap: mobile menu, initial route */
(() => {
    const btn = document.getElementById('menu-btn');
    const nav = document.getElementById('topnav');
    btn.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', e => {
        if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    Site.resolve();
})();