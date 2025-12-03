// ===== INSPECTOR DE CALIDAD - Juego Arcade =====
// ¡Atrapa las no conformidades antes de que escapen!
// Con ranking COMPARTIDO en tiempo real via Firebase

// ===== FIREBASE CONFIG =====
const firebaseConfig = {
    apiKey: "AIzaSyBQgdcB0vLvIKJ-maFYBZMhBrbQqAuJd6Y",
    authDomain: "iso9000-qms.firebaseapp.com",
    databaseURL: "https://iso9000-qms-default-rtdb.firebaseio.com",
    projectId: "iso9000-qms",
    storageBucket: "iso9000-qms.firebasestorage.app",
    messagingSenderId: "789550696032",
    appId: "1:789550696032:web:9a028d9cdbe41e6a4b2505"
};

// Inicializar Firebase
let db = null;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
    console.log('🔥 Firebase conectado!');
} catch (e) {
    console.warn('Firebase no configurado, usando localStorage');
}

// Productos (emoji, esDefecto)
const PRODUCTS = [
    // Productos BUENOS (NO tocar) ✅
    { emoji: '📦', defect: false },
    { emoji: '🎁', defect: false },
    { emoji: '📱', defect: false },
    { emoji: '💻', defect: false },
    { emoji: '⌚', defect: false },
    { emoji: '🎧', defect: false },
    { emoji: '📷', defect: false },
    { emoji: '🖥️', defect: false },
    // Productos DEFECTUOSOS (ATRAPAR) ❌
    { emoji: '💔', defect: true },
    { emoji: '🔥', defect: true },
    { emoji: '💀', defect: true },
    { emoji: '⚠️', defect: true },
    { emoji: '🚫', defect: true },
    { emoji: '❌', defect: true },
    { emoji: '🐛', defect: true },
    { emoji: '💩', defect: true },
];

// Estado del juego
let game = {
    isPlaying: false,
    score: 0,
    time: 45,
    caught: 0,
    missed: 0,
    wrong: 0,
    playerName: '',
    spawnInterval: null,
    timerInterval: null,
    products: [],
    difficulty: 1
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    loadLeaderboard();
    
    document.getElementById('player-name')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') startGame();
    });
});

// Comenzar juego
function startGame() {
    const nameInput = document.getElementById('player-name');
    const name = nameInput?.value.trim();
    
    if (!name) {
        nameInput.style.borderColor = '#ef4444';
        nameInput.focus();
        setTimeout(() => nameInput.style.borderColor = '', 500);
        return;
    }
    
    // Reset
    game = {
        isPlaying: true,
        score: 0,
        time: 45,
        caught: 0,
        missed: 0,
        wrong: 0,
        playerName: name,
        spawnInterval: null,
        timerInterval: null,
        products: [],
        difficulty: 1
    };
    
    showScreen('game-play');
    
    document.getElementById('hud-name').textContent = name;
    document.getElementById('hud-score').textContent = '0';
    document.getElementById('hud-time').textContent = '45';
    document.getElementById('hud-caught').textContent = '0';
    
    // Clear arena
    const arena = document.getElementById('game-arena');
    arena.querySelectorAll('.product').forEach(p => p.remove());
    
    // Start spawning
    game.spawnInterval = setInterval(spawnProduct, 1200);
    
    // Start timer
    game.timerInterval = setInterval(() => {
        game.time--;
        document.getElementById('hud-time').textContent = game.time;
        
        // Increase difficulty
        if (game.time === 30) {
            clearInterval(game.spawnInterval);
            game.spawnInterval = setInterval(spawnProduct, 900);
            game.difficulty = 1.5;
        }
        if (game.time === 15) {
            clearInterval(game.spawnInterval);
            game.spawnInterval = setInterval(spawnProduct, 600);
            game.difficulty = 2;
        }
        
        if (game.time <= 0) {
            endGame();
        }
    }, 1000);
    
    // Spawn first products
    setTimeout(spawnProduct, 300);
    setTimeout(spawnProduct, 600);
}

// Spawn product
function spawnProduct() {
    if (!game.isPlaying) return;
    
    const arena = document.getElementById('game-arena');
    const arenaRect = arena.getBoundingClientRect();
    
    // Random product (60% defect, 40% good para hacerlo interesante)
    const isDefect = Math.random() < 0.55;
    const pool = PRODUCTS.filter(p => p.defect === isDefect);
    const product = pool[Math.floor(Math.random() * pool.length)];
    
    // Create element
    const el = document.createElement('div');
    el.className = 'product';
    el.textContent = product.emoji;
    el.dataset.defect = product.defect;
    
    // Random X position
    const maxX = arenaRect.width - 70;
    const x = Math.random() * maxX;
    el.style.left = x + 'px';
    el.style.top = '-70px';
    
    // Click/tap handler
    el.addEventListener('click', () => handleProductClick(el));
    el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleProductClick(el);
    }, { passive: false });
    
    arena.appendChild(el);
    
    // Animate falling
    const fallDuration = 4000 / game.difficulty;
    const startTime = Date.now();
    const startY = -70;
    const endY = arenaRect.height - 40;
    
    function fall() {
        if (!game.isPlaying || el.classList.contains('caught')) return;
        
        const elapsed = Date.now() - startTime;
        const progress = elapsed / fallDuration;
        
        if (progress >= 1) {
            // Reached bottom
            if (product.defect && !el.classList.contains('caught')) {
                // Defect escaped!
                game.missed++;
                game.score = Math.max(0, game.score - 5);
                updateHUD();
                showPoints(el, '-5', true);
            }
            el.classList.add('escaped');
            setTimeout(() => el.remove(), 300);
            return;
        }
        
        const y = startY + (endY - startY) * progress;
        el.style.top = y + 'px';
        
        requestAnimationFrame(fall);
    }
    
    requestAnimationFrame(fall);
}

