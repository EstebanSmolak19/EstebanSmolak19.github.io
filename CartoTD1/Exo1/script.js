function displayPosition(lat, lon, date) {
  const app = document.getElementById("app");
  app.innerHTML = `Latitude : ${lat} | Longitude : ${lon} | Date : ${date}`;
}

function getPosition() {
  navigator.geolocation.getCurrentPosition((position) => {
    const { latitude, longitude } = position.coords;
    const date = new Date(position.timestamp).toLocaleString();
    displayPosition(latitude, longitude, date);
  });
}

getPosition();