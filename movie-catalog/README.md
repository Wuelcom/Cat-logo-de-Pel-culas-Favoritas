# Catálogo de Películas Favoritas — Guía de Arranque

Sigue estos pasos para instalar, configurar y arrancar el proyecto en tu máquina.

## Prerrequisitos
- Node.js LTS (recomendado `v18.x` o `v20.x`). Verifica con `node -v`.
- NPM (incluido con Node). Verifica con `npm -v`.
- Acceso a una cuenta de Firebase y una API key de OMDb.

## Instalación
1. Abre una terminal en la carpeta del proyecto: `c:\Users\Allan Castillo\Documents\Entrevista\Cat-logo-de-Pel-culas-Favoritas`.
2. Entra a la app: `cd movie-catalog`.
3. Instala dependencias: `npm install`.
   - Si PowerShell bloquea scripts, usa: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` y ejecuta de nuevo.

## Configuración
### Firebase
1. En Firebase Console, ve a Configuración del proyecto > General > Tu aplicación (Web) > Config.
2. Copia tu objeto de configuración y reemplaza los campos en `src\firebase.js`:
   - `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.
3. Guarda el archivo.

### OMDb
1. Obtén una API key gratuita en `http://www.omdbapi.com/apikey.aspx`.
2. En `src\services\movieService.js`, reemplaza el valor de `OMDB_API_KEY` por tu clave.

## Arrancar en desarrollo
1. Desde `movie-catalog`, inicia el servidor: `npm start`.
2. Abre `http://localhost:3000`.
3. Si ves avisos deprecados de Webpack Dev Server, son informativos y no bloquean la app.

## Compilar para producción
- Ejecuta: `npm run build`.
- Sirve la carpeta `build` con tu servidor estático favorito (por ejemplo `npx serve -s build`).

## Solución de problemas
- API key de Firebase no válida: verifica que tu `apiKey` y `appId` correspondan al mismo proyecto; pega la config exacta desde la consola de Firebase.
- Error de ejecución en PowerShell: ejecuta `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` antes de `npm start`.
- Puerto en uso: cierra el servidor y vuelve a ejecutar `npm start` o cambia el puerto con `set PORT=3001 && npm start` (Windows) / `PORT=3001 npm start` (Unix).
- Dependencias corruptas: borra `node_modules` y `package-lock.json`, luego `npm install`.
- Versiones de Node incompatibles: usa Node LTS (`18` o `20`).

## Credenciales
- No subas tus claves reales a repos públicos. Usa variables de entorno si despliegas en producción.

Con esto podrás instalar, configurar y arrancar el proyecto paso a paso correctamente.
