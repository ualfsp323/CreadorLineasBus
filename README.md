# CreadorLineasBus

Proyecto de ejemplo con:

- Frontend: Angular
- Backend: Spring Boot
- Base de datos: MySQL

## Levantar el proyecto

Desde la raiz del proyecto:

```bash
docker compose up --build -d
```

## URLs

- Frontend: http://localhost:4200
- Backend API: http://localhost:8081/api/lineas
- MySQL: localhost:3306

## Nota

La Linea 11 y sus paradas se cargan automaticamente desde el frontend al consultar las lineas.

Hay que esperar 2mint luego de hacer el docker compose para que se buildee bien la app
