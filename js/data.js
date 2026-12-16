/* Storage: single wrapper around localStorage for every module.
   Screens only use list/get/create/update/remove, so this file can later
   be swapped for a real API without touching the screens. */
const Storage = (() => {
    const DB_KEY = 'school_demo_db';

    const load = () => {
        try {
            const raw = localStorage.getItem(DB_KEY);
            return raw ? JSON.parse(raw) : seed();
        } catch (e) {
            console.error('Could not read saved data, starting fresh.', e);
            return seed();
        }
    };
    const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

    const list = (module, filterFn = null) => {
        const items = (load()[module] || []).slice();
        return filterFn ? items.filter(filterFn) : items;
    };
    const get = (module, id) => (load()[module] || []).find(i => i.id === id);

    const create = (module, data) => {
        const db = load();
        if (!Array.isArray(db[module])) db[module] = [];
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const record = { id, createdAt: new Date().toISOString(), ...data };
        db[module].push(record);
        save(db);
        logAudit('create', module, id);
        return record;
    };

    const update = (module, id, data) => {
        const db = load();
        const idx = (db[module] || []).findIndex(i => i.id === id);
        if (idx === -1) throw new Error('Record not found');
        db[module][idx] = { ...db[module][idx], ...data };
        save(db);
        logAudit('update', module, id);
        return db[module][idx];
    };

    const remove = (module, id) => {
        const db = load();
        const idx = (db[module] || []).findIndex(i => i.id === id);
        if (idx === -1) throw new Error('Record not found');
        db[module].splice(idx, 1);
        save(db);
        logAudit('delete', module, id);
    };

    /* Cancel / reverse a financial record instead of deleting it */
    const cancel = (module, id, reason) => {
        const db = load();
        const idx = (db[module] || []).findIndex(i => i.id === id);
        if (idx === -1) throw new Error('Record not found');
        db[module][idx].status = 'Cancelled';
        db[module][idx].cancelReason = reason;
        db[module][idx].cancelledAt = new Date().toISOString();
        save(db);
        logAudit('cancel', module, id);
        return db[module][idx];
    };

    const logAudit = (action, module, recordId) => {
        const db = load();
        db.audit.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
            timestamp: new Date().toISOString(),
            action, module, recordId,
            user: sessionStorage.getItem('demo_role') || 'guest'
        });
        save(db);
    };

    const exportDB = () => JSON.stringify(load(), null, 2);
    const importDB = (json) => {
        try {
            const obj = JSON.parse(json);
            if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) throw new Error('Not a database object');
            localStorage.setItem(DB_KEY, JSON.stringify(obj));
            return true;
        } catch (e) {
            console.error(e);
            return false;
        }
    };

    /* Realistic sample data, seeded on first run only */
    function seed() {
        const db = {
            students: [], parents: [], admissions: [], classes: [], subjects: [], teachers: [],
            timetable: [], studentAttendance: [], staffAttendance: [], homework: [], exams: [], marks: [],
            feeStructures: [], feeChallans: [], feePayments: [], scholarships: [], library: [],
            transport: [], hostel: [], certificates: [], events: [], expenses: [], payroll: [],
            users: [], branches: [], settings: [], notifications: [], audit: [], contactMessages: [],
            tenants: [], plans: [], subscriptions: [], subscriptionPayments: []
        };
        db.classes = [
            { id: 'c1', name: 'Class 9', section: 'A', room: 'R-201' },
            { id: 'c2', name: 'Class 10', section: 'B', room: 'R-105' }
        ];
        db.students = [
            { id: 's1', name: 'Ali Khan', class: 'Class 10-B', roll: 12, guardianPhone: '0300-1234567', status: 'Active' },
            { id: 's2', name: 'Sara Ahmed', class: 'Class 9-A', roll: 5, guardianPhone: '0301-7654321', status: 'Active' },
            { id: 's3', name: 'Bilal Raza', class: 'Class 9-A', roll: 9, guardianPhone: '0333-2223334', status: 'Active' }
        ];
        db.parents = [
            { id: 'p1', name: 'Kamran Khan', student: 'Ali Khan', phone: '0300-1234567' },
            { id: 'p2', name: 'Nadia Ahmed', student: 'Sara Ahmed', phone: '0301-7654321' }
        ];
        db.admissions = [
            { id: 'a1', applicant: 'Hina Tariq', class: 'Class 9', date: '2024-02-01', status: 'Pending' },
            { id: 'a2', applicant: 'Usman Javed', class: 'Class 10', date: '2024-02-03', status: 'Approved' }
        ];
        db.subjects = [
            { id: 'sub1', name: 'Mathematics', class: 'Class 10' },
            { id: 'sub2', name: 'English', class: 'Class 9' }
        ];
        db.teachers = [
            { id: 't1', name: 'Ayesha Siddiqui', subject: 'Mathematics', phone: '0345-1112223' },
            { id: 't2', name: 'Faisal Mahmood', subject: 'English', phone: '0345-4445556' }
        ];
        db.timetable = [
            { id: 'tt1', class: 'Class 10-B', day: 'Monday', period: '1', subject: 'Mathematics', teacher: 'Ayesha Siddiqui' },
            { id: 'tt2', class: 'Class 9-A', day: 'Monday', period: '2', subject: 'English', teacher: 'Faisal Mahmood' }
        ];
        db.studentAttendance = [
            { id: 'sa1', date: '2024-02-05', student: 'Ali Khan', class: 'Class 10-B', status: 'Present' },
            { id: 'sa2', date: '2024-02-05', student: 'Sara Ahmed', class: 'Class 9-A', status: 'Present' },
            { id: 'sa3', date: '2024-02-06', student: 'Ali Khan', class: 'Class 10-B', status: 'Absent' },
            { id: 'sa4', date: '2024-02-06', student: 'Bilal Raza', class: 'Class 9-A', status: 'Present' }
        ];
        db.staffAttendance = [
            { id: 'sta1', date: '2024-02-05', staff: 'Ayesha Siddiqui', status: 'Present' },
            { id: 'sta2', date: '2024-02-06', staff: 'Faisal Mahmood', status: 'Leave' }
        ];
        db.homework = [
            { id: 'hw1', class: 'Class 10-B', subject: 'Mathematics', dueDate: '2024-02-10', title: 'Chapter 4 exercises' }
        ];
        db.exams = [
            { id: 'e1', title: 'Mid Term 2024', class: 'Class 10-B', startDate: '2024-03-01', endDate: '2024-03-08' }
        ];
        db.marks = [
            { id: 'm1', exam: 'Mid Term 2024', student: 'Ali Khan', subject: 'Mathematics', marksObtained: 78, totalMarks: 100 },
            { id: 'm2', exam: 'Mid Term 2024', student: 'Sara Ahmed', subject: 'English', marksObtained: 66, totalMarks: 100 }
        ];
        db.feeStructures = [
            { id: 'fs1', class: 'Class 9', admissionFee: 15000, monthlyFee: 6000 },
            { id: 'fs2', class: 'Class 10', admissionFee: 18000, monthlyFee: 6500 }
        ];
        db.feeChallans = [
            { id: 'fc1', student: 'Ali Khan', month: '2024-02', amount: 6500, dueDate: '2024-02-10', status: 'Paid' },
            { id: 'fc2', student: 'Sara Ahmed', month: '2024-02', amount: 6000, dueDate: '2024-02-10', status: 'Unpaid' }
        ];
        db.feePayments = [
            { id: 'fp1', challan: 'fc1', student: 'Ali Khan', amount: 6500, date: '2024-02-08', method: 'Bank', status: 'Paid' }
        ];
        db.scholarships = [
            { id: 'sc1', student: 'Bilal Raza', type: 'Merit', percent: 25, note: 'Top score in entry test' }
        ];
        db.library = [
            { id: 'lb1', title: 'Concise Physics', author: 'S.L. Arora', copies: 5, available: 5 },
            { id: 'lb2', title: 'Oxford English Grammar', author: 'Sidney Greenbaum', copies: 3, available: 2 }
        ];
        db.transport = [
            { id: 'tr1', route: 'Route A — Gulberg', vehicle: 'LEA-2233', driver: 'Rashid', fare: 3500 }
        ];
        db.hostel = [
            { id: 'h1', room: 'H-12', capacity: 4, occupied: 3, warden: 'Mr. Iqbal' }
        ];
        db.certificates = [
            { id: 'cert1', student: 'Ali Khan', type: 'Character Certificate', issuedOn: '2024-01-20' }
        ];
        db.events = [
            { id: 'ev1', title: 'Annual Sports Day', date: '2024-03-15', audience: 'All students' },
            { id: 'ev2', title: 'Parent-Teacher Meeting', date: '2024-02-24', audience: 'Parents' }
        ];
        db.expenses = [
            { id: 'ex1', category: 'Utilities', description: 'January electricity bill', amount: 42000, date: '2024-01-31', status: 'Paid' }
        ];
        db.payroll = [
            { id: 'pr1', staff: 'Ayesha Siddiqui', month: '2024-01', gross: 85000, deductions: 5000, status: 'Paid' }
        ];
        db.users = [
            { id: 'u1', name: 'Admin Demo', username: 'admin', role: 'Admin', status: 'Active' },
            { id: 'u2', name: 'Teacher Demo', username: 'teacher', role: 'Teacher', status: 'Active' }
        ];
        db.branches = [
            { id: 'b1', name: 'Main Campus', city: 'Lahore', phone: '042-111222' }
        ];
        db.settings = [
            { id: 'st1', key: 'school_name', value: 'Demo Public School' },
            { id: 'st2', key: 'currency', value: 'PKR' }
        ];
        db.notifications = [
            { id: 'n1', title: 'Fee reminder', message: 'February challans are due on the 10th.', audience: 'Parents' }
        ];
        db.contactMessages = [
            { id: 'cm1', name: 'Zubair Malik', email: 'zubair@example.com', message: 'Please share the admission requirements.', date: '2024-02-01', handled: 'No' }
        ];
        db.tenants = [
            { id: 'tn1', name: 'Demo Public School', plan: 'Growth', status: 'Active' }
        ];
        db.plans = [
            { id: 'pl1', name: 'Growth', monthly: 6000, students: 'Up to 500 students' }
        ];
        db.subscriptions = [
            { id: 'sb1', tenant: 'Demo Public School', plan: 'Growth', startedOn: '2024-01-01', status: 'Active' }
        ];
        db.subscriptionPayments = [
            { id: 'sp1', tenant: 'Demo Public School', amount: 6000, date: '2024-02-01', method: 'Bank transfer', status: 'Paid' }
        ];
        return db;
    }

    if (!localStorage.getItem(DB_KEY)) save(seed());

    return { list, get, create, update, remove, cancel, exportDB, importDB };
})();