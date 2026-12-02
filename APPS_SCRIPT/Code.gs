// ============================================================================
// SISTEMA DE INFORMES DE ACTIVIDADES COMPLEMENTARIAS - GOOGLE APPS SCRIPT
// VERSIÓN RÁPIDA (CON CACHÉ EN MEMORIA + SINCRONIZACIÓN EN GOOGLE SHEETS)
// ESPOCH • Facultad de Mecánica • Carrera de Ingeniería Mecánica
// ============================================================================

const NOMBRE_SPREADSHEET = 'Registro - Informes Actividades Complementarias (ESPOCH)';
const HOJA_ACTIVIDADES = 'Actividades';
const HOJA_DOCENTES = 'Docentes';
const ZONA_HORARIA = 'America/Guayaquil';
const CACHE_KEY = 'ESTADO_COMPLETO_V1';
const CACHE_TTL_SEGUNDOS = 21600; // 6 horas (máximo permitido por Google)

const DOCENTES_INICIALES = [
  'ACOSTA VELARDE JAIME IVAN',
  'ALBUJA LANDI MARÍA VERÓNICA',
  'ANDRADE SANTILLÁN PABLO GEOVANNY',
  'AQUINO ARROBA SOCRATES MIGUEL',
  'BARBA MAGGI DIEGO GUILLERMO',
  'CABRERA ESCOBAR JOSE OMAR',
  'CAICEDO REYES JORGE ISAIAS',
  'CHAVEZ GUFFANTE JAVIER PATRICIO',
  'CHUQUIN VASCO NELSON SANTIAGO',
  'CORTES LLANGANATE JOSE LUIS',
  'ESCOBAR GUACHAMBALA MIGUEL ANGEL',
  'GUEVARA GRANIZO MARCO VINICIO',
  'JARA RUIZ CRISTIAN DAVID',
  'LÓPEZ ORTÍZ SANTIAGO ALEJANDRO',
  'MANTILLA CABRERA LUIS FRANCISCO',
  'MAYORGA PÉREZ DIEGO FERNANDO',
  'MORENO BARRIGA MÓNICA ALEXANDRA',
  'MUÑOZ MERINO OMAR SEBASTIAN',
  'NOGUERA CUNDAR ANDRÉS JOAO',
  'NOVILLO ANDRADE GEOVANNY',
  'ORNA CHÁVEZ JAVIER ENRIQUE',
  'PEREZ ROJAS JOSÉ LUIS',
  'RUIZ LUNA DELIA ESTEFANIA',
  'ULLOA AUQUI NESTOR ALCIVAR',
  'VILLACRES VEGA MILTON JHOEL',
  'VITERI NÚÑEZ EDWIN FERNANDO'
];

/**
 * Sirve la interfaz web principal (Index.html)
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Asignación de Docente - Informes de Actividades | ESPOCH')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Obtiene la hoja de cálculo activa o crea/abre automáticamente una en Google Drive
 */
function obtenerSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;

  var props = PropertiesService.getScriptProperties();
  var sheetId = props.getProperty('SPREADSHEET_ID');

  if (sheetId) {
    try {
      ss = SpreadsheetApp.openById(sheetId);
      if (ss) return ss;
    } catch (e) {
      ss = null;
    }
  }

  ss = SpreadsheetApp.create(NOMBRE_SPREADSHEET);
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

/**
 * Inicializa las pestañas de Actividades y Docentes solo si aún no existen
 */
function asegurarEstructura(ss) {
  var hojaAct = ss.getSheetByName(HOJA_ACTIVIDADES);
  var hojaDoc = ss.getSheetByName(HOJA_DOCENTES);

  if (hojaAct && hojaDoc) {
    return { hojaAct: hojaAct, hojaDoc: hojaDoc };
  }

  if (!hojaAct) {
    hojaAct = ss.insertSheet(HOJA_ACTIVIDADES);
    var encabezados = [
      'ID',
      'Actividad Complementaria',
      'Docente Responsable',
      'Plazo',
      'Fecha Límite',
      'Coordinador',
      'Instrucciones / Observaciones',
      'Estado',
      'Fecha Registro'
    ];
    hojaAct.appendRow(encabezados);
    hojaAct.getRange(1, 1, 1, encabezados.length)
      .setFontWeight('bold')
      .setBackground('#9e1b18')
      .setFontColor('#ffffff');
    hojaAct.setFrozenRows(1);
    hojaAct.setColumnWidth(2, 320);
    hojaAct.setColumnWidth(3, 260);
    hojaAct.setColumnWidth(7, 320);
  }

  if (!hojaDoc) {
    hojaDoc = ss.insertSheet(HOJA_DOCENTES);
    hojaDoc.appendRow(['Docente']);
    hojaDoc.getRange(1, 1)
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#ffffff');
    hojaDoc.setFrozenRows(1);
    hojaDoc.setColumnWidth(1, 300);

    var filasDocentes = DOCENTES_INICIALES.map(function (d) { return [d]; });
    hojaDoc.getRange(2, 1, filasDocentes.length, 1).setValues(filasDocentes);
  }

  var hojaDefault = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (hojaDefault && ss.getSheets().length > 2 && hojaDefault.getLastRow() === 0) {
    try { ss.deleteSheet(hojaDefault); } catch (e) {}
  }

  return { hojaAct: hojaAct, hojaDoc: hojaDoc };
}

