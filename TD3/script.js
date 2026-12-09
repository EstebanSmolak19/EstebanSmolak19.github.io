import * as THREE from 'three';

/**
 * Application Three.js affichant un globe terrestre interactif orienté vers
 * la position de l'utilisateur (GPS ou repli sur Biot), avec marqueurs de pays.
 */
class SceneApp {
  /**
   * Initialise la scène, la caméra, le rendu, les lumières et les marqueurs.
   *
   * @param {string} [containerId='app'] - Identifiant du conteneur DOM recevant le canvas.
   */
  constructor(containerId = 'app') {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      throw new Error(`Le conteneur #${containerId} est introuvable.`);
    }

    /** Rayon de la sphère terrestre en unités Three.js. */
    this.radius = 1;

    /** Position de secours (Biot, France) si la géolocalisation est refusée ou indisponible. */
    this.defaultLocation = { lat: 43.6281, lon: 7.0992 };

    /** Référence de l'épingle 3D représentant l'utilisateur. */
    this.userPin = null;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b0c10');

    this.camera = this.createCamera();
    this.renderer = this.createRenderer();
    this.createLights();

    // Regroupe la Terre et les marqueurs pour les faire tourner ensemble.
    this.globeGroup = new THREE.Group();
    this.earth = this.createEarth();
    this.globeGroup.add(this.earth);
    this.scene.add(this.globeGroup);

    // Placement initial sur Biot, puis mise à jour dès que la position GPS arrive.
    this.placeUserPin(this.defaultLocation.lat, this.defaultLocation.lon);
    this.addUserLocationMarker();
    this.addCountriesMarkers(['FR', 'JP', 'BR', 'US', 'ZA']);

