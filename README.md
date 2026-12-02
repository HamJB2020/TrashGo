# TrashGo

**On-demand waste collection platform.** A customer schedules a pickup, pays online, and a rider accepts and collects it — with live requests, role-based dashboards and a full audit trail.

[![Frontend](https://img.shields.io/badge/Frontend-trash--go--ashy.vercel.app-000000?style=flat-square&logo=vercel&logoColor=white)](https://trash-go-ashy.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com)

## Overview

TrashGo is a full-stack marketplace that connects households with independent waste collectors. It covers the entire flow: registration with role selection, a request form with waste type, weight, address and schedule, online payment, rider assignment, completion, notifications, incidents and rescheduling.

The project is a single repository with an Express/MongoDB API and a React SPA, both deployed independently.

> **Demo status:** the frontend is online, but the API is currently being redeployed on Render. Until it is back, the interface loads without data — run the stack locally with the steps below for a full walkthrough.

## Features

**Customers**
- Account registration with role selection (`usuario` / `rider`) and country
- Pickup requests with 16 waste categories, weight, urgency, address and map coordinates
- Online payment, payment history and request status tracking
- Reschedule or cancel a request, open incidents, receive notifications

**Riders**
- Dedicated rider dashboard with available requests filtered by country
- Accept, complete and track collections; 80% of the fare is credited to the rider
- Personal earnings history

**Platform**
- JWT authentication with bcrypt password hashing
- Role-based access control on every protected route
- Audit log of sensitive operations (`Auditoria` collection)
- Input limits, Helmet security headers and a CORS allowlist
- Notification system with unread counter

## Architecture

```mermaid
flowchart LR
    A[React SPA<br/>Vercel] -->|REST / JWT| B[Express API<br/>Render]
    B --> C[(MongoDB Atlas)]
    B --> D[Notification & audit services]
    A --> E[Leaflet maps]
```

```text
backend/    Express API — routes, controllers, models, middleware
frontend/   React SPA — pages, components, API service, Tailwind
postman/    Ready-to-import API collection
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Tailwind CSS, Axios, Leaflet / React-Leaflet, SweetAlert2 |
| Backend | Node.js 18+, Express 4, Mongoose 8, JWT, bcryptjs, Helmet, CORS, dotenv |
| Database | MongoDB |
| Deployment | Vercel (frontend) · Render (API) |

## API reference

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Obtain a JWT |
| `GET` `PUT` `DELETE` | `/auth/perfil` | Read, update or delete the current profile |
| `GET` | `/recogidas/disponibles` | List paid, unassigned requests |
| `POST` | `/recogidas` | Create a pickup request |
| `GET` | `/recogidas/mis-recogidas` | Requests created by the current customer |
| `GET` | `/recogidas/mis-aceptadas` | Requests accepted by the current rider |
| `GET` | `/recogidas/historial-pagos` | Rider earnings history |
| `GET` | `/recogidas/:id` | Request detail |
| `PUT` | `/recogidas/:id/aceptar` | Rider accepts a request |
| `PUT` | `/recogidas/:id/completar` | Rider completes a request |
| `PUT` | `/recogidas/:id/pagar` | Customer pays a request |
| `PUT` | `/recogidas/:id/reagendar` | Reschedule a request |
| `PUT` | `/recogidas/:id/cancelar` | Cancel a request |
| `GET` | `/notificaciones` · `/notificaciones/no-leidas` | List notifications / unread count |
| `PUT` | `/notificaciones/:id/leer` | Mark a notification as read |
| `POST` | `/contacto` | Contact form |
| `POST` | `/incidencias` | Report an incident |
| `GET` | `/health` | Liveness check, includes database state |
| `GET` | `/ready` | Readiness check, `503` while the database is unavailable |

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/HamJB2020/TrashGo.git
cd TrashGo
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # fill in the values
npm run dev
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `PORT` | API port (default `5000`) |
| `FRONTEND_URL` | Allowed origin for CORS |

### 3. Frontend

```bash
cd ../frontend
npm install
cp .env.example .env
npm start
```

| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Base URL of the API, e.g. `http://localhost:5000/api` |
| `REACT_APP_ENV` | `development` or `production` |

## Deployment

The API targets Render and the SPA targets Vercel. A [`render.yaml`](render.yaml) blueprint is included for one-click service creation.

| Render setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Environment | `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL` (plus optional `JWT_EXPIRATION`, `PORT`) |

**Checklist**

1. Set `MONGO_URI` to the Atlas connection string including the database name (`/trashgo`).
2. In MongoDB Atlas → *Network Access*, allow Render's egress: `0.0.0.0/0` (the free tier has no static IPs).
3. Set `FRONTEND_URL` to the deployed frontend origin — the API rejects unknown origins.
4. Health check must point to `/health`; `/ready` returns `503` while the database is down.

**Troubleshooting a failed deploy**

- `502` or a restart loop right after deploy: the API cannot reach MongoDB. Check `MONGO_URI` and the Atlas IP allowlist; the logs now show `[db] connection to <host> failed: <reason>` without exposing credentials.
- The process stays alive when the database is unreachable and retries with exponential backoff, so a database outage no longer marks the deploy as crashed.
- Free instances suspend when idle, so the first request after inactivity can take up to a minute.

The frontend is a static build hosted on Vercel and reads the API URL from `REACT_APP_API_URL`.

## Roadmap

- [ ] Integration tests for the pickup lifecycle (create → pay → accept → complete)
- [ ] Automatic fare calculation by weight and distance
- [ ] Rider location streaming instead of static pickup coordinates
- [ ] Role-specific rate limiting and refresh tokens

## License

MIT — see [LICENSE](LICENSE).

## Español

Plataforma de recogida de residuos a domicilio. El cliente solicita una recogida, paga y un rider la acepta y la completa. Incluye roles de usuario y rider, 16 tipos de residuo, mapa, pagos, notificaciones, incidencias, reagendado y registro de auditoría. Backend Express + MongoDB, frontend React + Tailwind, desplegado en Render y Vercel. Incluye `/health` (liveness) y `/ready` (readiness) y un blueprint `render.yaml` con la configuración del servicio. Instrucciones de instalación y referencia completa de la API en las secciones anteriores.
