// ================= SIMULATOR MODULE SYSTEM =================
const canvasState = {
  ctx: null,
  canvas: null,
  isWelding: false,
  hasStartedArc: false,
  weldingPoints: [], // Array of points: {x, y, state, currentAmp, speed, arcDist, angle, slagVal, cleanVal}
  particles: [],
  
  // Welding track limits
  startX: 80,
  endX: 570,
  jointY: 140,
  
  // Tracking mouse
  mouseX: 0,
  mouseY: 0,
  lastMouseX: 0,
  lastMouseY: 0,
  lastTime: 0,
  
  // Control States
  mode: 'idle', // 'idle', 'ready', 'welding', 'complete', 'cleaning'
  cleaningTool: 'none', // 'none', 'chipping', 'brush'
  slagProgress: 0,
  
  // Realtime Parameters
  currentArcDist: 20, // distance from joint line
  currentSpeed: 0,
  isStuck: false,
  stickTimer: 0,
  arcBroken: false,
  
  // Vibration effect for sticking
  shakeX: 0,
  shakeY: 0
};

// Sparks particles class
class SparkParticle {
  constructor(x, y, vx, vy, color, size, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.12; // gravity effect
    this.life--;
  }
  
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Add light glow to spark
    ctx.shadowBlur = 4;
    ctx.shadowColor = this.color;
    ctx.restore();
  }
}

// Initialize Canvas
function initSimulatorCanvas() {
  const canvas = document.getElementById('weldingCanvas');
  if (!canvas) return;
  
  canvasState.canvas = canvas;
  canvasState.ctx = canvas.getContext('2d');
  
  // Bind mouse / touch events
  canvas.removeEventListener('mousedown', onWeldingStart);
  canvas.removeEventListener('mousemove', onWeldingMove);
  window.removeEventListener('mouseup', onWeldingEnd);
  
  canvas.addEventListener('mousedown', onWeldingStart);
  canvas.addEventListener('mousemove', onWeldingMove);
  window.addEventListener('mouseup', onWeldingEnd);
  
  // Touch support for tablets/mobile
  canvas.removeEventListener('touchstart', onTouchStart);
  canvas.removeEventListener('touchmove', onTouchMove);
  window.removeEventListener('touchend', onTouchEnd);
  
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd);
  
  // Hover mouse tracker for cursor projection
  canvas.addEventListener('mouseenter', () => {
    document.getElementById('electrode-cursor-glow').style.display = 'block';
  });
  canvas.addEventListener('mouseleave', () => {
    document.getElementById('electrode-cursor-glow').style.display = 'none';
    if (canvasState.isWelding) {
      stopWelding();
    }
  });

  resetWeldingSimulation();
  
  // Start drawing render loop
  if (!canvasState.animationFrameId) {
    renderLoop();
  }
}

// ================= SIMULATOR PHYSICS AND EVENTS =================
function onWeldingStart(e) {
  if (canvasState.mode !== 'ready' && canvasState.mode !== 'welding') return;
  e.preventDefault();
  
  initAudioContextOnUserGesture();
  
  const rect = canvasState.canvas.getBoundingClientRect();
  const scaleX = canvasState.canvas.width / rect.width;
  const scaleY = canvasState.canvas.height / rect.height;
  
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  
  startArc(x, y);
}

function onWeldingMove(e) {
  const rect = canvasState.canvas.getBoundingClientRect();
  const scaleX = canvasState.canvas.width / rect.width;
  const scaleY = canvasState.canvas.height / rect.height;
  
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  
  updateElectrodeCursorPosition(e.clientX - rect.left, e.clientY - rect.top);
  
  if (canvasState.mode === 'cleaning') {
    handleCleaningInteraction(x, y);
    return;
  }
  
  if (!canvasState.isWelding) return;
  
  trackWeldingMovement(x, y);
}

function onWeldingEnd() {
  if (canvasState.isWelding) {
    stopWelding();
  }
}

