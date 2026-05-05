import './style.css';
import { playShootSound, playParrySound, playHitSound, playBossHitSound, playExplosionSound } from './audio';

// --- Game State & Elements ---
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const appContainer = document.getElementById('app')!;
const uiContainer = document.getElementById('ui')!;
const instructionEl = document.getElementById('instruction')!;
const titleEl = document.getElementById('title')!;
const scoreValEl = document.getElementById('scoreVal')!;
const comboContainer = document.getElementById('comboContainer')!;
const comboValEl = document.getElementById('comboVal')!;
const bossHpFill = document.getElementById('bossHpFill')!;
const playerHearts = document.querySelectorAll('.heart');

// Add Flash overlay
const flashOverlay = document.createElement('div');
flashOverlay.className = 'flash';
appContainer.appendChild(flashOverlay);

let width = 0;
let height = 0;
let dpr = window.devicePixelRatio || 1;

type GameState = 'START' | 'PLAYING' | 'GAMEOVER' | 'VICTORY';
let currentState: GameState = 'START';

let score = 0;
let combo = 0;
let lastTime = 0;
let hitStopDuration = 0;
let globalTime = 0;

// --- Entities ---
interface Player {
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  parryTimer: number;
  parryMaxDuration: number;
  color: string;
  targetX: number;
}

interface Boss {
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  baseRadius: number;
  color: string;
  phase: number;
  patternTimer: number;
  laserTimer: number;
  laserState: 'idle' | 'charging' | 'firing';
  laserAngle: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  isDeflected: boolean;
  type: 'normal' | 'fast' | 'curve';
  spawnTime: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

let player: Player;
let boss: Boss;
let projectiles: Projectile[] = [];
let particles: Particle[] = [];
let floatingTexts: FloatingText[] = [];

// --- Init & Resize ---
function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = window.devicePixelRatio || 1;
  
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  
  if (currentState !== 'PLAYING') {
    initEntities();
    draw(0);
  }
}

window.addEventListener('resize', resize);

function initEntities() {
  player = {
    x: width / 2,
    y: height - 150,
    targetX: width / 2,
    radius: 20,
    maxHp: 3,
    hp: 3,
    parryTimer: 0,
    parryMaxDuration: 180,
    color: '#0f0'
  };

  boss = {
    x: width / 2,
    y: 150,
    baseRadius: 60,
    radius: 60,
    maxHp: 4000, // increased HP
    hp: 4000,
    color: '#f00',
    phase: 1,
    patternTimer: 0,
    laserTimer: 0,
    laserState: 'idle',
    laserAngle: 0
  };

  projectiles = [];
  particles = [];
  floatingTexts = [];
  score = 0;
  combo = 0;
  globalTime = 0;
  updateUI();
}

function triggerFlash() {
  flashOverlay.classList.remove('active');
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add('active');
}

function updateUI() {
  scoreValEl.textContent = score.toString();
  
  if (combo > 1) {
    comboContainer.classList.add('active');
    comboValEl.textContent = combo.toString();
    comboContainer.style.transform = 'scale(1.2)';
    setTimeout(() => { comboContainer.style.transform = 'scale(1)'; }, 50);
  } else {
    comboContainer.classList.remove('active');
  }
  
  const hpPercent = Math.max(0, (boss.hp / boss.maxHp) * 100);
  bossHpFill.style.width = `${hpPercent}%`;

  playerHearts.forEach((heart, i) => {
    if (i < player.hp) {
      heart.classList.add('active');
    } else {
      heart.classList.remove('active');
    }
  });

  if (currentState === 'START') {
    uiContainer.style.display = 'block';
    titleEl.textContent = 'JUST ONE CLICK';
    titleEl.style.color = '#fff';
    instructionEl.textContent = 'Press SPACE or CLICK to Start';
  } else if (currentState === 'PLAYING') {
    uiContainer.style.display = 'none';
  } else if (currentState === 'GAMEOVER') {
    uiContainer.style.display = 'block';
    titleEl.textContent = 'GAME OVER';
    titleEl.style.color = '#f00';
    instructionEl.textContent = 'Press SPACE to Restart';
  } else if (currentState === 'VICTORY') {
    uiContainer.style.display = 'block';
    titleEl.textContent = 'VICTORY!';
    titleEl.style.color = '#ff0';
    instructionEl.textContent = 'Press SPACE to Play Again';
  }
}

