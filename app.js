/**
 * GESTIÓN SENCILLA DE INFORMES DE ACTIVIDADES COMPLEMENTARIAS
 * Carrera de Mecánica - ESPOCH
 */

// Nómina de docentes de la Facultad de Mecánica
const DOCENTES_INICIALES = [
  "ACOSTA VELARDE JAIME IVAN",
  "ALBUJA LANDI MARÍA VERÓNICA",
  "ANDRADE SANTILLÁN PABLO GEOVANNY",
  "AQUINO ARROBA SOCRATES MIGUEL",
  "BARBA MAGGI DIEGO GUILLERMO",
  "CABRERA ESCOBAR JOSE OMAR",
  "CAICEDO REYES JORGE ISAIAS",
  "CHAVEZ GUFFANTE JAVIER PATRICIO",
  "CHUQUIN VASCO NELSON SANTIAGO",
  "CORTES LLANGANATE JOSE LUIS",
  "ESCOBAR GUACHAMBALA MIGUEL ANGEL",
  "GUEVARA GRANIZO MARCO VINICIO",
  "JARA RUIZ CRISTIAN DAVID",
  "LÓPEZ ORTÍZ SANTIAGO ALEJANDRO",
  "MANTILLA CABRERA LUIS FRANCISCO",
  "MAYORGA PÉREZ DIEGO FERNANDO",
  "MORENO BARRIGA MÓNICA ALEXANDRA",
  "MUÑOZ MERINO OMAR SEBASTIAN",
  "NOGUERA CUNDAR ANDRÉS JOAO",
  "NOVILLO ANDRADE GEOVANNY",
  "ORNA CHÁVEZ JAVIER ENRIQUE",
  "PEREZ ROJAS JOSÉ LUIS",
  "RUIZ LUNA DELIA ESTEFANIA",
  "ULLOA AUQUI NESTOR ALCIVAR",
  "VILLACRES VEGA MILTON JHOEL",
  "VITERI NÚÑEZ EDWIN FERNANDO"
];

// Actividades de ejemplo iniciales
const ACTIVIDADES_INICIALES = [
  {
    id: 1,
    actividad: "Visita Técnica a la Central Hidroeléctrica Agoyán - CELEC EP",
    docente: "CHUQUIN VASCO NELSON SANTIAGO",
    plazo: "15 días",
    fecha: "2026-12-10",
    coordinador: "Ing. Marco Vinicio Guevara Granizo, PhD.",
    nota: "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.",
    estado: "Pendiente"
  },
  {
    id: 2,
    actividad: "Taller Práctico de Mecanizado y Control Numérico (CNC)",
    docente: "BARBA MAGGI DIEGO GUILLERMO",
    plazo: "8 días",
    fecha: "2026-12-05",
    coordinador: "Ing. Marco Vinicio Guevara Granizo, PhD.",
    nota: "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.",
    estado: "Pendiente"
  }
];

let docentes = [];
let asignaciones = [];
let pestanaActual = "Pendiente"; // 'Pendiente' o 'Entregado'
let reinicioConteoTs = Number(localStorage.getItem("reinicio_conteo_mecanica")) || 0;

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  cargarDatos();
  poblarSelectDocentes();
  actualizarFechaSegunPlazo();
  renderLista();
});

// Cargar desde LocalStorage
function cargarDatos() {
  const docs = localStorage.getItem("docentes_mecanica_v4");
  if (docs) {
    try {
      docentes = JSON.parse(docs);
    } catch (e) {
      docentes = [...DOCENTES_INICIALES];
    }
  } else {
    docentes = [...DOCENTES_INICIALES];
    guardarDocentes();
  }

  const acts = localStorage.getItem("asignaciones_mecanica_v2");
  if (acts) {
    try {
      asignaciones = JSON.parse(acts);
      // Actualizar automáticamente cualquier coordinador genérico anterior al nombre oficial
      asignaciones.forEach(a => {
        if (!a.coordinador || a.coordinador.includes("Ing. Coordinador de Carrera")) {
          a.coordinador = "Ing. Marco Vinicio Guevara Granizo, PhD.";
        }
      });
      guardarAsignaciones();
    } catch (e) {
      asignaciones = [...ACTIVIDADES_INICIALES];
    }
  } else {
    asignaciones = [...ACTIVIDADES_INICIALES];
    guardarAsignaciones();
  }
}

