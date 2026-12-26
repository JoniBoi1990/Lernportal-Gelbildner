/**
 * Lernportal: Gele & Naturstoffe
 * Schule Birklehof – Kursstufe Chemie Basisfach
 * Interaktive Simulationen, Bindungs-Baukästen, Quiz & LocalStorage
 */

// ==========================================================================
// 1. Globale Zustandsverwaltung & LocalStorage Keys
// ==========================================================================

const STORAGE_KEYS = {
  THEME: 'birklehof_gele_theme',
  STUDENT_NAME: 'birklehof_gele_student_name',
  STUDENT_COURSE: 'birklehof_gele_student_course',
  QUIZ_ANSWERS: 'birklehof_gele_quiz_answers',
  QUIZ_SCORE: 'birklehof_gele_quiz_score',
  TRANSFER_TASKS: 'birklehof_gele_transfer_tasks',
  COMPETENCES: 'birklehof_gele_competences'
};

// ==========================================================================
// 2. Initialisierung & Event Listener beim DOM-Laden
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initStudentMeta();
  initSolGelSimulator();
  initAminoAcidInspector();
  initPeptideBondInteractive();
  initProteinStructureTabs();
  initHaworthStepExplorer();
  initDisaccharideInteractive();
  initQuiz();
  initTransferTasks();
  initCompetenceGrid();
  initPrintHandlers();
});

// ==========================================================================
// 3. Navigation & Tab-Umschaltung
// ==========================================================================

function initNavigation() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-target');
      switchModule(targetId);
    });
  });
}

function switchModule(targetId) {
  // Tabs & aria-current aktualisieren
  document.querySelectorAll('.nav-tab').forEach(tab => {
    const isTarget = tab.getAttribute('data-target') === targetId;
    tab.classList.toggle('active', isTarget);
    if (isTarget) {
      tab.setAttribute('aria-current', 'page');
    } else {
      tab.removeAttribute('aria-current');
    }
  });

  // Module aktualisieren
  document.querySelectorAll('.module-section').forEach(section => {
    section.classList.toggle('active', section.id === targetId);
  });

  // Nach oben scrollen (respect prefers-reduced-motion)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

/**
 * Hilfsfunktion für barrierefreie innere Tab-Leisten (Roving/Arrow-Navigation + aria-selected).
 */
function setupAccessibleTabs(containerSelector, activeClasses, onSelect) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  function activateTab(tab, moveFocus = false) {
    tabs.forEach(t => {
      const selected = t === tab;
      t.setAttribute('aria-selected', selected ? 'true' : 'false');
      activeClasses.forEach(cls => t.classList.toggle(cls, selected));
    });
    if (moveFocus) tab.focus();
    onSelect(tab);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab, false));

    tab.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        activateTab(tabs[nextIdx], true);
      }
    });
  });

  // Initialzustand auf erstem aktivem Tab sicherstellen
  const initialTab = tabs.find(t => t.classList.contains('active')) || tabs[0];
  activateTab(initialTab, false);
}

// ==========================================================================
// 4. Dark/Light Theme Umschaltung
// ==========================================================================

function initTheme() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const qTheme = new URLSearchParams(window.location.search).get('theme'); const savedTheme = (qTheme === 'light' || qTheme === 'dark') ? qTheme : (localStorage.getItem(STORAGE_KEYS.THEME) || 'light');
  document.documentElement.setAttribute('data-theme', savedTheme); const _m = document.querySelector('meta[name="color-scheme"]'); if (_m) _m.content = savedTheme;

  if (!toggleBtn) return;
  toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme); const _m = document.querySelector('meta[name="color-scheme"]'); if (_m) _m.content = newTheme;
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  });
}

// ==========================================================================
// 5. Benutzerdaten (Schüler/in & Kurs)
// ==========================================================================

function initStudentMeta() {
  const nameInput = document.getElementById('studentNameInput');
  const courseInput = document.getElementById('studentCourseInput');
  const printName = document.getElementById('printName');
  const printCourse = document.getElementById('printCourse');
  const printDate = document.getElementById('printDate');

  if (!nameInput || !courseInput) return;

  const savedName = localStorage.getItem(STORAGE_KEYS.STUDENT_NAME) || '';
  const savedCourse = localStorage.getItem(STORAGE_KEYS.STUDENT_COURSE) || '';

  nameInput.value = savedName;
  courseInput.value = savedCourse;
  if (printName) printName.textContent = savedName || '–';
  if (printCourse) printCourse.textContent = savedCourse || '–';
  if (printDate) printDate.textContent = new Date().toLocaleDateString('de-DE');

  nameInput.addEventListener('input', (e) => {
    const val = e.target.value;
    localStorage.setItem(STORAGE_KEYS.STUDENT_NAME, val);
    if (printName) printName.textContent = val || '–';
  });

  courseInput.addEventListener('input', (e) => {
    const val = e.target.value;
    localStorage.setItem(STORAGE_KEYS.STUDENT_COURSE, val);
    if (printCourse) printCourse.textContent = val || '–';
  });
}

// ==========================================================================
// 6. Sol-Gel Simulator (Canvas Physik & Partikelsimulation)
// ==========================================================================

let simState = {
  temperature: 20,
  viewMode: 'all',          // 'all' | 'network' | 'hydration'
  showHydration: true,
  showJunctions: true,
  showWater: true,
  chains: [],
  junctions: [],
  waterParticles: [],
  isDragging: false,
  dragNode: null,
  mousePos: { x: 0, y: 0 }
};

function initSolGelSimulator() {
  const canvas = document.getElementById('solGelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const tempSlider = document.getElementById('tempSlider');
  const tempDisplay = document.getElementById('tempDisplay');
  const viewModeRadios = document.querySelectorAll('input[name="viewMode"]');
  const toggleHydrationBtn = document.getElementById('toggleHydrationBtn');
  const toggleJunctionsBtn = document.getElementById('toggleJunctionsBtn');
  const toggleWaterBtn = document.getElementById('toggleWaterBtn');

  // Initialisiere Polymerketten, Verknäulungsknoten & Wassermoleküle
  initSimParticles(canvas.width, canvas.height);

  // Event Listener: Temperaturregler
  if (tempSlider) {
    tempSlider.addEventListener('input', (e) => {
      simState.temperature = parseInt(e.target.value, 10);
      if (tempDisplay) tempDisplay.textContent = `${simState.temperature} °C`;
      updateSimDashboard();
    });
  }

  // Event Listener: Betrachtungs-Fokus
  viewModeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      simState.viewMode = e.target.value;
      document.querySelectorAll('.radio-pill-group .radio-pill').forEach(pill => {
        const inp = pill.querySelector('input');
        pill.classList.toggle('active', inp && inp.checked);
      });
      updateSimDashboard();
    });
  });

  // Event Listener: Umschalter für visuelle Ebenen
  if (toggleHydrationBtn) {
    toggleHydrationBtn.addEventListener('click', () => {
      simState.showHydration = !simState.showHydration;
      toggleHydrationBtn.classList.toggle('active', simState.showHydration);
      toggleHydrationBtn.setAttribute('aria-pressed', String(simState.showHydration));
    });
  }

  if (toggleJunctionsBtn) {
    toggleJunctionsBtn.addEventListener('click', () => {
      simState.showJunctions = !simState.showJunctions;
      toggleJunctionsBtn.classList.toggle('active', simState.showJunctions);
      toggleJunctionsBtn.setAttribute('aria-pressed', String(simState.showJunctions));
    });
  }

  if (toggleWaterBtn) {
    toggleWaterBtn.addEventListener('click', () => {
      simState.showWater = !simState.showWater;
      toggleWaterBtn.classList.toggle('active', simState.showWater);
      toggleWaterBtn.setAttribute('aria-pressed', String(simState.showWater));
    });
  }

  // Interaktivität: Ziehen im Canvas (Elastische Dehnung im Gel vs. Strömung im Sol)
  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function handlePointerDown(evt) {
    simState.isDragging = true;
    const pos = getCanvasCoords(evt);
    simState.mousePos = pos;

    // Finde nächsten Polymer-Knoten für elastische Interaktion
    let closestNode = null;
    let minDist = 70;
    simState.chains.forEach(chain => {
      chain.forEach(node => {
        const d = Math.hypot(node.x - pos.x, node.y - pos.y);
        if (d < minDist) {
          minDist = d;
          closestNode = node;
        }
      });
    });
    simState.dragNode = closestNode;
  }

  function handlePointerMove(evt) {
    const pos = getCanvasCoords(evt);
    simState.mousePos = pos;

    if (simState.isDragging) {
      const T = simState.temperature;
      if (T >= 42) {
        // Im Sol: Hydrodynamischer Schub auf alle nahen Ketten und Wassermoleküle
        const pushRadius = 75;
        simState.chains.forEach(chain => {
          chain.forEach(node => {
            const d = Math.hypot(node.x - pos.x, node.y - pos.y);
            if (d < pushRadius && d > 1) {
              const force = (pushRadius - d) / pushRadius * 1.8;
              node.vx += (node.x - pos.x) / d * force;
              node.vy += (node.y - pos.y) / d * force;
            }
          });
        });
        simState.waterParticles.forEach(w => {
          const d = Math.hypot(w.x - pos.x, w.y - pos.y);
          if (d < pushRadius && d > 1) {
            const force = (pushRadius - d) / pushRadius * 2.5;
            w.vx += (w.x - pos.x) / d * force;
            w.vy += (w.y - pos.y) / d * force;
          }
        });
      }
    }
  }

  function handlePointerUp() {
    simState.isDragging = false;
    simState.dragNode = null;
  }

  canvas.addEventListener('mousedown', handlePointerDown);
  window.addEventListener('mousemove', handlePointerMove);
  window.addEventListener('mouseup', handlePointerUp);

  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handlePointerDown(e); }, { passive: false });
  window.addEventListener('touchmove', (e) => { handlePointerMove(e); }, { passive: true });
  window.addEventListener('touchend', handlePointerUp);

  // Animation Loop
  function render() {
    updateAndDrawSimulation(ctx, canvas.width, canvas.height);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
  updateSimDashboard();
}

