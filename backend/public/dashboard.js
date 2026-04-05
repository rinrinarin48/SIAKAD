document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  if (!token || !user) {
    window.location.href = '/index.html';
    return;
  }

  // DOM Elements
  const logoutBtn = document.getElementById('logoutBtn');
  const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
  const mainContent = document.getElementById('mainContent');

  // ── Lecturer State ──
  let lecturerCourses = [];
  let selectedCourseId = null;
  let assignmentColumns = ['Assignment 1', 'Assignment 2']; // dynamic columns
  let gradeConfig = { assignments: 30, uts: 30, uas: 40 };
  // Mock students data per course
  let studentsData = [
    { id: 1, nim: '1012001', name: 'Alice Smith', scores: {} },
    { id: 2, nim: '1012002', name: 'Bob Johnson', scores: {} },
    { id: 3, nim: '1012003', name: 'Charlie Davis', scores: {} },
    { id: 4, nim: '1012004', name: 'Diana Evans', scores: {} },
    { id: 5, nim: '1012005', name: 'Evan Foster', scores: {} },
  ];

  // Initialize default scores
  function initDefaultScores() {
    const defaults = {
      'Assignment 1': [85, 70, 95, 60, 78],
      'Assignment 2': [90, 75, 98, 65, 82],
      'UTS': [88, 78, 90, 55, 80],
      'UAS': [92, 80, 95, 60, 85],
    };
    studentsData.forEach((s, i) => {
      s.scores = {};
      Object.keys(defaults).forEach(key => {
        s.scores[key] = defaults[key][i];
      });
    });
  }
  initDefaultScores();

  // ── Determine which view to load based on role ──
  const isLecturer = user.role === 'LECTURER';

  // Update sidebar menu labels based on role
  if (isLecturer) {
    const firstMenuItem = document.querySelector('[data-view="grade-report"]');
    if (firstMenuItem) {
      firstMenuItem.setAttribute('data-view', 'evaluation-dashboard');
      firstMenuItem.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
        Evaluation Dashboard
      `;
    }
  }

  // Initialize
  loadView(isLecturer ? 'evaluation-dashboard' : 'grade-report');

  // Event Listeners
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
  });

  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      menuItems.forEach(m => m.classList.remove('active'));
      item.classList.add('active');
      loadView(item.dataset.view);
    });
  });

  // Views Logic
  function loadView(viewName) {
    if (viewName === 'grade-report') {
      renderGradeReport();
    } else if (viewName === 'evaluation-dashboard') {
      renderEvaluationDashboard();
    } else if (viewName === 'my-courses') {
      renderMyCourses();
    } else if (viewName === 'settings') {
      mainContent.innerHTML = `
        <div class="page-header">
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Manage your account settings here.</p>
        </div>
      `;
    }
  }

  // ═══════════════════════════════════════════════════
  // ██  LECTURER: EVALUATION DASHBOARD
  // ═══════════════════════════════════════════════════

  function renderEvaluationDashboard() {
    const courseName = 'Mobile Programming';
    const totalWeight = gradeConfig.assignments + gradeConfig.uts + gradeConfig.uas;
    const isValid = totalWeight === 100;

    let html = `
      <div class="page-header">
        <h1 class="page-title">Evaluation Dashboard</h1>
        <p class="page-subtitle">Manage student grades and evaluation configuration for <span style="color: var(--primary-color); font-weight: 600;">${courseName}</span>.</p>
      </div>

      <!-- Grading Configuration Card -->
      <div class="eval-card" style="margin-bottom: 2rem;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 class="eval-card-title">Grading Configuration</h2>
            <div style="display: flex; gap: 1.5rem; margin-top: 1rem; flex-wrap: wrap; align-items: flex-end;">
              <div class="config-field">
                <label class="config-label">ASSIGNMENTS (%)</label>
                <div class="config-input-group">
                  <input type="number" class="config-input" id="cfgAssignments" value="${gradeConfig.assignments}" min="0" max="100">
                  <span class="config-suffix">%</span>
                </div>
              </div>
              <div class="config-field">
                <label class="config-label">UTS (%)</label>
                <div class="config-input-group">
                  <input type="number" class="config-input" id="cfgUts" value="${gradeConfig.uts}" min="0" max="100">
                  <span class="config-suffix">%</span>
                </div>
              </div>
              <div class="config-field">
                <label class="config-label">UAS (%)</label>
                <div class="config-input-group">
                  <input type="number" class="config-input" id="cfgUas" value="${gradeConfig.uas}" min="0" max="100">
                  <span class="config-suffix">%</span>
                </div>
              </div>
            </div>
            <div style="margin-top: 0.75rem; font-size: 0.8rem; display: flex; align-items: center; gap: 0.4rem;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: ${isValid ? 'var(--primary-color)' : 'var(--danger)'}; display: inline-block;"></span>
              <span style="color: ${isValid ? 'var(--primary-color)' : 'var(--danger)'};">Total weight must be 100%${!isValid ? ' (currently ' + totalWeight + '%)' : ''}</span>
            </div>
          </div>
          <button class="btn-add-column" id="btnAddColumn">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Add Assignment Column
          </button>
        </div>
      </div>

      <!-- Student Roster & Grades -->
      <div class="eval-card">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <h2 class="eval-card-title">Student Roster & Grades</h2>
          <button class="btn-export" id="btnExport">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Export to Excel
          </button>
        </div>
        <div class="table-container" style="overflow-x: auto;">
          <table id="gradesTable">
            <thead>
              <tr>
                <th style="min-width: 140px;">NIM & NAME</th>
                ${assignmentColumns.map(col => `
                  <th style="min-width: 120px;">
                    <div style="display: flex; align-items: center; gap: 0.4rem;">
                      ${col.toUpperCase()}
                      ${assignmentColumns.length > 1 ? `<button class="btn-remove-col" data-col="${col}" title="Remove column" style="background:none;border:none;cursor:pointer;color:var(--danger);font-size:14px;line-height:1;padding:0 2px;opacity:0.5;transition:opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'">&times;</button>` : ''}
                    </div>
                  </th>
                `).join('')}
                <th style="min-width: 100px; color: var(--primary-color);">AVG SCORE</th>
                <th style="min-width: 100px;">UTS</th>
                <th style="min-width: 100px;">UAS</th>
                <th style="min-width: 120px; color: var(--primary-color);">FINAL SCORE</th>
              </tr>
            </thead>
            <tbody>
              ${renderStudentRows()}
            </tbody>
          </table>
        </div>
      </div>
    `;

    mainContent.innerHTML = html;
    attachEvalListeners();
  }

  function renderStudentRows() {
    return studentsData.map(student => {
      // Calculate assignment average
      let assignmentScores = assignmentColumns.map(col => {
        return student.scores[col] !== undefined ? student.scores[col] : 0;
      });
      const avgScore = assignmentScores.length > 0
        ? assignmentScores.reduce((a, b) => a + b, 0) / assignmentScores.length
        : 0;

      const uts = student.scores['UTS'] !== undefined ? student.scores['UTS'] : 0;
      const uas = student.scores['UAS'] !== undefined ? student.scores['UAS'] : 0;

      // Final score = (avg * assignments%) + (uts * uts%) + (uas * uas%) / 100
      const finalScore = (
        (avgScore * gradeConfig.assignments / 100) +
        (uts * gradeConfig.uts / 100) +
        (uas * gradeConfig.uas / 100)
      );

      return `
        <tr>
          <td>
            <div style="font-weight: 600; color: var(--text-dark);">${student.nim}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${student.name}</div>
          </td>
          ${assignmentColumns.map(col => {
            const val = student.scores[col] !== undefined ? student.scores[col] : 0;
            return `<td><input type="number" class="score-input" data-student="${student.id}" data-col="${col}" value="${val}" min="0" max="100"></td>`;
          }).join('')}
          <td style="font-weight: 600; color: var(--primary-color);">${avgScore.toFixed(1)}</td>
          <td><input type="number" class="score-input" data-student="${student.id}" data-col="UTS" value="${uts}" min="0" max="100"></td>
          <td><input type="number" class="score-input" data-student="${student.id}" data-col="UAS" value="${uas}" min="0" max="100"></td>
          <td style="font-weight: 700; color: var(--text-dark); font-size: 1rem;">${finalScore.toFixed(2)}</td>
        </tr>
      `;
    }).join('');
  }

  function attachEvalListeners() {
    // Add Assignment Column button
    const btnAdd = document.getElementById('btnAddColumn');
    if (btnAdd) {
      btnAdd.addEventListener('click', () => {
        const nextNum = assignmentColumns.length + 1;
        const newColName = `Assignment ${nextNum}`;
        assignmentColumns.push(newColName);
        // Initialize scores to 0 for all students in the new column
        studentsData.forEach(s => {
          s.scores[newColName] = 0;
        });
        renderEvaluationDashboard();
      });
    }

    // Remove column buttons
    document.querySelectorAll('.btn-remove-col').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const colName = btn.getAttribute('data-col');
        if (assignmentColumns.length <= 1) return; // keep at least 1
        assignmentColumns = assignmentColumns.filter(c => c !== colName);
        studentsData.forEach(s => { delete s.scores[colName]; });
        // Rename remaining columns sequentially
        const renamed = [];
        assignmentColumns.forEach((col, i) => {
          const newName = `Assignment ${i + 1}`;
          renamed.push(newName);
          if (col !== newName) {
            studentsData.forEach(s => {
              s.scores[newName] = s.scores[col] !== undefined ? s.scores[col] : 0;
              if (col !== newName) delete s.scores[col];
            });
          }
        });
        assignmentColumns = renamed;
        renderEvaluationDashboard();
      });
    });

    // Score input change listeners
    document.querySelectorAll('.score-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const studentId = parseInt(e.target.getAttribute('data-student'));
        const col = e.target.getAttribute('data-col');
        const val = parseFloat(e.target.value) || 0;
        const student = studentsData.find(s => s.id === studentId);
        if (student) {
          student.scores[col] = Math.min(100, Math.max(0, val));
        }
        renderEvaluationDashboard();
      });
    });

    // Grade config listeners
    ['cfgAssignments', 'cfgUts', 'cfgUas'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          gradeConfig.assignments = parseInt(document.getElementById('cfgAssignments').value) || 0;
          gradeConfig.uts = parseInt(document.getElementById('cfgUts').value) || 0;
          gradeConfig.uas = parseInt(document.getElementById('cfgUas').value) || 0;
          renderEvaluationDashboard();
        });
      }
    });

    // Export to Excel
    const btnExport = document.getElementById('btnExport');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        exportToCSV();
      });
    }
  }

  function exportToCSV() {
    let headers = ['NIM', 'Name', ...assignmentColumns, 'AVG Score', 'UTS', 'UAS', 'Final Score'];
    let rows = studentsData.map(s => {
      const assignScores = assignmentColumns.map(c => s.scores[c] || 0);
      const avg = assignScores.reduce((a,b) => a+b, 0) / assignScores.length;
      const uts = s.scores['UTS'] || 0;
      const uas = s.scores['UAS'] || 0;
      const final = (avg * gradeConfig.assignments / 100) + (uts * gradeConfig.uts / 100) + (uas * gradeConfig.uas / 100);
      return [s.nim, s.name, ...assignScores, avg.toFixed(1), uts, uas, final.toFixed(2)];
    });

    let csv = headers.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grades_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ═══════════════════════════════════════════════════
  // ██  STUDENT: GRADE REPORT (existing)
  // ═══════════════════════════════════════════════════

  function renderGradeReport(activeTab = 'kartu') {
    const studentName = user.name || 'Alice Smith';
    const npm = user.username || '1012001';

    let html = `
      <div class="page-header">
        <h1 class="page-title">Grade Report</h1>
        <p class="page-subtitle">Welcome back, ${studentName} (${npm}). Here is your academic performance overview.</p>
      </div>

      <div class="tabs">
        <div class="tab ${activeTab === 'kartu' ? 'active' : ''}" onclick="window.renderTab('kartu')">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          Kartu Hasil Studi
        </div>
        <div class="tab ${activeTab === 'rincian' ? 'active' : ''}" onclick="window.renderTab('rincian')">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>
          Rincian Persentase & Nilai
        </div>
      </div>
    `;

    if (activeTab === 'kartu') {
      html += renderKartuHasilStudi();
    } else {
      html += renderRincian();
    }

    mainContent.innerHTML = html;
  }

  window.renderTab = (tab) => {
    renderGradeReport(tab);
  };

  function renderKartuHasilStudi() {
    const mockGrades = [
      { no: 1, kode: '20060511C08', nama: 'MOBILE PROGRAMMING', sks: 3, nilai: 'A', bobot: 12 },
      { no: 2, kode: '24000011B05', nama: 'BAHASA INGGRIS UMUM', sks: 3, nilai: 'B+', bobot: 10.5 },
      { no: 3, kode: '24000011B07', nama: 'FILSAFAT ILMU', sks: 2, nilai: 'A', bobot: 8 },
      { no: 4, kode: '24000011B09', nama: 'TEOSOFI', sks: 2, nilai: 'B+', bobot: 7 },
      { no: 5, kode: '24000011B11', nama: 'STUDI FIQIH', sks: 2, nilai: 'A', bobot: 8 },
      { no: 6, kode: '24060511D12', nama: 'STATISTICS', sks: 3, nilai: 'A', bobot: 12 },
      { no: 7, kode: '24060511D13', nama: 'NUMERICAL METHODS', sks: 3, nilai: 'B', bobot: 9 },
      { no: 8, kode: '24060511D14', nama: 'DATA STRUCTURE', sks: 2, nilai: 'A', bobot: 8 },
      { no: 9, kode: '24060511D15', nama: 'COMPUTER SYSTEM', sks: 2, nilai: 'A', bobot: 8 },
      { no: 10, kode: '24060511D16', nama: 'DATA STRUCTURE PRACTICUM', sks: 1, nilai: 'A', bobot: 4 },
    ];

    let tbody = '';
    mockGrades.forEach(g => {
      tbody += `
        <tr>
          <td>${g.no}</td>
          <td>${g.kode}</td>
          <td>${g.nama}</td>
          <td>${g.sks}</td>
          <td class="grade-badge">${g.nilai}</td>
          <td>${g.bobot}</td>
        </tr>
      `;
    });

    return `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Kode Matakuliah</th>
              <th>Nama Matakuliah</th>
              <th>SKS</th>
              <th>Nilai</th>
              <th>SKS x Nilai</th>
            </tr>
          </thead>
          <tbody>
            ${tbody}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderRincian() {
    return `
      <div class="info-alert">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <div>
          <div style="font-weight: 600; margin-bottom: 0.25rem;">Viewing breakdown for Mobile Programming</div>
          <div style="color: #3b82f6;">Select a different course from the Kartu Hasil Studi to view its specific breakdown.</div>
        </div>
      </div>

      <div class="grade-summary-card">
        <div class="grade-letter">A</div>
        <div class="grade-number-box">
          <div class="grade-label">FINAL SUBJECT GRADE</div>
          <div class="grade-value">89.45<span class="grade-total">/100</span></div>
        </div>
        
        <div class="grade-breakdown-boxes">
          <div class="breakdown-box">
            <div class="breakdown-label">ASSIGNMENTS</div>
            <div class="breakdown-value">87.5</div>
          </div>
          <div class="breakdown-box">
            <div class="breakdown-label">UTS</div>
            <div class="breakdown-value">88</div>
          </div>
          <div class="breakdown-box">
            <div class="breakdown-label">UAS</div>
            <div class="breakdown-value">92</div>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>COMPONENT</th>
              <th>WEIGHT</th>
              <th>SCORE</th>
              <th>WEIGHTED</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="display: flex; align-items: center; gap: 1rem;">
                <div style="background: #eef2ff; color: #4f46e5; padding: 0.5rem; border-radius: 0.5rem;">
                  <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                </div>
                <div>
                  <div style="font-weight: 600; color: var(--text-dark);">Assignments (Average)</div>
                  <div style="font-size: 0.75rem;">Tugas 1: 85, Tugas 2: 90</div>
                </div>
              </td>
              <td>30%</td>
              <td style="font-weight: bold; color: var(--text-dark);">87.50</td>
              <td style="font-weight: bold; color: var(--primary-color);">26.25</td>
            </tr>
            <tr>
              <td style="display: flex; align-items: center; gap: 1rem;">
                <div style="background: #fff7ed; color: #ea580c; padding: 0.5rem; border-radius: 0.5rem;">
                  <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div>
                  <div style="font-weight: 600; color: var(--text-dark);">Ujian Tengah Semester (UTS)</div>
                  <div style="font-size: 0.75rem;">Mid-term evaluation</div>
                </div>
              </td>
              <td>30%</td>
              <td style="font-weight: bold; color: var(--text-dark);">88</td>
              <td style="font-weight: bold; color: var(--primary-color);">26.40</td>
            </tr>
            <tr>
              <td style="display: flex; align-items: center; gap: 1rem;">
                <div style="background: #fdf2f8; color: #db2777; padding: 0.5rem; border-radius: 0.5rem;">
                  <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div>
                  <div style="font-weight: 600; color: var(--text-dark);">Ujian Akhir Semester (UAS)</div>
                  <div style="font-size: 0.75rem;">Final evaluation</div>
                </div>
              </td>
              <td>40%</td>
              <td style="font-weight: bold; color: var(--text-dark);">92</td>
              <td style="font-weight: bold; color: var(--primary-color);">36.80</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  // View: My Courses
  function renderMyCourses() {
    mainContent.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">My ${isLecturer ? 'Teaching' : 'Enrolled'} Courses</h1>
        <p class="page-subtitle">${isLecturer ? 'Courses you are teaching this semester.' : 'View the courses you are taking this semester.'}</p>
      </div>

      <div class="course-grid">
        <div class="course-card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          </div>
          <div class="card-tags">
            <span class="tag tag-primary">CS301</span>
            <span class="tag tag-gray">3 SKS</span>
          </div>
          <div class="course-title">Web Programming</div>
          
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            Dr. John Doe
          </div>
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Mon, Wed 10:00 - 11:30
          </div>
          <div class="course-action">
            <a href="#" class="btn-link" onclick="window.renderTab('rincian')">Lihat Rincian <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
          </div>
        </div>

        <div class="course-card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          </div>
          <div class="card-tags">
            <span class="tag tag-primary">CS302</span>
            <span class="tag tag-gray">4 SKS</span>
          </div>
          <div class="course-title">Data Structures</div>
          
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            Prof. Alan Smith
          </div>
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Tue, Thu 08:00 - 09:30
          </div>
          <div class="course-action">
            <a href="#" class="btn-link" onclick="window.renderTab('rincian')">Lihat Rincian <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
          </div>
        </div>

        <div class="course-card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
          </div>
          <div class="card-tags">
            <span class="tag tag-primary">CS401</span>
            <span class="tag tag-gray">3 SKS</span>
          </div>
          <div class="course-title">Software Engineering</div>
          
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            Dr. Jane Smith
          </div>
          <div class="course-meta">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Fri 13:00 - 15:30
          </div>
          <div class="course-action">
            <a href="#" class="btn-link" onclick="window.renderTab('rincian')">Lihat Rincian <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
          </div>
        </div>
      </div>
    `;
  }
});