function guardarDocentes() {
  localStorage.setItem("docentes_mecanica_v4", JSON.stringify(docentes));
}

function guardarAsignaciones() {
  localStorage.setItem("asignaciones_mecanica_v2", JSON.stringify(asignaciones));
}

// Contar cuántas veces ha sido designado un docente desde el último reinicio
function contarDesignacionesDocente(nombreDocente) {
  if (!nombreDocente) return 0;
  return asignaciones.filter(a => a.docente === nombreDocente && a.id > reinicioConteoTs).length;
}

// Reiniciar el conteo de asignaciones (colores rojo/verde) de todos los docentes
function reiniciarAsignacionesDocentes() {
  if (confirm("¿Deseas reiniciar las asignaciones de todos los docentes?\n\nTodos volverán a su estado inicial (sin color) para un nuevo ciclo. Las actividades registradas en la lista se conservarán.")) {
    reinicioConteoTs = Date.now();
    localStorage.setItem("reinicio_conteo_mecanica", String(reinicioConteoTs));
    const docenteSel = document.getElementById("docente")?.value || "";
    poblarSelectDocentes(docenteSel);
    renderLista();
  }
}

// Llenar select de docentes con colores según designaciones (1 = rojo, 2+ = verde)
function poblarSelectDocentes(seleccionado = "") {
  const select = document.getElementById("docente");
  if (!select) return;
  select.innerHTML = '<option value="">-- Selecciona un docente --</option>';

  docentes.forEach(doc => {
    const veces = contarDesignacionesDocente(doc);
    const opt = document.createElement("option");
    opt.value = doc;

    if (veces === 1) {
      opt.textContent = `🔴 ${doc}`;
      opt.style.color = "#dc2626";
      opt.style.backgroundColor = "#fef2f2";
      opt.style.fontWeight = "600";
    } else if (veces >= 2) {
      opt.textContent = `🟢 ${doc}`;
      opt.style.color = "#15803d";
      opt.style.backgroundColor = "#f0fdf4";
      opt.style.fontWeight = "600";
    } else {
      opt.textContent = doc;
      opt.style.color = "#2d3748";
      opt.style.backgroundColor = "#ffffff";
    }

    if (doc === seleccionado) opt.selected = true;
    select.appendChild(opt);
  });

  actualizarEstiloSelectDocente();
}

// Aplicar color al recuadro del select según el docente elegido
function actualizarEstiloSelectDocente() {
  const select = document.getElementById("docente");
  if (!select) return;

  select.classList.remove("docente-select-rojo", "docente-select-verde");
  const veces = contarDesignacionesDocente(select.value);

  if (veces === 1) {
    select.classList.add("docente-select-rojo");
  } else if (veces >= 2) {
    select.classList.add("docente-select-verde");
  }
}

// Agregar nuevo docente
function agregarNuevoDocente() {
  const nombre = prompt("Ingrese el nombre completo del docente (ej: Ing. Carlos Mendoza, Mg.):");
  if (nombre && nombre.trim()) {
    const limpio = nombre.trim();
    if (!docentes.includes(limpio)) {
      docentes.push(limpio);
      guardarDocentes();
      poblarSelectDocentes(limpio);
    } else {
      poblarSelectDocentes(limpio);
    }
  }
}

// Calcular fecha límite según el plazo seleccionado
function actualizarFechaSegunPlazo() {
  const plazoVal = document.getElementById("plazo").value;
  const dias = parseInt(plazoVal, 10) || 15;

  const fechaCalc = new Date();
  fechaCalc.setDate(fechaCalc.getDate() + dias);
  document.getElementById("fecha").value = fechaCalc.toISOString().split("T")[0];
}

