// Vigía de citas DIAN — solo AVISA. No agenda, no escribe datos personales, no toca el reCAPTCHA.
// Recorre: Agendar cita → Persona Natural → Videoatención → Devoluciones
// y revisa si sale el aviso "No se encontraron especialidades..." (= no hay cupo).
import { chromium } from 'playwright';
import fs from 'node:fs';

const URL = 'https://agendamiento.dian.gov.co/';
const SIN_CUPO = /no se encontraron especialidades/i;
const CIUDAD = process.env.CIUDAD || 'Bogot'; // trámite de la seccional que interesa
const OUT = 'resultado.json';

function guardar(r) {
  fs.writeFileSync(OUT, JSON.stringify(r, null, 2));
  console.log(JSON.stringify(r));
}

async function clicTexto(page, re, paso) {
  const el = page.getByText(re).filter({ visible: true }).first();
  await el.waitFor({ state: 'visible', timeout: 30000 }).catch(() => {
    throw new Error(`No encontré el paso "${paso}" (¿cambió la página?)`);
  });
  await el.click();
  await page.waitForTimeout(1200 + Math.random() * 800);
}

const browser = await chromium.launch();
const page = await browser.newPage({ locale: 'es-CO', viewport: { width: 1366, height: 900 } });
const r = { fecha: new Date().toISOString(), estado: 'desconocido', detalle: '' };
try {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  await clicTexto(page, /^\s*Agendar cita\s*$/i, 'Agendar cita');
  await clicTexto(page, /Persona\s*Natural/i, 'Persona Natural');
  await clicTexto(page, /^\s*Videoatenci[oó]n\s*$/i, 'Videoatención');
  await clicTexto(page, /^\s*Devoluciones\.?\s*$/i, 'Devoluciones');
  // Espera hasta 25 s a que salga el aviso de "sin cupo" o la lista de trámites
  const hayTramite = /solicitud de devoluci[oó]n/i;
  let texto = '';
  for (let i = 0; i < 25; i++) {
    await page.waitForTimeout(1000);
    texto = await page.locator('body').innerText();
    if (SIN_CUPO.test(texto) || hayTramite.test(texto)) break;
  }
  if (SIN_CUPO.test(texto)) {
    r.estado = 'sin_cupo';
  } else {
    const lineas = texto.split('\n').map(s => s.trim()).filter(Boolean);
    const tramites = lineas.filter(l => hayTramite.test(l));
    r.tramites = tramites.slice(0, 20);
    const ciudad = new RegExp(CIUDAD, 'i');
    const deMiCiudad = tramites.filter(l => ciudad.test(l));
    if (deMiCiudad.length) {
      // Solo avisa si el cupo es de la seccional buscada (Bogotá). Cupos de otras ciudades no sirven.
      r.estado = 'hay_cupo';
      r.tramites = deMiCiudad.slice(0, 20);
      r.detalle = 'Hay trámite para la ciudad buscada.';
    } else if (tramites.length) {
      r.estado = 'sin_cupo';
      r.detalle = 'Solo hay cupo en otras ciudades: ' + tramites.slice(0, 5).join(' | ');
    } else {
      r.estado = 'revisar';
      r.detalle = 'No salió el aviso ni la lista de trámites; revisar captura.';
    }
  }
} catch (e) {
  r.estado = 'error';
  r.detalle = String(e.message || e);
} finally {
  await page.screenshot({ path: 'captura.png', fullPage: true }).catch(() => {});
  guardar(r);
  await browser.close();
}
