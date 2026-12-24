const enemigos = new Set();
const equipo = new Set();
let marcando = enemigos;
// "Soldier: 76" -> "soldier-76", "Lúcio" -> "lucio"
const archivo = (h) =>
  h
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
const zonaHeroes = document.querySelector("#heroes");
const resultado = document.querySelector("#resultado");

for (const [rol, lista] of Object.entries(HEROES)) {
  zonaHeroes.insertAdjacentHTML(
    "beforeend",
    `<h2>${rol}</h2><div class="grupo">${lista
      .map(
        (h) =>
          `<button data-heroe="${h}" aria-pressed="false" title="${h}"><img src="img/${archivo(h)}.png" alt="" onerror="this.remove()"><span>${h}</span></button>`,
      )
      .join("")}</div>`,
  );
}

const rolDe = (h) => Object.keys(HEROES).find((rol) => HEROES[rol].includes(h));
const countersDe = (h) => COUNTERS[h] || [];
// Suma a cuántos enemigos countera y resta cuántos lo counterean
const puntaje = (h) =>
  [...enemigos].filter((e) => countersDe(e).includes(h)).length -
  countersDe(h).filter((c) => enemigos.has(c)).length;
const ordenar = (lista) =>
  [...lista].sort(
    (a, b) => puntaje(b) - puntaje(a) || equipo.has(b) - equipo.has(a),
  );
const conPuntos = (h) => `${h} (${puntaje(h) > 0 ? "+" : ""}${puntaje(h)})`;
// Envuelve cada sección de consejos en un recuadro
const caja = (titulo, contenido) =>
  `<div class="caja"><h2>${titulo}</h2>${contenido}</div>`;

zonaHeroes.addEventListener("click", (e) => {
  const heroe = e.target.closest("button")?.dataset.heroe;
  if (!heroe) return;
  if (marcando.has(heroe)) marcando.delete(heroe);
  else if (marcando.size < 5) marcando.add(heroe);
  actualizar();
});

for (const boton of document.querySelectorAll("[data-modo]")) {
  boton.addEventListener("click", () => {
    marcando = boton.dataset.modo === "equipo" ? equipo : enemigos;
    actualizar();
  });
}

document.querySelector("#limpiar").addEventListener("click", () => {
  enemigos.clear();
  equipo.clear();
  actualizar();
});

function actualizar() {
  for (const boton of document.querySelectorAll("[data-modo]")) {
    const lista = boton.dataset.modo === "equipo" ? equipo : enemigos;
    boton.classList.toggle("activo", lista === marcando);
    boton.querySelector("b").textContent = lista.size;
  }
  for (const boton of zonaHeroes.querySelectorAll("button")) {
    const activo = marcando.has(boton.dataset.heroe);
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  }
  if (!enemigos.size) {
    resultado.innerHTML = equipo.size
      ? "<p>Ahora marca al equipo enemigo.</p>"
      : "";
    return;
  }

  let individual = "";
  for (const enemigo of enemigos) {
    individual += `<p><b>${enemigo}:</b> ${countersDe(enemigo).join(", ") || "sin datos"}</p>`;
  }

  let mios = "";
  for (const mio of equipo) {
    const amenazas = countersDe(mio).filter((c) => enemigos.has(c));
    const cambios = ordenar(HEROES[rolDe(mio)])
      .filter((h) => !equipo.has(h) && puntaje(h) > puntaje(mio))
      .slice(0, 3);
    mios += `<p><b>${conPuntos(mio)}:</b> ${
      amenazas.length
        ? `lo counterea ${amenazas.join(", ")}.`
        : "sin counters al frente."
    } ${cambios.length ? `Opciones: ${cambios.map(conPuntos).join(", ")}` : "Puede quedarse."}</p>`;
  }

  let recomendado = "";
  const cupos = { Tank: 1, Damage: 2, Support: 2 };
  for (const [rol, cantidad] of Object.entries(cupos)) {
    const elegidos = ordenar(HEROES[rol]).slice(0, cantidad);
    recomendado += `<p><b>${rol}:</b> ${elegidos.map(conPuntos).join(", ")}</p>`;
  }

  resultado.innerHTML =
    caja("Contra cada enemigo", individual) +
    (equipo.size ? caja("Tu equipo, uno por uno", mios) : "") +
    caja("Equipo recomendado", recomendado);
}

actualizar();