// Guardar nueva asignación
function guardarAsignacion(event) {
  event.preventDefault();

  const actividad = document.getElementById("actividad").value.trim();
  const docente = document.getElementById("docente").value;
  const plazo = document.getElementById("plazo").value;
  const fecha = document.getElementById("fecha").value;
  const coordinador = document.getElementById("coordinador").value.trim() || "Ing. Marco Vinicio Guevara Granizo, PhD.";
  const nota = document.getElementById("nota").value.trim();

  if (!actividad || !docente || !fecha) {
    alert("Por favor complete los campos requeridos.");
    return;
  }

  const nueva = {
    id: Date.now(),
    actividad,
    docente,
    plazo,
    fecha,
    coordinador,
    nota,
    estado: "Pendiente"
  };

  asignaciones.unshift(nueva);
  guardarAsignaciones();

  // Limpiar formulario y actualizar colores de docentes
  document.getElementById("actividad").value = "";
  document.getElementById("nota").value = "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.";
  poblarSelectDocentes("");
  actualizarFechaSegunPlazo();

  renderLista();
}

// Cambiar entre pestaña de Pendientes y Entregados
function cambiarPestanaEstado(nuevoEstado) {
  pestanaActual = nuevoEstado;
  const btnPend = document.getElementById("tab-btn-pendientes");
  const btnEntr = document.getElementById("tab-btn-entregados");

  if (btnPend) btnPend.classList.toggle("active", nuevoEstado === "Pendiente");
  if (btnEntr) btnEntr.classList.toggle("active", nuevoEstado === "Entregado");

  renderLista();
}

// Alternar estado Pendiente / Entregado
function alternarEstado(id) {
  const item = asignaciones.find(a => a.id === id);
  if (item) {
    item.estado = item.estado === "Pendiente" ? "Entregado" : "Pendiente";
    guardarAsignaciones();
    renderLista();
  }
}

// Eliminar asignación
function eliminarAsignacion(id) {
  if (confirm("¿Deseas eliminar este registro?")) {
    asignaciones = asignaciones.filter(a => a.id !== id);
    guardarAsignaciones();
    const docenteSel = document.getElementById("docente")?.value || "";
    poblarSelectDocentes(docenteSel);
    renderLista();
  }
}

