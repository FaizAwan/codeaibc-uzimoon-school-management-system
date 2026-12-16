/* Generic CRUD engine: renders list, search, sort, pagination, detail,
   create/edit forms with validation, delete confirm and cancel/reverse. */
const CRUD = (() => {
    const PAGE_SIZE = 5;
    const state = {}; // per-module UI state: { search, sortKey, sortDir, page }

    const getState = (key) => state[key] || (state[key] = { search: '', sortKey: null, sortDir: 1, page: 1 });

    function render(moduleKey) {
        const mod = MODULES[moduleKey];
        const st = getState(moduleKey);
        const main = document.getElementById('main-content');
        const cols = mod.fields.slice(0, 4);

        main.innerHTML = `
            <div class="page-head">
                <div><h2>${UI.esc(mod.label)}</h2><p>${countNote(moduleKey, mod)}</p></div>
                <div class="form-actions" style="margin:0">
                    ${mod.readOnly ? '' : `<button class="btn-primary" data-add>Add new</button>`}
                    <button class="btn-secondary" data-print>Print</button>
                </div>
            </div>
            <div class="toolbar">
                <input type="search" data-search placeholder="Search ${UI.esc(mod.label.toLowerCase())}…" aria-label="Search" value="${UI.esc(st.search)}">
                <select data-sort aria-label="Sort by">
                    <option value="">Sort: newest first</option>
                    ${mod.fields.map(f => `<option value="${f.key}" ${st.sortKey === f.key ? 'selected' : ''}>${UI.esc(f.label)}</option>`).join('')}
                </select>
            </div>
            <div class="table-wrap"><table class="table">
                <thead><tr>
                    ${cols.map(f => `<th>${UI.esc(f.label)}</th>`).join('')}
                    <th>Actions</th>
                </tr></thead>
                <tbody>${rows(moduleKey, mod, cols, st)}</tbody>
            </table></div>
            <div class="pager" data-pager></div>`;

        wire(moduleKey, mod, st);
    }

    function countNote(key, mod) {
        const all = Storage.list(key);
        const cancelled = all.filter(r => r.status === 'Cancelled').length;
        let note = all.length + ' record' + (all.length === 1 ? '' : 's');
        if (cancelled) note += ', ' + cancelled + ' cancelled (kept for history)';
        if (mod.readOnly) note += ' — written automatically, read only';
        return note;
    }

    function rows(moduleKey, mod, cols, st) {
        let items = Storage.list(moduleKey);
        if (st.search) {
            const q = st.search.toLowerCase();
            items = items.filter(r => mod.fields.some(f => String(r[f.key] ?? '').toLowerCase().includes(q)));
        }
        if (st.sortKey) {
            items.sort((a, b) => {
                const x = a[st.sortKey], y = b[st.sortKey];
                const cmp = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x ?? '').localeCompare(String(y ?? ''));
                return cmp * st.sortDir;
            });
        } else {
            items.reverse(); // newest first
        }
        const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
        if (st.page > pages) st.page = pages;
        const pageItems = items.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);

        if (!items.length) {
            return `<tr><td colspan="${cols.length + 1}">
                <div class="empty">
                    <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>
                    ${st.search ? 'No records match your search.' : 'No records yet. Add the first one.'}
                </div></td></tr>`;
        }
        return pageItems.map(r => `
            <tr>
                ${cols.map(f => `<td>${UI.esc(r[f.key] ?? '—')}</td>`).join('')}
                <td><div class="row-actions">
                    <button class="btn-ghost" data-view="${r.id}">View</button>
                    ${mod.readOnly ? '' : `<button class="btn-ghost" data-edit="${r.id}">Edit</button>`}
                    ${mod.readOnly ? '' : mod.immutable
                        ? (r.status === 'Cancelled' ? '' : `<button class="btn-ghost" data-cancel="${r.id}">Cancel</button>`)
                        : `<button class="btn-ghost" data-del="${r.id}">Delete</button>`}
                </div></td>
            </tr>`).join('') + `<tr><td colspan="${cols.length + 1}" class="pager" data-pager-inner></td></tr>`;
    }

    function wire(moduleKey, mod, st) {
        const main = document.getElementById('main-content');
        const searchEl = main.querySelector('[data-search]');
        searchEl.addEventListener('input', () => { st.search = searchEl.value; st.page = 1; render(moduleKey); });
        const sortEl = main.querySelector('[data-sort]');
        sortEl.addEventListener('change', () => {
            st.sortKey = sortEl.value || null;
            st.sortDir = 1;
            st.page = 1;
            render(moduleKey);
        });
        main.querySelector('[data-add]')?.addEventListener('click', () => openForm(moduleKey));
        main.querySelector('[data-print]')?.addEventListener('click', () => printList(moduleKey, mod));

        main.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => openDetail(moduleKey, mod, b.dataset.view)));
        main.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openForm(moduleKey, b.dataset.edit)));
        main.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
            const rec = Storage.get(moduleKey, b.dataset.del);
            UI.confirmDialog('Delete record', `Delete "${rec.name || rec.title || rec.student || rec.id}"? This cannot be undone.`, 'Delete', () => {
                try { Storage.remove(moduleKey, b.dataset.del); UI.toast('Record deleted.'); render(moduleKey); }
                catch (e) { UI.toast(e.message, 'err'); }
            });
        }));
        main.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => openCancel(moduleKey, b.dataset.cancel)));

        // pagination
        const total = Storage.list(moduleKey).length;
        const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        const pager = main.querySelector('[data-pager-inner]') || main.querySelector('[data-pager]');
        pager.innerHTML = `
            <button class="btn-ghost" data-prev ${st.page <= 1 ? 'disabled' : ''}>Previous</button>
            <span>Page ${st.page} of ${pages}</span>
            <button class="btn-ghost" data-next ${st.page >= pages ? 'disabled' : ''}>Next</button>`;
        pager.querySelector('[data-prev]')?.addEventListener('click', () => { st.page--; render(moduleKey); });
        pager.querySelector('[data-next]')?.addEventListener('click', () => { st.page++; render(moduleKey); });
    }

    function openForm(moduleKey, editId = null) {
        const mod = MODULES[moduleKey];
        const rec = editId ? Storage.get(moduleKey, editId) : {};
        const body = `<form data-form novalidate>
            <div class="form-grid ${mod.fields.length > 3 ? 'two' : ''}">
            ${mod.fields.map(f => `
                <div class="form-group">
                    <label for="f-${f.key}">${UI.esc(f.label)}${f.required ? ' *' : ''}</label>
                    ${f.type === 'select'
                        ? `<select id="f-${f.key}" name="${f.key}" ${f.required ? 'required' : ''}>
                             <option value="">Select…</option>
                             ${f.options.map(o => `<option ${rec[f.key] === o ? 'selected' : ''}>${UI.esc(o)}</option>`).join('')}
                           </select>`
                        : f.type === 'textarea'
                            ? `<textarea id="f-${f.key}" name="${f.key}" ${f.required ? 'required' : ''}>${UI.esc(rec[f.key] || '')}</textarea>`
                            : `<input id="f-${f.key}" name="${f.key}" type="${f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}" value="${UI.esc(rec[f.key] ?? '')}" ${f.required ? 'required' : ''}>`}
                    <div class="error" data-err="${f.key}"></div>
                </div>`).join('')}
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">${editId ? 'Save changes' : 'Create'}</button>
                <button type="button" class="btn-secondary" data-close>Cancel</button>
            </div>
        </form>`;
        const back = UI.modal(editId ? 'Edit record' : 'Add new — ' + mod.label, body, true);
        back.querySelector('[data-close]').addEventListener('click', UI.closeModal);
        const form = back.querySelector('[data-form]');

        form.addEventListener('submit', e => {
            e.preventDefault();
            let ok = true;
            const data = {};
            mod.fields.forEach(f => {
                const input = form.elements[f.key];
                const errEl = form.querySelector(`[data-err="${f.key}"]`);
                errEl.textContent = '';
                const v = input.value.trim();
                if (f.required && !v) { errEl.textContent = 'This field is required.'; ok = false; return; }
                if (f.type === 'number' && v) {
                    const n = Number(v);
                    if (Number.isNaN(n) || n < 0) { errEl.textContent = 'Enter a valid non-negative number.'; ok = false; return; }
                    data[f.key] = n;
                } else {
                    data[f.key] = v;
                }
            });
            if (!ok) { UI.toast('Please fix the highlighted fields.', 'err'); return; }
            try {
                if (editId) { Storage.update(moduleKey, editId, data); UI.toast('Record updated.'); }
                else { Storage.create(moduleKey, data); UI.toast('Record created.'); }
                UI.closeModal();
                render(moduleKey);
            } catch (err) {
                UI.toast(err.message, 'err');
            }
        });
    }

    function openDetail(moduleKey, mod, id) {
        const r = Storage.get(moduleKey, id);
        if (!r) { UI.toast('Record not found.', 'err'); return; }
        const computed = mod.compute ? mod.compute(r) : {};
        const body = `<dl class="detail-list">
            ${mod.fields.map(f => `<div><dt>${UI.esc(f.label)}</dt><dd>${UI.esc(r[f.key] ?? '—')}</dd></div>`).join('')}
            ${Object.entries(computed).map(([k, v]) => `<div><dt>${UI.esc(k)}</dt><dd>${UI.esc(v)}</dd></div>`).join('')}
            ${r.cancelReason ? `<div><dt>Cancel reason</dt><dd>${UI.esc(r.cancelReason)}</dd></div>` : ''}
            <div><dt>Created</dt><dd>${UI.esc(r.createdAt ? new Date(r.createdAt).toLocaleString() : 'seed data')}</dd></div>
        </dl>
        <div class="form-actions"><button class="btn-secondary" data-close>Close</button></div>`;
        const back = UI.modal(mod.label + ' — details', body, true);
        back.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    }

    function openCancel(moduleKey, id) {
        const rec = Storage.get(moduleKey, id);
        UI.confirmDialog('Cancel / reverse record',
            'Financial records are never erased. This will mark the record as Cancelled and keep it for history.',
            'Cancel record', () => {
                const reason = document.getElementById('cancel-reason')?.value.trim() || 'No reason given';
                try { Storage.cancel(moduleKey, id, reason); UI.toast('Record cancelled (kept in history).'); render(moduleKey); }
                catch (e) { UI.toast(e.message, 'err'); }
            },
            `<div class="form-group" style="margin-top:.8rem">
                <label for="cancel-reason">Reason (required in a real system)</label>
                <input id="cancel-reason" type="text" placeholder="e.g. entered twice by mistake">
            </div>`);
    }

    function printList(moduleKey, mod) {
        const items = Storage.list(moduleKey);
        const w = window.open('', '_blank', 'width=800,height=600');
        if (!w) { UI.toast('Allow pop-ups to print reports.', 'err'); return; }
        w.document.write(`<html><head><title>${mod.label} report</title>
            <style>body{font-family:system-ui;padding:2rem;color:#1d2733}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:.4rem;text-align:left}h1{font-size:1.2rem}</style>
            </head><body><h1>${mod.label} — report</h1>
            <p>Generated ${new Date().toLocaleString()} · ${items.length} records · SchoolDemo (demo data)</p>
            <table><thead><tr>${mod.fields.map(f => `<th>${f.label}</th>`).join('')}</tr></thead>
            <tbody>${items.map(r => `<tr>${mod.fields.map(f => `<td>${UI.esc(r[f.key] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>
            </body></html>`);
        w.document.close();
        w.focus();
        w.print();
    }

    return { render };
})();