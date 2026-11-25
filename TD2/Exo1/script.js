import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class SceneApp {
  /**
   * Initialise la scène Three.js dans le conteneur cible.
   * @param {string} containerId L'identifiant de l'élément HTML accueillant la scène
   */
  constructor(containerId = 'app') {
    this.container = document.getElementById(containerId);
    this.clock = new THREE.Clock();
    this.model = null;
    this.scene = new THREE.Scene();
    this.scene.background = this.createGradientBackground('#1e222d', '#0b0c10');

    this.camera1 = this.createCamera();
    this.camera2 = this.createSecondCamera();

    this.activeCamera = this.camera1;
    this.renderer = this.createRenderer();
    this.createLights();
    this.bindCameraButtons();

    this.cube = this.createCube();
    this.sphere = this.createSphere();
    this.scene.add(this.cube, this.sphere);
    this.loadModel('./models/pizza.glb');
    this.renderer.setAnimationLoop(() => this.animate());
  }

  /**
   * Crée un fond dégradé vertical
   * @param {string} topColor Couleur en haut
   * @param {string} bottomColor Couleur en bas
   * @returns {THREE.CanvasTexture}
   */
  createGradientBackground(topColor, bottomColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /**
   * Ajoute plusieurs lumières pour sculpter la pizza et les objets.
   */
  createLights() {
    const hemiLight = new THREE.HemisphereLight(0xfff4e0, 0x2b3348, 1.3);

    // Lumière principale
    const keyLight = new THREE.DirectionalLight(0xffe6b8, 3.2);
    keyLight.position.set(4, 6, 5);

    // Lumière de rim / contre-jour
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.8);
    rimLight.position.set(-5, 3, -4);

    // PointLight proche de la pizza pour des reflets
    this.pizzaLight = new THREE.PointLight(0xffb703, 5, 12, 1.5);
    this.pizzaLight.position.set(0, 2.5, 2.5);

    this.scene.add(hemiLight, keyLight, rimLight, this.pizzaLight);
  }

  /**
   * Crée et positionne la caméra perspective principale.
   * @returns {THREE.PerspectiveCamera}
   */
  createCamera() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;
    return camera;
  }

  /**
   * Crée une deuxième caméra avec un angle latéral / contre-plongée marqué.
   * @returns {THREE.PerspectiveCamera}
   */
  createSecondCamera() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 1000);
    camera.position.set(-4.5, -1.2, 2.2);
    camera.lookAt(0, 0.2, 0);
    return camera;
  }

  /**
   * Relie les boutons HTML CAM1 et CAM2 au changement de caméra.
   */
  bindCameraButtons() {
    const btn1 = document.getElementById('btn-cam1');
    const btn2 = document.getElementById('btn-cam2');

    if (btn1) {
      btn1.addEventListener('click', () => {
        this.activeCamera = this.camera1;
        btn1.className = 'btn btn-sm btn-light';
        if (btn2) btn2.className = 'btn btn-sm btn-outline-light';
      });
    }

    if (btn2) {
      btn2.addEventListener('click', () => {
        this.activeCamera = this.camera2;
        btn2.className = 'btn btn-sm btn-light';
        if (btn1) btn1.className = 'btn btn-sm btn-outline-light';
      });
    }
  }

  /**
   * Crée le moteur de rendu WebGL et l'ajoute au conteneur. (fonction par IA)
   * @returns {THREE.WebGLRenderer}
   */
  createRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    this.container.appendChild(renderer.domElement);
    return renderer;
  }

  /**
   * Crée un cube positionné à gauche de la scène.
   * @returns {THREE.Mesh}
   */
  createCube() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshNormalMaterial();
    const cube = new THREE.Mesh(geometry, material);
    cube.position.x = -2.2;
    return cube;
  }

  /**
   * Crée une sphère éclairée positionnée à droite de la scène.
   * @returns {THREE.Mesh}
   */
  createSphere() {
    const geometry = new THREE.SphereGeometry(0.8, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.2,
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.x = 2.2;
    return sphere;
  }

  /**
   * Charge un modèle 3D au format .glb / .gltf et l'ajoute au centre de la scène.
   * @param {string} url Chemin vers le fichier du modèle 3D
   */
  loadModel(url) {
    const loader = new GLTFLoader();

    loader.load(
      url,
      (gltf) => {
        this.model = gltf.scene;
        this.model.scale.setScalar(4.5);
        this.model.position.set(0, 0, 0);
        this.model.rotation.x = 0.65;
        this.scene.add(this.model);
      },
      undefined,
      (error) => {
        console.error('Erreur lors du chargement du modèle 3D :', error);
      }
    );
  }

  /**
   * Met à jour les animations des objets et rend la scène à chaque frame.
   */
  animate() {
    const elapsed = this.clock.getElapsedTime();

    this.cube.rotation.x += 0.01;
    this.cube.rotation.y += 0.01;

    this.sphere.rotation.x += 0.01;
    this.sphere.rotation.y += 0.01;

    if (this.model) {
      this.model.rotation.y += 0.015;
      // Légère variation d'inclinaison pour bien exposer les ingrédients
      this.model.rotation.x = 0.65 + Math.sin(elapsed * 1.5) * 0.2;
      this.model.position.y = Math.sin(elapsed * 2) * 0.2;
    }

    if (this.pizzaLight) {
      this.pizzaLight.position.x = Math.cos(elapsed * 1.2) * 2.5;
      this.pizzaLight.position.z = 2 + Math.sin(elapsed * 1.2) * 1.5;
    }

    this.renderer.render(this.scene, this.activeCamera);
  }
}

new SceneApp('app');