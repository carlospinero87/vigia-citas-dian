# Vigía de citas DIAN

Revisa cada 10 minutos (de 6 a. m. a 11 p. m., hora Colombia) si la DIAN abrió citas de
**Persona Natural → Videoatención → Devoluciones**. Cuando hay cupo, crea un *issue* en este
repositorio y GitHub te manda una notificación al celular (app GitHub) y un correo.

**Solo avisa.** No agenda, no guarda datos personales y no toca el reCAPTCHA. La cita la tomas tú.

## Instalación (una sola vez)
1. Crea un repositorio **público** en GitHub (en los públicos, GitHub Actions es gratis y sin límite de minutos). Aquí no hay datos personales.
2. Sube estos archivos, incluida la carpeta `.github/workflows/`.
3. En **Issues → Labels**, crea la etiqueta `cupo`.
4. En **Actions**, habilita los workflows y ejecuta **"Vigía citas DIAN" → Run workflow** para probarlo.
   El resumen de la ejecución dice `sin_cupo`, `hay_cupo` o `error`. En *Artifacts* está la captura.
5. En el celular instala la app **GitHub**, inicia sesión y activa las notificaciones.
   Para recibir los avisos, haz **Watch → All activity** en el repositorio.

## Telegram (opcional)
Crea un bot con @BotFather. En **Settings → Secrets and variables → Actions** agrega `TELEGRAM_TOKEN` y `TELEGRAM_CHAT_ID`.

## Cuando llegue el aviso
Entra de inmediato a https://agendamiento.dian.gov.co/ y agenda. Después **cierra el issue**: mientras esté abierto, no te llega otro aviso.

## Notas
- GitHub puede retrasar unos minutos las ejecuciones programadas, y en un repositorio sin actividad las pausa después de 60 días (te avisa por correo y se reactivan con un clic).
- Si la DIAN cambia la página, el resultado será `error`. Mira la captura y ajusta los textos en `vigia.js`.
