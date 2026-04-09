// Role Tab selection logic
function selectRole(role) {
  document.querySelectorAll('.role-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  document.getElementById('tab-' + role).classList.add('active');
}

// Redirect on login
async function handleLogin(event) {
  event.preventDefault();

  const usernameInput = document.getElementById('login-username');
  const passwordInput = document.getElementById('login-password');
  const errorDiv = document.getElementById('login-error');
  const loginBtn = document.getElementById('login-btn');
  const activeRole = document.querySelector('.role-tab.active').dataset.role;

  if(!usernameInput || !passwordInput) return;

  const username = usernameInput.value;
  const password = passwordInput.value;

  loginBtn.textContent = 'Signing in...';
  loginBtn.disabled = true;
  errorDiv.style.display = 'none';

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Checking if selected role matches DB role (optional checking)
    if (data.user.role.toLowerCase() !== activeRole) {
      throw new Error(`Anda login sebagai ${data.user.role}, pilih tab peran yang sesuai.`);
    }

    // Save token
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    if (data.user.role === 'STUDENT') {
      window.location.href = 'student-dashboard.html';
    } else {
      window.location.href = 'dashboard.html';
    }

  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = 'block';
  } finally {
    loginBtn.textContent = 'Sign In';
    loginBtn.disabled = false;
  }
}

// Evaluation Dashboard Logic
let assignmentCount = 2; // Init with 2 assignments

function calculateGrades() {
  const rows = document.querySelectorAll('#grades-tbody tr');
  
  const wAss = parseFloat(document.getElementById('weight-assessments')?.value || 30) / 100;
  const wMid = parseFloat(document.getElementById('weight-mid')?.value || 30) / 100;
  const wFin = parseFloat(document.getElementById('weight-final')?.value || 40) / 100;
  
  // Total Weight text update
  const totalWeight = (wAss + wMid + wFin) * 100;
  const weightText = document.getElementById('total-weight-text');
  if(weightText) {
    weightText.textContent = `Total weight must be 100%. Current: ${totalWeight}%`;
    weightText.style.color = totalWeight === 100 ? 'var(--primary)' : '#ef4444';
  }

  rows.forEach(row => {
    // Calculate Average Score
    const assignmentInputs = row.querySelectorAll('.assign-score');
    let totalAssignments = 0;
    assignmentInputs.forEach(input => {
      totalAssignments += parseFloat(input.value || 0);
    });
    const avgScore = assignmentInputs.length > 0 ? totalAssignments / assignmentInputs.length : 0;
    
    // Update Avg Score cell
    const avgCell = row.querySelector('.avg-score');
    if(avgCell) {
      avgCell.textContent = avgScore.toFixed(2);
    }
    
    // Calculate Final Score
    const uts = parseFloat(row.querySelector('.mid-score').value || 0);
    const uas = parseFloat(row.querySelector('.final-score').value || 0);
    
    const finalScore = (avgScore * wAss) + (uts * wMid) + (uas * wFin);
    const finalCell = row.querySelector('.final-score-text');
    if(finalCell) {
      finalCell.textContent = finalScore.toFixed(2);
    }
  });
}

function addAssignmentColumn() {
  assignmentCount++;
  
  // Add Header
  const headerRow = document.querySelector('#grades-thead tr');
  const th = document.createElement('th');
  th.textContent = `Assignment ${assignmentCount}`;
  // Insert before Avg Score
  const avgTh = document.getElementById('th-avg');
  headerRow.insertBefore(th, avgTh);
  
  // Add to body rows
  const bodyRows = document.querySelectorAll('#grades-tbody tr');
  bodyRows.forEach(row => {
    const td = document.createElement('td');
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'score-input assign-score';
    input.value = '80'; // default random value
    input.min = '0';
    input.max = '100';
    input.oninput = calculateGrades;
    
    td.appendChild(input);
    
    // Insert before avg score td
    const avgTd = row.querySelector('.avg-score-td');
    row.insertBefore(td, avgTd);
  });
  
  calculateGrades();
}

function exportToExcel() {
  // Simple CSV export function
  const table = document.getElementById('grades-table');
  let csvContent = "";
  
  for(let i = 0; i < table.rows.length; i++) {
    let rowContent = [];
    let cells = table.rows[i].cells;
    for(let j = 0; j < cells.length; j++) {
      // Check if it has an input child
      const inputChild = cells[j].querySelector('input');
      if (inputChild) {
        rowContent.push(inputChild.value);
      } else {
        // Replace newlines and extra spaces
        let text = cells[j].textContent.replace(/\s+/g, ' ').trim();
        rowContent.push(`"${text}"`);
      }
    }
    csvContent += rowContent.join(",") + "\n";
  }
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", "grades.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Initial calculation
window.addEventListener('DOMContentLoaded', () => {
  // Add listeners to static weight inputs
  const weightInputs = document.querySelectorAll('.config-input');
  weightInputs.forEach(input => {
    input.addEventListener('input', calculateGrades);
  });
  
  if (weightInputs.length > 0) {
    calculateGrades();
  }

  // Handle URL params for student dashboard tabs
  const urlParams = new URLSearchParams(window.location.search);
  const tab = urlParams.get('tab');
  if (tab === 'rincian') {
    switchDashboardTab('rincian');
    
    // Highlight "My Courses" in the sidebar instead of "Grade Report"
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === 'student-courses.html') {
        item.classList.add('active');
      }
    });
  }
});

// Student dashboard tabs
function switchDashboardTab(tabId) {
  const tabKartu = document.getElementById('tab-kartu');
  const tabRincian = document.getElementById('tab-rincian');
  const secKartu = document.getElementById('section-kartu');
  const secRincian = document.getElementById('section-rincian');

  if (!tabKartu || !tabRincian) return;

  // Reset generic styling
  const inactiveStyle = "padding-bottom: 0.5rem; cursor: pointer; font-weight: 500; color: var(--text-muted); display: flex; align-items: center; gap: 0.5rem; border-bottom: 2px solid transparent; margin-bottom: -2px;";
  const activeStyle = "padding-bottom: 0.5rem; cursor: pointer; font-weight: 600; color: var(--primary); border-bottom: 2px solid var(--primary); margin-bottom: -2px; display: flex; align-items: center; gap: 0.5rem;";

  if (tabId === 'kartu') {
    tabKartu.style.cssText = activeStyle;
    tabRincian.style.cssText = inactiveStyle;
    secKartu.style.display = 'block';
    secRincian.style.display = 'none';
  } else {
    tabRincian.style.cssText = activeStyle;
    tabKartu.style.cssText = inactiveStyle;
    secRincian.style.display = 'block';
    secKartu.style.display = 'none';
  }
}

function exportStudentToExcel() {
  const table = document.querySelector('#section-kartu .table');
  if(!table) return;

  let csvContent = "No,Kode Mata Kuliah,Nama Mata Kuliah,SKS,Nilai,SKS x Nilai\n";
  const rows = table.querySelectorAll('tbody tr');
  
  rows.forEach(row => {
    let rowContent = [];
    const cells = row.querySelectorAll('td');
    cells.forEach(cell => {
      let text = cell.textContent.replace(/\s+/g, ' ').trim();
      rowContent.push(`"${text}"`);
    });
    csvContent += rowContent.join(",") + "\n";
  });
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", "kartu_hasil_studi.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
