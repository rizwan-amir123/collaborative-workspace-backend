# 🚀 Collaborative Workspace Platform - Backend Engine

A **production-ready**, **multi-tenant**, **real-time collaborative workspace backend** built with **NestJS**. The platform is designed for scalability, low-latency communication, and horizontal deployment by combining **PostgreSQL** for persistent storage with **Redis Pub/Sub** for distributed real-time event propagation.

---

# ✨ Features

* 🔐 **JWT Authentication**

  * Stateless authentication using JWT access tokens
  * Password hashing with secure cryptographic algorithms
  * Route protection using NestJS Guards

* ⚡ **Real-Time Collaboration**

  * WebSocket communication powered by Socket.io
  * Multi-room collaborative workspaces
  * Instant synchronization between connected clients

* 🌐 **Distributed Redis Event Bus**

  * Redis Pub/Sub for cross-instance event broadcasting
  * Enables horizontal scaling across multiple backend servers
  * Maintains real-time state consistency

* 🗄️ **PostgreSQL + Prisma ORM**

  * Fully relational database design
  * Type-safe database access
  * Automated migrations and schema management
  * Cascade relations and transactional integrity

* 📚 **Interactive API Documentation**

  * Swagger/OpenAPI integration
  * Interactive endpoint testing
  * Complete request/response schema documentation

---

# 🏗️ System Architecture

```
                        +----------------------+
                        |      Frontend        |
                        | (React / Next.js)    |
                        +----------+-----------+
                                   |
                          HTTP / WebSocket
                                   |
                    +--------------v--------------+
                    |        NestJS Backend       |
                    |-----------------------------|
                    | Authentication (JWT)        |
                    | REST Controllers            |
                    | Socket.io Gateway           |
                    | Business Logic Services     |
                    +------+--------------+-------+
                           |              |
                 Prisma ORM|              |Redis Pub/Sub
                           |              |
          +----------------v--+      +----v-------------+
          |    PostgreSQL      |      |      Redis       |
          | Persistent Storage |      | Event Broker     |
          +--------------------+      +------------------+
```

The architecture separates **persistent transactional storage** from **real-time communication**, allowing the application to scale efficiently while maintaining strong consistency for stored data and low latency for collaborative events.

---

# 🛠 Technology Stack

| Layer               | Technology      |
| ------------------- | --------------- |
| Backend Framework   | NestJS v11      |
| Language            | TypeScript      |
| ORM                 | Prisma ORM v7   |
| Database            | PostgreSQL      |
| Database Hosting    | Neon            |
| Real-Time Transport | Socket.io       |
| Event Broker        | Redis Pub/Sub   |
| Authentication      | JWT             |
| API Documentation   | Swagger/OpenAPI |
| Package Manager     | pnpm            |

---

# 📦 Getting Started

## Prerequisites

Before running the project, ensure the following are installed:

* Node.js **18+**
* pnpm
* PostgreSQL
* Redis Server

---

# ⚙️ Installation

Clone the repository and install dependencies:

```bash
pnpm install
```

---

# 🔑 Environment Configuration

Create a local environment file:

```bash
cp .env.example .env
```

Configure the required variables:

```env
DATABASE_URL=

JWT_SECRET=

REDIS_HOST=
REDIS_PORT=

PORT=3000
```

---

# 🗄️ Database Migration

Run the Prisma migrations:

```bash
pnpm prisma migrate dev --name init
```

Generate the Prisma client:

```bash
pnpm prisma generate
```

---

# ▶️ Running the Development Server

Start the application in development mode:

```bash
pnpm run start:dev
```

The server will automatically reload whenever source files change.

---

# 📖 API Documentation

After the server starts, open:

```
http://localhost:3000/api
```

to access the interactive Swagger UI where you can explore and test all available endpoints.

---

# 🔄 Backend Request Flow

```
Client Request
      │
      ▼
NestJS Controller
      │
      ▼
Authentication Guard (JWT)
      │
      ▼
Business Service
      │
      ├──────────────► Prisma ORM ─────► PostgreSQL
      │
      └──────────────► Redis Pub/Sub ──► WebSocket Gateway
                                      │
                                      ▼
                          Connected Workspace Clients
```

---

# 📈 Scalability

The backend is designed to scale horizontally:

