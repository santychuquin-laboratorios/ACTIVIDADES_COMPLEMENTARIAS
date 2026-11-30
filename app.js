/**
 * GESTIÓN SENCILLA DE INFORMES DE ACTIVIDADES COMPLEMENTARIAS
 * Carrera de Mecánica - ESPOCH
 */

// Nómina de docentes de la Facultad de Mecánica
const DOCENTES_INICIALES = [
  "Albuja Verónica",
  "Aquino Miguel",
  "Barba Diego",
  "Cabrera Omar",
  "Caicedo Isaías",
  "Chuquin Santiago",
  "Cortés José",
  "Escobar Miguel",
  "Gallegos César",
  "Gavilanes Javier",
  "Guevara Marco",
  "Guijarro Sandra",
  "Haro Marco",
  "Hidalgo Blanca",
  "López Santiago",
  "Mantilla Francisco",
  "Mayorga Diego",
  "Moreno Mónica",
  "Muño Omar",
  "Noguera Andrés",
  "Novillo Geovany",
  "Orna Javier",
  "Pérez José L.",
  "Santillán Rodrigo",
  "Tobar Gabriela",
  "Ulloa Néstor",
  "Viteri Edwin"
];

// Actividades de ejemplo iniciales
const ACTIVIDADES_INICIALES = [
  {
    id: 1,
    actividad: "Visita Técnica a la Central Hidroeléctrica Agoyán - CELEC EP",
    docente: "Chuquin Santiago",
    plazo: "15 días",
    fecha: "2026-12-10",
    coordinador: "Ing. Marco Vinicio Guevara Granizo, PhD.",
    nota: "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.",
    estado: "Pendiente"
  },
  {
    id: 2,
    actividad: "Taller Práctico de Mecanizado y Control Numérico (CNC)",
    docente: "Barba Diego",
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

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  cargarDatos();
  poblarSelectDocentes();
  actualizarFechaSegunPlazo();
  renderLista();
});

// Cargar desde LocalStorage
function cargarDatos() {
  const docs = localStorage.getItem("docentes_mecanica_v3");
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
  localStorage.setItem("docentes_mecanica_v3", JSON.stringify(docentes));
}

function guardarAsignaciones() {
  localStorage.setItem("asignaciones_mecanica_v2", JSON.stringify(asignaciones));
}

