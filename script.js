/* ============================================================
   SANA KADU — UNDERWATER PORTFOLIO ADVENTURE
   Game engine
   ============================================================ */

(() => {
'use strict';

// ---------- WORLD CONFIG ----------
// World is laid out left-to-right in "world units" (px at 1x zoom).
// Each section gets a zone; objects/scenery are placed within zones.
const SECTION_WIDTH = 1700;
const WORLD_PADDING_START = 400;
const SECTIONS = [
  { id:'profile',  label:'Profile Summary',         icon:'🐚' },
  { id:'education',label:'Education',               icon:'🎓' },
  { id:'langs',    label:'Programming Languages',   icon:'🐟' },
  { id:'frameworks',label:'Frameworks & Libraries', icon:'🪼' },
  { id:'tools',    label:'Tools & Platforms',       icon:'🚤' },
  { id:'soft',     label:'Soft Skills',             icon:'🐬' },
  { id:'projects', label:'Projects',                icon:'💎' },
  { id:'certs',    label:'Certifications',          icon:'✨' },
  { id:'contact',  label:'Contact',                 icon:'🦪' },
];
const WORLD_WIDTH = WORLD_PADDING_START + SECTIONS.length * SECTION_WIDTH + 900;

function sectionStart(i){ return WORLD_PADDING_START + i * SECTION_WIDTH; }
function sectionCenter(i){ return sectionStart(i) + SECTION_WIDTH/2; }

// ---------- DATA (sourced from resume PDF) ----------
const DATA = {
  profile: `B.Tech Computer Science undergraduate with hands-on experience in Python, Java, JavaScript, and full software development. Focused on full-stack engineering, backend systems, and problem-solving. Built projects spanning Android development and machine learning, and published research in IEEE proceedings — always learning, always building.`,
  education: {
    degree:'BTech Computer Science',
    uni:'Vishwakarma University',
    grad:'2027',
    cgpa:'9.02 / 10',
    extra:['CBSE Class XII — 70%', 'CBSE Class X — 82%']
  },
  langs:[
    {name:'Python', pct:90},
    {name:'Java', pct:85},
    {name:'JavaScript', pct:80},
    {name:'HTML', pct:90},
    {name:'CSS', pct:85},
  ],
  core:['OOP','Data Structures & Algorithms','DBMS'],
  frameworks:['NumPy','Pandas','Matplotlib','TensorFlow (Basics)','PyTorch (Basics)'],
  databases:['MySQL','SQLite'],
  tools:['GitHub','Linux (Ubuntu)','VS Code','Android Studio','AWS (Fundamentals)'],
  soft:['Problem-Solving','Debugging','Teamwork','Research & Documentation'],
  projects:[
    {
      title:'Self-Supervised Learning (SSL) Model',
      tag:'Machine Learning',
      points:[
        'SimCLR-inspired self-supervised framework for image representation learning',
        'Trained without manual labels; evaluated via downstream classification tasks',
        'Visualized performance with confusion matrices and prediction analysis',
        'Experimentation tracked across animal image datasets'
      ]
    },
    {
      title:'Offline-First Local Resale Platform',
      tag:'Android · Java',
      points:[
        'Android app enabling product listings to be created and managed fully offline',
        'Room (SQLite) for local-first data storage and fast offline access',
        'Retrofit-powered REST sync when connectivity returns',
        'Responsive UI built with XML, RecyclerView, and Material Design'
      ]
    }
  ],
  certs:[
    { title:'Published Research Paper — "Self-Supervised Learning Model"', sub:'IEEE Proceedings', link:'https://ieeexplore.ieee.org/document/10928142' },
    { title:'Smart India Hackathon', sub:'National-level hackathon participant' },
  ],
  contact:[
    { icon:'📍', label:'Pune, Maharashtra', sub:'India', href:null },
    { icon:'📞', label:'+91 87666 29341', sub:'Call or WhatsApp', href:'tel:+918766629341' },
    { icon:'💼', label:'LinkedIn', sub:'https://www.linkedin.com/in/sana-kadu-97388828b/', href:null },
    { icon:'💻', label:'GitHub', sub:'https://github.com/sanakadu5?tab=repositories', href:null },
    { icon:'✉️', label:'sanakadu20@gmail.com', sub:'Send an email', href:'mailto:sanakadu20@gmail.com' },
  ]
};

// ---------- STATE ----------
const state = {
  x: 60,                 // diver world-x position
  vx: 0,
  facing: 1,              // 1 right, -1 left
  moving: false,
  keys: { left:false, right:false },
  activeZoneId: null,
  openPanelId: null,
  visited: new Set(),
  cameraX: 0,
  lastTs: 0,
  started: false,
};

const els = {};
let zones = []; // { id, sectionIndex, x, radius, el, type, label }

// ============================================================
// BOOT
// ============================================================
window.addEventListener('DOMContentLoaded', init);

function init(){
  cacheEls();
  buildWorld();
  bindStartScreen();
  bindControls();
  bindHUD();
  startStartScreenBubbles();
  initFxCanvas();
  requestAnimationFrame(tick);
}

function cacheEls(){
  els.startScreen = document.getElementById('start-screen');
  els.gameRoot = document.getElementById('game-root');
  els.world = document.getElementById('world');
  els.diver = document.getElementById('diver');
  els.fxCanvas = document.getElementById('fx-canvas');
  els.hudFill = document.getElementById('hud-progress-fill');
  els.hudLabel = document.getElementById('hud-progress-label');
  els.touchControls = document.getElementById('touch-controls');
  els.panelLayer = document.getElementById('panel-layer');
  els.quickNav = document.getElementById('quick-nav');
  els.quickNavList = document.getElementById('quick-nav-list');
}

// ============================================================
// START SCREEN
// ============================================================
function bindStartScreen(){
  document.getElementById('start-btn').addEventListener('click', () => {
    els.startScreen.classList.add('fading');
    setTimeout(() => {
      els.startScreen.style.display = 'none';
      els.gameRoot.hidden = false;
      state.started = true;
      detectTouch();
      updateHUD();
    }, 850);
  });
}

function startStartScreenBubbles(){
  const canvas = document.getElementById('start-bubbles');
  const ctx = canvas.getContext('2d');
  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  const bubbles = Array.from({length:36}, () => spawnStartBubble(canvas));
  function spawnStartBubble(c){
    return {
      x: Math.random()*c.width,
      y: c.height + Math.random()*200,
      r: 2 + Math.random()*7,
      speed: 0.4 + Math.random()*1.3,
      drift: (Math.random()-0.5)*0.6,
      alpha: 0.15 + Math.random()*0.35,
    };
  }
  function frame(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const b of bubbles){
      b.y -= b.speed;
      b.x += b.drift;
      if(b.y < -20){ Object.assign(b, spawnStartBubble(canvas)); b.y = canvas.height + 10; }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.strokeStyle = `rgba(234,246,255,${b.alpha})`;
      ctx.fillStyle = `rgba(95,224,232,${b.alpha*0.25})`;
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
    }
    if(!state.started) requestAnimationFrame(frame);
  }
  frame();
}

// ============================================================
// CONTROLS
// ============================================================
function bindControls(){
  window.addEventListener('keydown', e => {
    if(!state.started) return;
    if(e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = true;
    if(e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = true;
    if(e.code === 'Escape') closeAllPanels();
  });
  window.addEventListener('keyup', e => {
    if(e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = false;
    if(e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = false;
  });

  const left = document.getElementById('touch-left');
  const right = document.getElementById('touch-right');
  const setTouch = (dir, val) => (e) => { e.preventDefault(); state.keys[dir] = val; };
  ['touchstart','mousedown'].forEach(evt => {
    left.addEventListener(evt, setTouch('left', true));
    right.addEventListener(evt, setTouch('right', true));
  });
  ['touchend','touchcancel','mouseup','mouseleave'].forEach(evt => {
    left.addEventListener(evt, setTouch('left', false));
    right.addEventListener(evt, setTouch('right', false));
  });
}

function detectTouch(){
  if('ontouchstart' in window || navigator.maxTouchPoints > 0){
    els.touchControls.classList.add('show');
  }
}

// ============================================================
// HUD + QUICK NAV
// ============================================================
function bindHUD(){
  document.getElementById('map-btn').addEventListener('click', openQuickNav);
  document.getElementById('quick-nav-close').addEventListener('click', closeQuickNav);
  els.quickNav.addEventListener('click', e => { if(e.target === els.quickNav) closeQuickNav(); });

  const soundBtn = document.getElementById('sound-btn');
  let soundOn = false;
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊' : '🔈';
    AudioFX.setEnabled(soundOn);
  });

  SECTIONS.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.className = 'quick-nav-item';
    btn.innerHTML = `<span>${s.icon}</span> ${s.label}`;
    btn.addEventListener('click', () => {
      state.x = sectionCenter(i);
      closeQuickNav();
      closeAllPanels();
    });
    els.quickNavList.appendChild(btn);
  });
}
function openQuickNav(){ els.quickNav.hidden = false; }
function closeQuickNav(){ els.quickNav.hidden = true; }

function updateHUD(){
  const progress = Math.min(1, Math.max(0, state.x / (WORLD_WIDTH - 800)));
  els.hudFill.style.width = (progress*100).toFixed(1) + '%';
  const idx = Math.min(SECTIONS.length-1, Math.floor(state.x / SECTION_WIDTH));
  els.hudLabel.textContent = SECTIONS[Math.max(0,idx)].label;
}

// ============================================================
// WORLD BUILDING
// ============================================================
function buildWorld(){
  els.world.style.width = WORLD_WIDTH + 'px';

  buildBackdrop();
  buildFloorAndScenery();
  buildSectionZones();
  buildAmbientParticles();
}

function el(tag, cls, parent){
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(parent) parent.appendChild(e);
  return e;
}

function buildBackdrop(){
  const rays = el('div','light-rays', els.world);
  rays.style.width = WORLD_WIDTH + 'px';

  // distant ruins silhouettes (parallax-ish, just static depth cues)
  const ruinPositions = [900, 4200, 7600, 11200, 14500];
  ruinPositions.forEach(x => {
    const r = el('div', null, els.world);
    r.style.cssText = `position:absolute; bottom:118px; left:${x}px; width:140px; height:200px;
      background:linear-gradient(180deg, rgba(40,70,100,0.5), rgba(15,30,50,0.6));
      clip-path:polygon(10% 100%, 0% 40%, 30% 0%, 70% 0%, 100% 40%, 90% 100%);
      opacity:0.5;`;
  });
}

function buildFloorAndScenery(){
  const floor = el('div','ocean-floor', els.world);
  floor.style.width = WORLD_WIDTH + 'px';

  // seaweed clusters scattered along whole world
  for(let x = 100; x < WORLD_WIDTH; x += 220 + Math.random()*160){
    const count = 1 + Math.floor(Math.random()*3);
    for(let i=0;i<count;i++){
      const sw = el('div', 'seaweed' + (Math.random()>0.5 ? ' tall':''), els.world);
      sw.style.left = (x + i*14) + 'px';
      sw.style.animationDelay = (Math.random()*4) + 's';
      sw.style.background = i%2===0
        ? 'linear-gradient(180deg, #1E7A4C, #0E4A2C)'
        : 'linear-gradient(180deg, #2E8F5C, #14592F)';
    }
  }

  // rocks
  for(let x = 200; x < WORLD_WIDTH; x += 380 + Math.random()*300){
    const r = el('div','rock', els.world);
    const w = 60 + Math.random()*90;
    const h = 30 + Math.random()*40;
    r.style.left = x + 'px';
    r.style.width = w+'px';
    r.style.height = h+'px';
  }

  // coral (simple layered shapes)
  for(let x = 150; x < WORLD_WIDTH; x += 300 + Math.random()*260){
    const c = el('div','coral', els.world);
    c.style.left = x + 'px';
    c.innerHTML = coralSVG();
  }
}

function coralSVG(){
  const hue = Math.random() > 0.5 ? '#FF8C7A' : '#FFB36B';
  const hue2 = Math.random() > 0.5 ? '#FF6F9C' : '#FFD27D';
  return `<svg width="70" height="60" viewBox="0 0 70 60">
    <path d="M10 60 C10 40 5 30 10 15 C13 25 18 25 18 15 C20 28 24 25 24 12 C28 25 30 22 30 10 C33 25 36 24 36 14 C38 30 40 35 36 60 Z" fill="${hue}" opacity="0.85"/>
    <path d="M40 60 C40 45 44 38 40 25 C44 33 48 32 47 22 C50 32 53 30 52 20 C56 32 58 40 54 60 Z" fill="${hue2}" opacity="0.8"/>
  </svg>`;
}

function buildAmbientParticles(){
  // bubbles
  for(let i=0;i<70;i++){
    const b = el('div','deco-bubble', els.world);
    const size = 4 + Math.random()*16;
    b.style.left = (Math.random()*WORLD_WIDTH) + 'px';
    b.style.bottom = (-Math.random()*200) + 'px';
    b.style.width = size+'px';
    b.style.height = size+'px';
    b.style.animationDuration = (6 + Math.random()*10) + 's';
    b.style.animationDelay = (Math.random()*10) + 's';
  }
  // plankton
  for(let i=0;i<50;i++){
    const p = el('div','plankton', els.world);
    p.style.left = (Math.random()*WORLD_WIDTH) + 'px';
    p.style.top = (10 + Math.random()*70) + '%';
    p.style.animationDuration = (4 + Math.random()*5) + 's';
    p.style.animationDelay = (Math.random()*5) + 's';
  }
}

// ============================================================
// SECTION ZONES — builds the themed object for each section
// ============================================================
function buildSectionZones(){
  SECTIONS.forEach((sec, i) => {
    const cx = sectionCenter(i);
    const marker = el('div','scene-marker', els.world);
    marker.style.left = (sectionStart(i) + 40) + 'px';
    marker.textContent = `${String(i+1).padStart(2,'0')} — ${sec.label}`;

    const builder = ZONE_BUILDERS[sec.id];
    if(builder) builder(cx, i);
  });

  // finale banner after last section
  const finaleX = sectionStart(SECTIONS.length) + 200;
  const banner = el('div','finale-banner', els.world);
  banner.style.left = finaleX + 'px';
  banner.innerHTML = `<h2>Thanks for swimming by 🫧</h2><p>That's the full journey — feel free to dive back and explore any scene again.</p>`;
}

const ZONE_BUILDERS = {};

ZONE_BUILDERS.profile = (cx) => {
  const wrap = el('div','magic-shell', els.world);
  wrap.style.left = (cx-85) + 'px';
  wrap.innerHTML = `<div class="shell-light"></div><img src="assets/close-pearl.png" alt="A glowing magical shell">`;
  registerZone({ id:'profile', x:cx, radius:220, el:wrap, sectionIndex:0 });
};

ZONE_BUILDERS.education = (cx) => {
  const wrap = el('div','edu-pillar', els.world);
  wrap.style.left = (cx-60) + 'px';
  wrap.innerHTML = `
    <div class="grad-cap">🎓</div>
    <div class="pillar-cap"></div>
    <div class="pillar-body"></div>
    <div class="pillar-cap"></div>
  `;
  for(let i=0;i<3;i++){
    const p = el('div','orbit-pearl', wrap);
    p.style.top = (60 + i*50) + 'px';
    p.style.left = '50%';
    p.style.animationDuration = (4 + i) + 's';
    p.style.animationDelay = (i*0.6) + 's';
  }
  registerZone({ id:'education', x:cx, radius:200, el:wrap, sectionIndex:1 });
};

ZONE_BUILDERS.langs = (cx) => {
  const spread = 480;
  DATA.langs.forEach((lang, i) => {
    const fx = cx - spread/2 + (i/(DATA.langs.length-1))*spread;
    const fy = 200 + Math.sin(i*1.3)*60;
    const wrap = el('div','skill-fish', els.world);
    wrap.style.left = fx + 'px';
    wrap.style.bottom = fy + 'px';
    wrap.style.setProperty('--fish-body', i%2===0 ? '#5FE0E8' : '#7FE7C4');
    wrap.style.setProperty('--fish-tail', i%2===0 ? '#FFB36B' : '#FFD27D');
    wrap.innerHTML = `<div class="fish-label">${lang.name}</div><svg viewBox="0 0 100 60"><use href="#fishShape"/></svg>`;
    wrap.style.animation = `swimLoop ${7+i}s ease-in-out infinite`;
    wrap.style.animationDelay = (i*0.4)+'s';
    registerZone({ id:'langs', x:fx, radius:160, el:wrap, sectionIndex:2, multi:true });
  });
};

ZONE_BUILDERS.frameworks = (cx) => {
  const spread = 420;
  DATA.frameworks.forEach((fw, i) => {
    const fx = cx - spread/2 + (i/(DATA.frameworks.length-1))*spread;
    const fy = 220 + (i%2===0 ? 40 : -20);
    const wrap = el('div','jelly-cluster', els.world);
    wrap.style.left = fx + 'px';
    wrap.style.bottom = fy + 'px';
    wrap.style.setProperty('--jelly-body', i%2===0 ? '#C9A6FF' : '#A78BFA');
    wrap.style.animationDelay = (i*0.5)+'s';
    wrap.innerHTML = `<div class="fish-label">${fw}</div><svg viewBox="0 0 100 130"><use href="#jellyShape"/></svg>`;
    registerZone({ id:'frameworks', x:fx, radius:150, el:wrap, sectionIndex:3, multi:true });
  });
};

ZONE_BUILDERS.tools = (cx) => {
  const wrap = el('div','sub-station', els.world);
  wrap.style.left = (cx-75) + 'px';
  wrap.innerHTML = `<div class="holo-screen"></div><img src="assets/submarine.png" alt="A small submarine station">`;
  registerZone({ id:'tools', x:cx, radius:220, el:wrap, sectionIndex:4 });
};

ZONE_BUILDERS.soft = (cx) => {
  const wrap = el('div','soft-skills-zone', els.world);
  wrap.style.left = (cx-100) + 'px';
  wrap.innerHTML = `
    <div class="dolphin-wrap"><svg viewBox="0 0 220 130"><use href="#dolphinShape"/></svg></div>
    <div class="turtle-wrap"><img src="assets/turtle.png" alt="A friendly sea turtle"></div>
  `;
  registerZone({ id:'soft', x:cx, radius:240, el:wrap, sectionIndex:5 });
};

ZONE_BUILDERS.projects = (cx) => {
  const sceneWrap = el('div','treasure-scene', els.world);
  sceneWrap.style.left = (cx - SECTION_WIDTH/2) + 'px';
  sceneWrap.style.width = SECTION_WIDTH + 'px';
  sceneWrap.innerHTML = `<img src="assets/chest-scene.jpg" alt="" style="width:100%;height:100%;object-fit:cover;">`;

  const offsets = [-280, 280];
  DATA.projects.forEach((proj, i) => {
    const px = cx + offsets[i];
    const wrap = el('div','treasure-chest', els.world);
    wrap.dataset.projectIndex = i;
    wrap.style.left = (px-65) + 'px';
    wrap.innerHTML = `<img class="chest-icon-img" src="assets/chest-icon.png" alt="Treasure chest"><div class="chest-label">${proj.tag}</div>`;
    registerZone({ id:'project-'+i, x:px, radius:170, el:wrap, sectionIndex:6, multi:true, projectIndex:i });
  });
};

ZONE_BUILDERS.certs = (cx) => {
  [-120, 0, 130].forEach((dx,i) => {
    const cr = el('div','crystal', els.world);
    cr.style.left = (cx+dx-18) + 'px';
    cr.style.animationDelay = (i*0.4)+'s';
  });
  const wrap = el('div','cert-trigger', els.world);
  wrap.style.left = (cx-60) + 'px';
  wrap.innerHTML = `<div class="cert-icon">🏆</div>`;
  for(let i=0;i<5;i++){
    const s = el('div','sparkle', wrap);
    s.style.left = (Math.random()*100)+'%';
    s.style.top = (Math.random()*60)+'%';
    s.style.animationDelay = (Math.random()*2)+'s';
  }
  registerZone({ id:'certs', x:cx, radius:220, el:wrap, sectionIndex:7 });
};

ZONE_BUILDERS.contact = (cx) => {
  const garden = el('div','pearl-garden', els.world);
  garden.style.left = (cx - 300) + 'px';
  const positions = [
    {x:0, y:40}, {x:150, y:120}, {x:300, y:30}, {x:450, y:110}, {x:600, y:50}
  ];
  DATA.contact.forEach((c, i) => {
    const pos = positions[i];
    const p = el('div','contact-pearl', garden);
    p.style.left = pos.x + 'px';
    p.style.bottom = pos.y + 'px';
    p.style.animationDelay = (i*0.5)+'s';
    p.innerHTML = `<img src="assets/pearl.png" alt=""><div class="pearl-tip">${c.label}</div>`;
    registerZone({ id:'contact-'+i, x: cx-300+pos.x+32, radius:140, el:p, sectionIndex:8, multi:true, contactIndex:i });
  });
};

function registerZone(z){
  zones.push(z);
}

// ============================================================
// GAME LOOP — movement, camera, proximity
// ============================================================
const MOVE_SPEED = 360; // world units / second
const MAX_X = WORLD_WIDTH - 200;

function tick(ts){
  if(!state.lastTs) state.lastTs = ts;
  const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
  state.lastTs = ts;

  if(state.started){
    updateMovement(dt);
    updateCamera();
    updateProximity();
    updateHUD();
  }
  requestAnimationFrame(tick);
}

function updateMovement(dt){
  let dir = 0;
  if(state.keys.left) dir -= 1;
  if(state.keys.right) dir += 1;

  state.moving = dir !== 0;
  if(dir !== 0) state.facing = dir;

  state.x += dir * MOVE_SPEED * dt;
  state.x = Math.max(40, Math.min(MAX_X, state.x));

  els.diver.classList.toggle('swimming', state.moving);
  els.diver.classList.toggle('idle', !state.moving);
  els.diver.classList.toggle('facing-left', state.facing === -1);

  if(state.moving) AudioFX.swimTick(dt);
}

function updateCamera(){
  const viewW = window.innerWidth;
  let camX = state.x - viewW/2;
  camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, camX));
  state.cameraX = camX;
  els.world.style.transform = `translate3d(${-camX}px,0,0)`;
  // diver sits at fixed visual position relative to camera
  const diverScreenX = state.x - camX;
  els.diver.style.left = diverScreenX + 'px';
}

