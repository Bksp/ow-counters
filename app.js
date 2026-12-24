const CUPOS = { Tank: 1, Damage: 2, Support: 2 };

const zonaHeroes = document.querySelector("#heroes");
const resultado = document.querySelector("#resultado");
const elegidos = document.querySelector("#elegidos");
const buscar = document.querySelector("#buscar");
const botonesRol = document.querySelectorAll("[data-rol]");
const botonesModo = document.querySelectorAll("[data-modo]");

const enemigos = new Set();
const equipo = new Set();
const listas = { enemigos, equipo };
let marcando = enemigos;
let miRol = "";

const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const rolDe = (heroe) =>
  Object.keys(HEROES).find((rol) => HEROES[rol].includes(heroe));

const countersDe = (heroe) => COUNTERS[heroe] || [];

const amenazasDe = (heroe) =>
  countersDe(heroe).filter((counter) => enemigos.has(counter));

const puntaje = (heroe) =>
  [...enemigos].filter((enemigo) => countersDe(enemigo).includes(heroe))
    .length - amenazasDe(heroe).length;

const ordenar = (heroes) =>
  [...heroes].sort(
    (a, b) => puntaje(b) - puntaje(a) || equipo.has(b) - equipo.has(a),
  );

const conPuntaje = (heroe) =>
  `${heroe} (${puntaje(heroe) > 0 ? "+" : ""}${puntaje(heroe)})`;

const linea = (titulo, texto) => `<p><b>${titulo}:</b> ${texto}</p>`;

const caja = (titulo, contenido) =>
  `<div class="caja"><h2>${titulo}</h2>${contenido}</div>`;

const botonHeroe = (heroe) => `
  <button data-heroe="${heroe}" aria-pressed="false" title="${heroe}">
    <img src="img/${normalizar(heroe)}.png" alt="" onerror="this.remove()">
    <span>${heroe}</span>
  </button>`;

function pintarHeroes() {
  zonaHeroes.innerHTML = Object.entries(HEROES)
    .map(
      ([rol, heroes]) =>
        `<h2>${rol}</h2><div class="grupo">${heroes.map(botonHeroe).join("")}</div>`,
    )
    .join("");
}

function pintarControles() {
  botonesRol.forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.rol === miRol);
  });

  botonesModo.forEach((boton) => {
    const lista = listas[boton.dataset.modo];
    boton.hidden = lista === equipo && miRol !== "";
    boton.classList.toggle("activo", lista === marcando);
    boton.querySelector("b").textContent = lista.size;
  });

  zonaHeroes.querySelectorAll("button").forEach((boton) => {
    const activo = marcando.has(boton.dataset.heroe);
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

function pintarElegidos() {
  const fila = (titulo, grupo) => {
    const botones = [...listas[grupo]]
      .map(
        (heroe) =>
          `<button data-quitar="${heroe}" data-grupo="${grupo}">${heroe} ✕</button>`,
      )
      .join(" ");
    return `<p>${titulo}: ${botones || "nadie todavía"}</p>`;
  };

  elegidos.innerHTML =
    fila("Rivales", "enemigos") + (miRol ? "" : fila("Tu equipo", "equipo"));
}

function consejosPorEnemigo() {
  const lineas = [...enemigos].map((enemigo) => {
    const counters = countersDe(enemigo).filter(
      (heroe) => !miRol || rolDe(heroe) === miRol,
    );
    const vacio = miRol ? "nadie de tu rol" : "sin datos";
    return linea(enemigo, counters.join(", ") || vacio);
  });
  return caja("Contra cada enemigo", lineas.join(""));
}

function consejosDeEquipo() {
  if (!equipo.size) return "";

  const lineas = [...equipo].map((propio) => {
    const amenazas = amenazasDe(propio);
    const cambios = ordenar(HEROES[rolDe(propio)])
      .filter((h) => !equipo.has(h) && puntaje(h) > puntaje(propio))
      .slice(0, 3);
    const estado = amenazas.length
      ? `lo counterea ${amenazas.join(", ")}.`
      : "sin counters al frente.";
    const sugerencia = cambios.length
      ? `Opciones: ${cambios.map(conPuntaje).join(", ")}`
      : "Puede quedarse.";
    return linea(conPuntaje(propio), `${estado} ${sugerencia}`);
  });
  return caja("Tu equipo, uno por uno", lineas.join(""));
}

function mejoresPicks() {
  const picks = ordenar(HEROES[miRol]).slice(0, 3).map(conPuntaje);
  return caja("Tus mejores picks", `<p>${picks.join(", ")}</p>`);
}

function equipoRecomendado() {
  const lineas = Object.entries(CUPOS).map(([rol, cupo]) =>
    linea(rol, ordenar(HEROES[rol]).slice(0, cupo).map(conPuntaje).join(", ")),
  );
  return caja("Equipo recomendado", lineas.join(""));
}

function pintarResultado() {
  if (!enemigos.size) {
    resultado.innerHTML = equipo.size
      ? "<p>Ahora marca al equipo enemigo.</p>"
      : "";
    return;
  }

  resultado.innerHTML =
    consejosPorEnemigo() +
    (miRol ? mejoresPicks() : consejosDeEquipo() + equipoRecomendado());
}

function actualizar() {
  pintarControles();
  pintarElegidos();
  pintarResultado();
}

function filtrarHeroes() {
  const texto = normalizar(buscar.value);
  zonaHeroes.querySelectorAll("button").forEach((boton) => {
    boton.hidden = !normalizar(boton.dataset.heroe).includes(texto);
  });
}

botonesRol.forEach((boton) => {
  boton.addEventListener("click", () => {
    miRol = boton.dataset.rol;
    if (miRol) marcando = enemigos;
    actualizar();
  });
});

botonesModo.forEach((boton) => {
  boton.addEventListener("click", () => {
    marcando = listas[boton.dataset.modo];
    actualizar();
  });
});

zonaHeroes.addEventListener("click", (evento) => {
  const heroe = evento.target.closest("button")?.dataset.heroe;
  if (!heroe) return;
  if (marcando.has(heroe)) {
    marcando.delete(heroe);
  } else {
    const rol = rolDe(heroe);
    const delMismoRol = [...marcando].filter((h) => rolDe(h) === rol);
    if (delMismoRol.length === CUPOS[rol]) marcando.delete(delMismoRol[0]);
    marcando.add(heroe);
  }
  actualizar();
});

elegidos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-quitar]");
  if (!boton) return;
  listas[boton.dataset.grupo].delete(boton.dataset.quitar);
  actualizar();
});

document.querySelector("#limpiar").addEventListener("click", () => {
  enemigos.clear();
  equipo.clear();
  actualizar();
});

buscar.addEventListener("input", filtrarHeroes);
buscar.addEventListener("keydown", (evento) => {
  if (evento.key !== "Enter" || !buscar.value.trim()) return;
  zonaHeroes.querySelector("button:not([hidden])")?.click();
  buscar.value = "";
  filtrarHeroes();
});

pintarHeroes();
actualizar();