function initSimParticles(width, height) {
  simState.chains = [];
  simState.junctions = [];

  // Wir generieren 6 flexible Polymerketten, die im Gel-Zustand
  // ein durchgehendes Raumnetzwerk mit Verknäulungszonen aufspannen
  const numChains = 6;
  const nodesPerChain = 11;

  // Grundgeometrie des Netzwerks (Schnittpunkte & Maschen)
  for (let c = 0; c < numChains; c++) {
    const chain = [];
    const isHorizontal = c % 2 === 0;
    const lane = Math.floor(c / 2); // 0, 1, 2

    for (let n = 0; n < nodesPerChain; n++) {
      let bx, by;
      if (isHorizontal) {
        bx = 40 + n * ((width - 80) / (nodesPerChain - 1)) + (lane === 1 ? 25 : 0);
        by = 80 + lane * 140 + Math.sin(n * 0.8 + lane) * 35;
      } else {
        bx = 90 + lane * 180 + Math.sin(n * 0.8 + c) * 35;
        by = 40 + n * ((height - 80) / (nodesPerChain - 1)) + (lane === 1 ? 20 : 0);
      }

      chain.push({
        x: bx + (Math.random() - 0.5) * 8,
        y: by + (Math.random() - 0.5) * 8,
        baseX: bx,
        baseY: by,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        chainIdx: c,
        nodeIdx: n,
        isPolar: true
      });
    }
    simState.chains.push(chain);
  }

  // Junction Zones zwischen horizontalen und vertikalen Strängen
  const junctionPairs = [
    { c1: 0, n1: 2, c2: 1, n2: 1 },
    { c1: 0, n1: 5, c2: 3, n2: 1 },
    { c1: 0, n1: 8, c2: 5, n2: 1 },
    { c1: 2, n1: 2, c2: 1, n2: 5 },
    { c1: 2, n1: 5, c2: 3, n2: 5 },
    { c1: 2, n1: 8, c2: 5, n2: 5 },
    { c1: 4, n1: 2, c2: 1, n2: 9 },
    { c1: 4, n1: 5, c2: 3, n2: 9 },
    { c1: 4, n1: 8, c2: 5, n2: 9 },
    { c1: 0, n1: 4, c2: 2, n2: 3 },
    { c1: 2, n1: 6, c2: 4, n2: 7 }
  ];

  junctionPairs.forEach(pair => {
    if (simState.chains[pair.c1] && simState.chains[pair.c2]) {
      const nodeA = simState.chains[pair.c1][pair.n1];
      const nodeB = simState.chains[pair.c2][pair.n2];
      if (nodeA && nodeB) {
        simState.junctions.push({ a: nodeA, b: nodeB });
      }
    }
  });

  // Wassermoleküle generieren
  simState.waterParticles = [];
  const numWater = 95;
  for (let i = 0; i < numWater; i++) {
    simState.waterParticles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      angle: Math.random() * Math.PI * 2,
      isHydrated: false,
      boundNode: null
    });
  }
}

function updateSimDashboard() {
  const phaseDisplay = document.getElementById('phaseDisplay');
  const networkDegreeBar = document.getElementById('networkDegreeBar');
  const networkDegreeText = document.getElementById('networkDegreeText');
  const hydrationStatusDisplay = document.getElementById('hydrationStatusDisplay');
  const expTitle = document.getElementById('simExplanationTitle');
  const expText = document.getElementById('simExplanationText');

  const T = simState.temperature;
  const gelFactor = 1 / (1 + Math.exp((T - 40) / 4.5));
  const networkPercent = Math.round(gelFactor * 96 + 2);

  if (networkDegreeBar) networkDegreeBar.style.width = `${networkPercent}%`;
  if (networkDegreeText) networkDegreeText.textContent = `${networkPercent} %`;

  if (T < 38) {
    if (phaseDisplay) {
      phaseDisplay.textContent = 'Elastisches 3D-GEL (Netzwerk stabil)';
      phaseDisplay.className = 'metric-value phase-gel';
    }
    if (hydrationStatusDisplay) {
      hydrationStatusDisplay.textContent = 'Starke Hydrathülle (Wasser immobilisiert)';
    }
    if (expTitle) expTitle.textContent = `Polymernetzwerk & Hydratisierung bei ${T} °C`;
    if (expText) {
      expText.textContent = 'Die Polymerketten sind über stabile Verknüpfungszonen (Junction Zones) zu einem kontinuierlichen 3D-Netzwerk verknäult. ' +
        'Polare Gruppen lagern Wassermoleküle über Wasserstoffbrücken zu einer dichten Hydrathülle an, während freies Wasser in den Maschen immobilisiert ist (viskoelastischer Festkörper).';
    }
  } else if (T <= 45) {
    if (phaseDisplay) {
      phaseDisplay.textContent = 'Sol-Gel-Übergangszone (Gleichgewicht)';
      phaseDisplay.className = 'metric-value phase-transition';
    }
    if (hydrationStatusDisplay) {
      hydrationStatusDisplay.textContent = 'Partielle Hydratisierung (Maschen lockern sich)';
    }
    if (expTitle) expTitle.textContent = `Sol-Gel-Gleichgewicht bei ${T} °C`;
    if (expText) {
      expText.textContent = 'Die thermische kinetische Energie gleicht den schwachen zwischenmolekularen Bindungskräften. ' +
        'Verknäulungsknoten brechen dynamisch auf und schließen sich kurzzeitig wieder. Das Gel verliert seine Formfestigkeit und beginnt zu schmelzen.';
    }
  } else {
    if (phaseDisplay) {
      phaseDisplay.textContent = 'Flüssiges SOL (Ketten frei beweglich)';
      phaseDisplay.className = 'metric-value phase-sol';
    }
    if (hydrationStatusDisplay) {
      hydrationStatusDisplay.textContent = 'Gelöste Hydrathüllen (freie Wasser-Diffusion)';
    }
    if (expTitle) expTitle.textContent = `Flüssiges Sol bei ${T} °C`;
    if (expText) {
      expText.textContent = 'Bei hoher Temperatur überwindet die Brownsche Wärmebewegung die zwischenmolekularen Kräfte. ' +
        'Die Polymerketten bewegen sich als isolierte, freie Knäuel aneinander vorbei. Die Hydrathüllen sind dynamisch aufgebrochen; die Flüssigkeit fließt ungehindert.';
    }
  }
}

