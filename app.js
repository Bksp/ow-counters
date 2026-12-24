const IDIOMAS = {
  es: {
    titulo: "¿Contra quién juegan?",
    paso1: "1. ¿Cómo juegas?",
    paso2: "2. Marca los héroes",
    enEquipo: "En equipo",
    soloComo: "Solo como:",
    rolTank: "Tank",
    rolDamage: "DPS",
    rolSupport: "Support",
    enemigos: "Enemigos <b>0</b>/5",
    equipo: "Mi equipo <b>0</b>/5",
    limpiar: "Limpiar",
    buscar: "Escribe un héroe y presiona Enter",
    hechoPor: "Hecho por",
    disclaimer:
      "Proyecto de fans sin fines de lucro, para aprender. No está afiliado ni respaldado por Blizzard Entertainment. Overwatch, sus personajes e imágenes son propiedad de Blizzard Entertainment. Counters orientativos, según Esports.gg (15 de diciembre de 2026).",
    rivales: "Rivales",
    tuEquipo: "Tu equipo",
    nadieTodavia: "nadie todavía",
    contraEnemigo: "Contra cada enemigo",
    equipoUnoPorUno: "Tu equipo, uno por uno",
    mejoresPicks: "Tus mejores picks",
    equipoRecomendado: "Equipo recomendado",
    marcaEnemigo: "Ahora marca al equipo enemigo.",
    counterea: "lo counterea",
    sinCounters: "sin counters al frente.",
    opciones: "Opciones:",
    puedeQuedarse: "Puede quedarse.",
    sinDatos: "sin datos",
    nadieRol: "nadie de tu rol",
  },
  en: {
    titulo: "Who are they playing against?",
    paso1: "1. How do you play?",
    paso2: "2. Mark heroes",
    enEquipo: "In team",
    soloComo: "Solo as:",
    rolTank: "Tank",
    rolDamage: "DPS",
    rolSupport: "Support",
    enemigos: "Enemies <b>0</b>/5",
    equipo: "My team <b>0</b>/5",
    limpiar: "Clear",
    buscar: "Type a hero and press Enter",
    hechoPor: "Made by",
    disclaimer:
      "Fan project, nonprofit, for learning. Not affiliated or endorsed by Blizzard Entertainment. Overwatch, its characters and images are property of Blizzard Entertainment. Counters based on Esports.gg (December 15, 2026).",
    rivales: "Rivals",
    tuEquipo: "Your team",
    nadieTodavia: "nobody yet",
    contraEnemigo: "Against each enemy",
    equipoUnoPorUno: "Your team, one by one",
    mejoresPicks: "Your best picks",
    equipoRecomendado: "Recommended team",
    marcaEnemigo: "Now mark the enemy team.",
    counterea: "is countered by",
    sinCounters: "no counters ahead.",
    opciones: "Options:",
    puedeQuedarse: "Can stay.",
    sinDatos: "no data",
    nadieRol: "none of your role",
  },
};

let idioma = "es";

const t = (clave) => IDIOMAS[idioma][clave] || clave;

const CUPOS = { Tank: 1, Damage: 2, Support: 2 };

const zonaHeroes = document.querySelector("#heroes");
const resultado = document.querySelector("#resultado");
const elegidos = document.querySelector("#elegidos");
const buscar = document.querySelector("#buscar");
const botonesRol = document.querySelectorAll("[data-rol]");
const botonesModo = document.querySelectorAll("[data-modo]");
const botonesIdioma = document.querySelectorAll("[data-lang]");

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
  [...enemigos]
    .filter((enemigo) => countersDe(enemigo).includes(heroe))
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

const botonHeroe = (heroe) =>
  `<button data-heroe="${heroe}" aria-pressed="false" title="${heroe}">
    <img src="img/${normalizar(heroe)}.png" alt="" onerror="this.remove()">
    <span>${heroe}</span>
  </button>`;

function aplicarIdioma() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18n);
  });
  buscar.placeholder = t("buscar");
}

function pintarHeroes() {
  zonaHeroes.innerHTML = Object.entries(HEROES)
    .map(
      ([rol, heroes]) =>
        `<h2>${t(rol.toLowerCase())}</h2><div class="grupo">${heroes
          .map(botonHeroe)
          .join("")}</div>`,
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

  botonesIdioma.forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.lang === idioma);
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
    return `<p>${t(titulo)}: ${botones || t("nadieTodavia")}</p>`;
  };

  elegidos.innerHTML =
    fila("rivales", "enemigos") +
    (miRol ? "" : fila("tuEquipo", "equipo"));
}

function consejosPorEnemigo() {
  const lineas = [...enemigos].map((enemigo) => {
    const counters = countersDe(enemigo).filter(
      (heroe) => !miRol || rolDe(heroe) === miRol,
    );
    const vacio = miRol ? t("nadieRol") : t("sinDatos");
    return linea(enemigo, counters.join(", ") || vacio);
  });
  return caja(t("contraEnemigo"), lineas.join(""));
}

function consejosDeEquipo() {
  if (!equipo.size) return "";

  const lineas = [...equipo].map((propio) => {
    const amenazas = amenazasDe(propio);
    const cambios = ordenar(HEROES[rolDe(propio)])
      .filter((h) => !equipo.has(h) && puntaje(h) > puntaje(propio))
      .slice(0, 3);
    const estado = amenazas.length
      ? `${t("counterea")} ${amenazas.join(", ")}.`
      : t("sinCounters");
    const sugerencia = cambios.length
      ? `${t("opciones")} ${cambios.map(conPuntaje).join(", ")}`
      : t("puedeQuedarse");
    return linea(conPuntaje(propio), `${estado} ${sugerencia}`);
  });
  return caja(t("equipoUnoPorUno"), lineas.join(""));
}

function mejoresPicks() {
  const picks = ordenar(HEROES[miRol]).slice(0, 3).map(conPuntaje);
  return caja(t("mejoresPicks"), `<p>${picks.join(", ")}</p>`);
}

function equipoRecomendado() {
  const lineas = Object.entries(CUPOS).map(([rol, cupo]) =>
    linea(
      t(rol.toLowerCase()),
      ordenar(HEROES[rol]).slice(0, cupo).map(conPuntaje).join(", "),
    ),
  );
  return caja(t("equipoRecomendado"), lineas.join(""));
}

function pintarResultado() {
  if (!enemigos.size) {
    resultado.innerHTML = equipo.size ? `<p>${t("marcaEnemigo")}</p>` : "";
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

botonesIdioma.forEach((boton) => {
  boton.addEventListener("click", () => {
    idioma = boton.dataset.lang;
    aplicarIdioma();
    pintarHeroes();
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

aplicarIdioma();
pintarHeroes();
actualizar();
