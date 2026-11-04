function displayPosition(lat, lon, date) {
    const div = document.createElement('div');
    div.innerHTML = `Latitude : ${lat} | Longitude : ${lon} | Date : ${date}`;
    document.body.appendChild(div);
}

function getPosition() {
    navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const timestamps = position.timestamp;
        const d = new Date(timestamps);
        const date = d.toLocaleString();
        console.log(`Latitude : ${latitude}, Longitude : ${longitude} Date: ${date}`);
        displayPosition(latitude, longitude, date);
    });
}


getPosition();