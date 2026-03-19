const puppeteer = require('puppeteer');
const fs = require('fs/promises');
const path = require('path');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function obtenerTiemposDeEspera() {
  const browser = await puppeteer.launch({
    headless: true, // Ejecutar sin cabeza (sin interfaz gráfica)
    args: ['--no-sandbox', '--disable-setuid-sandbox'], 
  });

  const page = await browser.newPage();
  await page.goto('https://www.surbusalmeria.es/tiempos-de-espera/linea/11', { waitUntil: 'networkidle2' });

  // Esperar hasta que los elementos 'li' estén disponibles
  await page.waitForSelector('li.waitTimeBusStop');

  // Hacer clic en cada "li" para cargar los tiempos de espera
  const elementos = await page.$$('li.waitTimeBusStop');
  
  for (let i = 0; i < elementos.length; i++) {
    const elemento = elementos[i];
    
    // Hacer clic en cada elemento
    await elemento.click();

    // Esperar un poco para asegurarse de que el tiempo de espera se haya actualizado
    await delay(1000); // Espera de 1 segundo
  }

  // Extraer los tiempos de espera después de los clics
  const tiemposDeEspera = await page.evaluate(() => {
    const paradas = [];
    const elementos = document.querySelectorAll('li.waitTimeBusStop');
    
    elementos.forEach((elemento) => {
      const nombre = elemento.querySelector('.data .name').innerText;
      const tiempo = elemento.querySelector('.data .value').innerText;
      const id = elemento.querySelector('.iconBusStop .label').innerText;
      
      paradas.push({
        id: id.trim(),
        nombre: nombre.trim(),
        tiempo_espera: tiempo.trim(),
      });
    });

    return paradas;
  });

  console.log(tiemposDeEspera);

  const contenidoJson = {
    generado_en: new Date().toISOString(),
    total_paradas: tiemposDeEspera.length,
    paradas: tiemposDeEspera,
  };

  const rutaSalida = path.join(__dirname, 'tiempos_de_espera.json');
  await fs.writeFile(rutaSalida, JSON.stringify(contenidoJson, null, 2), 'utf8');
  console.log(`Datos guardados en: ${rutaSalida}`);

  await browser.close();
}

obtenerTiemposDeEspera();