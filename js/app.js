/*1. Selección de elementos del DOM */
const selectTamano = document.getElementById("select-tamano");
const selectFormato = document.getElementById("select-formato");
const btnGenerar = document.getElementById("btn-generar");
const btnGuardar = document.getElementById("btn-guardar");
const paletaGrid = document.getElementById("paleta-grid");
const contenedorGuardadas = document.getElementById("paletas-guardadas");
const mensajeVacio = document.getElementById("mensaje-vacio");
const toastElemento = document.getElementById("toast");

// 2. Estado de la aplicacion
const CLAVE_STORAGE = "colorfly_paletas_guardadas";
let paletaActual = [];
let paletasGuardadas = [];
let formatoActual = selectFormato.value; // "hex" o "hsl"
let temporizadorToast = null;

// 3. Funciones de generacion y conversion de color

/**
 * Genera un numero entero aleatorio entre min y max (incluidos)
 */
function numeroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Convierte valores HSL a formato hexadecimal (#RRGGBB)
 */
function hslAHex(h, s, l) {
  const sNorm = s / 100;
  const lNorm = l / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  function canalAHex(valor) {
    const entero = Math.round((valor + m) * 255);
    return entero.toString(16).padStart(2, "0").toUpperCase();
  }

  return "#" + canalAHex(r) + canalAHex(g) + canalAHex(b);
}

/**
 * Crea un objeto de color aleatorio con representacion en HSL y HEX
 * Se limita saturación (25-90%) y luminosidad (20-85%) para obtener
 * tonos más útiles en propuestas de branding
 */
function crearColorAleatorio() {
  const h = numeroAleatorio(0, 359);
  const s = numeroAleatorio(25, 90);
  const l = numeroAleatorio(20, 85);

  return {
    hex: hslAHex(h, s, l),
    hsl: `hsl(${h}, ${s}%, ${l}%)`,
    bloqueado: false
  };
}

// 4. Lógica de la paleta

/**
 * Genera una nueva paleta respetando los colores bloqueados
 */
function generarPaleta(mostrarFeedback = true) {
  const tamano = Number(selectTamano.value);
  let cantidadDesbloqueados = 0;
  const nuevaPaleta = [];

  for (let i = 0; i < tamano; i++) {
    const colorExistente = paletaActual[i];

    if (colorExistente && colorExistente.bloqueado) {
      nuevaPaleta.push(colorExistente);
    } else {
      nuevaPaleta.push(crearColorAleatorio());
      cantidadDesbloqueados++;
    }
  }

  paletaActual = nuevaPaleta;
  renderizarPaleta();

  if (mostrarFeedback) {
    if (cantidadDesbloqueados === 0) {
      mostrarToast("Todos los colores están bloqueados. Desbloquea alguno para generar nuevos.");
    } else {
      mostrarToast("Nueva paleta generada");
    }
  }
}

/**
 * Ajusta la cantidad de tarjetas cuando el usuario cambia el tamaño (6, 8 o 9).
 */
function cambiarTamanoPaleta() {
  const nuevoTamano = Number(selectTamano.value);

  if (nuevoTamano > paletaActual.length) {
    while (paletaActual.length < nuevoTamano) {
      paletaActual.push(crearColorAleatorio());
    }
  } else {
    paletaActual = paletaActual.slice(0, nuevoTamano);
  }

  renderizarPaleta();
  mostrarToast(`Paleta ajustada a ${nuevoTamano} colores`);
}

/**
 * Cambia el estado de bloqueo de un color según su posicion en la paleta y actualiza la visualizacion
 */
function alternarBloqueo(indice) {
  const color = paletaActual[indice];
  color.bloqueado = !color.bloqueado;
  renderizarPaleta();

  const estado = color.bloqueado ? "bloqueado" : "desbloqueado";
  mostrarToast(`Color ${color.hex} ${estado}`);
}

// 5. Renderizado en el DOM

function renderizarPaleta() {
  const tamano = paletaActual.length;

  // Actualizar columnas del grid segun cantidad de colores
  paletaGrid.className = `paleta-grid grid-${tamano}`;
  paletaGrid.innerHTML = "";

  paletaActual.forEach(function (color, indice) {
    const tarjeta = document.createElement("article");
    tarjeta.className = color.bloqueado ? "tarjeta-color bloqueada" : "tarjeta-color";

    // Boton de muestra de color (clic para copiar HEX)
    const btnMuestra = document.createElement("button");
    btnMuestra.type = "button";
    btnMuestra.className = "color-muestra";
    btnMuestra.style.backgroundColor = color.hex;
    btnMuestra.setAttribute("aria-label", `Copiar color ${color.hex} al portapapeles`);

    const textoHover = document.createElement("span");
    textoHover.className = "etiqueta-copiar";
    textoHover.textContent = "Copiar HEX";
    btnMuestra.appendChild(textoHover);

    btnMuestra.addEventListener("click", function () {
      copiarAlPortapapeles(color.hex);
    });

    // Pie de la tarjeta con códigos y boton de bloqueo
    const info = document.createElement("div");
    info.className = "color-info";

    const codigos = document.createElement("div");
    codigos.className = "color-codigos";

    const codigoPrincipal = document.createElement("span");
    codigoPrincipal.className = "codigo-principal";

    const codigoSecundario = document.createElement("span");
    codigoSecundario.className = "codigo-secundario";

    // Siempre se visualiza el código HEX (consigna obligatoria)
    if (formatoActual === "hex") {
      codigoPrincipal.textContent = color.hex;
      codigoSecundario.textContent = color.hsl;
    } else {
      codigoPrincipal.textContent = color.hsl;
      codigoSecundario.textContent = `HEX: ${color.hex}`;
    }

    codigos.appendChild(codigoPrincipal);
    codigos.appendChild(codigoSecundario);

    const btnBloquear = document.createElement("button");
    btnBloquear.type = "button";
    btnBloquear.className = "btn-bloquear";
    btnBloquear.setAttribute("aria-pressed", String(color.bloqueado));
    btnBloquear.textContent = color.bloqueado ? "Bloqueado" : "Bloquear";

    btnBloquear.addEventListener("click", function () {
      alternarBloqueo(indice);
    });

    info.appendChild(codigos);
    info.appendChild(btnBloquear);

    tarjeta.appendChild(btnMuestra);
    tarjeta.appendChild(info);
    paletaGrid.appendChild(tarjeta);
  });
}

// 6. Portapapeles y Microfeedback (Toast)

function copiarAlPortapapeles(codigoHex) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(codigoHex)
      .then(function () {
        mostrarToast(`Código ${codigoHex} copiado al portapapeles`);
      })
      .catch(function () {
        copiarConFallback(codigoHex);
      });
  } else {
    copiarConFallback(codigoHex);
  }
}

