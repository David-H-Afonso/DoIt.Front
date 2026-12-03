# DoIt Web

[English](README.md) · [API](https://github.com/David-H-Afonso/DoIt.Api) · [Cambios](CHANGELOG.md) · [Actions](https://github.com/David-H-Afonso/DoIt.Front/actions)

DoIt es una aplicación web pensada para móviles que organiza tareas personales y compartidas, rutinas recurrentes, calendarios y recordatorios. Este repositorio contiene el frontend de React, TypeScript y Vite; la API guarda las cuentas, tareas y preferencias de avisos.

## Ejecutar en local

Necesitas **Node.js 22.12 o posterior de la serie 22.x**, **npm 10** y la [API de DoIt](https://github.com/David-H-Afonso/DoIt.Api) **0.6.0 o posterior** en ejecución para los controles de tareas descritos abajo.

```sh
git clone https://github.com/David-H-Afonso/DoIt.Front.git
cd DoIt.Front
npm ci --include=optional
npm run dev -- --host localhost
```

Abre **http://localhost:5173** e inicia sesión. El servidor de desarrollo redirige `/api` a **http://localhost:5098**. Puedes definir `VITE_API_URL` en `.env.local` con el origen de la API, sin `/api`. Si el navegador se conecta directamente, permite el origen de la web en la API. La configuración del navegador no debe incluir credenciales.

## Compilar y probar

```sh
npm run build
npm run lint
npm run test
```

La compilación genera `dist/`. Arranca el servidor de desarrollo antes de `npm run cypress:run`; más abajo se listan los casos específicos. La imagen `ghcr.io/david-h-afonso/doit.front:latest` sirve la aplicación con nginx. Ponla en la red de la API de modo que resuelva `doit-api:8080` para las peticiones del mismo origen a `/api`.

Mantén `package-lock.json` versionado y usa `npm ci --include=optional`. `--package-lock=false` recalcula las dependencias y puede provocar un fallo de Arborist en npm 10. Si npm 11 indica que faltan variantes de `@parcel/watcher-*`, prueba con npm 10 antes de cambiar el lockfile.

CI y Docker usan `CYPRESS_INSTALL_BINARY=0` para omitir la descarga del binario del ejecutor al compilar; las pruebas Vitest siguen activas. Para ejecutar Cypress localmente, instala el binario con `npm ci` o `npx cypress install`.

## Interfaz móvil

- Todas las rutas, incluida la autorización de cuenta, comparten la tipografía Inter local y los estilos de `src/App.scss` y `src/assets/styles/`. La licencia de la fuente está en `/licenses/Inter-OFL.txt`. Los estilos específicos de tareas están en `components/Tasks/TaskWorkspace.scss`.
- En móvil, la navegación respeta las áreas seguras. Las hojas de tareas y eventos gestionan el foco y el desplazamiento del fondo; los menús se cierran con Escape o al pulsar fuera. Calendario y Estadísticas se cargan bajo demanda.
- Mantén la interfaz adaptable y los textos preparados para traducción. Usa Vitest para pruebas de componentes y Cypress para recorridos completos.

## Tareas y avisos

- Las tareas se agrupan y ofrecen filtros de zona, recurrencia, orden y estado de aviso. Pulsa el nombre para editar. Las acciones compartidas identifican a quién afectan.
- El círculo de la fila completa la ocurrencia actual o deshace una finalización permitida. Completar antes de tiempo se señala expresamente. Las tareas únicas completadas pasan a Archivadas, donde puedes restaurarlas; las tareas compartidas muestran el progreso parcial.
- **Seleccionar** muestra casillas para gestionar hasta 500 tareas propias visibles en una sola operación. No completa tareas. **Silenciar** desactiva los cinco tipos de avisos de la tarea; deshacer restaura sus valores anteriores y la antelación.
- Pulsa el estado del aviso para abrir sus ajustes. **Usar configuración general** restaura la herencia. En tareas de la casa, solo el creador cambia los avisos compartidos. La activación del dispositivo sigue en Perfil y es independiente de los avisos de tarea y la bandeja de entrada.
- La interfaz usa `GET /api/notifications/tasks` y `PUT /api/notifications/tasks` para guardar en una operación. Los endpoints individuales siguen disponibles y esta pantalla no requiere una migración de base de datos.

Con Vite en ejecución, puedes lanzar estas pruebas de navegador por separado:

```sh
npm run cypress:run -- --spec cypress/e2e/task-notifications.cy.ts
npm run cypress:run -- --spec cypress/e2e/task-completion.cy.ts
npm run cypress:run -- --spec cypress/e2e/responsive-workspace.cy.ts
```

## Ayuda y licencia

Si la web no se conecta, comprueba `/api/health` en la API de DoIt y el origen de la API en el navegador. Comunica errores reproducibles en [GitHub Issues](https://github.com/David-H-Afonso/DoIt.Front/issues). [MIT](LICENSE.md).
