# Cómo publicar el Sistema en Google Apps Script (PC + Celular en tiempo real)

Con esta versión, toda la información se guarda automáticamente en una **Hoja de Cálculo de Google (Google Sheets)** en tu Google Drive. Así podrás abrir **el mismo enlace desde cualquier computadora o celular** y ver siempre exactamente los mismos registros, estados (*Pendientes* / *Entregados*), colores de docentes y actas listas para imprimir.

---

## Pasos para publicarlo (2 minutos)

1. Abre **[script.google.com](https://script.google.com)** con tu cuenta de Google y haz clic en **`+ Nuevo proyecto`**.
   - *(Opcional)* Ponle de nombre: `Informes Actividades Complementarias`.
2. **Copia el archivo `Code.gs`:**
   - En el editor de Apps Script, borra todo lo que aparece en `Código.gs`.
   - Abre el archivo local `Code.gs` de esta carpeta, copia **todo su contenido** y pégalo en `Código.gs`.
3. **Crea y copia el archivo `Index.html`:**
   - En el panel izquierdo (junto a *Archivos*), presiona el botón **`+`** y elige **`HTML`**.
   - Nómbralo exactamente **`Index`** *(con la "I" mayúscula; Apps Script le agrega `.html` solo)*.
   - Borra el contenido por defecto y pega **todo el contenido** del archivo `Index.html` de esta carpeta.
   - Guarda el proyecto (`Ctrl + S`).
4. **Implementa la Aplicación Web:**
   - Presiona el botón azul **`Implementar`** (arriba a la derecha) → **`Nueva implementación`**.
   - En *Seleccionar tipo* (ícono de engranaje), elige **`Aplicación web`**.
   - Configura así:
     - **Descripción:** `Versión 1`
     - **Ejecutar como:** `Yo` *(tu cuenta de Google)*
     - **Quién tiene acceso:** `Cualquier persona` *(para poder abrirlo en cualquier PC o celular sin volver a iniciar sesión)*
   - Presiona **`Implementar`**, autoriza los permisos de Google Drive / Sheets y **copia la URL de la aplicación web** (`https://script.google.com/macros/s/.../exec`).
5. **¡Listo!**
   - Guarda esa URL en favoritos en tu computadora y en tu celular (incluso puedes agregarla a la pantalla de inicio del celular como si fuera una app).
   - La primera vez que la abras, el sistema creará automáticamente en tu Google Drive la hoja **`Registro - Informes Actividades Complementarias (ESPOCH)`** con dos pestañas: `Actividades` y `Docentes` (con los 26 docentes oficiales).
   - Arriba en la misma página web te aparecerá el botón **`📊 Ver Hoja`** para abrir tu Excel de Google Sheets en cualquier momento.
