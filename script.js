// -------------------------------------------------------------
// 1. WEB AUDIO SYNTHESIZER (Generates Sci-Fi Click Audio)
// -------------------------------------------------------------
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSciFiSound(freq = 800, type = 'sine', duration = 0.08) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Attach click audio sound to interactive elements
document.addEventListener('click', (e) => {
  if(e.target.classList.contains('dock-item') || e.target.classList.contains('color-btn') || e.target.tagName === 'INPUT') {
    playSciFiSound(1200, 'triangle', 0.1);
  }
});

// -------------------------------------------------------------
// 2. THREE.JS SPATIAL 3D SCENE SETUP
// -------------------------------------------------------------
const container = document.getElementById('webgl-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03060d, 0.025);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

// Main 3D Core Group
const coreGroup = new THREE.Group();
scene.add(coreGroup);

// Outer Cyber Ring
const ringGeo = new THREE.TorusGeometry(3.2, 0.04, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
coreGroup.add(ringMesh);

// Inner Metallic Futuristic Icosahedron
const coreGeo = new THREE.IcosahedronGeometry(1.8, 2);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0x051d38,
  roughness: 0.2,
  metalness: 0.9,
  flatShading: true
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
coreGroup.add(coreMesh);

// Wireframe Glow Overlay
const wireGeo = new THREE.IcosahedronGeometry(1.85, 2);
const wireMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.4 });
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
coreGroup.add(wireMesh);

// Particle Stars System
const particleCount = 2000;
const particleGeo = new THREE.BufferGeometry();
const posArr = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i++) {
  posArr[i] = (Math.random() - 0.5) * 80;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
const particleMat = new THREE.PointsMaterial({ size: 0.06, color: 0x00f0ff, transparent: true, opacity: 0.8 });
const particleSystem = new THREE.Points(particleGeo, particleMat);
scene.add(particleSystem);

// Lighting
const dirLight1 = new THREE.DirectionalLight(0x00f0ff, 2);
dirLight1.position.set(5, 10, 7);
scene.add(dirLight1);

const dirLight2 = new THREE.DirectionalLight(0xff0055, 1.5);
dirLight2.position.set(-5, -5, -5);
scene.add(dirLight2);

const ambientLight = new THREE.AmbientLight(0x051020, 1.5);
scene.add(ambientLight);

// -------------------------------------------------------------
// 3. INTERACTIVE COMMAND TERMINAL LOGIC
// -------------------------------------------------------------
const termInput = document.getElementById('termInput');
const termOutput = document.getElementById('terminalOutput');

termInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const cmd = termInput.value.trim().toLowerCase();
    appendTerminalLine(`> ${cmd}`);
    
    if (cmd === 'help') {
      appendTerminalLine('Available Commands: [status, color, clear, about, devpost]');
    } else if (cmd === 'status') {
      appendTerminalLine('NEXUS Core: Running WebGL 60FPS. All Subsystems Nominal.');
    } else if (cmd === 'color') {
      changeCoreColor(0xff0055);
      appendTerminalLine('Core Plasma Color set to CYBER RED.');
    } else if (cmd === 'about') {
      appendTerminalLine('NEXUS OS 3D - Built for 3D Websites Hackathon 2026.');
    } else if (cmd === 'devpost') {
      appendTerminalLine('Submitting to Judges... Status: WINNER READY!');
    } else if (cmd === 'clear') {
      termOutput.innerHTML = '';
    } else if (cmd !== '') {
      appendTerminalLine(`Unknown command '${cmd}'. Type 'help'.`);
    }
    
    termInput.value = '';
    termOutput.scrollTop = termOutput.scrollHeight;
    playSciFiSound(900, 'square', 0.05);
  }
});

function appendTerminalLine(text) {
  const line = document.createElement('div');
  line.innerText = text;
  termOutput.appendChild(line);
}

// -------------------------------------------------------------
// 4. INTERACTIVE FUNCTIONS & CAMERA NAVIGATION
// -------------------------------------------------------------
window.changeCoreColor = function(hex) {
  wireMat.color.setHex(hex);
  ringMat.color.setHex(hex);
  dirLight1.color.setHex(hex);
  particleMat.color.setHex(hex);
};

window.toggleWireframe = function() {
  wireMat.wireframe = !wireMat.wireframe;
  coreMat.wireframe = !coreMat.wireframe;
};

const navTargets = {
  overview: { pos: { x: 0, y: 2, z: 12 }, rot: { x: 0, y: 0 } },
  data: { pos: { x: -3.5, y: 0.5, z: 6.5 }, rot: { x: 0.2, y: 0.5 } },
  security: { pos: { x: 3.5, y: -1, z: 7 }, rot: { x: -0.3, y: -0.4 } }
};

window.navigatePerspective = function(viewKey, btn) {
  document.querySelectorAll('.dock-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const target = navTargets[viewKey];

  // GSAP Smooth Flying Camera Transition
  gsap.to(camera.position, {
    x: target.pos.x,
    y: target.pos.y,
    z: target.pos.z,
    duration: 2,
    ease: "power3.inOut"
  });
};

// Mouse Interaction Parallax
let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX - window.innerWidth / 2) * 0.0004;
  mouseY = (e.clientY - window.innerHeight / 2) * 0.0004;
});

// Hide Loader
setTimeout(() => {
  document.getElementById('loader').style.opacity = '0';
  setTimeout(() => document.getElementById('loader').style.display = 'none', 500);
}, 1000);

// -------------------------------------------------------------
// 5. RENDER LOOP
// -------------------------------------------------------------
function animate() {
  requestAnimationFrame(animate);

  // Core Rotations
  coreGroup.rotation.y += 0.005;
  ringMesh.rotation.x += 0.003;
  wireMesh.rotation.y -= 0.002;
  particleSystem.rotation.y += 0.0002;

  // Subtle Smooth Mouse Lag
  coreGroup.rotation.x += (mouseY - coreGroup.rotation.x) * 0.05;
  coreGroup.rotation.y += (mouseX - coreGroup.rotation.y) * 0.05;

  renderer.render(scene, camera);
}
animate();

// Window Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});