// Touch Event Wrappers
function onTouchStart(e) {
  if (e.touches.length === 0) return;
  const touch = e.touches[0];
  const rect = canvasState.canvas.getBoundingClientRect();
  const scaleX = canvasState.canvas.width / rect.width;
  const scaleY = canvasState.canvas.height / rect.height;
  const x = (touch.clientX - rect.left) * scaleX;
  const y = (touch.clientY - rect.top) * scaleY;
  
  updateElectrodeCursorPosition(touch.clientX - rect.left, touch.clientY - rect.top);
  document.getElementById('electrode-cursor-glow').style.display = 'block';
  
  startArc(x, y);
}

function onTouchMove(e) {
  if (e.touches.length === 0) return;
  e.preventDefault();
  const touch = e.touches[0];
  const rect = canvasState.canvas.getBoundingClientRect();
  const scaleX = canvasState.canvas.width / rect.width;
  const scaleY = canvasState.canvas.height / rect.height;
  const x = (touch.clientX - rect.left) * scaleX;
  const y = (touch.clientY - rect.top) * scaleY;
  
  updateElectrodeCursorPosition(touch.clientX - rect.left, touch.clientY - rect.top);
  
  if (canvasState.mode === 'cleaning') {
    handleCleaningInteraction(x, y);
    return;
  }
  
  if (!canvasState.isWelding) return;
  trackWeldingMovement(x, y);
}

function onTouchEnd() {
  document.getElementById('electrode-cursor-glow').style.display = 'none';
  if (canvasState.isWelding) {
    stopWelding();
  }
}

// Safe startup of audio context
function initAudioContextOnUserGesture() {
  if (window.playUISound) {
    window.playUISound('clink'); // Trigger audio start
  }
}

// Strike the Arc
function startArc(x, y) {
  // Can only start arc near the seam and on the left side (or near the last welded point)
  let startThreshold = 40;
  let targetX = canvasState.startX;
  
  if (canvasState.weldingPoints.length > 0) {
    targetX = canvasState.weldingPoints[canvasState.weldingPoints.length - 1].x;
  }
  
  const distanceToStart = Math.abs(x - targetX);
  
  if (distanceToStart > startThreshold) {
    document.getElementById('sim-current-state').innerText = 'MULAI DI KIRI SEAM!';
    document.getElementById('sim-current-state').className = 'sim-state-badge text-yellow';
    return;
  }
  
  canvasState.isWelding = true;
  canvasState.hasStartedArc = true;
  canvasState.arcBroken = false;
  canvasState.mode = 'welding';
  document.getElementById('sim-current-state').innerText = 'BUSUR MENYALA';
  document.getElementById('sim-current-state').className = 'sim-state-badge text-green';
  
  canvasState.mouseX = x;
  canvasState.mouseY = y;
  canvasState.lastMouseX = x;
  canvasState.lastMouseY = y;
  canvasState.lastTime = performance.now();
  
  trackWeldingMovement(x, y);
}