// --- Input Handling ---
function handleInput() {
  if (currentState === 'START' || currentState === 'GAMEOVER' || currentState === 'VICTORY') {
    playBossHitSound(); 
    startGame();
  } else if (currentState === 'PLAYING') {
    if (player.parryTimer <= -200) { 
       player.parryTimer = player.parryMaxDuration;
    } else if (player.parryTimer === 0) {
       player.parryTimer = player.parryMaxDuration;
    }
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    handleInput();
  }
});
window.addEventListener('mousedown', handleInput);
window.addEventListener('touchstart', (e) => {
    if(e.target === canvas) handleInput();
}, {passive: false});

window.addEventListener('mousemove', (e) => {
  if (currentState === 'PLAYING') {
    player.targetX = e.clientX;
  }
});
window.addEventListener('touchmove', (e) => {
  if (currentState === 'PLAYING' && e.touches.length > 0) {
    player.targetX = e.touches[0].clientX;
  }
});

function startGame() {
  initEntities();
  currentState = 'PLAYING';
  updateUI();
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

// --- Core Game Logic ---
function spawnParticles(x: number, y: number, color: string, count: number, speedMultiplier = 1) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 5 + 2) * speedMultiplier;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: Math.random() * 30 + 20,
      color,
      size: Math.random() * 4 + 2
    });
  }
}

function spawnFloatingText(x: number, y: number, text: string, color: string) {
  floatingTexts.push({
    x, y, text, color, life: 0, maxLife: 800
  });
}

function screenShake() {
  appContainer.classList.remove('shake');
  void appContainer.offsetWidth; // trigger reflow
  appContainer.classList.add('shake');
}

function triggerHitStop(duration: number) {
  hitStopDuration = duration;
}

function damageBoss(amount: number) {
  playBossHitSound();
  boss.hp -= amount;
  score += Math.floor(amount * 2 * Math.max(1, combo * 0.5));
  spawnParticles(boss.x, boss.y + boss.radius, '#fff', 20, 2);
  screenShake();
  triggerHitStop(40);
  updateUI();

  if (boss.hp <= 0) {
    currentState = 'VICTORY';
    playExplosionSound();
    triggerFlash();
    spawnParticles(boss.x, boss.y, '#ff0', 300, 8);
    updateUI();
  }
}

function damagePlayer() {
  playHitSound();
  spawnParticles(player.x, player.y, '#0f0', 30, 3);
  screenShake();
  triggerHitStop(200);
  triggerFlash();
  player.hp--;
  combo = 0;
  updateUI();
  
  if (player.hp <= 0) {
    currentState = 'GAMEOVER';
    playExplosionSound();
    updateUI();
  }
}