* Multiple NestJS instances can run simultaneously.
* Redis Pub/Sub synchronizes events across all instances.
* PostgreSQL provides durable transactional storage.
* WebSocket connections remain synchronized regardless of which server receives the event.

This architecture allows thousands of concurrent collaborative users while maintaining low latency and high consistency.

---

# 🏗️ System Architecture

The backend follows a **Modular Monolith** architecture optimized for **high-concurrency real-time collaboration**. The application is organized into independent feature modules while sharing a single deployable codebase, making development simple while allowing horizontal scaling through Redis Pub/Sub.

## Architecture Layers

### 🔹 API Layer (NestJS)

* Handles RESTful HTTP requests
* Exposes authenticated CRUD endpoints
* Validates incoming DTOs
* Coordinates business logic through services
* Hosts Socket.io gateways for real-time communication

### 🔹 Data Layer (Prisma + PostgreSQL)

* Persistent relational storage
* ACID-compliant transactions
* Type-safe database access via Prisma ORM
* Automatic migrations and schema synchronization

### 🔹 State Layer (Redis Pub/Sub)

* Distributed event broker
* Synchronizes WebSocket events across multiple backend instances
* Enables horizontal scaling without sticky sessions
* Broadcasts chat messages and document patches in real time

---

## System Diagram

```mermaid
graph TD

Client[Client Frontend]

Client -->|HTTP REST| API[NestJS API Layer]

Client -->|Socket.io| WS[Realtime Gateway]

API --> Service[Application Services]

Service --> DB[(PostgreSQL)]

WS --> Redis[(Redis Pub/Sub)]

WS --> DB

Redis --> WS
```

---

# 📂 Project Structure

The project is organized into feature-based modules, keeping controllers, services, DTOs, and business logic isolated for maintainability and scalability.

```text
src/
├── auth/              # JWT authentication strategy, guards, login/register
├── chat/              # Socket.io gateway for chat functionality
├── documents/         # Collaborative editing logic and patch broadcasting
├── workspace/         # Multi-tenant workspace management
├── prisma/            # Prisma service and database provider
├── common/            # Shared decorators, guards, filters, interceptors
├── config/            # Environment configuration
├── app.module.ts
├── main.ts            # Application bootstrap
└── ...
```

---

# 🛣️ API Routes

All endpoints require JWT authentication unless otherwise specified.

| Method | Endpoint                 | Description                      |
| ------ | ------------------------ | -------------------------------- |
| POST   | `/auth/register`         | Register a new user              |
| POST   | `/auth/login`            | Authenticate and receive JWT     |
| POST   | `/workspaces`            | Create a collaborative workspace |
| GET    | `/workspaces`            | List all user workspaces         |
| GET    | `/channels/:id/messages` | Fetch channel message history    |
| GET    | `/documents/:id`         | Fetch current document contents  |

---

# ⚡ WebSocket Events

The platform uses persistent Socket.io connections for low-latency bi-directional communication.

| Event             | Direction       | Payload                  | Description                            |
| ----------------- | --------------- | ------------------------ | -------------------------------------- |
| `joinChannel`     | Client → Server | `{ channelId }`          | Join a chat channel                    |
| `sendMessage`     | Client → Server | `{ channelId, content }` | Broadcast a chat message               |
| `joinDocument`    | Client → Server | `{ docId }`              | Join collaborative document room       |
| `syncDocument`    | Client → Server | `{ docId, patch }`       | Broadcast document patch               |
| `newMessage`      | Server → Client | `{ messageObject }`      | Receive new chat message               |
| `documentUpdated` | Server → Client | `{ patch, userId }`      | Receive collaborative document updates |

---

# 🔄 Request Lifecycle

```text
Client
   │
   ▼
REST API / WebSocket Gateway
   │
   ▼
Authentication Guard (JWT)
   │
   ▼
Application Service
   │
   ├────────► Prisma ORM ─────────► PostgreSQL
   │
   └────────► Redis Pub/Sub ──────► Connected WebSocket Nodes
                                      │
                                      ▼
                             Connected Client Applications
```

This architecture cleanly separates **persistent storage**, **business logic**, and **real-time state propagation**, allowing the backend to support thousands of concurrent collaborative users while remaining easy to maintain and extend.

# 🔗 Frontend Repository

This frontend application is designed to work with 

**GitHub Repository:**
https://github.com/rizwan-amir123/collaborative-workspace-ui

