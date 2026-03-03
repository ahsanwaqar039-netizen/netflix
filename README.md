# Netflix Clone — Full-Stack Streaming Platform

A high-performance, containerized streaming platform clone built with a modern microservices architecture. This project features a robust backend, an AI-powered recommendation engine, and a premium frontend experience.

## 🚀 Features

- **Full-Stack Orchestration**: Entire ecosystem (Frontend, Backend, AI, DB, Redis, Nginx) running in Docker.
- **AI Recommendation System**: Python/FastAPI based service for personalized content suggestions.
- **Secure Authentication**: JWT-based auth with Role-Based Access Control (RBAC).
- **Admin Dashboard**: Comprehensive management system for content, users, and analytics.
- **Modern UI**: High-fidelity Netflix-inspired interface built with Next.js and premium CSS.
- **Self-Healing Infrastructure**: Docker health checks and Nginx reverse proxy for high availability.

## 🛠️ Tech Stack

| Component      | Technology                                     |
| -------------- | ---------------------------------------------- |
| **Frontend**   | Next.js 14+, TypeScript, Vanilla CSS (Premium) |
| **Backend**    | .NET 8 Web API, Entity Framework Core          |
| **AI Service** | Python 3.11, FastAPI, Scikit-learn             |
| **Database**   | PostgreSQL 16                                  |
| **Caching**    | Redis 7                                        |
| **Gateway**    | Nginx (Reverse Proxy & Load Balancer)          |
| **DevOps**     | Docker, Docker Compose                         |

## 📦 Project Structure

```bash
├── ai-service/     # Python FastAPI AI Engine
├── backend/        # .NET 8 Core API
├── frontend/       # Next.js Web App
├── nginx/          # Nginx Configuration & Dockerfile
├── docker-compose.yml
└── .env.development
```

## 🛠️ Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ensure it's running)
- [PostgreSQL](https://www.postgresql.org/) (optional, if using local DB)

### Running with Docker (Recommended)

1. **Clone the repository**:

   ```bash
   git clone https://github.com/ahsanwaqar039-netizen/netflix.git
   cd netflix
   ```

2. **Configure Environment**:
   Ensure `.env.development` is present in the root directory.

3. **Build and Start**:

   ```bash
   docker compose --env-file .env.development up -d --build
   ```

4. **Access the App**:
   - Web UI: [http://localhost](http://localhost)
   - API Swagger: [http://localhost/api/swagger](http://localhost/api/swagger)
   - AI Health: [http://localhost/ai/health](http://localhost/ai/health)

### Using Local Database (pgAdmin4)

The current configuration is set to use the host's local PostgreSQL. Ensure your local Postgres is running on port `5432` with a database named `netflix`.

## ⚙️ Environment Variables

Key variables in `.env.development`:

- `DB_PASSWORD`: Your local Postgres password
- `REDIS_PASSWORD`: Password for the Redis container
- `JWT_KEY`: Secret key for token signing (min 64 chars)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Developed by [Ahsan Waqar](https://github.com/ahsanwaqar039-netizen)
