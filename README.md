# Frontend Examen

Esta es la aplicación frontend para el proyecto Examen, construida con React, TypeScript y Vite. Proporciona una interfaz de usuario para interactuar con el backend, permitiendo la gestión de clientes, mesas, reservas y usuarios.

## Características

*   **Autenticación de Usuario:** Interfaz de inicio de sesión y registro.
*   **Gestión de Clientes:** Visualización, creación, edición y eliminación de clientes, con historial de reservas.
*   **Gestión de Mesas:** Visualización y gestión del estado de las mesas, con acciones de creación, edición y cambio de estado.
*   **Gestión de Reservas:** Formulario para crear nuevas reservas y visualización de calendario.
*   **Gestión de Usuarios:** (Para administradores) Visualización y gestión de usuarios y sus roles.
*   **Actualizaciones en Tiempo Real:** Interfaz de usuario que reacciona a los cambios del backend a través de WebSockets.

## Tecnologías Utilizadas

*   **Framework:** React
*   **Lenguaje:** TypeScript
*   **Empaquetador/Servidor de Desarrollo:** Vite
*   **Estilos:** Tailwind CSS
*   **Enrutamiento:** React Router DOM
*   **Gestión de Estado:** Context API
*   **Comunicación con Backend:** Axios, Socket.IO Client
*   **Calendario:** FullCalendar

## Configuración del Proyecto

1.  **Clonar el repositorio:**
    ```bash
    git clone <url-del-repositorio>
    cd app-examen
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Dependencia del Backend:**
    Asegúrese de que la aplicación de backend (`backend-examen`) esté en ejecución, ya que esta aplicación frontend se comunica con ella para obtener datos y funcionalidades.

## Ejecución del Proyecto

*   **Modo Desarrollo:**
    ```bash
    npm run dev
    ```
    Esto iniciará el servidor de desarrollo de Vite y abrirá la aplicación en su navegador (generalmente en `http://localhost:5173`).

*   **Construir para Producción:**
    ```bash
    npm run build
    ```
    Esto compilará la aplicación para producción en la carpeta `dist/`.

## Licencia

Este proyecto está bajo la Licencia MIT.