# TrashGo

Recogida de residuos a domicilio. Pides, pagas, te lo recogen.

**Stack:** React 18 + Express + MongoDB  
**Deploy:** Vercel (front) + Render (back)

## Lo que hace

- Registro con rol (usuario/rider) y país
- Solicitud de recogida: eliges tipo, peso, cuándo y pagan
- El rider acepta, completa y cobra el 80%
- Notificaciones, historial, incidencias, reagendar

## Estructura rápida

```
backend/  → server.js, controllers, models, routes
frontend/ → App.js, components/, services/api.js
```

## Variables

Backend: `MONGO_URI`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`  
Frontend: `REACT_APP_API_URL`