// Handle click on product
function handleProductClick(el) {
    if (!game.isPlaying || el.classList.contains('caught')) return;
    
    el.classList.add('caught');
    const isDefect = el.dataset.defect === 'true';
    
    if (isDefect) {
        // Correct! Caught a defect
        game.caught++;
        game.score += 10;
        showPoints(el, '+10', false);
    } else {
        // Wrong! Touched a good product
        game.wrong++;
        game.score = Math.max(0, game.score - 15);
        showPoints(el, '-15', true);
    }
    
    updateHUD();
    
    setTimeout(() => el.remove(), 300);
}

// Show points popup
function showPoints(el, text, negative) {
    const popup = document.createElement('div');
    popup.className = 'points-popup ' + (negative ? 'negative' : 'positive');
    popup.textContent = text;
    popup.style.left = el.style.left;
    popup.style.top = el.style.top;
    
    document.getElementById('game-arena').appendChild(popup);
    setTimeout(() => popup.remove(), 800);
}

// Update HUD
function updateHUD() {
    document.getElementById('hud-score').textContent = game.score;
    document.getElementById('hud-caught').textContent = game.caught;
}

// End game
function endGame() {
    game.isPlaying = false;
    clearInterval(game.spawnInterval);
    clearInterval(game.timerInterval);
    
    // Results
    let icon = '🎉';
    let title = '¡Buen trabajo!';
    
    if (game.score >= 150) {
        icon = '🏆';
        title = '¡INCREÍBLE!';
    } else if (game.score >= 100) {
        icon = '🌟';
        title = '¡Excelente!';
    } else if (game.score >= 50) {
        icon = '👍';
        title = '¡Bien hecho!';
    } else if (game.score < 20) {
        icon = '📚';
        title = 'Sigue practicando';
    }
    
    document.getElementById('result-icon').textContent = icon;
    document.getElementById('result-title').textContent = title;
    document.getElementById('final-score').textContent = game.score;
    document.getElementById('stat-caught').textContent = game.caught;
    document.getElementById('stat-missed').textContent = game.missed;
    document.getElementById('stat-wrong').textContent = game.wrong;
    
    // Save to leaderboard
    saveScore({
        name: game.playerName,
        score: game.score,
        caught: game.caught,
        date: new Date().toISOString()
    });
    
    showScreen('game-result');
    loadLeaderboard();
}

// Restart
function restartGame() {
    showScreen('game-start');
    document.getElementById('player-name').value = game.playerName;
}

// Screen management
function showScreen(id) {
    document.querySelectorAll('.game-screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(id)?.classList.remove('hidden');
}

// ===== LEADERBOARD CON FIREBASE =====
function saveScore(entry) {
    if (db) {
        // Guardar en Firebase (compartido)
        db.ref('leaderboard').push(entry);
    } else {
        // Fallback a localStorage
        let lb = JSON.parse(localStorage.getItem('qms_leaderboard') || '[]');
        lb.push(entry);
        lb.sort((a, b) => b.score - a.score);
        lb = lb.slice(0, 20);
        localStorage.setItem('qms_leaderboard', JSON.stringify(lb));
    }
}

function loadLeaderboard() {
    const container = document.getElementById('leaderboard');
    if (!container) return;
    
    if (db) {
        // Cargar desde Firebase en tiempo real
        db.ref('leaderboard').orderByChild('score').limitToLast(20).on('value', (snapshot) => {
            const entries = [];
            snapshot.forEach(child => {
                entries.push(child.val());
            });
            // Ordenar de mayor a menor
            entries.sort((a, b) => b.score - a.score);
            renderLeaderboard(entries);
        });
    } else {
        // Fallback a localStorage
        const lb = JSON.parse(localStorage.getItem('qms_leaderboard') || '[]');
        renderLeaderboard(lb);
    }
}

function renderLeaderboard(lb) {
    const container = document.getElementById('leaderboard');
    if (!container) return;
    
    if (lb.length === 0) {
        container.innerHTML = '<div class="lb-empty">¡Sé el primero en jugar!</div>';
        return;
    }
    
    container.innerHTML = lb.map((entry, i) => {
        const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
        const isWinner = entry.score >= 150;
        const date = new Date(entry.date).toLocaleDateString('es-MX', { 
            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
        });
        
        return `
            <div class="lb-item ${isWinner ? 'winner' : ''}">
                <span class="lb-rank ${rankClass}">${i + 1}</span>
                <div class="lb-info">
                    <span class="lb-name">${entry.name} ${isWinner ? '🏆' : ''}</span>
                    <span class="lb-date">${date}</span>
                </div>
                <span class="lb-score">${entry.score}</span>
            </div>
        `;
    }).join('');
}

function clearLeaderboard() {
    if (confirm('¿Borrar TODO el ranking compartido?')) {
        if (db) {
            db.ref('leaderboard').remove();
        } else {
            localStorage.removeItem('qms_leaderboard');
        }
        renderLeaderboard([]);
    }
}

// Expose functions
window.startGame = startGame;
window.restartGame = restartGame;
window.clearLeaderboard = clearLeaderboard;