function updateAndDrawSimulation(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);

  const T = simState.temperature;
  const gelFactor = 1 / (1 + Math.exp((T - 40) / 4.5));
  const isGel = gelFactor > 0.45;
  const view = simState.viewMode;

  // 1. PHYSIK-UPDATE: Polymerketten & Verknäulung
  const thermalNoise = (0.25 + (T / 90) * 2.8) * (1 - gelFactor * 0.7);

  simState.chains.forEach((chain) => {
    const restLen = 28;
    for (let i = 0; i < chain.length - 1; i++) {
      const n1 = chain[i];
      const n2 = chain[i + 1];
      const dx = n2.x - n1.x;
      const dy = n2.y - n1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const diff = (dist - restLen);
      const k = 0.08 + gelFactor * 0.12;

      const fx = (dx / dist) * diff * k;
      const fy = (dy / dist) * diff * k;

      n1.vx += fx;
      n1.vy += fy;
      n2.vx -= fx;
      n2.vy -= fy;
    }

    chain.forEach((node) => {
      if (simState.isDragging && simState.dragNode === node) {
        node.x += (simState.mousePos.x - node.x) * 0.35;
        node.y += (simState.mousePos.y - node.y) * 0.35;
        node.vx = 0;
        node.vy = 0;
        return;
      }

      const anchorK = gelFactor * 0.045;
      node.vx += (node.baseX - node.x) * anchorK;
      node.vy += (node.baseY - node.y) * anchorK;

      node.vx += (Math.random() - 0.5) * thermalNoise;
      node.vy += (Math.random() - 0.5) * thermalNoise;

      if (!isGel) {
        const driftBoost = (T - 38) / 50 * 0.8;
        node.vx += (Math.random() - 0.5) * driftBoost;
        node.vy += (Math.random() - 0.5) * driftBoost;
      }

      const damping = 0.86 - gelFactor * 0.08;
      node.vx *= damping;
      node.vy *= damping;

      node.x += node.vx;
      node.y += node.vy;

      if (node.x < 15) { node.x = 15; node.vx *= -0.5; }
      if (node.x > width - 15) { node.x = width - 15; node.vx *= -0.5; }
      if (node.y < 15) { node.y = 15; node.vy *= -0.5; }
      if (node.y > height - 15) { node.y = height - 15; node.vy *= -0.5; }
    });
  });

  if (gelFactor > 0.05) {
    const junctionK = gelFactor * 0.18;
    simState.junctions.forEach(j => {
      const dx = j.b.x - j.a.x;
      const dy = j.b.y - j.a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const targetDist = 12 * (1 - gelFactor * 0.5);
      const diff = dist - targetDist;

      const fx = (dx / dist) * diff * junctionK;
      const fy = (dy / dist) * diff * junctionK;

      j.a.vx += fx;
      j.a.vy += fy;
      j.b.vx -= fx;
      j.b.vy -= fy;
    });
  }

  // 2. PHYSIK-UPDATE: Wassermoleküle & Hydratisierung
  const baseWaterSpeed = 0.35 + (T / 90) * 3.2;

  simState.waterParticles.forEach(w => {
    let closestNode = null;
    let minDist = 999;

    for (let c = 0; c < simState.chains.length; c++) {
      const chain = simState.chains[c];
      for (let n = 0; n < chain.length; n++) {
        const d = Math.hypot(chain[n].x - w.x, chain[n].y - w.y);
        if (d < minDist) {
          minDist = d;
          closestNode = chain[n];
        }
      }
      if (minDist < 30) break;
    }

    if (isGel && minDist < 45 && closestNode) {
      w.isHydrated = true;
      w.boundNode = closestNode;

      const attractForce = gelFactor * 0.12;
      const targetDist = 20 + (Math.sin(w.x * 0.1) * 6);
      const diff = minDist - targetDist;
      const dx = closestNode.x - w.x;
      const dy = closestNode.y - w.y;

      if (minDist > 1) {
        w.vx += (dx / minDist) * diff * attractForce;
        w.vy += (dy / minDist) * diff * attractForce;
      }
      w.vx *= 0.65;
      w.vy *= 0.65;
      w.angle = Math.atan2(dy, dx);
    } else {
      w.isHydrated = false;
      w.boundNode = null;

      w.vx += (Math.random() - 0.5) * baseWaterSpeed * 0.4;
      w.vy += (Math.random() - 0.5) * baseWaterSpeed * 0.4;

      if (isGel) {
        w.vx *= 0.78;
        w.vy *= 0.78;
      } else {
        w.vx *= 0.94;
        w.vy *= 0.94;
      }
    }

    w.x += w.vx;
    w.y += w.vy;

    if (w.x < 8) { w.x = 8; w.vx *= -1; }
    if (w.x > width - 8) { w.x = width - 8; w.vx *= -1; }
    if (w.y < 8) { w.y = 8; w.vy *= -1; }
    if (w.y > height - 8) { w.y = height - 8; w.vy *= -1; }
  });

  // 3. RENDERING: Zeichnen auf Canvas
  if (gelFactor > 0.25 && (simState.showJunctions || view === 'network' || view === 'all')) {
    ctx.save();
    ctx.fillStyle = `rgba(14, 165, 233, ${0.035 * gelFactor})`;
    for (let jIdx = 0; jIdx < simState.junctions.length - 1; jIdx += 2) {
      const j1 = simState.junctions[jIdx];
      const j2 = simState.junctions[jIdx + 1];
      if (j1 && j2) {
        ctx.beginPath();
        ctx.moveTo(j1.a.x, j1.a.y);
        ctx.lineTo(j1.b.x, j1.b.y);
        ctx.lineTo(j2.b.x, j2.b.y);
        ctx.lineTo(j2.a.x, j2.a.y);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (simState.showHydration && gelFactor > 0.15 && (view === 'hydration' || view === 'all')) {
    ctx.save();
    const haloAlpha = (view === 'hydration' ? 0.28 : 0.15) * gelFactor;
    ctx.strokeStyle = `rgba(56, 189, 248, ${haloAlpha})`;
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    simState.chains.forEach(chain => {
      ctx.beginPath();
      ctx.moveTo(chain[0].x, chain[0].y);
      for (let i = 1; i < chain.length; i++) {
        const xc = (chain[i - 1].x + chain[i].x) / 2;
        const yc = (chain[i - 1].y + chain[i].y) / 2;
        ctx.quadraticCurveTo(chain[i - 1].x, chain[i - 1].y, xc, yc);
      }
      ctx.lineTo(chain[chain.length - 1].x, chain[chain.length - 1].y);
      ctx.stroke();
    });
    ctx.restore();
  }

  if (simState.showHydration && gelFactor > 0.2 && (view === 'hydration' || view === 'all')) {
    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.lineWidth = view === 'hydration' ? 1.6 : 1.2;
    ctx.strokeStyle = '#fbbf24';

    simState.waterParticles.forEach(w => {
      if (w.isHydrated && w.boundNode) {
        ctx.beginPath();
        ctx.moveTo(w.boundNode.x, w.boundNode.y);
        ctx.lineTo(w.x, w.y);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  simState.chains.forEach((chain, cIdx) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(chain[0].x, chain[0].y);
    for (let i = 1; i < chain.length; i++) {
      const xc = (chain[i - 1].x + chain[i].x) / 2;
      const yc = (chain[i - 1].y + chain[i].y) / 2;
      ctx.quadraticCurveTo(chain[i - 1].x, chain[i - 1].y, xc, yc);
    }
    ctx.lineTo(chain[chain.length - 1].x, chain[chain.length - 1].y);

    const chainColor = cIdx % 2 === 0 ? '#38bdf8' : '#818cf8';
    ctx.strokeStyle = chainColor;
    ctx.lineWidth = view === 'network' ? 3.8 : 3.0;
    ctx.lineCap = 'round';
    ctx.stroke();

    chain.forEach(node => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = chainColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(node.x, node.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
    ctx.restore();
  });

  if (simState.showJunctions && gelFactor > 0.25 && (view === 'network' || view === 'all')) {
    ctx.save();
    simState.junctions.forEach(j => {
      const midX = (j.a.x + j.b.x) / 2;
      const midY = (j.a.y + j.b.y) / 2;
      const dist = Math.hypot(j.a.x - j.b.x, j.a.y - j.b.y);

      ctx.beginPath();
      ctx.moveTo(j.a.x, j.a.y);
      ctx.lineTo(j.b.x, j.b.y);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(midX, midY, dist < 16 ? 5.5 : 4.0, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = view === 'network' ? 8 : 4;
      ctx.fill();
    });
    ctx.restore();
  }

  if (simState.showWater) {
    ctx.save();
    simState.waterParticles.forEach(w => {
      const isBound = w.isHydrated;
      const oxygenAlpha = isBound ? 0.95 : (isGel ? 0.65 : 0.85);

      ctx.beginPath();
      ctx.arc(w.x, w.y, isBound ? 3.0 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = isBound ? `rgba(103, 232, 249, ${oxygenAlpha})` : `rgba(56, 189, 248, ${oxygenAlpha})`;
      ctx.fill();

      const ang = w.angle || 0;
      const hDist = 3.2;
      const h1x = w.x + Math.cos(ang + 0.9) * hDist;
      const h1y = w.y + Math.sin(ang + 0.9) * hDist;
      const h2x = w.x + Math.cos(ang - 0.9) * hDist;
      const h2y = w.y + Math.sin(ang - 0.9) * hDist;

      ctx.beginPath();
      ctx.arc(h1x, h1y, 1.3, 0, Math.PI * 2);
      ctx.arc(h2x, h2y, 1.3, 0, Math.PI * 2);
      ctx.fillStyle = isBound ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.6)';
      ctx.fill();
    });
    ctx.restore();
  }
}

// ==========================================================================
// 7. Interaktiver Peptidbindungs-Simulator (Kondensation)
// ==========================================================================

function initPeptideBondInteractive() {
  const btnPerform = document.getElementById('btnPerformPeptideReaction');
  const btnReset = document.getElementById('btnResetPeptideReaction');
  const stage = document.getElementById('peptideReactionStage');
  const reactant1 = document.getElementById('reactant1');
  const reactant2 = document.getElementById('reactant2');
  const plus = document.getElementById('reactionPlus');
  const arrowWrap = document.getElementById('reactionArrowWrap');
  const product = document.getElementById('reactionProduct');

  if (!btnPerform || !stage) return;

  product.style.display = 'none';

  btnPerform.addEventListener('click', () => {
    reactant1.style.opacity = '0.35';
    reactant2.style.opacity = '0.35';
    plus.style.opacity = '0.35';
    arrowWrap.classList.add('active');

    setTimeout(() => {
      product.style.display = 'block';
      product.style.animation = 'fadeIn 0.4s ease-out';
      btnPerform.disabled = true;
    }, 200);
  });

  btnReset.addEventListener('click', () => {
    reactant1.style.opacity = '1';
    reactant2.style.opacity = '1';
    plus.style.opacity = '1';
    arrowWrap.classList.remove('active');
    product.style.display = 'none';
    btnPerform.disabled = false;
  });
}

// ==========================================================================
// 8. Proteinstruktur-Hierarchie (Primär- bis Quartärstruktur)
// ==========================================================================

const PROTEIN_LEVEL_DATA = {
  1: {
    title: '1. Primärstruktur: Die Aminosäuresequenz',
    text: 'Die Primärstruktur ist die exakte Abfolge der Aminosäuren in der Polypeptidkette, verknüpft über kovalente Peptidbindungen (−CO−NH−). Sie wird bei der Proteinsynthese festgelegt und gibt vor, welche Sekundär-, Tertiär- und Quartärstrukturen sich im nächsten Schritt falten können.',
    graphic: `
      <div style="font-family: var(--font-mono); font-size: 1.05rem; padding: 1.5rem; background: var(--bg-card); border-radius: 8px;">
        <span style="color: var(--color-protein); font-weight: bold;">H₃N⁺</span>—[Gly]—[Pro]—[Hyp]—[Gly]—[Ala]—[Val]—<span style="color: var(--color-danger); font-weight: bold;">COO⁻</span>
        <div style="font-size: 0.82rem; color: var(--color-text-muted); margin-top: 0.65rem; font-family: var(--font-main);">
          Typischer Kollagen-/Gelatine-Ausschnitt: Jede dritte Aminosäure ist das kleine, achirale <strong>Glycin</strong>, häufig gefolgt von Prolin (Pro) und Hydroxyprolin (Hyp).
        </div>
      </div>
    `
  },
  2: {
    title: '2. Sekundärstruktur: Lokale Faltungsmuster (α-Helix & β-Faltblatt)',
    text: 'Die Sekundärstruktur beschreibt die regelmäßige räumliche Anordnung benachbarter Kettenabschnitte. Sie wird ausschließlich durch Wasserstoffbrückenbindungen zwischen den Carbonyl-Sauerstoffen (C=O) und den Amid-Wasserstoffen (N−H) des Peptidrückgrats stabilisiert – die Seitenketten (Reste R) sind daran nicht beteiligt!',
    graphic: `
      <div class="struct-image-card">
        <div class="card-img-title">Schematische Zeichnung: α-Helix &amp; β-Faltblatt</div>
        <div class="struct-img-wrapper">
          <img src="assets/sekundaerstruktur_helix_faltblatt.png" alt="Sekundärstruktur: α-Helix und β-Faltblatt mit Wasserstoffbrückenbindungen" class="struct-img">
        </div>
        <div class="struct-img-caption">
          <strong>Erklärung zur Abbildung:</strong>
          <ul>
            <li><strong>Links (α-Helix):</strong> Die Polypeptidkette windet sich schraubenförmig auf (ca. 3,6 Aminosäuren pro Windung). Die Wasserstoffbrückenbindungen (rot gepunktet) verlaufen parallel zur Längsachse zwischen einer C=O-Gruppe und der N−H-Gruppe der viertnächsten Aminosäure. Die Seitenketten R ragen nach außen.</li>
            <li><strong>Rechts (β-Faltblatt):</strong> Mehrere Peptidstränge verlaufen zickzackförmig nebeneinander. Die Wasserstoffbrückenbindungen (rot gepunktet) verknüpfen benachbarte Stränge quer zur Kettenrichtung; die Seitenketten zeigen abwechselnd nach oben und unten.</li>
          </ul>
        </div>
      </div>
    `
  },
  3: {
    title: '3. Tertiärstruktur: Vollständige 3D-Faltung & Seitenketten-Wechselwirkungen',
    text: 'Die Tertiärstruktur entsteht durch die räumliche Faltung der gesamten Polypeptidkette (Kombination aus α-Helices, β-Faltblättern und Schleifen). Stabilisiert wird sie durch vier Arten von Wechselwirkungen zwischen den funktionellen Seitenketten (Resten R):',
    graphic: `
      <div class="interaction-cards-grid" style="text-align: left;">
        <div class="inter-card">
          <span class="inter-badge badge-covalent">Kovalent</span>
          <h5>Disulfidbrücken</h5>
          <p>Atombindung zwischen zwei Cystein-Seitenketten (−CH₂−S−S−CH₂−). Sehr temperaturstabil.</p>
        </div>
        <div class="inter-card">
          <span class="inter-badge badge-ionic">Elektrostatisch</span>
          <h5>Ionenbindungen / Salzbrücken</h5>
          <p>Anziehung zwischen negativ geladenen (−COO⁻) und positiv geladenen (−NH₃⁺) Seitenketten.</p>
        </div>
        <div class="inter-card">
          <span class="inter-badge badge-hbond">Dipol-Wechselwirkung</span>
          <h5>Wasserstoffbrücken (Seitenketten)</h5>
          <p>Zwischen polaren Resten R (z. B. −OH von Serin oder −CO−NH₂ von Asparagin/Glutamin).</p>
        </div>
        <div class="inter-card">
          <span class="inter-badge badge-london">Temporäre Dipole</span>
          <h5>London-Wechselwirkungen</h5>
          <p>Zwischen unpolaren Alkyl- oder Aromaten-Resten (z. B. Phenylalanin) im hydrophoben Proteininneren.</p>
        </div>
      </div>

      <div class="struct-images-grid">
        <div class="struct-image-card">
          <div class="card-img-title">A. Schematische Übersicht der Seitenketten-Wechselwirkungen</div>
          <div class="struct-img-wrapper">
            <img src="assets/tertiaerstruktur_wechselwirkungen.png" alt="Schema der Tertiärstruktur mit 4 Seitenketten-Wechselwirkungen" class="struct-img">
          </div>
          <div class="struct-img-caption">
            <strong>Skizze der Tertiärstruktur:</strong>
            Zusammenspiel von α-Helices (hellblau), β-Faltblättern (grün) und Schleifen/Turns (orange) mit allen vier Seitenketten-Wechselwirkungen (von links nach rechts: Disulfidbrücke, London-Wechselwirkungen zwischen aromatischen Ringen, H-Brücke zwischen Amid-Seitenketten, Ionenbindung zwischen −NH₃⁺ und −COO⁻).
          </div>
        </div>

        <div class="struct-image-card">
          <div class="card-img-title">B. Biologisches Raumstruktur-Beispiel: Myoglobin</div>
          <div class="struct-img-wrapper">
            <img src="assets/myoglobin_tertiaerstruktur.png" alt="Tertiär-Struktur von Myoglobin mit Häm und Sauerstoff" class="struct-img">
          </div>
          <div class="struct-img-caption">
            <strong>Tertiärstruktur von Myoglobin:</strong>
            Besteht aus rund 150 Aminosäuren. Das globuläre Protein faltet sich so, dass im Inneren eine Tasche entsteht,
            die ein <strong>Häm-Molekül</strong> als Cofaktor bindet. Dieses transportiert Sauerstoff-Moleküle (O₂) in Muskelzellen (Quelle: Wikipedia).
          </div>
        </div>
      </div>
    `
  },
  4: {
    title: '4. Quartärstruktur & Gelatine-Netzwerk: Die Kollagen-Tripelhelix',
    text: 'Lagern sich mehrere eigenständige Polypeptidketten zu einem gemeinsamen Proteinkomplex zusammen, spricht man von der Quartärstruktur. Im Bindegewebsprotein Kollagen verdrillen sich drei linksgängige Polypeptidketten zu einer stabilen rechtsgängigen Tripelhelix. Durch Erhitzen entsteht daraus Gelatine:',
    graphic: `
      <div style="display: flex; justify-content: center; align-items: stretch; gap: 1rem; padding: 0.75rem; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 210px; border: 2px solid var(--color-protein); padding: 1rem; border-radius: 8px; text-align: center; background: var(--bg-secondary);">
          <div style="font-size: 1.4rem;" aria-hidden="true"></div>
          <div style="font-weight: 800; font-size: 0.95rem; margin-top: 0.35rem; color: var(--color-protein);">Kollagen-Tripelhelix (Quartärstruktur)</div>
          <div style="font-size: 0.82rem; color: var(--color-text-muted); margin-top: 0.35rem;">3 verdrillte Polypeptidketten, durch H-Brücken &amp; kovalente Quervernetzungen fest gebündelt.</div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; font-size: 0.82rem; font-weight: 700; color: var(--color-accent); padding: 0 0.35rem;">
          <span>Aufschluss + H₂O</span>
          <span style="font-size: 1.4rem;">⟶</span>
          <span>&lt; 60 °C (Sol)</span>
        </div>
        <div style="flex: 1; min-width: 210px; border: 2px solid var(--color-accent); padding: 1rem; border-radius: 8px; text-align: center; background: var(--bg-secondary);">
          <div style="font-size: 1.4rem;" aria-hidden="true"></div>
          <div style="font-weight: 800; font-size: 0.95rem; margin-top: 0.35rem; color: var(--color-accent);">Gelatine-3D-Netzwerk (bei ca. 10 °C)</div>
          <div style="font-size: 0.82rem; color: var(--color-text-muted); margin-top: 0.35rem;">Gelöste Stränge lagern sich beim Kühlen abschnittsweise wieder zu Tripelhelix-Knoten (Junction Zones) zusammen und binden H₂O.</div>
        </div>
      </div>
      <div class="info-alert" style="text-align: left; margin-top: 1rem;">
        <strong>Rückbezug zum Panna-Cotta-Rezept (Modul 0):</strong>
        Gelatine wird kalt eingeweicht (Quellung durch Hydratisierung) und anschließend bei <strong>unter 60 °C</strong> gelöst – anhaltendes Kochen würde Peptidbindungen thermisch hydrolysieren und die Gelierkraft mindern. Erst beim Abkühlen auf ca. <strong>10 °C</strong> bilden sich genügend stabile Tripelhelix-Knoten, damit 2,5 g Gelatine die gesamte Sahne-Milch-Mischung schnittfest gelieren.
      </div>
    `
  }
};

function initProteinStructureTabs() {
  const displayArea = document.getElementById('structDisplayArea');
  if (!displayArea) return;

  function renderLevel(lvl) {
    const data = PROTEIN_LEVEL_DATA[lvl];
    if (!data) return;
    displayArea.innerHTML = `
      <div class="struct-view-box">
        <h4>${data.title}</h4>
        <p>${data.text}</p>
        <div class="struct-graphic">${data.graphic}</div>
      </div>
    `;
  }

  setupAccessibleTabs('#proteinStructTabs', ['active'], (tab) => {
    renderLevel(tab.getAttribute('data-level'));
  });
}

// ==========================================================================
// 8a. Interaktiver Aminosäure- & Chiralitäts-Inspector
// ==========================================================================

const AMINO_ACID_INSPECTOR_DATA = {
  'l-alanin': {
    title: 'L-Alanin (proteinogene 2-Aminosäure • Chiralitätszentrum)',
    badges: '<span class="chem-chip chip-protein">Chiralitätszentrum: C*</span> <span class="chem-chip chip-general">L-Konfiguration</span> <span class="chem-chip chip-protein">Proteinogen</span>',
    svg: `
      <svg class="chem-svg" viewBox="0 0 320 220" width="100%" height="220" role="img" aria-label="L-Alanin in der Fischer-Projektion">
        <line x1="160" y1="45" x2="160" y2="175" stroke="var(--color-text)" stroke-width="2.5" />
        <line x1="85" y1="110" x2="235" y2="110" stroke="var(--color-text)" stroke-width="2.5" />

        <rect x="125" y="15" width="70" height="30" rx="6" fill="rgba(220, 38, 38, 0.12)" stroke="var(--color-danger)" stroke-width="1.5" />
        <text x="160" y="36" class="svg-chem-atom" fill="var(--color-danger)" text-anchor="middle" font-weight="bold">COOH</text>
        <text x="205" y="36" font-size="11" fill="var(--color-text-muted)">C1</text>

        <circle cx="160" cy="110" r="16" fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" stroke-width="2" />
        <text x="160" y="115" class="svg-chem-atom" fill="var(--color-text)" text-anchor="middle" font-weight="bold">C</text>
        <text x="172" y="103" font-size="14" fill="#f59e0b" font-weight="bold">*</text>

        <rect x="40" y="95" width="60" height="30" rx="6" fill="rgba(2, 132, 199, 0.15)" stroke="var(--color-protein)" stroke-width="2" />
        <text x="70" y="116" class="svg-chem-atom" fill="var(--color-protein)" text-anchor="middle" font-weight="bold">H₂N</text>
        <text x="70" y="142" font-size="11" fill="var(--color-protein)" text-anchor="middle" font-weight="bold">Links = L</text>

        <text x="250" y="116" class="svg-chem-atom" fill="var(--color-text-muted)" text-anchor="middle">H</text>

        <rect x="135" y="175" width="50" height="30" rx="6" fill="rgba(217, 119, 6, 0.12)" stroke="var(--color-accent)" stroke-width="1.5" />
        <text x="160" y="196" class="svg-chem-atom" fill="var(--color-accent)" text-anchor="middle" font-weight="bold">CH₃</text>
        <text x="160" y="215" font-size="10" fill="var(--color-text-muted)" text-anchor="middle">Rest R (Methyl)</text>
      </svg>
    `,
    details: `
      <ul class="aa-details-list">
        <li><strong>Vier verschiedene Substituenten am zentralen C-Atom:</strong> 1. Carboxygruppe (−COOH), 2. Aminogruppe (−NH₂), 3. Methylgruppe (−CH₃ als Rest R) und 4. Wasserstoffatom (−H).</li>
        <li><strong>Chiralität (Asymmetrie):</strong> Weil alle 4 Gruppen verschieden sind, existiert keine interne Spiegelebene. Bild und Spiegelbild verhalten sich wie linke und rechte Hand (<strong>Enantiomere</strong>).</li>
        <li><strong>Fischer-Konvention:</strong> In der Fischer-Projektion steht die Aminogruppe (−NH₂) auf der <strong>linken Seite</strong> → <strong>L-Konfiguration</strong>. Alle <strong>19 chiralen</strong> proteinogenen Aminosäuren in der belebten Natur gehören zur L-Reihe (Glycin als 20. ist achiral)!</li>
      </ul>
    `
  },
  'glycin': {
    title: 'Glycin (2-Aminoessigsäure • Achirale Ausnahme!)',
    badges: '<span class="chem-chip chip-general">Rest R = H</span> <span class="chem-chip chip-protein">Achirales Molekül</span> <span class="chem-chip chip-general">Spiegelebene vorhanden</span>',
    svg: `
      <svg class="chem-svg" viewBox="0 0 320 220" width="100%" height="220" role="img" aria-label="Glycin als achirale Aminosäure in der Fischer-Projektion">
        <line x1="160" y1="45" x2="160" y2="175" stroke="var(--color-text)" stroke-width="2.5" />
        <line x1="85" y1="110" x2="235" y2="110" stroke="var(--color-text)" stroke-width="2.5" />

        <rect x="125" y="15" width="70" height="30" rx="6" fill="rgba(220, 38, 38, 0.12)" stroke="var(--color-danger)" stroke-width="1.5" />
        <text x="160" y="36" class="svg-chem-atom" fill="var(--color-danger)" text-anchor="middle" font-weight="bold">COOH</text>

        <circle cx="160" cy="110" r="16" fill="var(--bg-secondary)" stroke="var(--color-text-dim)" stroke-width="2" />
        <text x="160" y="115" class="svg-chem-atom" fill="var(--color-text)" text-anchor="middle" font-weight="bold">C</text>

        <rect x="40" y="95" width="60" height="30" rx="6" fill="rgba(2, 132, 199, 0.15)" stroke="var(--color-protein)" stroke-width="1.5" />
        <text x="70" y="116" class="svg-chem-atom" fill="var(--color-protein)" text-anchor="middle" font-weight="bold">H₂N</text>

        <circle cx="250" cy="110" r="14" fill="rgba(22, 163, 74, 0.15)" stroke="var(--color-carbo)" stroke-width="1.5" />
        <text x="250" y="116" class="svg-chem-atom" fill="var(--color-carbo)" text-anchor="middle" font-weight="bold">H</text>

        <circle cx="160" cy="190" r="14" fill="rgba(22, 163, 74, 0.15)" stroke="var(--color-carbo)" stroke-width="1.5" />
        <text x="160" y="196" class="svg-chem-atom" fill="var(--color-carbo)" text-anchor="middle" font-weight="bold">H</text>
        <text x="160" y="215" font-size="10" fill="var(--color-carbo)" text-anchor="middle" font-weight="bold">Rest R = H</text>
      </svg>
    `,
    details: `
      <ul class="aa-details-list">
        <li><strong>Warum ist Glycin achiral?</strong> Der Rest R ist ein einfaches Wasserstoffatom (−H). Am zentralen C-Atom befinden sich somit <strong>zwei identische H-Atome</strong> (rechts und unten grün markiert).</li>
        <li><strong>Symmetrie statt Chiralität:</strong> Durch die zwei gleichen Bindungspartner besitzt Glycin eine Spiegelebene. Bild und Spiegelbild sind durch Drehung im Raum <strong>deckungsgleich</strong>.</li>
        <li><strong>Besonderheit in Gelatine/Kollagen:</strong> Glycin ist die <strong>einzige achirale Aminosäure</strong> unter allen 20 proteinogenen Aminosäuren. In Kollagen ist jede dritte Aminosäure Glycin – nur dadurch lässt sich die enge Tripelhelix verdrillen.</li>
      </ul>
    `
  },
  'd-alanin': {
    title: 'D-Alanin (Spiegelbild / Enantiomer zu L-Alanin)',
    badges: '<span class="chem-chip chip-general">D-Konfiguration (Rechts)</span> <span class="chem-chip chip-protein">Spiegelbild-Isomer</span> <span class="chem-chip chip-general">Nicht-proteinogen</span>',
    svg: `
      <svg class="chem-svg" viewBox="0 0 320 220" width="100%" height="220" role="img" aria-label="D-Alanin in der Fischer-Projektion">
        <line x1="160" y1="45" x2="160" y2="175" stroke="var(--color-text)" stroke-width="2.5" />
        <line x1="85" y1="110" x2="235" y2="110" stroke="var(--color-text)" stroke-width="2.5" />

        <rect x="125" y="15" width="70" height="30" rx="6" fill="rgba(220, 38, 38, 0.12)" stroke="var(--color-danger)" stroke-width="1.5" />
        <text x="160" y="36" class="svg-chem-atom" fill="var(--color-danger)" text-anchor="middle" font-weight="bold">COOH</text>

        <circle cx="160" cy="110" r="16" fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" stroke-width="2" />
        <text x="160" y="115" class="svg-chem-atom" fill="var(--color-text)" text-anchor="middle" font-weight="bold">C</text>
        <text x="172" y="103" font-size="14" fill="#f59e0b" font-weight="bold">*</text>

        <text x="70" y="116" class="svg-chem-atom" fill="var(--color-text-muted)" text-anchor="middle">H</text>

        <rect x="220" y="95" width="60" height="30" rx="6" fill="rgba(217, 119, 6, 0.15)" stroke="var(--color-accent)" stroke-width="2" />
        <text x="250" y="116" class="svg-chem-atom" fill="var(--color-accent)" text-anchor="middle" font-weight="bold">NH₂</text>
        <text x="250" y="142" font-size="11" fill="var(--color-accent)" text-anchor="middle" font-weight="bold">Rechts = D</text>

        <rect x="135" y="175" width="50" height="30" rx="6" fill="rgba(217, 119, 6, 0.12)" stroke="var(--color-accent)" stroke-width="1.5" />
        <text x="160" y="196" class="svg-chem-atom" fill="var(--color-accent)" text-anchor="middle" font-weight="bold">CH₃</text>
      </svg>
    `,
    details: `
      <ul class="aa-details-list">
        <li><strong>D-Konfiguration:</strong> In der Fischer-Projektion steht die Aminogruppe (−NH₂) auf der <strong>rechten Seite</strong> (D = dexter, rechts).</li>
        <li><strong>Enantiomere Eigenschaften:</strong> D-Alanin besitzt dieselben physikalischen Basisdaten (z. B. Schmelzpunkt) wie L-Alanin, dreht jedoch linear polarisiertes Licht in die entgegengesetzte Richtung (<strong>optische Aktivität</strong>).</li>
        <li><strong>Biologische Relevanz:</strong> Da Enzyme stereospezifisch arbeiten (Schlüssel-Schloss-Prinzip), bauen menschliche Ribosomen keine D-Aminosäuren in Proteine ein. D-Aminosäuren kommen z. B. in Bakterienzellwänden vor.</li>
      </ul>
    `
  },
  'fischer-regeln': {
    title: 'Die Regeln der Fischer-Projektion für Aminosäuren',
    badges: '<span class="chem-chip chip-general">Fischer-Konvention</span> <span class="chem-chip chip-protein">Stereochemische Regeln</span>',
    svg: `
      <div style="padding: 1.35rem; background: var(--bg-card); border-radius: 8px; border: 1px solid var(--border-color); text-align: left; font-size: 0.9rem;">
        <div style="font-weight: 800; color: var(--color-primary); margin-bottom: 0.75rem;">Die 4 Grundregeln für Aminosäuren:</div>
        <ol style="padding-left: 1.25rem; line-height: 1.6;">
          <li><strong>Senkrechte Kohlenstoffkette:</strong> Die Hauptkette aus Kohlenstoffatomen wird vertikal ausgerichtet.</li>
          <li><strong>Höchstoxidiertes C-Atom oben:</strong> Die Carboxygruppe <code>−COOH</code> (C1) steht stets ganz <strong>oben</strong>.</li>
          <li><strong>Rest R unten:</strong> Die variable Seitenkette (Rest R, z. B. <code>−CH₃</code> bei Alanin) steht <strong>unten</strong>.</li>
          <li><strong>Räumliche Ausrichtung:</strong> Waagrechte Bindungen am Cα zeigen nach vorne zum Betrachter; senkrechte Bindungen nach hinten. Zeigt <code>−NH₂</code> nach <strong>links</strong>, liegt die <strong>L-Form</strong> vor; zeigt sie nach <strong>rechts</strong>, die <strong>D-Form</strong>.</li>
        </ol>
      </div>
    `,
    details: `
      <ul class="aa-details-list">
        <li><strong>Merksatz für Aminosäuren:</strong> „<strong>L</strong>-Aminosäure = Aminogruppe <strong>l</strong>inks!“</li>
        <li><strong>Vergleich zu Kohlenhydraten:</strong> Während bei Monosacchariden (z. B. D-Glucose) das am weitesten von C1 entfernte Chiralitätszentrum (<strong>C5</strong>) über D/L entscheidet, bestimmt bei Aminosäuren direkt das <strong>zentrale Cα-Atom (C2)</strong> die D/L-Zuordnung.</li>
      </ul>
    `
  }
};

function initAminoAcidInspector() {
  const display = document.getElementById('aaInspectorDisplay');
  if (!display) return;

  function renderAA(key) {
    const data = AMINO_ACID_INSPECTOR_DATA[key];
    if (!data) return;

    display.innerHTML = `
      <div class="aa-formula-card" style="margin-top: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
          <h4 style="color: var(--color-text); margin: 0; font-size: 1.05rem;">${data.title}</h4>
          <div>${data.badges}</div>
        </div>
        <div class="aa-explorer-grid">
          <div>${data.svg}</div>
          <div style="text-align: left;">${data.details}</div>
        </div>
      </div>
    `;
  }

  setupAccessibleTabs('#aaInspectorTabs', ['active', 'protein-active'], (tab) => {
    renderAA(tab.getAttribute('data-aa'));
  });
}

// ==========================================================================
// 8b. Interaktiver Haworth-Ringschluss-Explorer
// ==========================================================================

const HAWORTH_STEP_DATA = {
  '1': {
    title: 'Phase 1: Ausgangslage – Elektrophiles C1-Carbonyl & nucleophiles C5-OH',
    badge: '<span class="chem-chip chip-carbo">Offenkettige Aldohexose</span> <span class="chem-chip chip-general">C1 (δ⁺) &amp; C5-OH (δ⁻)</span>',
    content: `
      <div class="aa-explorer-grid">
        <div style="text-align: center; background: var(--bg-card); padding: 1.15rem; border-radius: 8px; border: 1px solid var(--border-color);">
          <svg class="chem-svg" viewBox="0 0 320 220" width="100%" height="205" role="img" aria-label="Reaktionspartner in der offenen D-Glucose: C1-Aldehydgruppe und C5-Hydroxygruppe">
            <!-- Senkrechte C-Kette -->
            <line x1="150" y1="35" x2="150" y2="188" stroke="var(--color-text)" stroke-width="2.5" />
            <!-- C1 Aldehyd (hervorgehoben) -->
            <rect x="95" y="14" width="110" height="32" rx="7" fill="rgba(220, 38, 38, 0.12)" stroke="var(--color-danger)" stroke-width="1.5" />
            <text x="150" y="35" font-family="var(--font-mono)" font-size="14" font-weight="bold" fill="var(--color-danger)" text-anchor="middle">H–C1=O (δ⁺)</text>
            <!-- C2-C4 kurz -->
            <line x1="120" y1="70" x2="180" y2="70" stroke="var(--color-text)" stroke-width="1.8" />
            <text x="108" y="74" font-family="var(--font-mono)" font-size="11" fill="var(--color-text-muted)" text-anchor="end">H</text>
            <text x="190" y="74" font-family="var(--font-mono)" font-size="11" fill="var(--color-text)" text-anchor="start">OH (C2)</text>

            <line x1="120" y1="98" x2="180" y2="98" stroke="var(--color-text)" stroke-width="1.8" />
            <text x="108" y="102" font-family="var(--font-mono)" font-size="11" fill="var(--color-text)" text-anchor="end">HO</text>
            <text x="190" y="102" font-family="var(--font-mono)" font-size="11" fill="var(--color-text-muted)" text-anchor="start">H (C3)</text>

            <line x1="120" y1="126" x2="180" y2="126" stroke="var(--color-text)" stroke-width="1.8" />
            <text x="108" y="130" font-family="var(--font-mono)" font-size="11" fill="var(--color-text-muted)" text-anchor="end">H</text>
            <text x="190" y="130" font-family="var(--font-mono)" font-size="11" fill="var(--color-text)" text-anchor="start">OH (C4)</text>

            <!-- C5-OH (hervorgehoben!) -->
            <line x1="120" y1="156" x2="186" y2="156" stroke="var(--color-text)" stroke-width="2" />
            <text x="108" y="160" font-family="var(--font-mono)" font-size="11" fill="var(--color-text-muted)" text-anchor="end">H</text>
            <rect x="186" y="140" width="98" height="30" rx="7" fill="rgba(22, 163, 74, 0.14)" stroke="var(--color-carbo)" stroke-width="1.5" />
            <text x="235" y="160" font-family="var(--font-mono)" font-size="13" font-weight="bold" fill="var(--color-carbo)" text-anchor="middle">C5–OH (δ⁻)</text>

            <!-- C6 -->
            <text x="150" y="206" font-family="var(--font-mono)" font-size="12" fill="var(--color-text)" text-anchor="middle">C6H₂OH</text>
          </svg>
        </div>
        <div style="font-size: 0.92rem; line-height: 1.6;">
          <h5 style="color: var(--color-carbo); font-size: 1rem; margin-bottom: 0.5rem;">Die beiden Reaktionspartner im selben Molekül:</h5>
          <ul class="aa-details-list">
            <li><strong>1. Carbonyl-C1 (Aldehydgruppe):</strong> Durch den elektronegativen Sauerstoff ist das C1-Atom positiv polarisiert (<strong>elektrophiles Zentrum δ⁺</strong>).</li>
            <li><strong>2. Hydroxygruppe an C5:</strong> Das Sauerstoffatom der C5-OH-Gruppe trägt freie Elektronenpaare (<strong>nucleophiles Zentrum δ⁻</strong>).</li>
            <li><strong>Warum ein Sechsring?</strong> Ein intramolekularer Ringschluss zwischen C5-OH und C1 bildet einen spannungsarmen, energetisch besonders günstigen Sechsring (<strong>Pyranose</strong>, fünf C-Atome + ein Ring-O-Atom).</li>
          </ul>
        </div>
      </div>
    `
  },
  '2': {
    title: 'Phase 2: Faltung der Kette & nucleophiler Angriff (Halbacetal-Bildung)',
    badge: '<span class="chem-chip chip-carbo">Intramolekularer Angriff</span> <span class="chem-chip chip-general">Halbacetal-Bildung</span>',
    content: `
      <div class="aa-explorer-grid">
        <div style="text-align: center; background: var(--bg-card); padding: 1.15rem; border-radius: 8px; border: 1px solid var(--border-color);">
          <svg class="chem-svg" viewBox="0 0 340 220" width="100%" height="205" role="img" aria-label="Faltung der D-Glucose-Kette und nucleophiler Angriff der C5-OH-Gruppe auf das C1-Carbonylatom">
            <defs>
              <marker id="nucArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
              </marker>
              <marker id="protonArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>
            </defs>

            <text x="170" y="20" font-size="11" fill="var(--color-text-muted)" text-anchor="middle" font-style="italic">Drehung um C–C-Einfachbindungen führt C5–OH räumlich an C1(=O) heran</text>

            <!-- Vorgefaltetes Sechsring-Gerüst (C5 -> C4 -> C3 -> C2 -> C1) -->
            <!-- C5 (oben links) -> C4 (links) -> C3 (unten links) -> C2 (unten rechts) -> C1 (rechts) -->
            <polyline points="120,70 72,115 112,165 202,165 245,115" fill="none" stroke="var(--color-text)" stroke-width="2.6" stroke-linejoin="round" />

            <!-- C6-CH2OH an C5 nach oben -->
            <line x1="120" y1="70" x2="120" y2="38" stroke="var(--color-text)" stroke-width="2" />
            <text x="120" y="33" font-family="var(--font-mono)" font-size="11.5" font-weight="bold" fill="var(--color-text)" text-anchor="middle">CH₂OH (C6)</text>

            <!-- Knoten C5, C4, C3, C2, C1 -->
            <circle cx="120" cy="70" r="12" fill="var(--bg-secondary)" stroke="var(--color-carbo)" stroke-width="2" />
            <text x="120" y="74" font-size="10.5" font-weight="bold" fill="var(--color-carbo)" text-anchor="middle">C5</text>

            <circle cx="72" cy="115" r="11" fill="var(--bg-secondary)" stroke="var(--color-text-dim)" stroke-width="1.5" />
            <text x="72" y="119" font-size="10" fill="var(--color-text)" text-anchor="middle">C4</text>

            <circle cx="112" cy="165" r="11" fill="var(--bg-secondary)" stroke="var(--color-text-dim)" stroke-width="1.5" />
            <text x="112" y="169" font-size="10" fill="var(--color-text)" text-anchor="middle">C3</text>

            <circle cx="202" cy="165" r="11" fill="var(--bg-secondary)" stroke="var(--color-text-dim)" stroke-width="1.5" />
            <text x="202" y="169" font-size="10" fill="var(--color-text)" text-anchor="middle">C2</text>

            <!-- C1 Carbonyl -->
            <circle cx="245" cy="115" r="13" fill="rgba(220, 38, 38, 0.16)" stroke="var(--color-danger)" stroke-width="2" />
            <text x="245" y="119" font-size="11" font-weight="bold" fill="var(--color-danger)" text-anchor="middle">C1</text>
            <text x="245" y="142" font-size="11" font-weight="bold" fill="var(--color-danger)" text-anchor="middle">δ⁺</text>

            <!-- C1=O Doppelbindung & H -->
            <line x1="257" y1="108" x2="290" y2="85" stroke="var(--color-danger)" stroke-width="2" />
            <line x1="261" y1="113" x2="294" y2="90" stroke="var(--color-danger)" stroke-width="2" />
            <text x="304" y="86" font-family="var(--font-mono)" font-size="13" font-weight="bold" fill="var(--color-danger)" text-anchor="middle">O (δ⁻)</text>
            <line x1="256" y1="122" x2="286" y2="140" stroke="var(--color-text)" stroke-width="1.8" />
            <text x="296" y="146" font-family="var(--font-mono)" font-size="12" fill="var(--color-text-muted)">H</text>

            <!-- C5-O-H (oben zwischen C5 und C1) -->
            <line x1="132" y1="68" x2="178" y2="68" stroke="var(--color-carbo)" stroke-width="2.2" />
            <text x="195" y="73" font-family="var(--font-mono)" font-size="14" font-weight="bold" fill="var(--color-carbo)" text-anchor="middle">:O–H</text>

            <!-- Nucleophiler Angriffspfeil von C5-O auf C1 -->
            <path d="M 192 80 Q 208 104 228 110" fill="none" stroke="#d97706" stroke-width="2.4" marker-end="url(#nucArrow)" />
            <text x="165" y="116" font-size="10.5" font-weight="bold" fill="#d97706" text-anchor="middle">nucleophiler</text>
            <text x="165" y="128" font-size="10.5" font-weight="bold" fill="#d97706" text-anchor="middle">Angriff</text>

            <!-- Protonenwanderung gestrichelt -->
            <path d="M 218 62 Q 258 46 292 68" fill="none" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="4,3" marker-end="url(#protonArrow)" />
            <text x="256" y="48" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">H⁺-Übertragung</text>

            <text x="170" y="202" font-size="10.5" fill="var(--color-text-muted)" text-anchor="middle">Ergebnis: Stabiler Sechsring mit Sauerstoffbrücke (Pyranose / Halbacetal)</text>
          </svg>
        </div>
        <div style="font-size: 0.92rem; line-height: 1.6;">
          <h5 style="color: var(--color-accent); font-size: 1rem; margin-bottom: 0.5rem;">Der Reaktionsmechanismus in 3 Schritten:</h5>
          <ul class="aa-details-list">
            <li><strong>1. Konformationelle Faltung:</strong> Durch freie Drehbarkeit um die C−C-Einfachbindungen krümmt sich die Kette in wässriger Lösung so, dass die C5-OH-Gruppe in unmittelbare Nähe zum C1-Carbonylatom gelangt.</li>
            <li><strong>2. Nucleophiler Angriff:</strong> Ein freies Elektronenpaar des C5-Sauerstoffs greift das positiv polarisierte C1-Atom (δ⁺) an; ein Elektronenpaar der C=O-Doppelbindung klappt zum Carbonyl-Sauerstoff.</li>
            <li><strong>3. Protonenübertragung (Halbacetal-Schluss):</strong> Der negativ geladene Sauerstoff übernimmt das Proton (H⁺) der ehemaligen C5-OH-Gruppe. Es entsteht eine neue OH-Gruppe am C1 – ein <strong>intramolekulares Halbacetal</strong>.</li>
          </ul>
        </div>
      </div>
    `
  },
  '3': {
    title: 'Phase 3: Haworth-Projektion – Neues 5. Chiralitätszentrum (α vs. β)',
    badge: '<span class="chem-chip chip-carbo">Anomeres C1*</span> <span class="chem-chip chip-general">Mutarotation: 36 % α / 64 % β</span>',
    content: `
      <div style="margin-bottom: 1rem;">
        <p style="font-size: 0.92rem;">
          Durch den Ringschluss wandelt sich die planare Aldehydgruppe am C1 in ein tetraedrisches Kohlenstoffatom um:
          Aus drei Bindungspartnern werden <strong>vier verschiedene Substituenten</strong> (−H, −OH, der Ringsauerstoff −O− und C2).
          Damit entsteht am C1 ein <strong>fünftes, anomeres Chiralitätszentrum (C1*)</strong>! Je nachdem, von welcher Seite der Angriff erfolgte,
          entstehen zwei ringförmige Stereoisomere (<strong>Anomere</strong>):
        </p>
      </div>
      <div class="aa-explorer-grid">
        <div style="text-align: center; background: var(--bg-card); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
          <div style="font-weight: 700; color: var(--color-carbo); margin-bottom: 0.5rem;">α-D-Glucopyranose (C1-OH unten)</div>
          <img src="assets/glucose_haworth_alpha.png" alt="α-D-Glucopyranose in Haworth-Projektion" style="max-height: 175px; background: #fff; padding: 0.5rem; border-radius: 6px;">
          <div style="font-size: 0.84rem; margin-top: 0.5rem; text-align: left;">
            C1-OH zeigt nach <strong>unten</strong> (trans zu C6-CH₂OH).<br>
            → Baustein von <strong>Maltose</strong> &amp; <strong>Stärke</strong> (helikale Gele).
          </div>
        </div>
        <div style="text-align: center; background: var(--bg-card); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
          <div style="font-weight: 700; color: var(--color-primary); margin-bottom: 0.5rem;">β-D-Glucopyranose (C1-OH oben)</div>
          <img src="assets/glucose_haworth_beta.png" alt="β-D-Glucopyranose in Haworth-Projektion" style="max-height: 175px; background: #fff; padding: 0.5rem; border-radius: 6px;">
          <div style="font-size: 0.84rem; margin-top: 0.5rem; text-align: left;">
            C1-OH zeigt nach <strong>oben</strong> (cis zu C6-CH₂OH).<br>
            → Baustein von <strong>Cellulose</strong> (lineare, starre Fasern).
          </div>
        </div>
      </div>
      <div class="info-alert" style="margin-top: 1rem; font-size: 0.86rem;">
        <strong>Dynamisches Gleichgewicht (Mutarotation):</strong> In wässriger Lösung öffnen und schließen sich die Ringe fortlaufend. Im Gleichgewicht liegen ca. <strong>36 % α-Form</strong>, <strong>&lt; 0,1 % offenkettige Form</strong> und <strong>64 % β-Form</strong> vor (die β-Form ist räumlich am stabilsten). Die Stellung aller übrigen OH-Gruppen folgt direkt aus der <strong>FLoH-Regel</strong> unten.
      </div>
    `
  }
};

function initHaworthStepExplorer() {
  const display = document.getElementById('haworthStepDisplay');
  if (!display) return;

  function renderStep(stepKey) {
    const data = HAWORTH_STEP_DATA[stepKey];
    if (!data) return;

    display.innerHTML = `
      <div class="aa-formula-card" style="margin-top: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
          <h4 style="color: var(--color-text); margin: 0; font-size: 1.05rem;">${data.title}</h4>
          <div>${data.badge}</div>
        </div>
        <div style="text-align: left;">${data.content}</div>
      </div>
    `;
  }

  setupAccessibleTabs('#haworthStepTabs', ['active', 'carbo-active'], (tab) => {
    renderStep(tab.getAttribute('data-step'));
  });
}

// ==========================================================================
// 8c. Interaktiver Disaccharid-Kondensations-Simulator (Maltose / Saccharose)
// ==========================================================================

function initDisaccharideInteractive() {
  const maltosePanel = document.getElementById('maltosePanel');
  const saccharosePanel = document.getElementById('saccharosePanel');

  setupAccessibleTabs('#disaccharideTabs', ['active', 'carbo-active'], (tab) => {
    const mode = tab.getAttribute('data-disaccharide');
    if (maltosePanel) maltosePanel.classList.toggle('hidden', mode !== 'maltose');
    if (saccharosePanel) saccharosePanel.classList.toggle('hidden', mode !== 'saccharose');
  });

  const btnPerform = document.getElementById('btnPerformMaltoseReaction');
  const btnReset = document.getElementById('btnResetMaltoseReaction');
  const reactant1 = document.getElementById('maltoseReactant1');
  const reactant2 = document.getElementById('maltoseReactant2');
  const plus = document.getElementById('maltosePlus');
  const arrowWrap = document.getElementById('maltoseArrowWrap');
  const product = document.getElementById('maltoseReactionProduct');

  if (!btnPerform || !btnReset || !product) return;

  product.style.display = 'none';

  btnPerform.addEventListener('click', () => {
    if (reactant1) reactant1.style.opacity = '0.35';
    if (reactant2) reactant2.style.opacity = '0.35';
    if (plus) plus.style.opacity = '0.35';
    if (arrowWrap) arrowWrap.classList.add('active');

    setTimeout(() => {
      product.style.display = 'block';
      product.style.animation = 'fadeIn 0.4s ease-out';
      btnPerform.disabled = true;
    }, 200);
  });

  btnReset.addEventListener('click', () => {
    if (reactant1) reactant1.style.opacity = '1';
    if (reactant2) reactant2.style.opacity = '1';
    if (plus) plus.style.opacity = '1';
    if (arrowWrap) arrowWrap.classList.remove('active');
    product.style.display = 'none';
    btnPerform.disabled = false;
  });
}

// ==========================================================================
// 9. Diagnose-Quiz & Auswertung (dynamisch aus data-points)
// ==========================================================================

function getQuizMaxPoints() {
  let maxPoints = 0;
  document.querySelectorAll('.quiz-question-box').forEach(qBox => {
    maxPoints += parseInt(qBox.getAttribute('data-points') || '0', 10);
  });
  return maxPoints;
}

function initQuiz() {
  const submitBtn = document.getElementById('btnSubmitQuiz');
  const resetBtn = document.getElementById('btnResetQuiz');
  if (!submitBtn || !resetBtn) return;

  const maxPoints = getQuizMaxPoints();

  // Gespeicherten Zustand laden
  const savedAnswers = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_ANSWERS) || '{}');
  Object.keys(savedAnswers).forEach(qName => {
    const val = savedAnswers[qName];
    const radio = document.querySelector(`input[name="${qName}"][value="${val}"]`);
    if (radio) radio.checked = true;
  });

  const savedScore = localStorage.getItem(STORAGE_KEYS.QUIZ_SCORE);
  if (savedScore !== null) {
    const parsedScore = Math.min(parseInt(savedScore, 10) || 0, maxPoints);
    updateScoreDisplays(parsedScore, maxPoints);
  } else {
    updateScoreDisplays(0, maxPoints);
  }

  submitBtn.addEventListener('click', () => {
    let score = 0;
    const answers = {};
    const questions = document.querySelectorAll('.quiz-question-box');

    questions.forEach(qBox => {
      const qid = qBox.getAttribute('data-qid');
      const points = parseInt(qBox.getAttribute('data-points') || '0', 10);
      const explanation = qBox.getAttribute('data-explanation') || '';
      const selectedRadio = qBox.querySelector(`input[name="${qid}"]:checked`);
      const feedbackEl = document.getElementById(`feedback-${qid}`);

      qBox.querySelectorAll('.option-label').forEach(lbl => {
        lbl.classList.remove('is-correct', 'is-wrong');
      });

      if (!feedbackEl) return;
      feedbackEl.textContent = '';

      if (!selectedRadio) {
        feedbackEl.textContent = 'Bitte wähle eine Antwort aus.';
        feedbackEl.className = 'q-feedback visible';
        feedbackEl.style.color = 'var(--color-warning)';
        return;
      }

      answers[qid] = selectedRadio.value;
      const isCorrect = selectedRadio.parentElement.getAttribute('data-correct') === 'true';

      const statusSpan = document.createElement('span');
      if (isCorrect) {
        score += points;
        selectedRadio.parentElement.classList.add('is-correct');
        statusSpan.textContent = `Richtig (+${points} BE)`;
        feedbackEl.style.color = 'var(--color-success)';
      } else {
        selectedRadio.parentElement.classList.add('is-wrong');
        const correctLabel = qBox.querySelector('.option-label[data-correct="true"]');
        if (correctLabel) correctLabel.classList.add('is-correct');
        statusSpan.textContent = `Nicht korrekt (0 von ${points} BE).`;
        feedbackEl.style.color = 'var(--color-danger)';
      }
      feedbackEl.appendChild(statusSpan);

      if (explanation) {
        const detailEl = document.createElement('div');
        detailEl.className = 'q-feedback-detail';
        detailEl.textContent = explanation;
        feedbackEl.appendChild(detailEl);
      }
      feedbackEl.className = 'q-feedback visible';
    });

    localStorage.setItem(STORAGE_KEYS.QUIZ_ANSWERS, JSON.stringify(answers));
    localStorage.setItem(STORAGE_KEYS.QUIZ_SCORE, String(score));
    updateScoreDisplays(score, maxPoints);
  });

  resetBtn.addEventListener('click', () => {
    document.querySelectorAll('.quiz-question-box').forEach(qBox => {
      qBox.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; });
      qBox.querySelectorAll('.option-label').forEach(lbl => lbl.classList.remove('is-correct', 'is-wrong'));
      const fb = qBox.querySelector('.q-feedback');
      if (fb) {
        fb.textContent = '';
        fb.className = 'q-feedback';
      }
    });
    localStorage.removeItem(STORAGE_KEYS.QUIZ_ANSWERS);
    localStorage.removeItem(STORAGE_KEYS.QUIZ_SCORE);
    updateScoreDisplays(0, maxPoints);
  });
}

function updateScoreDisplays(score, maxPoints = getQuizMaxPoints()) {
  const globalScoreText = document.getElementById('globalScoreText');
  const printScore = document.getElementById('printScore');
  const text = `${score} / ${maxPoints} BE (MC)`;
  if (globalScoreText) globalScoreText.textContent = text;
  if (printScore) printScore.textContent = text;
}

// ==========================================================================
// 11. Klausur-Transferaufgaben & Freitext-Speicherung
// ==========================================================================

function initTransferTasks() {
  const taskIds = ['transferTask1Text', 'transferTask2Text', 'transferTask3Text', 'transferTask4Text'];
  const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSFER_TASKS) || '{}');

  taskIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    if (savedTasks[id]) el.value = savedTasks[id];

    el.addEventListener('input', () => {
      savedTasks[id] = el.value;
      localStorage.setItem(STORAGE_KEYS.TRANSFER_TASKS, JSON.stringify(savedTasks));
    });
  });

  // Musterlösung Toggle Buttons
  document.querySelectorAll('.toggle-sol-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const solId = btn.getAttribute('data-sol');
      const points = btn.getAttribute('data-points') || '5';
      const solBox = document.getElementById(solId);
      if (!solBox) return;

      const showSolution = solBox.classList.contains('hidden');
      solBox.classList.toggle('hidden', !showSolution);
      btn.setAttribute('aria-expanded', String(showSolution));
      btn.textContent = showSolution
        ? 'Musterlösung ausblenden'
        : `Musterlösung & Kriterien einblenden [${points} BE]`;
    });
  });
}