    window.addEventListener('resize', this.onResize);
  }

  /**
   * Crée et positionne la caméra perspective face au centre de la scène.
   *
   * @returns {THREE.PerspectiveCamera}
   */
  createCamera() {
    const { width, height } = this.getContainerSize();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);

    camera.position.set(0, 0.8, 3.2);
    camera.lookAt(0, 0, 0);
    return camera;
  }

  /**
   * Crée le moteur de rendu WebGL et l'attache au conteneur.
   *
   * @returns {THREE.WebGLRenderer}
   */
  createRenderer() {
    const { width, height } = this.getContainerSize();
    const renderer = new THREE.WebGLRenderer({ antialias: true });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    this.container.appendChild(renderer.domElement);
    return renderer;
  }

  /**
   * Ajoute une lumière ambiante et une lumière directionnelle à la scène.
   */
  createLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);

    directionalLight.position.set(4, 3, 5);
    this.scene.add(ambientLight, directionalLight);
  }

  /**
   * Crée la sphère terrestre texturée et recalée sur l'axe Y si nécessaire.
   *
   * @returns {THREE.Mesh}
   */
  createEarth() {
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load(
      './img/earth.jpg',
      () => this.render(),
      undefined,
      (error) => console.error('Impossible de charger ./img/earth.jpg :', error)
    );
    earthTexture.colorSpace = THREE.SRGBColorSpace;

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(this.radius, 64, 64),
      new THREE.MeshStandardMaterial({
        map: earthTexture,
        roughness: 0.7,
        metalness: 0.05,
      })
    );

    // À ajuster (-Math.PI / 2, Math.PI / 2, Math.PI) selon l'alignement de earth.jpg.
    mesh.rotation.y = -Math.PI / 2;
    return mesh;
  }

  /**
   * Convertit des coordonnées géographiques (degrés) en coordonnées 3D Three.js.
   *
   * @param {number} lat - Latitude (-90 à 90).
   * @param {number} lon - Longitude (-180 à 180).
   * @param {number} [radius=this.radius] - Distance au centre de la sphère.
   * @returns {THREE.Vector3}
   */
  latLonToVector3(lat, lon, radius = this.radius) {
    const phi = THREE.MathUtils.degToRad(90 - lat);
    const theta = THREE.MathUtils.degToRad(lon);

    return new THREE.Vector3(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta)
    );
  }

  /**
   * Fait pivoter le globe pour placer les coordonnées (lat, lon) face à la caméra.
   *
   * @param {number} lat - Latitude cible.
   * @param {number} lon - Longitude cible.
   */
  focusGlobeOnLocation(lat, lon) {
    const surfaceDir = this.latLonToVector3(lat, lon).normalize();
    const cameraDir = this.camera.position.clone().normalize();

    this.globeGroup.quaternion.setFromUnitVectors(surfaceDir, cameraDir).normalize();
    this.render();
  }

  /**
   * Crée un marqueur surélevé au-dessus de la Terre (sphère colorée ou drapeau).
   *
   * @param {number} lat - Latitude du marqueur.
   * @param {number} lon - Longitude du marqueur.
   * @param {object} [options] - Options d'apparence.
   * @param {number} [options.color=0xff3b30] - Couleur si aucun drapeau n'est fourni.
   * @param {string|null} [options.flagUrl=null] - URL de l'image du drapeau.
   * @param {number} [options.size=0.05] - Taille de référence du marqueur.
   * @returns {THREE.Mesh}
   */
  createMarker(lat, lon, { color = 0xff3b30, flagUrl = null, size = 0.05 } = {}) {
    const surfacePos = this.latLonToVector3(lat, lon, this.radius);
    const markerPos = this.latLonToVector3(lat, lon, this.radius + size * 0.6);

    const geometry = flagUrl
      ? new THREE.BoxGeometry(size * 1.6, size, size * 0.4)
      : new THREE.SphereGeometry(size, 16, 16);

    const materialOptions = { color };

    if (flagUrl) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');

      const flagTexture = loader.load(flagUrl, () => this.render());
      flagTexture.colorSpace = THREE.SRGBColorSpace;
      materialOptions.map = flagTexture;
      materialOptions.color = 0xffffff;
    }

    const marker = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial(materialOptions));
    marker.position.copy(markerPos);
    marker.lookAt(surfacePos.clone().multiplyScalar(2));
    return marker;
  }

  /**
   * Crée l'épingle bleue représentant la position de l'utilisateur.
   *
   * @param {number} lat - Latitude de l'utilisateur.
   * @param {number} lon - Longitude de l'utilisateur.
   * @returns {THREE.Group}
   */
  createUserPin(lat, lon) {
    const pinGroup = new THREE.Group();

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.3,
        emissive: 0x075985,
        emissiveIntensity: 0.35,
      })
    );
    head.position.y = 0.04;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
    );
    stem.position.y = 0.02;

    pinGroup.add(head, stem);

    const surfacePos = this.latLonToVector3(lat, lon);
    pinGroup.position.copy(surfacePos);
    pinGroup.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      surfacePos.clone().normalize()
    );

    return pinGroup;
  }

  /**
   * Libère proprement la géométrie et les matériaux d'un objet 3D.
   *
   * @param {THREE.Object3D} object3D - Objet à nettoyer.
   */
  disposeObject(object3D) {
    object3D.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry.dispose();

      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((mat) => mat.dispose());
    });
  }

  /**
   * Met à jour l'épingle utilisateur aux coordonnées données et recentre le globe.
   *
   * @param {number} lat - Latitude.
   * @param {number} lon - Longitude.
   */
  placeUserPin(lat, lon) {
    if (this.userPin) {
      this.globeGroup.remove(this.userPin);
      this.disposeObject(this.userPin);
    }

    this.userPin = this.createUserPin(lat, lon);
    this.globeGroup.add(this.userPin);
    this.focusGlobeOnLocation(lat, lon);
  }

  /**
   * Demande la position GPS du navigateur, avec repli automatique sur Biot.
   */
  addUserLocationMarker() {
    const { lat, lon } = this.defaultLocation;

    if (!('geolocation' in navigator)) {
      console.warn('Géolocalisation indisponible : position de secours (Biot) utilisée.');
      this.placeUserPin(lat, lon);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.placeUserPin(coords.latitude, coords.longitude);
      },
      (error) => {
        console.warn('Géolocalisation refusée ou en erreur, repli sur Biot :', error.message);
        this.placeUserPin(lat, lon);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  /**
   * Récupère les infos d'une liste de pays via REST Countries et ajoute leurs marqueurs.
   *
   * @async
   * @param {string[]} codes - Codes pays ISO alpha-2 (ex. : `['FR', 'JP']`).
   * @returns {Promise<void>}
   */
  async addCountriesMarkers(codes) {
    if (!Array.isArray(codes) || codes.length === 0) return;

    try {
      const url = `https://restcountries.com/v3.1/alpha/${codes.join(',').toLowerCase()}?fields=name,cca2,latlng,flags`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Erreur API REST Countries : ${response.status}`);
      }

      const countries = await response.json();

      for (const country of countries) {
        if (!Array.isArray(country.latlng) || country.latlng.length < 2) continue;

        const [lat, lon] = country.latlng;
        const flagUrl = country.flags?.png || country.flags?.svg || null;

        this.globeGroup.add(this.createMarker(lat, lon, { flagUrl, size: 0.05 }));
      }

      this.render();
    } catch (error) {
      console.error('Erreur lors du chargement des marqueurs pays :', error);
    }
  }

  /**
   * Retourne les dimensions non nulles du conteneur DOM.
   *
   * @returns {{ width: number, height: number }}
   */
  getContainerSize() {
    return {
      width: Math.max(this.container.clientWidth, 1),
      height: Math.max(this.container.clientHeight, 1),
    };
  }

  /**
   * Recalcule le ratio de la caméra et la taille du renderer lors d'un redimensionnement.
   */
  onResize = () => {
    const { width, height } = this.getContainerSize();

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.render();
  };

  /**
   * Rend une image de la scène courante.
   */
  render() {
    this.renderer.render(this.scene, this.camera);
  }
}

const app = new SceneApp('app');