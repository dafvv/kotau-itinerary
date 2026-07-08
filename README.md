# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Developing with Docker

This project includes a fully containerized development environment using Docker to ensure all developers use the same Node.js version and avoid OS-specific issues.

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) installed and running.
- [Docker Compose](https://docs.docker.com/compose/install/) (usually included with Docker Desktop).

### Getting Started
1. Ensure your `.env` file is present (copy from `.env.example` if needed).
2. Start the development server using Docker Compose:
   ```bash
   docker compose up
   ```
   *Add the `-d` flag to run it in the background.*

3. The application will be available at `http://localhost:5173`. Any changes you make to the source code locally will automatically hot-reload inside the container.

### Troubleshooting
- **Hot-reloading not working on Windows/WSL2**: The `docker-compose.yml` is configured to use polling (`CHOKIDAR_USEPOLLING=true`), which usually solves this. If it's still not working, try restarting Docker.
- **Dependency Issues**: If you add new packages in `package.json`, you must rebuild the image:
  ```bash
  docker compose up --build
  ```