// Llenar select de docentes
function poblarSelectDocentes(seleccionado = "") {
  const select = document.getElementById("docente");
  select.innerHTML = '<option value="">-- Selecciona un docente --</option>';

  docentes.forEach(doc => {
    const opt = document.createElement("option");
    opt.value = doc;
    opt.textContent = doc;
    if (doc === seleccionado) opt.selected = true;
    select.appendChild(opt);
  });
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

  // Limpiar formulario
  document.getElementById("actividad").value = "";
  document.getElementById("nota").value = "Adjuntar registro de firmas de asistencia de los docentes o estudiantes y fotografías.";
  document.getElementById("docente").value = "";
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

    return `
      <div class="activity-item">
        <div class="activity-info">
          <div class="activity-title">${item.actividad}</div>
          <div class="activity-meta">
            <span>👤 Responsable: <strong>${item.docente}</strong></span>
            <span class="badge-tiempo">⏱️ Tiempo: ${item.plazo || '15 días'}</span>
            <span>📅 Entrega: ${fechaFormateada}</span>
          </div>
          ${item.nota ? `<div class="activity-nota">📝 ${item.nota}</div>` : ''}
        </div>

        <div class="activity-actions">
          <a 
            href="https://drive.google.com/drive/folders/1TSe5V4BAh8eBhK3DiNHZviyTxTXykFTn?usp=sharing" 
            target="_blank" 
            class="btn btn-drive btn-sm" 
            title="Abrir carpeta de Google Drive para revisar si ya subió el informe"
          >
            📁 Carpeta Drive
          </a>

          <button 
            type="button" 
            class="btn btn-imprimir btn-sm" 
            title="Imprimir Acta Oficial con Firma del Coordinador"
            onclick="imprimirFormatoOficial(${item.id})"
          >
            🖨️ Imprimir Acta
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
// IMPRESIÓN DEL FORMATO OFICIAL INSTITUCIONAL CON FIRMA DEL COORDINADOR
// ============================================================================
function imprimirFormatoOficial(id) {
  const item = asignaciones.find(a => a.id === id);
  if (!item) return;

  const formatoContainer = document.getElementById("formato-impresion");
  const fechaHoy = new Date().toLocaleDateString("es-EC", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const fechaLimiteFormateada = formatearFecha(item.fecha);
  const coordinadorNombre = item.coordinador && !item.coordinador.includes("Coordinador de Carrera, Mg.")
    ? item.coordinador 
    : "Ing. Marco Vinicio Guevara Granizo, PhD.";

  const firmaSrc = (typeof FIRMA_COORDINADOR_B64 !== "undefined" && FIRMA_COORDINADOR_B64)
    ? FIRMA_COORDINADOR_B64
    : "assets/firma-coordinador.png";

  formatoContainer.innerHTML = `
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
      <tr>
        <th>FORMATO INFORME:</th>
        <td><a href="https://docs.google.com/document/d/1xQ2abJeuXAJ0lyHamJ9b2DRMRi6xagLd/edit?usp=sharing&ouid=110777052227372965976&rtpof=true&sd=true" target="_blank" style="color: #1a365d; word-break: break-all; font-size: 9.2pt;">https://docs.google.com/document/d/1xQ2abJeuXAJ0lyHamJ9b2DRMRi6xagLd/edit?usp=sharing&ouid=110777052227372965976&rtpof=true&sd=true</a></td>
      </tr>
      <tr>
        <th>ENLACE SUBIR INFORME:</th>
        <td><a href="https://drive.google.com/drive/folders/1TSe5V4BAh8eBhK3DiNHZviyTxTXykFTn?usp=sharing" target="_blank" style="color: #1a365d; word-break: break-all; font-size: 9.2pt;">https://drive.google.com/drive/folders/1TSe5V4BAh8eBhK3DiNHZviyTxTXykFTn?usp=sharing</a></td>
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
  `;

  // Disparar ventana de impresión del navegador
  setTimeout(() => {
    window.print();
  }, 250);
}

// ============================================================================
// FUNCIONES DE SINCRONIZACIÓN ENTRE DISPOSITIVOS
// ============================================================================
function abrirModalSincronizar() {
  document.getElementById("modal-sync").style.display = "flex";
  const msg = document.getElementById("sync-copy-msg");
  if (msg) msg.style.display = "none";
}

function cerrarModalSincronizar() {
  document.getElementById("modal-sync").style.display = "none";
}

function copiarDatosParaSincronizar() {
  const jsonStr = JSON.stringify(asignaciones);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(jsonStr).then(() => {
      const msg = document.getElementById("sync-copy-msg");
      if (msg) msg.style.display = "block";
    }).catch(() => {
      prompt("Copia este código y pégalo en tu otro equipo:", jsonStr);
    });
  } else {
    prompt("Copia este código y pégalo en tu otro equipo:", jsonStr);
  }
}

function importarDatosSincronizados() {
  const input = document.getElementById("sync-input").value.trim();
  if (!input) {
    alert("Por favor pega el código de datos en el campo de texto.");
    return;
  }

  try {
    const parsed = JSON.parse(input);
    if (Array.isArray(parsed)) {
      asignaciones = parsed;
      guardarAsignaciones();
      renderLista();
      cerrarModalSincronizar();
      alert(`¡Sincronización exitosa! Se cargaron ${asignaciones.length} actividades.`);
    } else {
      alert("El formato de los datos no es válido.");
    }
  } catch (e) {
    alert("Error al procesar los datos. Asegúrate de haber copiado el código completo.");
  }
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
