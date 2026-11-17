# Recibir registros y enviar correo (gratis, 5 minutos)

La web ya manda cada registro a un Google Apps Script. El script lo guarda en una hoja de Google, envía el correo de bienvenida a la persona y te avisa a vos. Cuesta $0 y sale desde una cuenta de Gmail.

1. Creá (o usá) un Gmail para el proyecto, por ejemplo `nextlegalhn@gmail.com`. Desde ese correo salen los envíos.
2. En Google Drive: Nuevo → Hojas de cálculo (nombre: «Registros Next Legal»).
3. En esa hoja: Extensiones → Apps Script. Borrá lo que haya, pegá todo `Code.gs` y guardá.
4. Implementar → Nueva implementación → tipo «Aplicación web». Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona**. Implementar y aceptar los permisos (Gmail y Hojas).
5. Copiá la URL que termina en `/exec` y pasámela (o pegala en `web/src/lib/config.ts` → `LEADS_ENDPOINT`) y se publica.

Límites del plan gratis: 100 correos por día con Gmail personal (el script corta en 80 y sigue guardando en la hoja). Un mismo correo no se registra dos veces.
Cuando haya más volumen, el mismo script se mueve a una cuenta de Google Workspace (1,500 al día) sin cambiar nada de la web.