function update(dt: number) {
  if (hitStopDuration > 0) {
    hitStopDuration -= dt;
    return; 
  }
  
  globalTime += dt;

  // Move player
  player.x += (player.targetX - player.x) * 0.15;
  player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));

  // Boss Phase Logic
  if (boss.hp < boss.maxHp * 0.3) boss.phase = 3;
  else if (boss.hp < boss.maxHp * 0.7) boss.phase = 2;

  boss.radius = boss.baseRadius + Math.sin(globalTime / 100) * (boss.phase * 5);
  boss.patternTimer -= dt;
  
  // Laser Logic
  if (boss.phase >= 2) {
    if (boss.laserState === 'idle') {
      if (Math.random() < 0.005 && boss.patternTimer > 500) {
        boss.laserState = 'charging';
        boss.laserTimer = 1000; // 1s charge
        boss.laserAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
        playShootSound(); // charge sound
      }
    } else if (boss.laserState === 'charging') {
      boss.laserTimer -= dt;
      // slowly track player while charging
      const targetAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
      boss.laserAngle += (targetAngle - boss.laserAngle) * 0.05;
      
      if (boss.laserTimer <= 0) {
        boss.laserState = 'firing';
        boss.laserTimer = 300; // fire for 300ms
        playExplosionSound();
        screenShake();
      }
    } else if (boss.laserState === 'firing') {
      boss.laserTimer -= dt;
      
      // Check laser collision
      // Simple line distance check
      const dx = player.x - boss.x;
      const dy = player.y - boss.y;
      const projection = dx * Math.cos(boss.laserAngle) + dy * Math.sin(boss.laserAngle);
      
      if (projection > 0) { // player is in front of boss
        const distToLaser = Math.abs(-dx * Math.sin(boss.laserAngle) + dy * Math.cos(boss.laserAngle));
        const laserWidth = 40;
        
        if (distToLaser < player.radius + laserWidth/2) {
          if (player.parryTimer > 0) {
            // PARRY THE LASER!
            boss.laserState = 'idle';
            playParrySound();
            spawnParticles(player.x, player.y - 40, '#0ff', 50, 4);
            triggerHitStop(150);
            combo += 5;
            spawnFloatingText(player.x, player.y - 50, `LASER PARRY x${combo}!`, '#0ff');
            damageBoss(500); // Massive damage
          } else {
            // Player gets hit
            boss.laserState = 'idle'; // cancel laser so it doesn't multi-hit instantly
            damagePlayer();
          }
        }
      }
      
      if (boss.laserTimer <= 0) {
        boss.laserState = 'idle';
      }
    }
  }

  // Boss shooting (only if not charging/firing laser)
  if (boss.patternTimer <= 0 && boss.laserState === 'idle') {
    playShootSound();
    
    if (boss.phase === 1) {
      boss.patternTimer = 500;
      const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
      projectiles.push({
        x: boss.x, y: boss.y + boss.radius,
        vx: Math.cos(angle) * 7, vy: Math.sin(angle) * 7,
        radius: 12, color: '#ff5500', isDeflected: false, type: 'normal', spawnTime: globalTime
      });
    } else if (boss.phase === 2) {
      boss.patternTimer = 350;
      const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
      for(let i = -1; i <= 1; i+=2) {
        projectiles.push({
          x: boss.x, y: boss.y + boss.radius,
          vx: Math.cos(angle + i*0.5) * 8, vy: Math.sin(angle + i*0.5) * 8,
          radius: 10, color: '#ff0055', isDeflected: false, type: 'fast', spawnTime: globalTime
        });
      }
    } else if (boss.phase === 3) {
      boss.patternTimer = 200;
      const angle = Math.atan2(player.y - boss.y, player.x - boss.x) + (Math.random()*0.4 - 0.2);
      for(let i = -1; i <= 1; i++) {
        projectiles.push({
          x: boss.x, y: boss.y + boss.radius,
          vx: Math.cos(angle + i*0.4) * 9, vy: Math.sin(angle + i*0.4) * 9,
          radius: 8, color: '#ff00ff', isDeflected: false, type: 'curve', spawnTime: globalTime
        });
      }
    }
  }

  // Player Parry Timer
  if (player.parryTimer > 0) {
    player.parryTimer -= dt;
    if (player.parryTimer <= 0) {
      player.parryTimer = -150; // Cooldown
    }
  } else if (player.parryTimer < 0) {
    player.parryTimer += dt;
    if (player.parryTimer > 0) player.parryTimer = 0;
  }

  // Projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    let p = projectiles[i];
    
    if (p.type === 'curve' && !p.isDeflected) {
      const angle = Math.atan2(player.y - p.y, player.x - p.x);
      const currentAngle = Math.atan2(p.vy, p.vx);
      const diff = angle - currentAngle;
      const turn = Math.max(-0.03, Math.min(0.03, diff));
      const speed = Math.hypot(p.vx, p.vy);
      p.vx = Math.cos(currentAngle + turn) * speed;
      p.vy = Math.sin(currentAngle + turn) * speed;
    }

    p.x += p.vx;
    p.y += p.vy;

    // Out of bounds
    if (p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50) {
      projectiles.splice(i, 1);
      continue;
    }

    // Collision with Player
    if (!p.isDeflected) {
      const dist = Math.hypot(p.x - player.x, p.y - player.y);
      if (dist < player.radius + p.radius + (player.parryTimer > 0 ? 40 : 0)) {
        if (player.parryTimer > 0) {
          // PARRY SUCCESS
          p.isDeflected = true;
          playParrySound();
          p.vx *= -2.5; // reflect faster
          p.vy *= -2.5;
          p.color = '#00ffff';
          spawnParticles(p.x, p.y, '#00ffff', 15, 2);
          triggerHitStop(50);
          
          combo++;
          const pts = 10 * combo;
          score += pts;
          spawnFloatingText(p.x, p.y, `+${pts}`, '#00ffff');
          updateUI();
        } else {
          // HIT PLAYER
          projectiles.splice(i, 1);
          damagePlayer();
          continue;
        }
      }
    } 
    // Collision with Boss (Deflected)
    else {
      const dist = Math.hypot(p.x - boss.x, p.y - boss.y);
      if (dist < boss.radius + p.radius) {
        projectiles.splice(i, 1);
        const dmg = 40 * Math.min(4, Math.max(1, combo * 0.5));
        spawnFloatingText(boss.x + (Math.random()*40-20), boss.y + (Math.random()*40-20), `${dmg} DMG`, '#fff');
        damageBoss(dmg);
        continue;
      }
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life += dt;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
    }
  }

  // Floating Texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    let ft = floatingTexts[i];
    ft.y -= 0.5; // float up
    ft.life += dt;
    if (ft.life >= ft.maxLife) {
      floatingTexts.splice(i, 1);
    }
  }
}