function invalidarCache() {
  try {
    CacheService.getScriptCache().remove(CACHE_KEY);
  } catch (e) {}
}

function actualizarCacheEnMemoria(mutadorFn) {
  try {
    var cache = CacheService.getScriptCache();
    var raw = cache.get(CACHE_KEY);
    if (!raw) return;
    var estado = JSON.parse(raw);
    mutadorFn(estado);
    guardarEnCache(estado);
  } catch (e) {
    invalidarCache();
  }
}

function guardarEnCache(estado) {
  try {
    var json = JSON.stringify(estado);
    if (json.length < 95000) {
      CacheService.getScriptCache().put(CACHE_KEY, json, CACHE_TTL_SEGUNDOS);
    }
  } catch (e) {}
}

/**
 * Lee todos los datos desde Google Sheets y los guarda en caché rápida de RAM
 */
function leerEstadoDesdeSheets() {
  var ss = obtenerSpreadsheet();
  var hojas = asegurarEstructura(ss);
  var props = PropertiesService.getScriptProperties();

  // Leer docentes
  var docentes = [];
  var lastRowDoc = hojas.hojaDoc.getLastRow();
  if (lastRowDoc >= 2) {
    var valsDoc = hojas.hojaDoc.getRange(2, 1, lastRowDoc - 1, 1).getValues();
    for (var i = 0; i < valsDoc.length; i++) {
      var nombre = String(valsDoc[i][0] || '').trim();
      if (nombre) docentes.push(nombre);
    }
  }
  if (docentes.length === 0) {
    docentes = DOCENTES_INICIALES.slice();
  }

  // Leer actividades
  var asignaciones = [];
  var lastRowAct = hojas.hojaAct.getLastRow();
  if (lastRowAct >= 2) {
    var valsAct = hojas.hojaAct.getRange(2, 1, lastRowAct - 1, 8).getValues();
    for (var j = 0; j < valsAct.length; j++) {
      var row = valsAct[j];
      var idVal = Number(row[0]);
      var actividad = String(row[1] || '').trim();
      if (!idVal || !actividad) continue;

      var fechaVal = row[4];
      var fechaStr = '';
      if (fechaVal instanceof Date) {
        fechaStr = Utilities.formatDate(fechaVal, ZONA_HORARIA, 'yyyy-MM-dd');
      } else {
        fechaStr = String(fechaVal || '').trim();
      }

      asignaciones.push({
        id: idVal,
        actividad: actividad,
        docente: String(row[2] || '').trim(),
        plazo: String(row[3] || '15 días').trim(),
        fecha: fechaStr,
        coordinador: String(row[5] || 'Ing. Marco Vinicio Guevara Granizo, PhD.').trim(),
        nota: String(row[6] || '').trim(),
        estado: String(row[7] || 'Pendiente').trim()
      });
    }
  }

  asignaciones.sort(function (a, b) { return b.id - a.id; });
  var reinicioConteoTs = Number(props.getProperty('REINICIO_CONTEO_TS')) || 0;

  var estado = {
    exito: true,
    docentes: docentes,
    asignaciones: asignaciones,
    reinicioConteoTs: reinicioConteoTs,
    sheetUrl: ss.getUrl()
  };

  guardarEnCache(estado);
  return estado;
}

/**
 * Endpoint ultrarrápido: devuelve desde caché RAM si existe (evita abrir Sheets)
 */