// Renderizar la lista
function renderLista() {
  const container = document.getElementById("lista-actividades");
  const emptyState = document.getElementById("sin-actividades");
  const filtro = (document.getElementById("buscador").value || "").toLowerCase().trim();

  // Actualizar contadores de las pestañas
  const countPendientes = asignaciones.filter(a => a.estado === "Pendiente").length;
  const countEntregados = asignaciones.filter(a => a.estado === "Entregado").length;

  const elPend = document.getElementById("count-pendientes");
  if (elPend) elPend.textContent = countPendientes;
  const elEntr = document.getElementById("count-entregados");
  if (elEntr) elEntr.textContent = countEntregados;
  const elTodas = document.getElementById("count-todas-actas");
  if (elTodas) elTodas.textContent = asignaciones.length;

  // Filtrar según la pestaña seleccionada (solo pendientes o solo entregados)
  let lista = asignaciones.filter(a => a.estado === pestanaActual);

  if (filtro) {
    lista = lista.filter(a =>
      a.actividad.toLowerCase().includes(filtro) ||
      a.docente.toLowerCase().includes(filtro)
    );
  }

  if (lista.length === 0) {
    container.innerHTML = "";
    if (emptyState) {
      emptyState.style.display = "block";
      const msg = document.getElementById("empty-state-msg");
      if (msg) {
        msg.textContent = pestanaActual === "Pendiente"
          ? "No hay actividades pendientes en este momento."
          : "Aún no hay informes marcados como entregados.";
      }
    }
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  container.innerHTML = lista.map(item => {
    const esPendiente = item.estado === "Pendiente";
    const fechaFormateada = formatearFecha(item.fecha);
    const veces = contarDesignacionesDocente(item.docente);
    let claseDocente = "docente-badge-neutro";
    if (item.id > reinicioConteoTs) {
      claseDocente = veces >= 2 ? "docente-badge-verde" : "docente-badge-rojo";
    }

    return `
      <div class="activity-item">
        <div class="activity-info">
          <div class="activity-title">${item.actividad}</div>
          <div class="activity-meta">
            <span>👤 Responsable: <span class="docente-badge ${claseDocente}">${item.docente}</span></span>
            <span class="badge-tiempo">⏱️ Tiempo: ${item.plazo || '15 días'}</span>
            <span>📅 Entrega: ${fechaFormateada}</span>
          </div>
          ${item.nota ? `<div class="activity-nota">📝 ${item.nota}</div>` : ''}
        </div>

        <div class="activity-actions">
          <button 
            type="button" 
            class="btn btn-imprimir btn-sm" 
            title="Descargar automáticamente el Acta Oficial en PDF con enlaces clicables"
            onclick="imprimirFormatoOficial(${item.id})"
          >
            📄 Descargar PDF
          </button>

          <button 
            type="button"
            class="status-pill ${esPendiente ? 'status-pendiente' : 'status-completado'}"
            title="${esPendiente ? 'Clic para marcar como Entregado' : 'Clic para regresar a Pendiente'}"
            onclick="alternarEstado(${item.id})"
          >
            ${esPendiente ? '🟡 Pendiente' : '🟢 Entregado'}
          </button>
          
          <button 
            type="button" 
            class="btn-delete" 
            title="Eliminar"
            onclick="eliminarAsignacion(${item.id})"
          >
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function filtrarLista() {
  renderLista();
}

// ============================================================================
// GENERACIÓN AUTOMÁTICA DE PDF VECTORIAL CON ENLACES 100% CLICABLES (PC + MÓVIL)
// ============================================================================
const URL_FORMATO_INFORME = "https://drive.google.com/drive/folders/1VfmI5w_PtkwJsLHZLhsXW3I1HNftZIyK?usp=sharing";
const URL_SUBIR_INFORME = "https://drive.google.com/drive/folders/1IXPQAFpnb5oLa37xeZjwm87hppxqVibJ?usp=sharing";

function envolverTextoPDF(doc, texto, maxWidth) {
  const parrafos = String(texto || "").split(/\r?\n/);
  const resultado = [];
  parrafos.forEach(p => {
    const iniciales = doc.splitTextToSize(p, maxWidth);
    iniciales.forEach(linea => {
      if (doc.getTextWidth(linea) <= maxWidth) {
        resultado.push(linea);
      } else {
        let actual = "";
        for (let i = 0; i < linea.length; i++) {
          const prueba = actual + linea[i];
          if (doc.getTextWidth(prueba) > maxWidth && actual.length > 0) {
            resultado.push(actual);
            actual = linea[i];
          } else {
            actual = prueba;
          }
        }
        if (actual) resultado.push(actual);
      }
    });
  });
  return resultado.length > 0 ? resultado : [""];
}

function limpiarNombreArchivo(texto) {
  return String(texto || "Acta")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 45) || "Acta";
}

function dibujarPaginaActaPDF(doc, item, fechaHoy) {
  const marginL = 18;
  const marginR = 18;
  const pageW = 210;
  const usableW = pageW - marginL - marginR; // 174mm
  const leftW = 54;
  const rightW = usableW - leftW; // 120mm
  const rightX = marginL + leftW;

  const fechaLimiteFormateada = formatearFecha(item.fecha);
  const coordinadorNombre = item.coordinador && !item.coordinador.includes("Coordinador de Carrera, Mg.")
    ? item.coordinador
    : "Ing. Marco Vinicio Guevara Granizo, PhD.";

  // 1. ENCABEZADO MEMBRETADO (LOGOS + TÍTULOS)
  try {
    if (typeof IMG_LOGO_ESPOCH !== "undefined") doc.addImage(IMG_LOGO_ESPOCH, "PNG", marginL, 14, 12.1, 16);
    if (typeof IMG_LOGO_FACULTAD !== "undefined") doc.addImage(IMG_LOGO_FACULTAD, "PNG", marginL + 16, 14, 17.8, 16);
    if (typeof IMG_LOGO_CARRERA !== "undefined") doc.addImage(IMG_LOGO_CARRERA, "PNG", marginL + 37.5, 14, 17.3, 16);
  } catch (e) {}

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(158, 27, 24);
  doc.text("ESPOCH", pageW - marginR, 19.5, { align: "right" });

  doc.setFontSize(10.5);
  doc.setTextColor(26, 32, 44);
  doc.text("FACULTAD DE MECÁNICA", pageW - marginR, 24.8, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(74, 85, 104);
  doc.text("CARRERA DE INGENIERÍA MECÁNICA", pageW - marginR, 29.5, { align: "right" });

  doc.setDrawColor(158, 27, 24);
  doc.setLineWidth(0.75);
  doc.line(marginL, 34, pageW - marginR, 34);

  // 2. TÍTULO PRINCIPAL
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(0, 0, 0);
  doc.text("DESIGNACIÓN DE DOCENTE ENCARGADO DE INFORME", pageW / 2, 45, { align: "center" });

  doc.setFontSize(9.2);
  doc.setTextColor(74, 85, 104);
  doc.text("ACTIVIDADES COMPLEMENTARIAS  •  PERÍODO ACADÉMICO 2026 - 2027", pageW / 2, 51, { align: "center" });

  // 3. TABLA OFICIAL CON ENLACES 100% CLICABLES
  const incluirFormato = incluirFormatoInformeEnActa();
  const filas = [
    { label: "ACTIVIDAD COMPLEMENTARIA:", valor: item.actividad, bold: true },
    { label: "DOCENTE RESPONSABLE:", valor: item.docente, bold: true },
    { label: "TIEMPO ASIGNADO:", valor: item.plazo || "15 días posteriores", bold: true },
    { label: "FECHA LÍMITE DE ENTREGA:", valor: fechaLimiteFormateada, bold: true },
    { label: "ESTADO ACTUAL:", valor: item.estado === "Pendiente" ? "Pendiente de entrega de informe" : "Informe Entregado", bold: false },
    { label: "INSTRUCCIONES / DETALLES:", valor: item.nota || "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.", bold: false },
    ...(incluirFormato ? [{ label: "FORMATO DEL INFORME:", valor: URL_FORMATO_INFORME, url: URL_FORMATO_INFORME }] : []),
    { label: "ENLACE PARA SUBIR EL INFORME:", valor: URL_SUBIR_INFORME, url: URL_SUBIR_INFORME },
    { label: "FECHA DE EMISIÓN:", valor: "Riobamba, " + fechaHoy, bold: false }
  ];

  let y = 58;
  const padX = 3.5;
  const padY = 3.2;
  const lineH = 4.6;

  filas.forEach(fila => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    const leftLines = envolverTextoPDF(doc, fila.label, leftW - padX * 2);

    const isUrl = Boolean(fila.url);
    doc.setFont("helvetica", fila.bold ? "bold" : "normal");
    doc.setFontSize(isUrl ? 8.3 : 9.4);
    const valLineH = isUrl ? 4.2 : lineH;
    const rightLines = envolverTextoPDF(doc, fila.valor, rightW - padX * 2);

    const leftBlockH = leftLines.length * lineH;
    const rightBlockH = rightLines.length * valLineH;
    const rowH = Math.max(10.5, Math.max(leftBlockH, rightBlockH) + padY * 2);

    doc.setFillColor(247, 250, 252);
    doc.setDrawColor(113, 128, 150);
    doc.setLineWidth(0.25);
    doc.rect(marginL, y, leftW, rowH, "FD");

    doc.setFillColor(255, 255, 255);
    doc.rect(rightX, y, rightW, rowH, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(26, 32, 44);
    const startLeftY = y + (rowH - ((leftLines.length - 1) * lineH + 3.0)) / 2 + 2.7;
    leftLines.forEach((ln, idx) => {
      doc.text(ln, marginL + padX, startLeftY + idx * lineH);
    });

    doc.setFont("helvetica", fila.bold ? "bold" : "normal");
    doc.setFontSize(isUrl ? 8.3 : 9.4);
    const capH = isUrl ? 2.8 : 3.1;
    const startRightY = y + (rowH - ((rightLines.length - 1) * valLineH + capH)) / 2 + (capH - 0.2);

    if (isUrl) {
      doc.setTextColor(26, 74, 138);
      doc.setDrawColor(26, 74, 138);
      doc.setLineWidth(0.2);
      rightLines.forEach((ln, idx) => {
        const ly = startRightY + idx * valLineH;
        doc.text(ln, rightX + padX, ly);
        const w = doc.getTextWidth(ln);
        doc.line(rightX + padX, ly + 0.7, rightX + padX + w, ly + 0.7);
      });
      doc.link(rightX, y, rightW, rowH, { url: fila.url });
    } else {
      doc.setTextColor(0, 0, 0);
      rightLines.forEach((ln, idx) => {
        doc.text(ln, rightX + padX, startRightY + idx * valLineH);
      });
    }

    y += rowH;
  });

  // 4. TEXTO NORMATIVO INSTITUCIONAL
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  const textoNormativo = "De conformidad con la reglamentación académica vigente de la Escuela Superior Politécnica de Chimborazo y los lineamientos de la Facultad de Mecánica, se formaliza la presente designación para que el docente remita el respectivo Informe Final de Actividad Complementaria a la Coordinación de Carrera dentro del tiempo y plazo establecido.";
  const normLines = doc.splitTextToSize(textoNormativo, usableW);
  doc.text(normLines, marginL, y, { align: "justify", maxWidth: usableW, lineHeightFactor: 1.45 });
  y += normLines.length * 5.2 + 8;

  // 5. FIRMA OFICIAL DEL COORDINADOR (GARANTIZADA EN LA MISMA HOJA A4)
  const signLineY = Math.min(Math.max(y + 24, 225), 258);
  const centerX = pageW / 2;

  try {
    if (typeof FIRMA_COORDINADOR_B64 !== "undefined" && FIRMA_COORDINADOR_B64) {
      doc.addImage(FIRMA_COORDINADOR_B64, "PNG", centerX - 29, signLineY - 20.5, 58, 22.6);
    }
  } catch (e) {}

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.45);
  doc.line(centerX - 42, signLineY, centerX + 42, signLineY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(coordinadorNombre, centerX, signLineY + 5.2, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(45, 55, 72);
  doc.text("Coordinador(a) de Carrera", centerX, signLineY + 9.8, { align: "center" });
  doc.text("Comisión de Actividades Complementarias", centerX, signLineY + 14.2, { align: "center" });
}

function imprimirFormatoOficial(id) {
  const item = asignaciones.find(a => a.id === id);
  if (!item) return;

  const fechaHoy = new Date().toLocaleDateString("es-EC", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  if (window.jspdf && window.jspdf.jsPDF) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    dibujarPaginaActaPDF(doc, item, fechaHoy);
    const nombreArchivo = "Acta_" + limpiarNombreArchivo(item.docente) + "_" + (item.fecha || "ESPOCH") + ".pdf";
    doc.save(nombreArchivo);
    return;
  }

  // Fallback a impresión clásica si no hubo conexión para cargar jsPDF
  const formatoContainer = document.getElementById("formato-impresion");
  formatoContainer.innerHTML = construirHtmlActa(item, fechaHoy);
  setTimeout(() => window.print(), 250);
}

// Generar y descargar en un solo PDF todas las actas registradas (Pendientes + Entregados) como evidencias
function imprimirTodasLasActas() {
  if (asignaciones.length === 0) {
    alert("No hay actividades registradas para generar actas.");
    return;
  }

  const fechaHoy = new Date().toLocaleDateString("es-EC", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  if (window.jspdf && window.jspdf.jsPDF) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    asignaciones.forEach((item, index) => {
      if (index > 0) doc.addPage();
      dibujarPaginaActaPDF(doc, item, fechaHoy);
    });
    const fechaArchivo = new Date().toISOString().split("T")[0];
    doc.save("Todas_las_Actas_Evidencias_" + fechaArchivo + ".pdf");
    return;
  }

  const formatoContainer = document.getElementById("formato-impresion");
  formatoContainer.innerHTML = asignaciones
    .map(item => construirHtmlActa(item, fechaHoy))
    .join("");
  setTimeout(() => window.print(), 300);
}

function incluirFormatoInformeEnActa() {
  const chk = document.getElementById("toggle-formato-informe");
  return chk ? chk.checked : true;
}

function construirHtmlActa(item, fechaHoy) {
  const fechaLimiteFormateada = formatearFecha(item.fecha);
  const coordinadorNombre = item.coordinador && !item.coordinador.includes("Coordinador de Carrera, Mg.")
    ? item.coordinador 
    : "Ing. Marco Vinicio Guevara Granizo, PhD.";

  const firmaSrc = (typeof FIRMA_COORDINADOR_B64 !== "undefined" && FIRMA_COORDINADOR_B64)
    ? FIRMA_COORDINADOR_B64
    : "assets/firma-coordinador.png";

  const filaFormatoHtml = incluirFormatoInformeEnActa()
    ? `<tr>
          <th>FORMATO DEL INFORME:</th>
          <td><a href="${URL_FORMATO_INFORME}" target="_blank" style="color: #1a365d; word-break: break-all; font-size: 9.2pt;">${URL_FORMATO_INFORME}</a></td>
        </tr>`
    : "";

  return `
    <div class="acta-page">
      <!-- Encabezado Membretado Oficial -->
      <div class="doc-print-header">
        <div class="doc-print-logos">
          <img src="assets/logo-espoch.png" alt="ESPOCH" class="doc-print-logo">
          <img src="assets/logo-facultad-mecanica.png" alt="Facultad de Mecánica" class="doc-print-logo">
          <img src="assets/logo-carrera-mecanica.png" alt="Carrera de Mecánica" class="doc-print-logo">
        </div>
        <div class="doc-print-titles">
          <h2>ESPOCH</h2>
          <h3>FACULTAD DE MECÁNICA</h3>
          <h4>CARRERA DE INGENIERÍA MECÁNICA</h4>
        </div>
      </div>

      <!-- Título Principal -->
      <div class="doc-print-title-box">
        <h1>DESIGNACIÓN DE DOCENTE ENCARGADO DE INFORME</h1>
        <p>ACTIVIDADES COMPLEMENTARIAS • PERÍODO ACADÉMICO 2026 - 2027</p>
      </div>

      <!-- Tabla Detallada de la Asignación -->
      <table class="doc-print-table">
        <tr>
          <th>ACTIVIDAD COMPLEMENTARIA:</th>
          <td><strong>${item.actividad}</strong></td>
        </tr>
        <tr>
          <th>DOCENTE RESPONSABLE:</th>
          <td><strong>${item.docente}</strong></td>
        </tr>
        <tr>
          <th>TIEMPO ASIGNADO:</th>
          <td><strong>${item.plazo || '15 días posteriores'}</strong></td>
        </tr>
        <tr>
          <th>FECHA LÍMITE DE ENTREGA:</th>
          <td><strong>${fechaLimiteFormateada}</strong></td>
        </tr>
        <tr>
          <th>ESTADO ACTUAL:</th>
          <td>${item.estado === 'Pendiente' ? 'Pendiente de entrega de informe' : 'Informe Entregado'}</td>
        </tr>
        <tr>
          <th>INSTRUCCIONES / DETALLES:</th>
          <td>${item.nota || 'Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.'}</td>
        </tr>
        ${filaFormatoHtml}
        <tr>
          <th>ENLACE PARA SUBIR EL INFORME:</th>
          <td><a href="${URL_SUBIR_INFORME}" target="_blank" style="color: #1a365d; word-break: break-all; font-size: 9.2pt;">${URL_SUBIR_INFORME}</a></td>
        </tr>
        <tr>
          <th>FECHA DE EMISIÓN:</th>
          <td>Riobamba, ${fechaHoy}</td>
        </tr>
      </table>

      <!-- Texto Normativo Institucional -->
      <div class="doc-print-body">
        <p>
          De conformidad con la reglamentación académica vigente de la <strong>Escuela Superior Politécnica de Chimborazo</strong> y los lineamientos de la <strong>Facultad de Mecánica</strong>, se formaliza la presente designación para que el docente remita el respectivo <strong>Informe Final de Actividad Complementaria</strong> a la Coordinación de Carrera dentro del tiempo y plazo establecido.
        </p>
      </div>

      <!-- Cuadro de Firma Oficial -->
      <div class="doc-print-signatures">
        <div class="doc-print-sign-col">
          <div class="doc-print-signature-img-box">
            <img src="${firmaSrc}" alt="Firma Coordinador" class="doc-print-signature-img">
          </div>
          <div class="doc-print-line">
            <div class="doc-print-name">${coordinadorNombre}</div>
            <div class="doc-print-role">Coordinador(a) de Carrera<br>Comisión de Actividades Complementarias</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Formato de fecha DD/MM/AAAA
function formatearFecha(fechaStr) {
  if (!fechaStr) return "";
  const partes = fechaStr.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return fechaStr;
}
