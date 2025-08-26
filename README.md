# API2025 – Trabajo Práctico Obligatorio

Plataforma de **e-commerce** desarrollada en **Java Spring Boot (backend)** y **React (frontend)** para el TPO de Aplicaciones Interactivas – Segundo Cuatrimestre 2025.

---
## 🔎 Testeo con Postman

### 1. Importar colección
1. Abrir **Postman**.
2. Click en **Import** → **Upload Files**.
3. Seleccionar el archivo [`API2025-Ecommerce.postman_collection.json`](./backend/Postman/API2025-Ecommerce.postman_collection.json).

### 2. Variables de la colección
- `{{baseUrl}}` → por defecto `http://localhost:4002`
- `{{token}}` → se setea automáticamente al loguearse
- `{{sampleEmail}}` y `{{samplePassword}}` → usados en el register/login inicial

### 3. Flujos disponibles
La colección está organizada en carpetas:

#### 🟢 Auth
- `POST /api/auth/register` → crea un usuario nuevo  
- `POST /api/auth/login` → devuelve JWT (se guarda en `{{token}}` automáticamente)

#### 🟡 Productos (público)
- `GET /api/productos` → lista todos con paginación y orden  
- `GET /api/productos?categoria=1&min=1000&max=5000` → ejemplo de filtros  
- `GET /api/productos/{id}` → detalle de producto

#### 🔒 Productos (CRUD con token)
Estas requieren el **Bearer Token** obtenido en el login:
- `POST /api/productos` → crea un producto
- `PUT /api/productos/{id}` → modifica producto
- `DELETE /api/productos/{id}` → elimina producto

#### 📂 Catálogos (opcional)
- `GET /api/marcas`, `POST /api/marcas`
- `GET /api/categorias`, `POST /api/categorias`

### 4. Ejemplo de uso rápido
1. **Registrar** usuario con `POST /api/auth/register`.
2. **Loguearse** con `POST /api/auth/login` → copia el token en `{{token}}`.
3. **Consultar productos** con `GET /api/productos`.
4. **Crear/editar/borrar productos** usando el token en los headers.
