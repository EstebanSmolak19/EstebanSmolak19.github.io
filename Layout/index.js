document.head.insertAdjacentHTML(
  "beforeend",
  `
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  `
);

const title = document.body.dataset.title || "Exercice";
const back = document.body.dataset.back || "../../index.html";
const width = document.body.dataset.width || "94vw";
const height = document.body.dataset.height || "78vh";
const oldContent = [...document.body.children];

document.body.className = "d-flex flex-column min-vh-100";
document.body.style.cssText = `
  margin: 0;
  background-color: #f4f3ef;
  color: #141413;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
`;

document.body.innerHTML = `
  <header style="background: #faf9f6; border-bottom: 1px solid #dcdad2;">
    <div class="mx-auto d-flex align-items-center justify-content-between py-2 px-2" style="width: ${width}; min-height: 52px;">
      <a
        href="${back}"
        class="text-decoration-none d-inline-flex align-items-center gap-2 px-3 py-1"
        style="color: #141413; border: 1px solid #cfc9bc; background: #ffffff; font-size: 0.85rem; font-weight: 500; border-radius: 2px;"
      >
        <span>←</span>
        <span>Retour</span>
      </a>
      <h1 class="m-0 text-truncate" style="font-size: 1.05rem; font-weight: 600; letter-spacing: -0.015em; color: #141413;">
        ${title}
      </h1>
      <div style="width: 82px;" class="d-none d-sm-block"></div>
    </div>
  </header>

  <main class="flex-grow-1 d-flex align-items-center py-3">
    <div class="mx-auto" style="width: ${width}; background: #faf9f6; border: 1px solid #dcdad2; border-radius: 2px;">
      <div class="p-2 p-md-3">
        <div
          id="app"
          style="width: 100%; height: ${height}; min-height: 420px; padding: 1rem; position: relative; overflow: hidden; background: #ffffff; border-radius: 2px;"
        ></div>
      </div>
    </div>
  </main>

  <footer style="background: #faf9f6; border-top: 1px solid #dcdad2; color: #6e6b62; font-size: 0.8rem;">
    <div class="mx-auto py-2 px-2 text-center" style="width: ${width};">
      R506 — Sensibilisation à la programmation multimédia
    </div>
  </footer>
`;

const app = document.getElementById("app");
oldContent.forEach((el) => {
  if (el.tagName !== "SCRIPT") app.appendChild(el);
});