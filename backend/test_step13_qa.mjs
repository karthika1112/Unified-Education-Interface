/**
 * Step 13 – Full QA Integration Test (corrected paths)
 * Run: node test_step13_qa.mjs
 */

const BASE = 'http://localhost:5000/api';

let pass = 0;
let fail = 0;
const results = [];

function ok(label, cond, detail = '') {
  if (cond) {
    pass++;
    results.push({ status: 'PASS', label, detail });
    console.log(`  ✅ PASS  ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    fail++;
    results.push({ status: 'FAIL', label, detail });
    console.log(`  ❌ FAIL  ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function req(method, path, body, token) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch(`${BASE}${path}`, opts);
  let data;
  try { data = await r.json(); } catch { data = {}; }
  return { status: r.status, data };
}

async function login(email, password) {
  const { status, data } = await req('POST', '/auth/login', { email, password });
  if (status === 200 && data.accessToken) return data;
  return null;
}

// ════════════════════════════════════════════════════════════════
//  SECTION 1: ADMIN AUTHENTICATION
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 1: ADMIN AUTHENTICATION');
console.log('══════════════════════════════════════════');

let adminToken = null;
let adminData = null;

const result = await login('admin@uei.com', 'StrongPass123');
if (result) {
  adminData = result;
  adminToken = result.accessToken;
}
ok('Admin login', !!adminToken, adminToken ? `role=${adminData?.user?.role}` : 'Failed');

// ════════════════════════════════════════════════════════════════
//  SECTION 2: ADMIN APIs
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 2: ADMIN APIs');
console.log('══════════════════════════════════════════');

if (adminToken) {
  // Admin stats (dashboard)
  const dash = await req('GET', '/admin/stats', null, adminToken);
  ok('Admin stats/dashboard', dash.status === 200, `status=${dash.status} keys=${Object.keys(dash.data).join(',')}`);

  // Users list (via /api/users)
  const users = await req('GET', '/users?page=1&limit=10', null, adminToken);
  ok('Admin list users', users.status === 200, `total=${users.data?.total} count=${users.data?.users?.length}`);

  // Departments
  const depts = await req('GET', '/departments', null, adminToken);
  ok('Admin list departments', depts.status === 200, `count=${depts.data?.length ?? depts.data?.departments?.length}`);

  // Subjects
  const subjs = await req('GET', '/subjects', null, adminToken);
  ok('Admin list subjects', subjs.status === 200, `count=${subjs.data?.length ?? subjs.data?.subjects?.length}`);

  // Announcements
  const ann = await req('GET', '/announcements', null, adminToken);
  ok('Admin list announcements', ann.status === 200, `count=${ann.data?.length ?? ann.data?.announcements?.length}`);

  // Teacher-Subject Assignments
  const assign = await req('GET', '/admin/assignments', null, adminToken);
  ok('Admin list teacher assignments', assign.status === 200, `status=${assign.status}`);

  // Enrollment options
  const enrollOpts = await req('GET', '/admin/assignments/options', null, adminToken);
  ok('Admin assignment options', enrollOpts.status === 200, `status=${enrollOpts.status}`);

  // Reports Overview
  const repOverview = await req('GET', '/admin/reports/overview', null, adminToken);
  ok('Admin reports/overview', repOverview.status === 200, `keys=${Object.keys(repOverview.data).join(',')}`);

  // Reports Attendance
  const repAtt = await req('GET', '/admin/reports/attendance', null, adminToken);
  ok('Admin reports/attendance', repAtt.status === 200, `status=${repAtt.status}`);

  // Reports Performance
  const repPerf = await req('GET', '/admin/reports/performance', null, adminToken);
  ok('Admin reports/performance', repPerf.status === 200, `status=${repPerf.status}`);

  // Reports Assignments
  const repAssign = await req('GET', '/admin/reports/assignments', null, adminToken);
  ok('Admin reports/assignments', repAssign.status === 200, `status=${repAssign.status}`);

  // Reports Teachers
  const repTeach = await req('GET', '/admin/reports/teachers', null, adminToken);
  ok('Admin reports/teachers', repTeach.status === 200, `status=${repTeach.status}`);
}

// ════════════════════════════════════════════════════════════════
//  SECTION 3: CREATE TEACHER & STUDENT ACCOUNTS
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 3: CREATE TEST ACCOUNTS');
console.log('══════════════════════════════════════════');

let teacherToken = null;
let studentToken = null;
let teacherId = null;
let studentId = null;

if (adminToken) {
  // Try existing teacher
  let tData = await login('qa.teacher@uei.edu', 'Teacher@1234');

  if (!tData) {
    // Create new teacher via /api/users
    const createTeacher = await req('POST', '/users', {
      fullName: 'QA Test Teacher',
      email: 'qa.teacher@uei.edu',
      password: 'Teacher@1234',
      role: 'teacher',
    }, adminToken);
    ok('Create teacher account', createTeacher.status === 201 || createTeacher.status === 200,
      `status=${createTeacher.status} msg=${createTeacher.data?.message || JSON.stringify(createTeacher.data)}`);
    if (createTeacher.status === 201 || createTeacher.status === 200) {
      tData = await login('qa.teacher@uei.edu', 'Teacher@1234');
    }
  } else {
    console.log('  Using existing teacher: qa.teacher@uei.edu');
    ok('Teacher account exists', true, 'Already created');
  }

  if (tData) {
    teacherToken = tData.accessToken;
    teacherId = tData.user?._id;
    ok('Teacher login', true, `id=${teacherId}`);
  } else {
    ok('Teacher login', false, 'Login failed after create');
  }

  // Try existing student
  let sData = await login('qa.student@uei.edu', 'Student@1234');

  if (!sData) {
    const createStudent = await req('POST', '/users', {
      fullName: 'QA Test Student',
      email: 'qa.student@uei.edu',
      password: 'Student@1234',
      role: 'student',
    }, adminToken);
    ok('Create student account', createStudent.status === 201 || createStudent.status === 200,
      `status=${createStudent.status} msg=${createStudent.data?.message || JSON.stringify(createStudent.data)}`);
    if (createStudent.status === 201 || createStudent.status === 200) {
      sData = await login('qa.student@uei.edu', 'Student@1234');
    }
  } else {
    console.log('  Using existing student: qa.student@uei.edu');
    ok('Student account exists', true, 'Already created');
  }

  if (sData) {
    studentToken = sData.accessToken;
    studentId = sData.user?._id;
    ok('Student login', true, `id=${studentId}`);
  } else {
    ok('Student login', false, 'Login failed after create');
  }
}

// ════════════════════════════════════════════════════════════════
//  SECTION 4: TEACHER APIs
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 4: TEACHER APIs');
console.log('══════════════════════════════════════════');

if (teacherToken) {
  const tDash = await req('GET', '/teacher/dashboard', null, teacherToken);
  ok('Teacher dashboard', tDash.status === 200, `status=${tDash.status}`);

  const tSubjs = await req('GET', '/teacher/subjects', null, teacherToken);
  ok('Teacher subjects', tSubjs.status === 200, `count=${tSubjs.data?.subjects?.length ?? tSubjs.data?.length ?? '?'}`);

  const tMat = await req('GET', '/teacher/materials', null, teacherToken);
  ok('Teacher materials list', tMat.status === 200, `count=${tMat.data?.materials?.length ?? tMat.data?.length ?? '?'}`);

  const tAssign = await req('GET', '/teacher/coursework', null, teacherToken);
  ok('Teacher coursework assignments', tAssign.status === 200, `status=${tAssign.status}`);

  const tAttSess = await req('GET', '/teacher/attendance/sessions', null, teacherToken);
  ok('Teacher attendance sessions', tAttSess.status === 200, `status=${tAttSess.status}`);

  const tAssess = await req('GET', '/teacher/marks/assessments', null, teacherToken);
  ok('Teacher assessments (marks)', tAssess.status === 200, `status=${tAssess.status}`);
} else {
  console.log('  SKIPPED: No teacher token available');
}

// ════════════════════════════════════════════════════════════════
//  SECTION 5: STUDENT APIs
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 5: STUDENT APIs');
console.log('══════════════════════════════════════════');

if (studentToken) {
  const sDash = await req('GET', '/student/dashboard', null, studentToken);
  ok('Student dashboard', sDash.status === 200, `status=${sDash.status}`);

  const sMat = await req('GET', '/student/materials', null, studentToken);
  ok('Student materials', sMat.status === 200, `status=${sMat.status} count=${sMat.data?.materials?.length ?? '?'}`);

  const sAssign = await req('GET', '/student/assignments', null, studentToken);
  ok('Student assignments', sAssign.status === 200, `status=${sAssign.status}`);

  const sAtt = await req('GET', '/student/attendance', null, studentToken);
  ok('Student attendance', sAtt.status === 200, `status=${sAtt.status}`);

  const sMarks = await req('GET', '/student/marks', null, studentToken);
  ok('Student marks', sMarks.status === 200, `status=${sMarks.status}`);

  const sSubj = await req('GET', '/student/my-subjects', null, studentToken);
  ok('Student enrolled subjects', sSubj.status === 200, `count=${sSubj.data?.length ?? '?'}`);

  // Announcements readable by authenticated users
  const sAnn = await req('GET', '/announcements', null, studentToken);
  ok('Student can read announcements', sAnn.status === 200, `status=${sAnn.status}`);
} else {
  console.log('  SKIPPED: No student token available');
}

// ════════════════════════════════════════════════════════════════
//  SECTION 6: PROFILE ENDPOINTS
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 6: PROFILE ENDPOINTS');
console.log('══════════════════════════════════════════');

if (adminToken) {
  const adminProf = await req('GET', '/users/profile', null, adminToken);
  ok('Admin get profile', adminProf.status === 200, `status=${adminProf.status}`);
}

if (teacherToken) {
  const tProf = await req('GET', '/users/profile', null, teacherToken);
  ok('Teacher get profile', tProf.status === 200, `name=${tProf.data?.fullName ?? tProf.data?.user?.fullName}`);
}

if (studentToken) {
  const sProf = await req('GET', '/users/profile', null, studentToken);
  ok('Student get profile', sProf.status === 200, `name=${sProf.data?.fullName ?? sProf.data?.user?.fullName}`);
}

// ════════════════════════════════════════════════════════════════
//  SECTION 7: ROLE-BASED ACCESS CONTROL
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 7: ROLE-BASED ACCESS CONTROL');
console.log('══════════════════════════════════════════');

// Student cannot access admin-only endpoints
if (studentToken) {
  const sAdmin = await req('GET', '/users', null, studentToken);
  ok('Student blocked from /users (admin)', sAdmin.status === 403 || sAdmin.status === 401,
    `status=${sAdmin.status}`);

  const sAdminStats = await req('GET', '/admin/stats', null, studentToken);
  ok('Student blocked from /admin/stats', sAdminStats.status === 403 || sAdminStats.status === 401,
    `status=${sAdminStats.status}`);

  const sTeacherMat = await req('GET', '/teacher/materials', null, studentToken);
  ok('Student blocked from /teacher/materials', sTeacherMat.status === 403 || sTeacherMat.status === 401,
    `status=${sTeacherMat.status}`);
}

// Teacher cannot access admin endpoints
if (teacherToken) {
  const tAdmin = await req('GET', '/users', null, teacherToken);
  ok('Teacher blocked from /users (admin)', tAdmin.status === 403 || tAdmin.status === 401,
    `status=${tAdmin.status}`);

  const tStudentDash = await req('GET', '/student/dashboard', null, teacherToken);
  ok('Teacher blocked from /student/dashboard', tStudentDash.status === 403 || tStudentDash.status === 401,
    `status=${tStudentDash.status}`);
}

// Admin cannot access teacher-only or student-only endpoints
if (adminToken) {
  const aTeach = await req('GET', '/teacher/dashboard', null, adminToken);
  ok('Admin blocked from /teacher/dashboard', aTeach.status === 403 || aTeach.status === 401,
    `status=${aTeach.status}`);
}

// Unauthenticated
const noAuth = await req('GET', '/users', null, null);
ok('Unauthenticated blocked from /users', noAuth.status === 401, `status=${noAuth.status}`);

// ════════════════════════════════════════════════════════════════
//  SECTION 8: TOKEN REFRESH
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 8: TOKEN REFRESH');
console.log('══════════════════════════════════════════');

const badRefresh = await req('POST', '/auth/refresh', { refreshToken: 'invalid.token.here' });
ok('Refresh with invalid token returns 401/400/403', 
  badRefresh.status === 401 || badRefresh.status === 400 || badRefresh.status === 403,
  `status=${badRefresh.status}`);

// ════════════════════════════════════════════════════════════════
//  SECTION 9: LOGOUT
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  SECTION 9: LOGOUT');
console.log('══════════════════════════════════════════');

// Use student token for logout test so admin token stays valid
if (studentToken) {
  const logoutRes = await req('POST', '/auth/logout', {}, studentToken);
  ok('Student logout', logoutRes.status === 200 || logoutRes.status === 204, `status=${logoutRes.status}`);

  // After logout, old token should be blocked
  const afterLogout = await req('GET', '/student/dashboard', null, studentToken);
  ok('Student token invalidated after logout', afterLogout.status === 401 || afterLogout.status === 403,
    `status=${afterLogout.status}`);
}

// ════════════════════════════════════════════════════════════════
//  SUMMARY
// ════════════════════════════════════════════════════════════════
console.log('\n══════════════════════════════════════════');
console.log('  FINAL SUMMARY');
console.log('══════════════════════════════════════════');
console.log(`  Total: ${pass + fail}  |  PASS: ${pass}  |  FAIL: ${fail}`);
console.log('');
if (fail > 0) {
  console.log('  FAILED TESTS:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(`    ❌ ${r.label} — ${r.detail}`);
  });
}