function updateProximity(){
  let nearest = null;
  let nearestDist = Infinity;
  for(const z of zones){
    const d = Math.abs(z.x - state.x);
    z.el.classList.toggle('glow-near', d < z.radius);
    if(d < z.radius && d < nearestDist){
      nearest = z; nearestDist = d;
    }
  }
  const newActiveId = nearest ? nearest.id : null;
  if(newActiveId !== state.activeZoneId){
    state.activeZoneId = newActiveId;
    if(nearest){
      openPanelFor(nearest);
    } else {
      closeAllPanels();
    }
  }
}

// ============================================================
// PANELS — glassmorphic content cards per zone
// ============================================================
let panelEl = null;

function closeAllPanels(){
  if(panelEl){
    panelEl.classList.remove('visible');
  }
  state.openPanelId = null;
}

function openPanelFor(zone){
  const baseId = zone.id.split('-')[0];
  const renderer = PANEL_RENDERERS[zone.id] || PANEL_RENDERERS[baseId];
  if(!renderer) return;
  const html = renderer(zone);
  if(html == null) return;

  if(!panelEl){
    panelEl = el('div','panel', els.panelLayer);
  }
  panelEl.innerHTML = `<button class="panel-close" aria-label="Close">✕</button>` + html;
  panelEl.querySelector('.panel-close').addEventListener('click', () => {
    closeAllPanels();
  });
  // force reflow then show, so transition runs
  panelEl.classList.remove('visible');
  void panelEl.offsetWidth;
  panelEl.classList.add('visible');
  state.openPanelId = zone.id;
  state.visited.add(zone.sectionIndex);

  AudioFX.chime();

  if(zone.id.startsWith('project-')){
    burstGold(zone.el);
  }

  // animate skill bars / typing if present
  requestAnimationFrame(() => {
    panelEl.querySelectorAll('.skill-bar-fill').forEach(b => {
      const pct = b.dataset.pct;
      b.style.setProperty('--pct', pct + '%');
    });
    const typingTarget = panelEl.querySelector('.typing-text');
    if(typingTarget) runTypingEffect(typingTarget);
  });
}