// ==========================================================================
// 12. Kompetenzraster (Ampel-System)
// ==========================================================================

function initCompetenceGrid() {
  const savedComps = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPETENCES) || '{}');

  document.querySelectorAll('.comp-row').forEach(row => {
    const cid = row.getAttribute('data-cid');
    const btns = row.querySelectorAll('.comp-btn');

    if (savedComps[cid]) {
      btns.forEach(b => {
        const isSelected = b.getAttribute('data-val') === savedComps[cid];
        b.classList.toggle('selected', isSelected);
        b.setAttribute('aria-pressed', String(isSelected));
      });
    }

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
        savedComps[cid] = btn.getAttribute('data-val');
        localStorage.setItem(STORAGE_KEYS.COMPETENCES, JSON.stringify(savedComps));
      });
    });
  });
}

// ==========================================================================
// 13. PDF-Druck-Export & Portfolio
// ==========================================================================

function initPrintHandlers() {
  const printBtn = document.getElementById('printBtn');
  const genPortfolioBtn = document.getElementById('btnGeneratePortfolio');

  const triggerPrint = () => {
    const nameInput = document.getElementById('studentNameInput');
    const courseInput = document.getElementById('studentCourseInput');
    const printName = document.getElementById('printName');
    const printCourse = document.getElementById('printCourse');
    const printDate = document.getElementById('printDate');

    if (printName) printName.textContent = (nameInput && nameInput.value) || '(Kein Name eingegeben)';
    if (printCourse) printCourse.textContent = (courseInput && courseInput.value) || '(Kein Kurs eingegeben)';
    if (printDate) printDate.textContent = new Date().toLocaleDateString('de-DE');

    window.print();
  };

  if (printBtn) printBtn.addEventListener('click', triggerPrint);
  if (genPortfolioBtn) genPortfolioBtn.addEventListener('click', triggerPrint);
}
