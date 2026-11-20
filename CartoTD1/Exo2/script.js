class Leaflet {
    /**
     * Initialise la classe Leaflet.
     * @param {string} elementId L'identifiant de l'élément HTML de la carte
     * @param {number[]} [coords=[51.505, -0.159]] Coordonnées par défaut [lat, lon]
     * @param {number} [zoom=15] Niveau de zoom initial
     */
    constructor(elementId, coords = [51.505, -0.159], zoom = 15) {
        this.elementId = elementId;
        this.coords = coords;
        this.zoom = zoom;
        this.accuracy = null;
        this.map = null;
        this.niceCoords = [43.7102, 7.2620];
        this.marseilleCoords = [43.2965, 5.3698];
    }

    /**
     * Affiche la carte Leaflet
     */
    displayMap() {
        this.map = L.map(this.elementId).setView(this.coords, this.zoom);

        const apiKey = 'eed6a6b4-d171-43e4-8215-e5f8490b4245';

        L.tileLayer(`https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}{r}.png?api_key=${apiKey}`, {
            attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(this.map);
    }

    /**
     * Récupère la position exacte (latitude, longitude) et la précision estimée
     * @returns {Promise<void>}
     */
    getPosition() {
        return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude, accuracy } = position.coords;
                    this.coords = [latitude, longitude];
                    this.accuracy = accuracy;
                    this.map.setView(this.coords, this.zoom);
                    resolve();
                },
                () => resolve()
            );
        });
    }

    /**
     * Dessine un cercle autour de la position représentant la précision estimée (en mètres)
     */
    drawAccuracyCircle() {
        if (this.accuracy == null) return;

        L.circle(this.coords, {
            radius: this.accuracy,
            color: '#0d6efd',
            fillColor: '#0d6efd',
            fillOpacity: 0.2
        }).addTo(this.map);
    }

    /**
     * Affiche un marker via des coordonnées
     * @param {number[]} coords les Coordonnées (latitude, longitude) de la position où l'on souhaite placer notre marqueur
     * @returns {L.Marker}
     */
    addMarker(coords = this.coords) {
        return new L.Marker(coords).addTo(this.map);
    }

    /**
     * Trace le triangle des Bermudes en rouge
     */
    drawBermudaTriangle() {
        const bermudaTriangle = [
            [25.7617, -80.1918],
            [18.2208, -66.5901],
            [32.3078, -64.7505]
        ];

        L.polygon(bermudaTriangle, {
            color: 'red',
            fillColor: 'red',
            fillOpacity: 0.3
        }).addTo(this.map);
    }

    /**
     * Trace un segment entre Marseille et Nice et affiche la distance entre Marseille et notre position
     */
    drawMarseilleSegmentAndDistance() {
        // Segment entre Marseille et Nice
        L.polyline([this.marseilleCoords, this.niceCoords], {
            color: 'blue'
        }).addTo(this.map);

        // Distance en km entre Marseille et la position actuelle
        const distanceKm = (L.latLng(this.marseilleCoords).distanceTo(this.coords) / 1000).toFixed(2);

        // Marqueur Marseille avec popup
        this.addMarker(this.marseilleCoords)
            .bindPopup(`Marseille — Position : ${distanceKm} km`)
            .openPopup();
    }

    /**
     * Affiche tous les éléments demandés
     */
    async render() {
        this.displayMap();
        await this.getPosition();
        this.addMarker();
        this.addMarker(this.niceCoords)
        this.drawAccuracyCircle();
        this.drawBermudaTriangle();
        this.drawMarseilleSegmentAndDistance();
    }
}

const carte = new Leaflet('map');
carte.render();