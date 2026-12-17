# Práctica 2 de DSSS

Aplicación de demostración para uso local con Node.js 24. La base SQLite de la práctica contiene datos de ejemplo y contraseñas en texto claro. No utilices credenciales reales ni expongas el servicio a Internet.

## Ejecución

Desde la raíz del proyecto, instala las dependencias y arranca la API.

```sh
npm ci
npm ci --prefix server
npm run start-server
```

En otra terminal, ejecuta `npm run start-client` y abre http://localhost:8100. Para usar la versión compilada, ejecuta `npm run build` y después `node index.js`. Está disponible en http://localhost:4200.

## Comprobaciones

- `node --test server/index.test.js` prueba la API con una base de datos en memoria.
- `npm run lint` revisa el cliente.
- `npm test -- --watch=false --browsers=ChromeHeadless` ejecuta las pruebas del cliente con Chrome instalado.

En cada push, GitHub Actions ejecuta Snyk sobre las dependencias de producción de los dos proyectos y publica el informe en Code scanning. Si el análisis termina sin alertas y se publica el informe, Actions genera el archivo security-threats.zip con los ficheros del commit. Este control no cubre las herramientas de desarrollo ni el código propio.
