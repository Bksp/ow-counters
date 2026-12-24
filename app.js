const enemigos = new Set();
const equipo = new Set();
let marcando = enemigos;
let miRol = ""; // vacío = en equipo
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

const rolDe = h => Object.keys(HEROES).find(rol => HEROES[rol].includes(h));
const countersDe = h => COUNTERS[h] || [];
// Suma a cuántos enemigos countera y resta cuántos lo counterean
const puntaje = h =>
  [...enemigos].filter(e => countersDe(e).includes(h)).length -
  countersDe(h).filter(c => enemigos.has(c)).length;
const ordenar = lista => [...lista].sort((a, b) =>
  puntaje(b) - puntaje(a) || equipo.has(b) - equipo.has(a));
const conPuntos = h => `${h} (${puntaje(h) > 0 ? "+" : ""}${puntaje(h)})`;

// Envuelve cada sección de consejos en un recuadro
const caja = (titulo, contenido) =>
  `<div class="caja"><h2>${titulo}</h2>${contenido}</div>`;

for (const boton of document.querySelectorAll("[data-rol]")) {
  boton.addEventListener("click", () => {
    miRol = boton.dataset.rol;
    if (miRol) marcando = enemigos;
    actualizar();
  });
}

zonaHeroes.addEventListener("click", e => {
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

// Muestra los marcados; al hacer clic en uno, se quita
const elegidos = document.querySelector("#elegidos");
const buscar = document.querySelector("#buscar");

function pintarElegidos() {
  const fila = (titulo, lista, grupo) =>
    `<p>${titulo}: ${[...lista].map((h) => `<button data-quitar="${h}" data-grupo="${grupo}">${h} ✕</button>`).join(" ") || "nadie todavía"}</p>`;
  elegidos.innerHTML =
    fila("Rivales", enemigos, "enemigos") +
    (miRol ? "" : fila("Tu equipo", equipo, "equipo"));
}

elegidos.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-quitar]");
  if (!boton) return;
  (boton.dataset.grupo === "equipo" ? equipo : enemigos).delete(boton.dataset.quitar);
  actualizar();
});

// Buscador: filtra mientras escribes y con Enter marca el primero
function filtrar() {
  const texto = archivo(buscar.value);
  for (const boton of zonaHeroes.querySelectorAll("button")) {
    boton.hidden = !archivo(boton.dataset.heroe).includes(texto);
  }
}
buscar.addEventListener("input", filtrar);
buscar.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !buscar.value.trim()) return;
  zonaHeroes.querySelector("button:not([hidden])")?.click();
  buscar.value = "";
  filtrar();
});

function actualizar() {
  pintarElegidos();
  for (const boton of document.querySelectorAll("[data-rol]")) {
    boton.classList.toggle("activo", boton.dataset.rol === miRol);
  }
  document.querySelector('[data-modo="equipo"]').hidden = miRol !== "";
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
    resultado.innerHTML = equipo.size ? "<p>Ahora marca al equipo enemigo.</p>" : "";
    return;
  }

  // Jugando solo: únicamente héroes de tu rol
  if (miRol) {
    let individual = "";
    for (const enemigo of enemigos) {
      const lista = countersDe(enemigo).filter((h) => rolDe(h) === miRol);
      individual += `<p><b>${enemigo}:</b> ${lista.join(", ") || "nadie de tu rol"}</p>`;
    }
    const mejores = ordenar(HEROES[miRol]).slice(0, 3);
    resultado.innerHTML =
      caja("Contra cada enemigo", individual) +
      caja("Tus mejores picks", `<p>${mejores.map(conPuntos).join(", ")}</p>`);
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
      amenazas.length ? `lo counterea ${amenazas.join(", ")}.` : "sin counters al frente."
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
