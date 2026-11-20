document.head.innerHTML += '<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">';

const title = document.body.dataset.title || "Exercice";
const back = document.body.dataset.back || "../../index.html";
const width = document.body.dataset.width || "600px";
const oldContent = [...document.body.children];

document.body.className = "bg-light d-flex flex-column min-vh-100";
document.body.innerHTML = `
  <header class="bg-white border-bottom py-2 mb-4">
    <div class="container" style="max-width:${width}">
      <a href="${back}" class="btn btn-sm btn-outline-secondary">← Retour</a>
    </div>
  </header>
  <main class="container flex-grow-1" style="max-width:${width}">
    <div class="card shadow-sm"><div class="card-body">
      <h1 class="h4 mb-3">${title}</h1>
      <div id="app"></div>
    </div></div>
  </main>
  <footer class="bg-white border-top py-2 mt-4 text-center text-muted small">
    R506 — Sensibilisation à la programmation multimédia
  </footer>
`;

const app = document.getElementById("app");
oldContent.forEach((el) => {
  if (el.tagName !== "SCRIPT") app.appendChild(el);
});