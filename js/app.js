// ===== APP.JS - Sistema QMS ISO 9000 =====

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initNavigation();
    initCharts();
    animateKPIs();
    initMobileMenu();
});

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = item.dataset.view;
            
            // Update nav
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            // Switch view
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.getElementById(`${viewId}-view`)?.classList.add('active');
            
            // Update breadcrumb
            const names = {
                'dashboard': 'Dashboard',
                'timeline': 'Historia ISO 9000',
                'family': 'Familia ISO 9000',
                'processes': 'Control de Procesos',
                'capa': 'Acciones CAPA',
                'game': '🎮 Inspector de Calidad'
            };
            document.getElementById('current-view-name').textContent = names[viewId] || viewId;
            
            // Close mobile menu
            document.querySelector('.sidebar').classList.remove('active');
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// Mobile menu
function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    toggle?.addEventListener('click', () => sidebar.classList.toggle('active'));
    
    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
}

// Animate KPIs
function animateKPIs() {
    document.querySelectorAll('.kpi-value[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = target / 50;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current);
        }, 30);
    });
}

// Charts
function initCharts() {
    // Trend Chart
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'],
                datasets: [{
                    label: '% Conformidad',
                    data: [91, 92, 93, 92, 94, 94],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16,185,129,0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: '% Objetivos',
                    data: [85, 86, 87, 88, 87, 87],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99,102,241,0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top', labels: { color: '#94a3b8', usePointStyle: true } } },
                scales: {
                    y: { min: 80, max: 100, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                }
            }
        });
    }
    
    // Areas Chart
    const areasCtx = document.getElementById('areasChart');
    if (areasCtx) {
        new Chart(areasCtx, {
            type: 'doughnut',
            data: {
                labels: ['Producción', 'Almacén', 'Calidad', 'Compras', 'Manto.'],
                datasets: [{
                    data: [8, 5, 3, 4, 3],
                    backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6'],
                    borderColor: '#1e293b',
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: { legend: { position: 'right', labels: { color: '#94a3b8', usePointStyle: true, padding: 12 } } }
            }
        });
    }
}
