const enemigos = new Set();
// "Soldier: 76" -> "soldier-76", "Lúcio" -> "lucio"
const archivo = h => h.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-");
const zonaHeroes = document.querySelector("#heroes");
const resultado = document.querySelector("#resultado");

for (const [rol, lista] of Object.entries(HEROES)) {
  zonaHeroes.insertAdjacentHTML("beforeend", `<h2>${rol}</h2><div class="grupo">${
    lista.map(h => `<button data-heroe="${h}" aria-pressed="false" title="${h}"><img src="img/${archivo(h)}.png" alt="" onerror="this.remove()"><span>${h}</span></button>`).join("")
  }</div>`);
}

zonaHeroes.addEventListener("click", e => {
  const heroe = e.target.closest("button")?.dataset.heroe;
  if (!heroe) return;
  if (enemigos.has(heroe)) enemigos.delete(heroe);
  else if (enemigos.size < 5) enemigos.add(heroe);
  actualizar();
});

document.querySelector("#limpiar").addEventListener("click", () => {
  enemigos.clear();
  actualizar();
});

function actualizar() {
  for (const boton of zonaHeroes.querySelectorAll("button")) {
    const activo = enemigos.has(boton.dataset.heroe);
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  }
  if (!enemigos.size) { resultado.innerHTML = ""; return; }

  // Counter individual
  let html = "<h2>Uno por uno</h2>";
  const puntos = {};
  for (const enemigo of enemigos) {
    const lista = COUNTERS[enemigo] || [];
    html += `<p><b>${enemigo}:</b> ${lista.join(", ") || "sin datos todavía"}</p>`;
    for (const h of lista) puntos[h] = (puntos[h] || 0) + 1;
  }

  // Counter en equipo: gana el que countera a más enemigos
  html += "<h2>Contra el equipo</h2>";
  for (const [rol, lista] of Object.entries(HEROES)) {
    const mejores = lista.filter(h => puntos[h])
      .sort((a, b) => puntos[b] - puntos[a])
      .slice(0, 3)
      .map(h => `${h} (${puntos[h]})`);
    html += `<p><b>${rol}:</b> ${mejores.join(", ") || "sin sugerencia"}</p>`;
  }
  resultado.innerHTML = html;
}