// Calculate parameters real-time
function trackWeldingMovement(x, y) {
  canvasState.mouseX = x;
  canvasState.mouseY = y;
  
  const now = performance.now();
  const dt = (now - canvasState.lastTime) / 1000; // seconds
  
  // 1. Calculate Arc Distance (Arc Length)
  const dy = Math.abs(y - canvasState.jointY);
  canvasState.currentArcDist = dy;
  
  // 2. Calculate Travel Speed (pixels per frame / time)
  const dx = x - canvasState.lastMouseX;
  const speed = dx; // Simple pixels per step since mouseMove is frequent
  canvasState.currentSpeed = Math.max(0, speed);
  
  // Sticking condition: too close to seam
  if (dy < 6) {
    if (!canvasState.isStuck) {
      canvasState.isStuck = true;
      canvasState.stickTimer = now;
      if (window.playUISound) window.playUISound('alert');
    }
  } else {
    canvasState.isStuck = false;
  }

  // Long arc breaking condition: too far from seam
  if (dy > 55) {
    stopWelding();
    canvasState.arcBroken = true;
    document.getElementById('sim-current-state').innerText = 'BUSUR LAS PADAM!';
    document.getElementById('sim-current-state').className = 'sim-state-badge text-red';
    return;
  }

  // Add welding track points if moving forward (to the right)
  // Ensure we only register movement moving left to right
  if (x > canvasState.lastMouseX && x >= canvasState.startX && x <= canvasState.endX && !canvasState.isStuck) {
    // If the gap to the last point is small, don't flood the array
    let addPoint = false;
    if (canvasState.weldingPoints.length === 0) {
      addPoint = true;
    } else {
      const lastPoint = canvasState.weldingPoints[canvasState.weldingPoints.length - 1];
      if (x - lastPoint.x >= 2) {
        addPoint = true;
      }
    }
    
    if (addPoint) {
      // Determine quality based on parameters
      let ptState = 'ideal'; // 'ideal', 'bad-dist', 'bad-speed'
      
      const arcStatus = getArcLengthStatus(dy);
      const speedStatus = getSpeedStatus(canvasState.currentSpeed);
      
      if (arcStatus !== 'ideal') {
        ptState = 'bad-dist';
      } else if (speedStatus !== 'ideal') {
        ptState = 'bad-speed';
      }
      
      canvasState.weldingPoints.push({
        x: x,
        y: canvasState.jointY + (y - canvasState.jointY) * 0.2, // clamp visual weld line variance
        state: ptState,
        ampState: window.state.params.ampState,
        currentAmp: window.state.params.ampere,
        speed: canvasState.currentSpeed,
        arcDist: dy,
        angle: window.state.params.travelAngle,
        slagVal: 100, // 100% slag covered
        cleanVal: 0   // 0% polished
      });
    }
  }
  
  // Real-time Sound modulation based on physical state
  if (canvasState.isWelding) {
    if (canvasState.isStuck) {
      window.setWeldingSound('menempel');
    } else if (dy > 30) {
      window.setWeldingSound('too-far');
    } else {
      window.setWeldingSound('ideal');
    }
  }

  // Check completion
  if (x >= canvasState.endX) {
    completeWeldingSimulation();
  }
  
  canvasState.lastMouseX = x;
  canvasState.lastMouseY = y;
  canvasState.lastTime = now;
}

function stopWelding() {
  canvasState.isWelding = false;
  window.setWeldingSound('off');
  
  if (canvasState.mode === 'welding') {
    document.getElementById('sim-current-state').innerText = 'BUSUR TERPUTUS';
    document.getElementById('sim-current-state').className = 'sim-state-badge text-yellow';
  }
}

// Convert values to statuses
function getArcLengthStatus(dist) {
  if (dist < 8) return 'stick';
  if (dist >= 8 && dist <= 24) return 'ideal';
  return 'too-far';
}

function getSpeedStatus(speed) {
  if (speed < 1.0) return 'too-slow';
  if (speed >= 1.0 && speed <= 3.8) return 'ideal';
  return 'too-fast';
}

// ================= GRAPHICS RENDERING AND SHADERS =================
function renderLoop() {
  canvasState.animationFrameId = requestAnimationFrame(renderLoop);
  
  const ctx = canvasState.ctx;
  const canvas = canvasState.canvas;
  if (!ctx || !canvas) return;
  
  // Handle vibration during stick short circuit
  if (canvasState.isStuck) {
    canvasState.shakeX = (Math.random() - 0.5) * 5;
    canvasState.shakeY = (Math.random() - 0.5) * 5;
  } else {
    canvasState.shakeX = 0;
    canvasState.shakeY = 0;
  }
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  ctx.save();
  ctx.translate(canvasState.shakeX, canvasState.shakeY);
  
  // 1. Draw Plate Metal Joint background
  drawWeldingPlates(ctx, canvas.width, canvas.height);
  
  // 2. Draw Weld Bead & Slag layer
  drawWeldBeadAndSlag(ctx);
  
  // 3. Emit sparks particles when active
  if (canvasState.isWelding && !canvasState.isStuck) {
    emitSparks(canvasState.mouseX, canvasState.mouseY);
  }
  
  // 4. Update and draw particles
  updateAndDrawParticles(ctx);
  
  // 5. Draw the electrode tip flare (glowing arc)
  if (canvasState.isWelding && !canvasState.isStuck) {
    drawArcFlare(ctx, canvasState.mouseX, canvasState.mouseY);
  }
  
  ctx.restore();
  
  // 6. Update Real-time sidebar gauges
  updateSimSidebarGauges();
}

