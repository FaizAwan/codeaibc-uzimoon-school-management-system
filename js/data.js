/* Simple wrapper around localStorage for all modules */
const Storage = (() => {
    const DB_KEY = 'school_demo_db';
    const defaultDB = {
        students: [],
        payments: [],
        audit: []
    };

    const load = () => {
        const raw = localStorage.getItem(DB_KEY);
        return raw ? JSON.parse(raw) : defaultDB;
    };
    const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

    const getAll = (module) => load()[module] || [];

    const list = (module, filterFn = null) => {
        const items = getAll(module);
        return filterFn ? items.filter(filterFn) : items;
    };

    const get = (module, id) => getAll(module).find(i => i.id === id);

    const create = (module, data) => {
        const db = load();
        const collection = db[module];
        const id = Date.now().toString(); // simple unique id
        const record = { id, ...data };
        collection.push(record);
        save(db);
        logAudit('create', module, id);
        return record;
    };

    const update = (module, id, data) => {
        const db = load();
        const collection = db[module];
        const idx = collection.findIndex(i => i.id === id);
        if (idx === -1) throw new Error('Not found');
        collection[idx] = { ...collection[idx], ...data };
        save(db);
        logAudit('update', module, id);
        return collection[idx];
    };

    const remove = (module, id) => {
        const db = load();
        const collection = db[module];
        const idx = collection.findIndex(i => i.id === id);
        if (idx === -1) throw new Error('Not found');
        collection.splice(idx, 1);
        save(db);
        logAudit('delete', module, id);
    };

    const logAudit = (action, module, recordId) => {
        const db = load();
        db.audit.push({
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            action,
            module,
            recordId,
            user: 'demo_user' // static for demo
        });
        save(db);
    };

    const exportDB = () => JSON.stringify(load(), null, 2);
    const importDB = (json) => {
        try {
            const obj = JSON.parse(json);
            if (typeof obj !== 'object' || obj === null) throw new Error('Invalid');
            localStorage.setItem(DB_KEY, JSON.stringify(obj));
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    };

    /* Seed sample data if empty */
    if (!localStorage.getItem(DB_KEY)) {
        const sample = {
            students: [
                { id: '1', name: 'Ali Khan', class: '10-A', roll: 12 },
                { id: '2', name: 'Sara Ahmed', class: '9-B', roll: 5 }
            ],
            payments: [
                { id: '1', studentId: '1', amount: 50000, date: '2024-01-15' },
                { id: '2', studentId: '2', amount: 48000, date: '2024-01-20' }
            ],
            audit: []
        };
        localStorage.setItem(DB_KEY, JSON.stringify(sample));
    }

    return { list, get, create, update, remove, exportDB, importDB };
})();