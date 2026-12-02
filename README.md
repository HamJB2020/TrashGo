# TrashGo

**On-demand waste collection platform.** A customer schedules a pickup, pays online, and a rider accepts and collects it — with live requests, role-based dashboards and a full audit trail.

[![Live demo](https://img.shields.io/badge/Live_demo-trash--go--ashy.vercel.app-00C853?style=flat-square&logo=vercel&logoColor=white)](https://trash-go-ashy.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com)

## Overview

TrashGo is a full-stack marketplace that connects households with independent waste collectors. It covers the entire flow: registration with role selection, a request form with waste type, weight, address and schedule, online payment, rider assignment, completion, notifications, incidents and rescheduling.

The project is a single repository with an Express/MongoDB API and a React SPA, both deployed independently.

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
| `GET` | `/health` | Service health check |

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

The API exposes `GET /health` for uptime checks and deployments.

## Deployment notes

The public demo runs the API on Render's free tier, which suspends idle instances. The first request after a period of inactivity can take up to a minute while the service wakes up. The frontend is a static build hosted on Vercel.

## Roadmap

- [ ] Integration tests for the pickup lifecycle (create → pay → accept → complete)
- [ ] Automatic fare calculation by weight and distance
- [ ] Rider location streaming instead of static pickup coordinates
- [ ] Role-specific rate limiting and refresh tokens

## License

MIT — see [LICENSE](LICENSE).

## Español

Plataforma de recogida de residuos a domicilio. El cliente solicita una recogida, paga y un rider la acepta y la completa. Incluye roles de usuario y rider, 16 tipos de residuo, mapa, pagos, notificaciones, incidencias, reagendado y registro de auditoría. Backend Express + MongoDB, frontend React + Tailwind, desplegado en Render y Vercel. Instrucciones de instalación y referencia completa de la API en las secciones anteriores.
