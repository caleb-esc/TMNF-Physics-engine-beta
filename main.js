import * as THREE from 'three';
import * as CANNON from 'cannon-es';


// --- THREE.js Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

camera.position.set(0, 5, 10);
camera.lookAt(0, 0, 0);

// Add light
const ambientLight = new THREE.AmbientLight(0x404040); // soft white light
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// --- Cannon.js Setup ---
const world = new CANNON.World();
world.gravity.set(0, -9.82, 0); // Standard Earth gravity

// Create a ground plane
const groundBody = new CANNON.Body({
    mass: 0, // mass == 0 makes the body static
    shape: new CANNON.Plane(),
});
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0); // Rotate the plane to face up
world.addBody(groundBody);

// Create a visible ground mesh
const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0xaaaaaa })
);
groundMesh.rotation.x = -Math.PI / 2;
scene.add(groundMesh);

// Create a sphere
const radius = 1;
const sphereBody = new CANNON.Body({
    mass: 5,
    position: new CANNON.Vec3(0, 10, 0),
    shape: new CANNON.Sphere(radius),
});
world.addBody(sphereBody);

// Create a visible sphere mesh
const sphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius),
    new THREE.MeshStandardMaterial({ color: 0xff0000 })
);
scene.add(sphereMesh);


// --- Game Loop ---
const fixedTimeStep = 1.0 / 60.0; // seconds
function animate() {
    requestAnimationFrame(animate);

    // Update physics world
    world.step(fixedTimeStep);

    // Sync Three.js objects with Cannon.js bodies
    sphereMesh.position.copy(sphereBody.position);
    sphereMesh.quaternion.copy(sphereBody.quaternion);

    renderer.render(scene, camera);
}

animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
