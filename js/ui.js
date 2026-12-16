/* Small shared UI helpers: escaping, toasts, modals, formatting */
const UI = (() => {
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const money = (n) => 'PKR ' + Number(n || 0).toLocaleString('en-PK');

    const toast = (message, type = 'ok') => {
        const root = document.getElementById('toast-root');
        const el = document.createElement('div');
        el.className = 'toast ' + type;
        el.textContent = message;
        root.appendChild(el);
        setTimeout(() => el.remove(), 3200);
    };

    /* Opens a modal. content is an HTML string; returns the modal element. */
    const modal = (title, contentHTML, wide = false) => {
        const root = document.getElementById('modal-root');
        root.innerHTML = '';
        const back = document.createElement('div');
        back.className = 'modal-backdrop';
        back.innerHTML = `
            <div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
                <h3>${esc(title)}</h3>
                <div class="modal-body">${contentHTML}</div>
            </div>`;
        back.addEventListener('click', e => { if (e.target === back) closeModal(); });
        document.addEventListener('keydown', escClose);
        function escClose(e) { if (e.key === 'Escape') { closeModal(); } }
        root.appendChild(back);
        const first = back.querySelector('input, select, textarea, button');
        if (first) first.focus();
        return back;
    };

    const closeModal = () => {
        document.getElementById('modal-root').innerHTML = '';
    };

    /* Confirm dialog. onConfirm runs only after the user confirms. */
    const confirmDialog = (title, message, confirmLabel, onConfirm, extraHTML = '') => {
        const back = modal(title, `
            <p>${esc(message)}</p>
            ${extraHTML}
            <div class="form-actions">
                <button class="btn-danger" data-yes>${esc(confirmLabel)}</button>
                <button class="btn-secondary" data-no>Keep it</button>
            </div>`);
        back.querySelector('[data-no]').addEventListener('click', closeModal);
        back.querySelector('[data-yes]').addEventListener('click', () => { closeModal(); onConfirm(); });
    };

    return { esc, money, toast, modal, closeModal, confirmDialog };
})();