/**
 * Alternativa simple en caso de abrir el archivo localmente sin HTTPS.
 */
function copiarConFallback(texto) {
  const area = document.createElement("textarea");
  area.value = texto;
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
  mostrarToast(`Código ${texto} copiado al portapapeles`);
}

function mostrarToast(mensaje) {
  toastElemento.textContent = mensaje;
  toastElemento.classList.add("visible");

  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(function () {
    toastElemento.classList.remove("visible");
  }, 2400);
}

// 7. Persistencia en localStorage

function cargarGuardadasDeStorage() {
  try {
    const datos = localStorage.getItem(CLAVE_STORAGE);
    paletasGuardadas = datos ? JSON.parse(datos) : [];
  } catch (error) {
    console.error("No se pudieron leer las paletas guardadas:", error);
    paletasGuardadas = [];
  }
}

function guardarEnStorage() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(paletasGuardadas));
}

function guardarPaletaActual() {
  const nuevaEntrada = {
    id: Date.now(),
    fecha: new Date().toLocaleDateString("es-CO"),
    colores: paletaActual.map(function (c) {
      return { hex: c.hex, hsl: c.hsl, bloqueado: false };
    })
  };

  paletasGuardadas.unshift(nuevaEntrada);
  guardarEnStorage();
  renderizarPaletasGuardadas();
  mostrarToast("Paleta guardada en el navegador");
}

function eliminarPaletaGuardada(id) {
  paletasGuardadas = paletasGuardadas.filter(function (paleta) {
    return paleta.id !== id;
  });
  guardarEnStorage();
  renderizarPaletasGuardadas();
  mostrarToast("Paleta eliminada");
}

function cargarPaletaEnLienzo(paleta) {
  paletaActual = paleta.colores.map(function (c) {
    return { hex: c.hex, hsl: c.hsl, bloqueado: false };
  });
  selectTamano.value = String(paletaActual.length);
  renderizarPaleta();
  window.scrollTo({ top: 0, behavior: "smooth" });
  mostrarToast("Paleta cargada en el panel principal");
}

function renderizarPaletasGuardadas() {
  contenedorGuardadas.innerHTML = "";

  if (paletasGuardadas.length === 0) {
    mensajeVacio.style.display = "block";
    return;
  }

  mensajeVacio.style.display = "none";

  paletasGuardadas.forEach(function (paleta) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-guardada";

    const franja = document.createElement("div");
    franja.className = "guardada-franja";

    paleta.colores.forEach(function (color) {
      const muestra = document.createElement("div");
      muestra.className = "guardada-muestra";
      muestra.style.backgroundColor = color.hex;
      muestra.title = color.hex;
      franja.appendChild(muestra);
    });

    const pie = document.createElement("div");
    pie.className = "guardada-pie";

    const meta = document.createElement("span");
    meta.className = "guardada-meta";
    meta.textContent = `${paleta.colores.length} colores · ${paleta.fecha}`;

    const acciones = document.createElement("div");
    acciones.className = "guardada-acciones";

    const btnCargar = document.createElement("button");
    btnCargar.type = "button";
    btnCargar.className = "btn btn-secundario btn-chico";
    btnCargar.textContent = "Cargar";
    btnCargar.addEventListener("click", function () {
      cargarPaletaEnLienzo(paleta);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-peligro btn-chico";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", function () {
      eliminarPaletaGuardada(paleta.id);
    });

    acciones.appendChild(btnCargar);
    acciones.appendChild(btnEliminar);
    pie.appendChild(meta);
    pie.appendChild(acciones);

    tarjeta.appendChild(franja);
    tarjeta.appendChild(pie);
    contenedorGuardadas.appendChild(tarjeta);
  });
}

// 8. Eventos e inicializacion

btnGenerar.addEventListener("click", function () {
  generarPaleta(true);
});

selectTamano.addEventListener("change", cambiarTamanoPaleta);

selectFormato.addEventListener("change", function () {
  formatoActual = selectFormato.value;
  renderizarPaleta();
  mostrarToast(`Formato cambiado a ${formatoActual.toUpperCase()}`);
});

btnGuardar.addEventListener("click", guardarPaletaActual);

document.addEventListener("DOMContentLoaded", function () {
  cargarGuardadasDeStorage();
  generarPaleta(false);
  renderizarPaletasGuardadas();
});