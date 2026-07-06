# PLASTEX — Sitio Corporativo + Portal de Empleados

Stack: **React 18 + TypeScript + Vite + Tailwind CSS**  
Servidor: **Go 1.23** (sirve el SPA compilado)  
Contenedor: **Docker** con build multietapa

---

## Correr con Docker (recomendado)

```bash
# Construir y levantar
docker compose up --build

# La app queda disponible en:
http://localhost:8080
```

Para detenerlo:
```bash
docker compose down
```

---

## Desarrollo local (sin Docker)

```bash
npm install
npm run dev
# http://localhost:5173
```

---

## Portal de Empleados

Acceso: botón **"Portal Empleados"** en el navbar (ícono candado)  
Demo: cualquier correo + contraseña de 4+ caracteres

**Módulos incluidos:**
- Dashboard con KPIs y gráficos
- Gestión de Inventarios (CRUD completo)
- Reconstrucción Inteligente de Inventarios
- Reportes y Estadísticas

---

## Health check

```
GET http://localhost:8080/health
→ {"status":"ok","app":"PLASTEX"}
```

---

## Estructura del proyecto

```
├── src/
│   └── app/
│       ├── App.tsx              # Enrutador principal
│       ├── pages/               # Páginas públicas
│       ├── employee/            # Portal de empleados
│       ├── components/          # Navbar, Footer, UI
│       └── lib/                 # Tipos y datos
├── server/
│   ├── main.go                  # Servidor Go
│   └── go.mod
├── Dockerfile                   # Build multietapa Node → Go → Alpine
└── docker-compose.yml
```