function drawWeldingPlates(ctx, w, h) {
  const jointType = document.getElementById('joint-type').value;
  
  if (jointType === 'butt') {
    // Left plate (Dark Charcoal)
    ctx.fillStyle = '#272930';
    ctx.fillRect(0, 0, w, canvasState.jointY - 1);
    
    // Right plate
    ctx.fillStyle = '#2b2e38';
    ctx.fillRect(0, canvasState.jointY + 1, w, h - (canvasState.jointY + 1));
    
    // Bevel edges (groove feel)
    ctx.fillStyle = '#171922';
    ctx.fillRect(0, canvasState.jointY - 3, w, 6);
    
    // Seam line
    ctx.strokeStyle = '#0d0d0f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvasState.startX, canvasState.jointY);
    ctx.lineTo(canvasState.endX, canvasState.jointY);
    ctx.stroke();
    
    // Boundary guide markers
    ctx.strokeStyle = 'rgba(255, 107, 0, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(canvasState.startX, canvasState.jointY);
    ctx.lineTo(canvasState.endX, canvasState.jointY);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Fillet joint simulation (T-Joint or Lap Joint)
    // Bottom plate
    ctx.fillStyle = '#20222a';
    ctx.fillRect(0, 0, w, h);
    
    // Top Plate laying overlapping in center
    ctx.fillStyle = '#2e323e';
    ctx.fillRect(0, 0, w, canvasState.jointY);
    
    // Dark edge shadow showing overlap
    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, canvasState.jointY, w, 4);
    
    // Joint dotted guide line
    ctx.strokeStyle = 'rgba(255, 107, 0, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvasState.startX, canvasState.jointY + 2);
    ctx.lineTo(canvasState.endX, canvasState.jointY + 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawWeldBeadAndSlag(ctx) {
  if (canvasState.weldingPoints.length === 0) return;
  
  // Draw points path
  const pts = canvasState.weldingPoints;
  
  // Step 1: Draw Weld Bead underneath (layered arcs)
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    
    // Calculate size/width of bead based on parameters
    let beadSize = 14;
    let beadColor = '#7e838f'; // metallic silver
    
    // Ampere effect on bead shape
    if (pt.ampState === 'high') {
      beadSize = 19; // spreads wide
      beadColor = '#606470'; // slightly darker, overheated
    } else if (pt.ampState === 'low') {
      beadSize = 10; // tall, cold and narrow
    }
    
    // Speed effect on bead shape
    const spdStatus = getSpeedStatus(pt.speed);
    if (spdStatus === 'too-slow') {
      beadSize += 5; // piles up
    } else if (spdStatus === 'too-fast') {
      beadSize -= 4; // thin, discontinuous
    }
    
    ctx.save();
    
    // Silver weld bead shape
    ctx.fillStyle = pt.cleanVal > 50 ? '#d1d5db' : beadColor;
    if (pt.cleanVal > 50) {
      // Shined polish highlights
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00e5ff';
    }
    
    ctx.beginPath();
    // Weld scale pattern: overlapping crescents
    ctx.arc(pt.x, pt.y, Math.max(2, beadSize), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // If arc is active and this point is very recent, draw it glowing red/orange (cooling steel)
    const pointsAgo = pts.length - 1 - i;
    if (pointsAgo < 18 && canvasState.isWelding) {
      const glowFactor = 1 - (pointsAgo / 18);
      ctx.save();
      const grad = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, beadSize);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, `rgba(255, 165, 0, ${glowFactor})`);
      grad.addColorStop(0.8, `rgba(255, 0, 0, ${glowFactor * 0.7})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, beadSize * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    
    // Step 2: Draw Slag layer (Brown crust) on top if it has not been chipped
    if (pt.slagVal > 0) {
      ctx.save();
      
      // Cracking visual effect if slag is partially hit
      let slagColor = '#5c4033'; // Dark brown
      if (pt.slagVal < 50) {
        slagColor = '#8b7355'; // Greyish brown fracture
      }
      
      ctx.fillStyle = slagColor;
      ctx.globalAlpha = pt.slagVal / 100;
      
      // Draw rough slag shapes
      ctx.beginPath();
      ctx.arc(pt.x + Math.sin(pt.x)*2, pt.y + Math.cos(pt.x)*2, Math.max(1, beadSize * 0.85), 0, Math.PI * 2);
      ctx.fill();
      
      // Slag texture speckles
      ctx.fillStyle = '#3a251c';
      ctx.beginPath();
      ctx.arc(pt.x + Math.sin(pt.x*2)*4, pt.y + Math.cos(pt.x*3)*4, 2, 0, Math.PI*2);
      ctx.fill();
      
      ctx.restore();
    }
  }
}

function emitSparks(x, y) {
  // Number of sparks depends on current Ampere setting
  let count = 2;
  let colors = ['#ffffff', '#ffeb3b', '#ff9800', '#ff5722'];
  
  if (window.state.params.ampState === 'high') {
    count = 6; // Spatter galore!
  } else if (window.state.params.ampState === 'low') {
    count = 1; // busur dingin
  }

  // Long arc makes sparks scatter wider
  const isLongArc = canvasState.currentArcDist > 30;
  
  for (let i = 0; i < count; i++) {
    const angle = (Math.random() * Math.PI) - (Math.PI / 1.5) - (window.state.params.travelAngle / 57.3 - 1.3);
    const speed = (Math.random() * 4) + (isLongArc ? 5 : 2);
    
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed - 1.5; // push up initially
    
    const size = (Math.random() * 2) + 1.2;
    const life = (Math.random() * 20) + 15;
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    canvasState.particles.push(new SparkParticle(x, y, vx, vy, color, size, life));
  }
}

function updateAndDrawParticles(ctx) {
  for (let i = canvasState.particles.length - 1; i >= 0; i--) {
    const p = canvasState.particles[i];
    p.update();
    p.draw(ctx);
    
    if (p.life <= 0) {
      canvasState.particles.splice(i, 1);
    }
  }
}

function drawArcFlare(ctx, x, y) {
  ctx.save();
  
  // Outer flare
  const radialGlow = ctx.createRadialGradient(x, y, 2, x, y, 40);
  radialGlow.addColorStop(0, '#ffffff');
  radialGlow.addColorStop(0.2, '#00e5ff');
  radialGlow.addColorStop(0.5, 'rgba(0, 229, 255, 0.3)');
  radialGlow.addColorStop(1, 'rgba(0,0,0,0)');
  
  ctx.fillStyle = radialGlow;
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.fill();
  
  // Core arc flare
  ctx.fillStyle = '#ffffff';
  ctx.shadowBlur = 15;
  ctx.shadowColor = '#00e5ff';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

function updateElectrodeCursorPosition(px, py) {
  const cursor = document.getElementById('electrode-cursor-glow');
  if (!cursor) return;
  
  cursor.style.left = `${px}px`;
  cursor.style.top = `${py - 120}px`; // center at bottom tip
  
  // Set inclination rotation according to angle
  const angle = window.state.params.travelAngle;
  // Rotate backward (to the left since travelling right)
  cursor.style.transform = `rotate(${- (90 - angle)}deg)`;
}

function updateSimSidebarGauges() {
  if (canvasState.mode !== 'welding') return;
  
  // 1. Update Arc Distance indicator
  const arcDist = canvasState.currentArcDist;
  const arcIndicator = document.getElementById('ind-sim-arc');
  const arcLabel = document.getElementById('val-sim-arc');
  
  // Map 0 - 60 pixels to 0 - 100% positioning
  const arcPct = Math.min(100, Math.max(0, (arcDist / 55) * 100));
  if (arcIndicator) arcIndicator.style.left = `${arcPct}%`;
  
  const arcStatus = getArcLengthStatus(arcDist);
  if (arcLabel) {
    if (arcStatus === 'stick') {
      arcLabel.innerText = 'LENGKET (TEMPEL)';
      arcLabel.style.color = 'var(--danger-red)';
    } else if (arcStatus === 'ideal') {
      arcLabel.innerText = 'IDEAL';
      arcLabel.style.color = 'var(--success-green)';
    } else {
      arcLabel.innerText = 'TERLALU JAUH';
      arcLabel.style.color = 'var(--accent-blue)';
    }
  }
  
  // 2. Update Travel Speed indicator
  const speed = canvasState.currentSpeed;
  const speedIndicator = document.getElementById('ind-sim-speed');
  const speedLabel = document.getElementById('val-sim-speed');
  
  // Map 0 - 6 speed limit to 0 - 100%
  const speedPct = Math.min(100, Math.max(0, (speed / 5.5) * 100));
  if (speedIndicator) speedIndicator.style.left = `${speedPct}%`;
  
  const speedStatus = getSpeedStatus(speed);
  if (speedLabel) {
    if (speedStatus === 'too-slow') {
      speedLabel.innerText = 'TERLALU LAMBAT';
      speedLabel.style.color = 'var(--accent-blue)';
    } else if (speedStatus === 'ideal') {
      speedLabel.innerText = 'SESUAI (IDEAL)';
      speedLabel.style.color = 'var(--success-green)';
    } else {
      speedLabel.innerText = 'TERLALU CEPAT';
      speedLabel.style.color = 'var(--danger-red)';
    }
  }
}

// ================= SIMULATOR CONTROL STATE =================
function startWeldingMode() {
  canvasState.mode = 'ready';
  canvasState.weldingPoints = [];
  canvasState.hasStartedArc = false;
  canvasState.slagProgress = 0;
  
  document.getElementById('sim-current-state').innerText = 'SIAP / DEKATKAN ELEKTRODA';
  document.getElementById('sim-current-state').className = 'sim-state-badge text-yellow';
  
  // Hide overlays
  document.getElementById('post-weld-panel').classList.add('hidden');
  document.getElementById('report-card-overlay').classList.add('hidden');
  
  // Enable reset button during practice
  document.getElementById('btn-reset-weld').disabled = false;
}

function resetWeldingSimulation() {
  stopWelding();
  canvasState.mode = 'idle';
  canvasState.weldingPoints = [];
  canvasState.particles = [];
  canvasState.hasStartedArc = false;
  canvasState.slagProgress = 0;
  
  document.getElementById('sim-current-state').innerText = 'SIAP MEMULAI';
  document.getElementById('sim-current-state').className = 'sim-state-badge text-yellow';
  
  document.getElementById('post-weld-panel').classList.add('hidden');
  document.getElementById('report-card-overlay').classList.add('hidden');
  
  // reset tools classes
  const canvas = document.getElementById('weldingCanvas');
  if (canvas) {
    canvas.className = '';
  }
}

function completeWeldingSimulation() {
  stopWelding();
  canvasState.mode = 'complete';
  document.getElementById('sim-current-state').innerText = 'SELESAI MENGELAS';
  document.getElementById('sim-current-state').className = 'sim-state-badge text-green';
  
  // Transition to Cleaning Slag stage
  canvasState.mode = 'cleaning';
  canvasState.cleaningTool = 'none';
  
  const postPanel = document.getElementById('post-weld-panel');
  if (postPanel) {
    postPanel.classList.remove('hidden');
  }
  
  // Reset cleaning tools UI active states
  document.getElementById('tool-chipping').classList.remove('active');
  document.getElementById('tool-wirebrush').classList.remove('active');
  document.getElementById('cleaning-progress-val').innerText = '0%';
  document.getElementById('cleaning-progress-bar').style.width = '0%';
  document.getElementById('btn-finish-clean').disabled = true;
}

// ================= CLEANING STAGE INTERACTION =================
function selectCleaningTool(tool) {
  canvasState.cleaningTool = tool;
  
  const chBtn = document.getElementById('tool-chipping');
  const wbBtn = document.getElementById('tool-wirebrush');
  const canvas = document.getElementById('weldingCanvas');
  
  if (tool === 'chipping') {
    chBtn.classList.add('active');
    wbBtn.classList.remove('active');
    canvas.className = 'chipping-cursor';
  } else if (tool === 'brush') {
    chBtn.classList.remove('active');
    wbBtn.classList.add('active');
    canvas.className = 'brush-cursor';
  }
  
  if (window.playUISound) window.playUISound('equip');
}

function handleCleaningInteraction(x, y) {
  if (canvasState.cleaningTool === 'none') return;
  if (canvasState.weldingPoints.length === 0) return;
  
  let changesMade = false;
  const radius = 25; // hit brush width
  
  for (let i = 0; i < canvasState.weldingPoints.length; i++) {
    const pt = canvasState.weldingPoints[i];
    
    // Check if mouse is near point
    const dx = Math.abs(x - pt.x);
    if (dx < radius) {
      if (canvasState.cleaningTool === 'chipping' && pt.slagVal > 0) {
        // Hammer knocks slag
        pt.slagVal -= 8; // chip speed
        if (pt.slagVal < 0) pt.slagVal = 0;
        changesMade = true;
      } else if (canvasState.cleaningTool === 'brush' && pt.slagVal === 0 && pt.cleanVal < 100) {
        // Brush shines metal
        pt.cleanVal += 6; // polish speed
        if (pt.cleanVal > 100) pt.cleanVal = 100;
        changesMade = true;
      }
    }
  }
  
  if (changesMade) {
    // Play interaction sound effects occasionally
    if (Math.random() < 0.18) {
      if (canvasState.cleaningTool === 'chipping' && window.playUISound) {
        window.playUISound('clink');
      } else if (canvasState.cleaningTool === 'brush' && window.playUISound) {
        window.playUISound('brush');
      }
    }
    
    calculateCleaningProgress();
  }
}

function calculateCleaningProgress() {
  if (canvasState.weldingPoints.length === 0) return;
  
  let totalScorePossible = canvasState.weldingPoints.length * 200; // slag removed (100) + polished (100)
  let currentScore = 0;
  
  canvasState.weldingPoints.forEach(pt => {
    currentScore += (100 - pt.slagVal); // 0 slag = 100 pts
    currentScore += pt.cleanVal;        // 100 clean = 100 pts
  });
  
  const progress = Math.round((currentScore / totalScorePossible) * 100);
  canvasState.slagProgress = progress;
  
  document.getElementById('cleaning-progress-val').innerText = `${progress}%`;
  document.getElementById('cleaning-progress-bar').style.width = `${progress}%`;
  
  if (progress >= 100) {
    document.getElementById('btn-finish-clean').disabled = false;
    document.getElementById('weldingCanvas').className = ''; // remove cursors
  }
}

// ================= WELDING EVALUATION & REPORT =================
function calculateWeldingReport() {
  if (canvasState.weldingPoints.length === 0) return;
  
  const pts = canvasState.weldingPoints;
  
  let idealArcPoints = 0;
  let idealSpeedPoints = 0;
  let totalPoints = pts.length;
  
  pts.forEach(pt => {
    if (getArcLengthStatus(pt.arcDist) === 'ideal') idealArcPoints++;
    if (getSpeedStatus(pt.speed) === 'ideal') idealSpeedPoints++;
  });
  
  // Calculate sub-scores
  const arcScorePct = Math.round((idealArcPoints / totalPoints) * 100);
  const speedScorePct = Math.round((idealSpeedPoints / totalPoints) * 100);
  
  // Angle score
  const travelAngle = window.state.params.travelAngle;
  let angleScore = 100;
  if (travelAngle < 70) {
    angleScore = 100 - (70 - travelAngle) * 4; // penalty for too shallow
  } else if (travelAngle > 80) {
    angleScore = 100 - (travelAngle - 80) * 4; // penalty for too upright
  }
  angleScore = Math.max(0, Math.round(angleScore));
  
  // Weighted base score (Arc: 40%, Speed: 40%, Angle: 20%)
  let finalScore = (arcScorePct * 0.4) + (speedScorePct * 0.4) + (angleScore * 0.2);
  
  // Ampere Setting Penalty / Adjustments
  const ampState = window.state.params.ampState;
  const defects = [];
  
  if (ampState === 'low') {
    finalScore -= 18; // Heavy penalty
    defects.push("<strong>Lack of Fusion & Penetrasi Dangkal</strong>: Arus terlalu rendah tidak mencukupi untuk melebur logam induk secara maksimal.");
    defects.push("<strong>Slag Inclusion (Terak Terperangkap)</strong>: Arus yang dingin memicu slag membeku terlalu cepat di sela-sela cairan logam las.");
  } else if (ampState === 'high') {
    finalScore -= 14;
    defects.push("<strong>Excessive Spatter (Percikan Las Berlebih)</strong>: Hembusan busur las terlalu keras menerbangkan percikan logam panas mengotori plat.");
    defects.push("<strong>Cacat Undercut (Kikisan Pinggir)</strong>: Panas berlebih memakan tepi plat dasar tanpa terisi logam kawat las dengan merata.");
  } else {
    // Ideal Ampere
    if (arcScorePct > 80 && speedScorePct > 80) {
      defects.push("<strong>Hasil Lasan Kategori Baik</strong>: Penetrasi yang seragam dengan wave (rigi-rigi) manik las yang rapat dan merata.");
    }
  }
  
  // Track-based parameter errors (Too slow / Too fast)
  if (speedScorePct < 70) {
    const tooSlowCount = pts.filter(pt => getSpeedStatus(pt.speed) === 'too-slow').length;
    if (tooSlowCount > totalPoints * 0.4) {
      defects.push("<strong>Penumpukan Manik Las Berlebih (Overlap)</strong>: Anda menarik elektroda terlalu lambat di beberapa tempat, memicu slag terlalu tebal.");
    } else {
      defects.push("<strong>Manik Las Terputus/Tipis</strong>: Kecepatan jalan terlalu cepat mereduksi pengisian kawat las pada jalur sambungan.");
    }
  }

  if (arcScorePct < 70) {
    const tooFarCount = pts.filter(pt => getArcLengthStatus(pt.arcDist) === 'too-far').length;
    if (tooFarCount > totalPoints * 0.4) {
      defects.push("<strong>Porositas (Porosity/Keropos)</strong>: Panjang busur terlalu jauh menyebabkan gas pelindung terurai sehingga udara luar masuk menjebak gelembung gas.");
    }
  }
  
  finalScore = Math.max(10, Math.min(100, Math.round(finalScore)));
  
  // Set best score
  if (!window.state.bestScore || finalScore > window.state.bestScore) {
    window.state.bestScore = finalScore;
    document.getElementById('best-welding-score').innerText = `${finalScore}/100`;
  }
  
  // Render report
  document.getElementById('report-welder-name').innerText = window.state.welderName;
  document.getElementById('report-final-score').innerText = `${finalScore}/100`;
  document.getElementById('report-arc-score').innerText = `${arcScorePct}%`;
  document.getElementById('report-speed-score').innerText = `${speedScorePct}%`;
  
  // Medal graphic
  const medal = document.getElementById('report-medal');
  if (finalScore >= 85) {
    medal.innerText = '🥇'; // Gold
  } else if (finalScore >= 75) {
    medal.innerText = '🥈'; // Silver
  } else {
    medal.innerText = '🔧'; // Tool
  }
  
  // List defects
  const defectsList = document.getElementById('report-defects-list');
  defectsList.innerHTML = '';
  if (defects.length === 0) {
    const li = document.createElement('li');
    li.innerText = 'Hasil las sempurna tanpa cacat signifikan! Jaga kestabilan tanganmu.';
    defectsList.appendChild(li);
  } else {
    defects.forEach(defect => {
      const li = document.createElement('li');
      li.innerHTML = defect;
      defectsList.appendChild(li);
    });
  }
  
  // Show report modal
  document.getElementById('report-card-overlay').classList.remove('hidden');
  if (window.playUISound) window.playUISound('success');
}

function closeReportCard() {
  document.getElementById('report-card-overlay').classList.add('hidden');
  resetWeldingSimulation();
}

function tryAgainWelding() {
  document.getElementById('report-card-overlay').classList.add('hidden');
  startWeldingMode();
}

// Attach globally
window.initSimulatorCanvas = initSimulatorCanvas;
window.startWeldingMode = startWeldingMode;
window.resetWeldingSimulation = resetWeldingSimulation;
window.selectCleaningTool = selectCleaningTool;
window.calculateWeldingReport = calculateWeldingReport;
window.closeReportCard = closeReportCard;
window.tryAgainWelding = tryAgainWelding;
