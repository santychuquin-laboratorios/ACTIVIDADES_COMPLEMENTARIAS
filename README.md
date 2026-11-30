# Sistema de Gestión de Informes de Actividades Complementarias
**ESPOCH • Facultad de Mecánica • Carrera de Ingeniería Mecánica**

Repositorio: [ACTIVIDADES_COMPLEMENTARIAS](https://github.com/santychuquin-laboratorios/ACTIVIDADES_COMPLEMENTARIAS)

Sistema web interactivo y responsivo para la designación de docentes responsables y seguimiento de informes técnicos de actividades complementarias (visitas técnicas, talleres, capacitaciones, conferencias, casas abiertas y proyectos de vinculación).

---

## 🚀 Cómo Iniciar el Sistema

1. Abra el archivo [`ABRIR_SISTEMA.bat`](ABRIR_SISTEMA.bat) con doble clic, o
2. Abra directamente [`index.html`](index.html) en cualquier navegador (Google Chrome, Edge, Firefox, Brave).

---

## ✨ Características Principales

1. **Selección Dinámica del Docente Encargado:**
   - Desplegable interactivo con buscador y ficha de previsualización en vivo (avatar, cédula, correo institucional, área/departamento y teléfono).
   - Botón directo para registrar nuevos docentes o editar docentes existentes.

2. **Registro de la Actividad Complementaria:**
   - Nombre de la actividad y categoría (Visita Técnica, Capacitación/Taller, Conferencia, Casa Abierta, etc.).
   - Período académico, fechas de realización y cálculo automático de fecha límite de entrega (+15 días).
   - Lugar, horas estimadas de duración y público estudiantil beneficiario.
   - Objetivos y directrices/observaciones específicas para la elaboración del informe.

3. **Panel de Control & Seguimiento de Informes:**
   - Contadores en tiempo real (KPIs): Total de actividades, Informes pendientes, Informes aprobados y Docentes con asignaciones.
   - Tabla interactiva con alertas de vencimiento (⚠️ Vencido / ⏰ Próximo a vencer).
   - Cambio rápido de estados: *Pendiente*, *En Elaboración*, *Entregado*, *Aprobado*.
   - Filtros por texto en tiempo real, por estado y por tipo de evento.

4. **Generador de Documentos Oficiales Imprimibles:**
   - **Acta Formal de Designación:** Documento membretado oficial dirigido al docente con marco normativo, datos de la actividad y líneas de firmas de responsabilidad.
   - **Plantilla Oficial de Informe:** Formato completo listo para llenar o presentar con datos generales, objetivos, desarrollo, anexos y firmas.
   - Botón directo para **Imprimir o Guardar en PDF** con diseño adaptado a hoja A4 membretada.

5. **Directorio Docente:**
   - Tarjetas completas de cada docente con conteo de actividades asignadas.
   - Acciones para agregar, editar, eliminar o asignar directamente una actividad a un profesor.

6. **Exportación a Excel / CSV:**
   - Descarga inmediata de la base de datos completa de informes en formato compatible con Microsoft Excel (codificación UTF-8 con tildes).

7. **Persistencia Local (LocalStorage):**
   - Toda la información registrada se guarda de forma segura en su navegador, sin necesidad de servidores o bases de datos complejas.