function runTypingEffect(node){
  const text = node.textContent;
  node.textContent = '';
  const frag = document.createDocumentFragment();
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch;
    span.style.animationDelay = (i * 14) + 'ms';
    frag.appendChild(span);
  });
  node.appendChild(frag);
}

function burstGold(originEl){
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width/2;
  const cy = rect.top + rect.height/2;
  for(let i=0;i<18;i++){
    const p = document.createElement('div');
    p.className = 'gold-particle';
    const angle = Math.random()*Math.PI*2;
    const dist = 40 + Math.random()*70;
    p.style.setProperty('--dx', Math.cos(angle)*dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle)*dist - 30 + 'px');
    p.style.left = cx + 'px';
    p.style.top = cy + 'px';
    p.style.position = 'fixed';
    p.style.zIndex = 95;
    document.body.appendChild(p);
    requestAnimationFrame(() => p.classList.add('burst'));
    setTimeout(() => p.remove(), 1000);
  }
}

const PANEL_RENDERERS = {
  profile: () => `
    <p class="panel-eyebrow">Section 01 · The Glowing Shell</p>
    <h2>Profile Summary</h2>
    <p class="typing-text">${DATA.profile}</p>
  `,
  education: () => {
    const e = DATA.education;
    return `
      <p class="panel-eyebrow">Section 02 · Ancient Pillar</p>
      <h2>Education</h2>
      <p><strong>${e.degree}</strong><br>${e.uni}</p>
      <p>Year of Graduation: <strong>${e.grad}</strong> · CGPA: <strong>${e.cgpa}</strong></p>
      <ul>${e.extra.map(x => `<li>${x}</li>`).join('')}</ul>
    `;
  },
  langs: () => `
    <p class="panel-eyebrow">Section 03 · Tropical Reef</p>
    <h2>Programming Languages</h2>
    ${DATA.langs.map(l => `
      <div class="skill-row">
        <span class="skill-name">${l.name}</span>
        <div class="skill-bar-track"><div class="skill-bar-fill" data-pct="${l.pct}"></div></div>
      </div>`).join('')}
    <p class="panel-eyebrow" style="margin-top:14px;">Core Computer Science</p>
    <div class="chip-row">${DATA.core.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  `,
  frameworks: () => `
    <p class="panel-eyebrow">Section 04 · Jellyfish Cluster</p>
    <h2>Frameworks &amp; Libraries</h2>
    <div class="chip-row">${DATA.frameworks.map(c => `<span class="chip">${c}</span>`).join('')}</div>
    <p class="panel-eyebrow" style="margin-top:10px;">Databases</p>
    <div class="chip-row">${DATA.databases.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  `,
  tools: () => `
    <p class="panel-eyebrow">Section 05 · Submarine Station</p>
    <h2>Tools &amp; Platforms</h2>
    <div class="term">
      <span class="prompt">sana@ubuntu</span>:~$ whoami<br>
      builder · developer · researcher<span class="cursor"></span>
    </div>
    <div class="chip-row">${DATA.tools.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  `,
  soft: () => `
    <p class="panel-eyebrow">Section 06 · Dolphin &amp; Turtle Cove</p>
    <h2>Soft Skills</h2>
    <div class="chip-row">${DATA.soft.map(c => `<span class="chip">${c}</span>`).join('')}</div>
    <p>The dolphin leaps for fast problem-solving. The turtle takes its time — steady, careful debugging that doesn't miss a detail.</p>
  `,
  project: (zone) => {
    const p = DATA.projects[zone.projectIndex];
    return `
      <p class="panel-eyebrow">Section 07 · Treasure Cave</p>
      <span class="project-tag">${p.tag}</span>
      <h2>${p.title}</h2>
      <ul>${p.points.map(pt => `<li>${pt}</li>`).join('')}</ul>
    `;
  },
  certs: () => `
    <p class="panel-eyebrow">Section 08 · Crystal Cave</p>
    <h2>Certifications &amp; Achievements</h2>
    ${DATA.certs.map(c => `
      <p style="margin-bottom:14px;">
        <strong>${c.title}</strong><br>
        <span style="color:var(--foam-dim); font-size:13px;">${c.sub}</span>
        ${c.link ? `<br><a class="panel-link" href="${c.link}" target="_blank" rel="noopener">View paper ↗</a>` : ''}
      </p>`).join('')}
  `,
  contact: (zone) => {
    const c = DATA.contact[zone.contactIndex];
    return `
      <p class="panel-eyebrow">Section 09 · Pearl Garden</p>
      <h2>${c.label}</h2>
      ${c.href ? `<a class="panel-link" href="${c.href}" target="_blank" rel="noopener">${c.href.startsWith('mailto') ? 'Send an email ↗' : 'Open link ↗'}</a>` : `<p>${c.sub}</p>`}
      <div class="contact-grid" style="margin-top:16px;">
        ${DATA.contact.map((cc,i) => `
          <a class="contact-row" href="${cc.href||'#'}" ${cc.href ? 'target="_blank" rel="noopener"' : ''} onclick="${cc.href?'':'return false;'}">
            <span class="contact-icon">${cc.icon}</span>
            <span><span class="contact-label">${cc.label}</span><span class="contact-sub">${cc.sub}</span></span>
          </a>`).join('')}
      </div>
    `;
  }
};

