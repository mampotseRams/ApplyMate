// Main data
let jobs = [];
let currentFilter = 'all';
let isDarkMode = false;
let lastUpdatedTime = Date.now();

// Load everything
function loadData() {
    // Quick fix: Clear old saved data so new company names appear
    localStorage.removeItem('tracklyJobs');
    
    const savedJobs = localStorage.getItem('ApplymateJobs');
    
    if (savedJobs) {
        jobs = JSON.parse(savedJobs);
    } else {
        // Updated sample data with  company names
        jobs = [
            { 
                id: 1744108800000, 
                company: "TechFlow Inc.", 
                role: "Frontend Developer", 
                status: "Interview", 
                date: "2025-04-05T10:30:00.000Z" 
            },
            { 
                id: 1744022400000, 
                company: "Electrum", 
                role: "Software Dev Internship", 
                status: "Applied", 
                date: "2025-04-04T14:15:00.000Z" 
            },
            { 
                id: 1743849600000, 
                company: "Deloitte South Africa", 
                role: "Full Stack Engineer", 
                status: "Rejected", 
                date: "2025-04-02T09:00:00.000Z" 
            }
        ];
        saveJobs();
    }

    // Load dark mode preference
    const savedTheme = localStorage.getItem('tracklyDarkMode');
    if (savedTheme !== null) {
        isDarkMode = savedTheme === 'true';
        if (isDarkMode) {
            document.body.classList.add('dark');
            document.getElementById('themeToggle').innerHTML = '☀️';
        }
    }
}

function saveJobs() {
    localStorage.setItem('tracklyJobs', JSON.stringify(jobs));
    lastUpdatedTime = Date.now();
    updateLastUpdated();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function updateLastUpdated() {
    const minutesAgo = Math.floor((Date.now() - lastUpdatedTime) / 60000);
    let text = "Last updated: just now";
    
    if (minutesAgo >= 1) {
        text = `Last updated: ${minutesAgo} minute${minutesAgo > 1 ? 's' : ''} ago`;
    }
    
    const lastUpdatedEl = document.getElementById('lastUpdated');
    if (lastUpdatedEl) {
        lastUpdatedEl.textContent = text;
    }
}

function renderStats() {
    const total = jobs.length;
    const interview = jobs.filter(j => j.status === 'Interview').length;
    const successRate = total > 0 ? Math.round((interview / total) * 100) : 0;

    const statsHTML = `
        <div class="stat-card">
            <div class="stat-label">Total Applications</div>
            <div class="stat-value" style="color: #2563eb;">${total}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">In Interview</div>
            <div class="stat-value" style="color: #0f766e;">${interview}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Rejected</div>
            <div class="stat-value" style="color: #b91c1c;">${jobs.filter(j => j.status === 'Rejected').length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Applied (pending)</div>
            <div class="stat-value" style="color: #1e40af;">${jobs.filter(j => j.status === 'Applied').length}</div>
        </div>
    `;
    
    document.getElementById('statsContainer').innerHTML = statsHTML;
    document.getElementById('successRate').textContent = `${successRate}%`;
    document.getElementById('progressFill').style.width = `${successRate}%`;
}

function renderJobs() {
    const grid = document.getElementById('jobsGrid');
    const empty = document.getElementById('emptyState');
    grid.innerHTML = '';

    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    let filteredJobs = jobs;

    if (currentFilter !== 'all') {
        filteredJobs = filteredJobs.filter(job => job.status === currentFilter);
    }

    if (searchTerm) {
        filteredJobs = filteredJobs.filter(job => 
            job.company.toLowerCase().includes(searchTerm) ||
            job.role.toLowerCase().includes(searchTerm)
        );
    }

    filteredJobs.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filteredJobs.length === 0) {
        grid.style.display = 'none';
        empty.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    empty.style.display = 'none';

    filteredJobs.forEach(job => {
        const cardHTML = `
            <div class="job-card">
                <div class="status-badge status-${job.status.toLowerCase()}">
                    ${job.status}
                </div>
                <div class="company">${job.company}</div>
                <div class="role">${job.role}</div>
                <div class="date">
                    <span>📅</span>
                    Applied on ${formatDate(job.date)}
                </div>
                <button onclick="deleteJob(${job.id}); event.stopImmediatePropagation();" class="delete-btn" title="Delete">
                    🗑️
                </button>
            </div>
        `;
        grid.innerHTML += cardHTML;
    });
}

function handleAddJob(e) {
    e.preventDefault();
    
    const company = document.getElementById('company').value.trim();
    const role = document.getElementById('role').value.trim();
    const status = document.getElementById('status').value;

    const newJob = {
        id: Date.now(),
        company: company,
        role: role,
        status: status,
        date: new Date().toISOString()
    };

    jobs.unshift(newJob);
    saveJobs();
    renderStats();
    renderJobs();

    document.getElementById('addForm').reset();
    hideAddModal();
}

function deleteJob(id) {
    if (confirm('Delete this application?')) {
        jobs = jobs.filter(job => job.id !== id);
        saveJobs();
        renderStats();
        renderJobs();
    }
}

function showAddModal() {
    document.getElementById('addModal').style.display = 'flex';
    setTimeout(() => document.getElementById('company').focus(), 200);
}

function hideAddModal() {
    document.getElementById('addModal').style.display = 'none';
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', 
            (filter === 'all' && btn.id === 'filter-all') || 
            btn.id === `filter-${filter}`
        );
    });
    renderJobs();
}

function filterJobs() {
    renderJobs();
}

function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    const body = document.body;
    const toggleBtn = document.getElementById('themeToggle');

    if (isDarkMode) {
        body.classList.add('dark');
        toggleBtn.innerHTML = 'DARK';
    } else {
        body.classList.remove('dark');
        toggleBtn.innerHTML = 'LIGHT';
    }

    localStorage.setItem('tracklyDarkMode', isDarkMode);
}

function init() {
    loadData();
    renderStats();
    renderJobs();
    updateLastUpdated();

    // Auto refresh "last updated" every 60 seconds
    setInterval(updateLastUpdated, 60000);

    // Keyboard shortcut for search
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement.tagName === "BODY") {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
    });

    console.log('%c🚀 Trackly v1.1 loaded successfully!', 'color: #2563eb; font-weight: 600;');
}

window.onload = init;