/* Module registry: every screen is generated from these definitions.
   immutable: true  -> records can only be cancelled/reversed with a reason, never deleted.
   readOnly:  true  -> no create/edit/delete (audit log). */
const MODULES = {
    students:          { label: 'Students', group: 'People', fields: [
        { key: 'name', label: 'Full name', type: 'text', required: true },
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'roll', label: 'Roll number', type: 'number', required: true },
        { key: 'guardianPhone', label: 'Guardian phone', type: 'text' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] } ] },
    parents:           { label: 'Parents', group: 'People', fields: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'phone', label: 'Phone', type: 'text', required: true } ] },
    admissions:        { label: 'Admissions', group: 'People', fields: [
        { key: 'applicant', label: 'Applicant', type: 'text', required: true },
        { key: 'class', label: 'Class applied for', type: 'text', required: true },
        { key: 'date', label: 'Application date', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'] } ] },
    teachers:          { label: 'Teachers', group: 'People', fields: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'subject', label: 'Subject', type: 'text', required: true },
        { key: 'phone', label: 'Phone', type: 'text' } ] },
    users:             { label: 'Users and roles', group: 'People', fields: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'username', label: 'Username', type: 'text', required: true },
        { key: 'role', label: 'Role', type: 'select', options: ['Admin', 'Teacher', 'Student', 'Parent'], required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] } ] },
    classes:           { label: 'Classes and sections', group: 'Academics', fields: [
        { key: 'name', label: 'Class name', type: 'text', required: true },
        { key: 'section', label: 'Section', type: 'text', required: true },
        { key: 'room', label: 'Room', type: 'text' } ] },
    subjects:          { label: 'Subjects', group: 'Academics', fields: [
        { key: 'name', label: 'Subject', type: 'text', required: true },
        { key: 'class', label: 'Class', type: 'text', required: true } ] },
    timetable:         { label: 'Timetable', group: 'Academics', fields: [
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'day', label: 'Day', type: 'select', options: ['Monday','Tuesday','Wednesday','Thursday','Friday'], required: true },
        { key: 'period', label: 'Period', type: 'number', required: true },
        { key: 'subject', label: 'Subject', type: 'text', required: true },
        { key: 'teacher', label: 'Teacher', type: 'text', required: true } ] },
    homework:          { label: 'Homework', group: 'Academics', fields: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'subject', label: 'Subject', type: 'text', required: true },
        { key: 'dueDate', label: 'Due date', type: 'date', required: true } ] },
    exams:             { label: 'Exams', group: 'Academics', fields: [
        { key: 'title', label: 'Exam title', type: 'text', required: true },
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'startDate', label: 'Start date', type: 'date', required: true },
        { key: 'endDate', label: 'End date', type: 'date', required: true } ] },
    marks:             { label: 'Marks and results', group: 'Academics', fields: [
        { key: 'exam', label: 'Exam', type: 'text', required: true },
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'subject', label: 'Subject', type: 'text', required: true },
        { key: 'marksObtained', label: 'Marks obtained', type: 'number', required: true },
        { key: 'totalMarks', label: 'Total marks', type: 'number', required: true } ],
        compute: r => ({ Percentage: r.totalMarks ? ((r.marksObtained / r.totalMarks) * 100).toFixed(1) + '%' : '—' }) },
    certificates:      { label: 'Certificates', group: 'Academics', fields: [
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Character Certificate', 'Bonafide', 'Leaving Certificate'], required: true },
        { key: 'issuedOn', label: 'Issued on', type: 'date', required: true } ] },
    studentAttendance: { label: 'Student attendance', group: 'Attendance', fields: [
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Present', 'Absent', 'Leave'], required: true } ] },
    staffAttendance:   { label: 'Staff attendance', group: 'Attendance', fields: [
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'staff', label: 'Staff member', type: 'text', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Present', 'Absent', 'Leave'], required: true } ] },
    feeStructures:     { label: 'Fee structures', group: 'Fees', fields: [
        { key: 'class', label: 'Class', type: 'text', required: true },
        { key: 'admissionFee', label: 'Admission fee', type: 'number', required: true },
        { key: 'monthlyFee', label: 'Monthly fee', type: 'number', required: true } ] },
    feeChallans:       { label: 'Fee challans', group: 'Fees', immutable: true, fields: [
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'month', label: 'Month (YYYY-MM)', type: 'text', required: true },
        { key: 'amount', label: 'Amount', type: 'number', required: true },
        { key: 'dueDate', label: 'Due date', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Unpaid', 'Paid'] } ] },
    feePayments:       { label: 'Fee payments', group: 'Fees', immutable: true, fields: [
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'challan', label: 'Challan ID', type: 'text' },
        { key: 'amount', label: 'Amount', type: 'number', required: true },
        { key: 'date', label: 'Payment date', type: 'date', required: true },
        { key: 'method', label: 'Method', type: 'select', options: ['Cash', 'Bank', 'Online'], required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Cancelled'] } ] },
    scholarships:      { label: 'Scholarships', group: 'Fees', fields: [
        { key: 'student', label: 'Student', type: 'text', required: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Merit', 'Need', 'Sibling'], required: true },
        { key: 'percent', label: 'Discount %', type: 'number', required: true },
        { key: 'note', label: 'Note', type: 'textarea' } ] },
    expenses:          { label: 'Expenses', group: 'Finance', immutable: true, fields: [
        { key: 'category', label: 'Category', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'text', required: true },
        { key: 'amount', label: 'Amount', type: 'number', required: true },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Cancelled'] } ] },
    payroll:           { label: 'Payroll', group: 'Finance', immutable: true, fields: [
        { key: 'staff', label: 'Staff member', type: 'text', required: true },
        { key: 'month', label: 'Month (YYYY-MM)', type: 'text', required: true },
        { key: 'gross', label: 'Gross salary', type: 'number', required: true },
        { key: 'deductions', label: 'Deductions', type: 'number', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Cancelled'] } ],
        compute: r => ({ Net: Number(r.gross || 0) - Number(r.deductions || 0) }) },
    library:           { label: 'Library books', group: 'Campus', fields: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'author', label: 'Author', type: 'text', required: true },
        { key: 'copies', label: 'Copies', type: 'number', required: true },
        { key: 'available', label: 'Available', type: 'number', required: true } ] },
    transport:         { label: 'Transport routes', group: 'Campus', fields: [
        { key: 'route', label: 'Route', type: 'text', required: true },
        { key: 'vehicle', label: 'Vehicle number', type: 'text', required: true },
        { key: 'driver', label: 'Driver', type: 'text' },
        { key: 'fare', label: 'Monthly fare', type: 'number', required: true } ] },
    hostel:            { label: 'Hostel', group: 'Campus', fields: [
        { key: 'room', label: 'Room', type: 'text', required: true },
        { key: 'capacity', label: 'Capacity', type: 'number', required: true },
        { key: 'occupied', label: 'Occupied', type: 'number', required: true },
        { key: 'warden', label: 'Warden', type: 'text' } ] },
    events:            { label: 'Events and notices', group: 'Campus', fields: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'audience', label: 'Audience', type: 'text', required: true } ] },
    branches:          { label: 'Branches', group: 'Admin', fields: [
        { key: 'name', label: 'Branch name', type: 'text', required: true },
        { key: 'city', label: 'City', type: 'text', required: true },
        { key: 'phone', label: 'Phone', type: 'text' } ] },
    settings:          { label: 'Settings', group: 'Admin', fields: [
        { key: 'key', label: 'Key', type: 'text', required: true },
        { key: 'value', label: 'Value', type: 'text', required: true } ] },
    notifications:     { label: 'Notifications', group: 'Admin', fields: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'message', label: 'Message', type: 'textarea', required: true },
        { key: 'audience', label: 'Audience', type: 'select', options: ['All', 'Parents', 'Teachers', 'Students'], required: true } ] },
    contactMessages:   { label: 'Contact messages', group: 'Admin', fields: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'email', label: 'Email', type: 'text', required: true },
        { key: 'message', label: 'Message', type: 'textarea', required: true },
        { key: 'handled', label: 'Handled?', type: 'select', options: ['No', 'Yes'] } ] },
    audit:             { label: 'Audit log', group: 'Admin', readOnly: true, fields: [
        { key: 'timestamp', label: 'Time', type: 'text' },
        { key: 'user', label: 'User', type: 'text' },
        { key: 'action', label: 'Action', type: 'text' },
        { key: 'module', label: 'Module', type: 'text' },
        { key: 'recordId', label: 'Record', type: 'text' } ] },
    tenants:          { label: 'Tenants', group: 'SaaS admin', fields: [
        { key: 'name', label: 'Tenant (school)', type: 'text', required: true },
        { key: 'plan', label: 'Plan', type: 'text', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Suspended'] } ] },
    plans:            { label: 'Plans', group: 'SaaS admin', fields: [
        { key: 'name', label: 'Plan name', type: 'text', required: true },
        { key: 'monthly', label: 'Monthly price (PKR)', type: 'number', required: true },
        { key: 'students', label: 'Included students', type: 'text', required: true } ] },
    subscriptions:     { label: 'Subscriptions', group: 'SaaS admin', immutable: true, fields: [
        { key: 'tenant', label: 'Tenant', type: 'text', required: true },
        { key: 'plan', label: 'Plan', type: 'text', required: true },
        { key: 'startedOn', label: 'Started on', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Cancelled'] } ] },
    subscriptionPayments: { label: 'Subscription payments', group: 'SaaS admin', immutable: true, fields: [
        { key: 'tenant', label: 'Tenant', type: 'text', required: true },
        { key: 'amount', label: 'Amount', type: 'number', required: true },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'method', label: 'Method', type: 'text' },
        { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Cancelled'] } ] }
};

const MODULE_KEYS = Object.keys(MODULES);