// ============================================================
// AUDIO FX (lightweight WebAudio synth — no external files)
// ============================================================
const AudioFX = (() => {
  let ctx = null;
  let enabled = false;
  let lastSwim = 0;

  function ensureCtx(){
    if(!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  function setEnabled(v){
    enabled = v;
    if(enabled) ensureCtx();
  }
  function chime(){
    if(!enabled) return;
    const c = ensureCtx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(660, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(990, c.currentTime + 0.25);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.6);
  }
  function swimTick(dt){
    if(!enabled) return;
    lastSwim += dt;
    if(lastSwim < 0.45) return;
    lastSwim = 0;
    const c = ensureCtx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220 + Math.random()*40, c.currentTime);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.025, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.18);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.2);
  }
  return { setEnabled, chime, swimTick };
})();

// ============================================================
// FX CANVAS — bubble trail behind the diver
// ============================================================
let fxCtx = null;
let trailParticles = [];

function initFxCanvas(){
  const canvas = els.fxCanvas;
  fxCtx = canvas.getContext('2d');
  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(fxFrame);
}

function fxFrame(){
  if(!fxCtx) { requestAnimationFrame(fxFrame); return; }
  fxCtx.clearRect(0,0,fxCtx.canvas.width,fxCtx.canvas.height);

  if(state.started && state.moving && Math.random() < 0.55){
    const diverRect = els.diver.getBoundingClientRect();
    const spawnX = state.facing === 1 ? diverRect.left + 10 : diverRect.right - 10;
    trailParticles.push({
      x: spawnX + (Math.random()-0.5)*8,
      y: diverRect.top + diverRect.height*0.55,
      r: 2 + Math.random()*4,
      vy: -0.6 - Math.random()*0.8,
      vx: (Math.random()-0.5)*0.4,
      life: 1,
    });
  }

  trailParticles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.life -= 0.018;
  });
  trailParticles = trailParticles.filter(p => p.life > 0);

  for(const p of trailParticles){
    fxCtx.beginPath();
    fxCtx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    fxCtx.strokeStyle = `rgba(234,246,255,${p.life*0.6})`;
    fxCtx.fillStyle = `rgba(95,224,232,${p.life*0.18})`;
    fxCtx.lineWidth = 1;
    fxCtx.fill();
    fxCtx.stroke();
  }

  requestAnimationFrame(fxFrame);
}

window.__SANA_GAME__ = { SECTIONS, SECTION_WIDTH, WORLD_PADDING_START, sectionStart, sectionCenter, DATA, state };
})();