function drawBackground() {
  ctx.strokeStyle = 'rgba(0, 255, 128, 0.1)';
  ctx.lineWidth = 2;
  const gridSize = 50;
  const offsetY = (globalTime * 0.1) % gridSize;
  
  ctx.beginPath();
  for(let x = 0; x <= width; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for(let y = 0; y <= height + gridSize; y += gridSize) {
    ctx.moveTo(0, y + offsetY - gridSize);
    ctx.lineTo(width, y + offsetY - gridSize);
  }
  ctx.stroke();
}

function draw(_dt: number) {
  ctx.fillStyle = hitStopDuration > 0 ? 'rgba(10, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(0, 0, width, height);

  drawBackground();

  if (currentState === 'START') {
    drawEntities();
    return;
  }

  drawEntities();
}

function drawEntities() {
  // Draw Boss Laser
  if (boss.laserState === 'charging') {
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y);
    ctx.lineTo(boss.x + Math.cos(boss.laserAngle) * width * 2, boss.y + Math.sin(boss.laserAngle) * width * 2);
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
    ctx.lineWidth = 2 + Math.random() * 5; // flicker
    ctx.stroke();
    
    // charging orb
    const chargeSize = (1000 - boss.laserTimer) / 1000 * 30;
    ctx.beginPath();
    ctx.arc(boss.x + Math.cos(boss.laserAngle)*boss.radius, boss.y + Math.sin(boss.laserAngle)*boss.radius, chargeSize, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
    ctx.fill();

  } else if (boss.laserState === 'firing') {
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y);
    ctx.lineTo(boss.x + Math.cos(boss.laserAngle) * width * 2, boss.y + Math.sin(boss.laserAngle) * width * 2);
    ctx.strokeStyle = '#f0f';
    ctx.lineWidth = 40 + Math.random() * 20; // thick laser
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#f00';
    ctx.stroke();
    
    // white core
    ctx.beginPath();
    ctx.moveTo(boss.x, boss.y);
    ctx.lineTo(boss.x + Math.cos(boss.laserAngle) * width * 2, boss.y + Math.sin(boss.laserAngle) * width * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 15;
    ctx.shadowBlur = 0;
    ctx.stroke();
  }

  // Draw Boss
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
  ctx.fillStyle = boss.color;
  ctx.shadowBlur = boss.phase === 3 ? 50 : 20;
  ctx.shadowColor = boss.color;
  ctx.fill();
  ctx.closePath();
  
  // Boss eye
  let eyeAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
  if (boss.laserState !== 'idle') eyeAngle = boss.laserAngle; // lock eye during laser
  
  const eyeDistance = boss.radius * 0.3;
  const eyeX = boss.x + Math.cos(eyeAngle) * eyeDistance;
  const eyeY = boss.y + Math.sin(eyeAngle) * eyeDistance;
  
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, boss.radius * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.closePath();
  ctx.beginPath();
  ctx.arc(eyeX + Math.cos(eyeAngle)*5, eyeY + Math.sin(eyeAngle)*5, boss.radius * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = boss.phase === 3 ? '#f0f' : '#fff';
  ctx.fill();
  ctx.closePath();
  
  ctx.shadowBlur = 0;

  // Draw Player
  if (player.hp > 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = player.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = player.color;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;

    // Draw Parry Shield
    if (player.parryTimer > 0) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 40, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.9)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.closePath();
      
      // inner flash
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 255, 0.4)';
      ctx.fill();
      ctx.closePath();
      
    } else if (player.parryTimer < 0) {
      // Cooldown visual
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 10, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.closePath();
    }
  }

  // Draw Projectiles
  projectiles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = p.color;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;
  });

  // Draw Particles
  particles.forEach(p => {
    const alpha = Math.max(0, 1 - (p.life / p.maxLife));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.closePath();
    ctx.globalAlpha = 1.0;
  });

  // Draw Floating Texts
  floatingTexts.forEach(ft => {
    const alpha = Math.max(0, 1 - (ft.life / ft.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ft.color;
    ctx.font = "bold 20px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowBlur = 5;
    ctx.shadowColor = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1.0;
  });
}

function gameLoop(time: number) {
  if (currentState !== 'PLAYING' && particles.length === 0) {
      requestAnimationFrame(gameLoop);
      return; 
  }

  const dt = time - lastTime;
  lastTime = time;

  if (currentState === 'PLAYING') {
      update(dt);
  } else {
      if (hitStopDuration > 0) hitStopDuration -= dt;
      else {
          for (let i = particles.length - 1; i >= 0; i--) {
            let p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life += dt;
            if (p.life >= p.maxLife) {
              particles.splice(i, 1);
            }
          }
      }
  }
  
  draw(dt);
  
  requestAnimationFrame(gameLoop);
}

resize();