function obtenerDatosIniciales(forzarSheets) {
  try {
    if (!forzarSheets) {
      var cached = CacheService.getScriptCache().get(CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    }
    return leerEstadoDesdeSheets();
  } catch (err) {
    return { exito: false, mensaje: 'Error al cargar datos: ' + err.message };
  }
}

/**
 * Endpoint: guardar nueva asignación (respuesta rápida sin releer toda la hoja)
 */
function guardarAsignacionServidor(datos) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var ss = obtenerSpreadsheet();
    var hojas = asegurarEstructura(ss);

    var id = Number(datos.id) || Date.now();
    var actividad = String(datos.actividad || '').trim();
    var docente = String(datos.docente || '').trim();
    var plazo = String(datos.plazo || '15 días').trim();
    var fecha = String(datos.fecha || '').trim();
    var coordinador = String(datos.coordinador || 'Ing. Marco Vinicio Guevara Granizo, PhD.').trim();
    var nota = String(datos.nota || '').trim();

    if (!actividad || !docente || !fecha) {
      return { exito: false, mensaje: 'Por favor complete los campos requeridos.' };
    }

    var fechaRegistro = Utilities.formatDate(new Date(), ZONA_HORARIA, 'dd/MM/yyyy HH:mm:ss');

    hojas.hojaAct.appendRow([
      id,
      actividad,
      docente,
      plazo,
      "'" + fecha,
      coordinador,
      nota,
      'Pendiente',
      fechaRegistro
    ]);

    actualizarCacheEnMemoria(function (estado) {
      estado.asignaciones = estado.asignaciones || [];
      estado.asignaciones.unshift({
        id: id,
        actividad: actividad,
        docente: docente,
        plazo: plazo,
        fecha: fecha,
        coordinador: coordinador,
        nota: nota,
        estado: 'Pendiente'
      });
    });
    return { exito: true, id: id, sheetUrl: ss.getUrl() };
  } catch (err) {
    return { exito: false, mensaje: 'Error al guardar: ' + err.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Endpoint: cambiar estado Pendiente <-> Entregado
 */
function cambiarEstadoServidor(id, nuevoEstadoEnviado) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var ss = obtenerSpreadsheet();
    var hojas = asegurarEstructura(ss);
    var lastRow = hojas.hojaAct.getLastRow();

    var estadoAplicado = nuevoEstadoEnviado || '';
    if (lastRow >= 2) {
      var ids = hojas.hojaAct.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (Number(ids[i][0]) === Number(id)) {
          var rowNum = i + 2;
          if (!estadoAplicado) {
            var estadoActual = String(hojas.hojaAct.getRange(rowNum, 8).getValue() || 'Pendiente').trim();
            estadoAplicado = estadoActual === 'Pendiente' ? 'Entregado' : 'Pendiente';
          }
          hojas.hojaAct.getRange(rowNum, 8).setValue(estadoAplicado);
          break;
        }
      }
    }

    if (estadoAplicado) {
      actualizarCacheEnMemoria(function (estado) {
        (estado.asignaciones || []).forEach(function (a) {
          if (Number(a.id) === Number(id)) a.estado = estadoAplicado;
        });
      });
    } else {
      invalidarCache();
    }
    return { exito: true };
  } catch (err) {
    return { exito: false, mensaje: 'Error al cambiar estado: ' + err.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Endpoint: eliminar una asignación por ID
 */
function eliminarAsignacionServidor(id) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var ss = obtenerSpreadsheet();
    var hojas = asegurarEstructura(ss);
    var lastRow = hojas.hojaAct.getLastRow();

    if (lastRow >= 2) {
      var ids = hojas.hojaAct.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) {
        if (Number(ids[i][0]) === Number(id)) {
          hojas.hojaAct.deleteRow(i + 2);
          break;
        }
      }
    }

    actualizarCacheEnMemoria(function (estado) {
      estado.asignaciones = (estado.asignaciones || []).filter(function (a) {
        return Number(a.id) !== Number(id);
      });
    });
    return { exito: true };
  } catch (err) {
    return { exito: false, mensaje: 'Error al eliminar: ' + err.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Endpoint: agregar un nuevo docente al listado oficial en Google Sheets
 */
function agregarDocenteServidor(nombre) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var limpio = String(nombre || '').trim();
    if (!limpio) {
      return { exito: false, mensaje: 'El nombre del docente no puede estar vacío.' };
    }

    var ss = obtenerSpreadsheet();
    var hojas = asegurarEstructura(ss);
    var lastRow = hojas.hojaDoc.getLastRow();
    var existe = false;

    if (lastRow >= 2) {
      var vals = hojas.hojaDoc.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (String(vals[i][0] || '').trim().toUpperCase() === limpio.toUpperCase()) {
          existe = true;
          break;
        }
      }
    }

    if (!existe) {
      hojas.hojaDoc.appendRow([limpio]);
      actualizarCacheEnMemoria(function (estado) {
        estado.docentes = estado.docentes || [];
        estado.docentes.push(limpio);
      });
    }

    return { exito: true };
  } catch (err) {
    return { exito: false, mensaje: 'Error al agregar docente: ' + err.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Endpoint: reiniciar el conteo de colores (rojo/verde) de todos los docentes
 */
function reiniciarAsignacionesServidor(tsCliente) {
  try {
    var ts = Number(tsCliente) || Date.now();
    PropertiesService.getScriptProperties().setProperty('REINICIO_CONTEO_TS', String(ts));
    actualizarCacheEnMemoria(function (estado) {
      estado.reinicioConteoTs = ts;
    });
    return { exito: true, reinicioConteoTs: ts };
  } catch (err) {
    return { exito: false, mensaje: 'Error al reiniciar asignaciones: ' + err.message };
  }
}
