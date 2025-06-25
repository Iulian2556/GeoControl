# GeoControl

GeoControl is a modular, production-grade RESTful API engineered with TypeScript, Node.js, Express, and TypeORM. Designed to manage distributed IoT infrastructures and monitor environmental metrics, the system implements a strict four-tier hierarchical topology (Networks, Gateways, Sensors, and Measurements).

The platform features role-based access control (RBAC), declarative OpenAPI 3.0 request/response schema validation, automated time-series statistical analysis with two-sigma outlier detection, dual-database compatibility (in-memory SQLite 3 for automated testing and MySQL 8 for containerized deployments), and an automated QA test harness.

---

## Architecture

GeoControl adopts a layered, service-oriented architecture with decoupled concerns, strict DTO/DAO boundary enforcement, and centralized error handling and logging.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="img/architecture.dark.png">
    <img src="img/architecture.png" alt="GeoControl System Architecture" width="100%">
  </picture>
</p>

### Domain Entity Hierarchy

The physical and logical IoT topology is organized into an ownership hierarchy:

- **Networks**: Top-level administrative groupings identified by unique network codes.
- **Gateways**: Field concentrators identified by MAC addresses, physically assigned to a specific network.
- **Sensors**: Field monitoring hardware nodes identified by MAC addresses, connected via gateways.
- **Measurements**: Time-stamped numerical observations collected by sensors, supporting temporal range queries and statistical anomaly detection.

---

## Tech Stack

| Domain | Technology / Library | Purpose |
| :--- | :--- | :--- |
| **Runtime & Language** | Node.js (v20+), TypeScript 5.7 | Strongly typed server runtime and compilation |
| **Web Framework** | Express 4.21 | HTTP request handling, middleware routing |
| **Data Persistence** | TypeORM 0.3.20 | Object-Relational Mapping, entity lifecycle, migrations |
| **Relational Databases** | MySQL 8.0 (`mysql2`) | Production persistent relational storage |
| **Embedded Database** | SQLite 3 (`sqlite3`) | Fast in-memory database for local test runs |
| **API Contract & Docs** | OpenAPI 3.0, `swagger-ui-express`, `express-openapi-validator` | Contract-first API schema validation and live UI |
| **Security & Auth** | JWT (`jsonwebtoken`), RBAC (`Admin`, `Operator`, `Viewer`) | Stateless authentication and role-based permissions |
| **Logging & Monitoring** | Winston 3.17 | Structured file logging (`combined.log`, `error.log`) |
| **Quality Assurance** | Jest 29, `ts-jest`, Supertest 7.1 | Unit testing, integration testing, E2E HTTP testing |
| **Containerization** | Docker, Docker Compose | Multi-container composition (Backend, Frontend, MySQL) |

---

## Statistical Analysis & Outlier Detection Engine

The system provides on-the-fly statistical processing and anomaly detection for time-series sensor measurements aggregated across individual sensors or entire networks.

### Mathematical Formulation

Given a series of $N$ measurement values $X = \{x_1, x_2, \dots, x_N\}$:

1. **Arithmetic Mean ($\mu$)**:
   $$\mu = \frac{1}{N} \sum_{i=1}^N x_i$$

2. **Population Variance ($\sigma^2$)**:
   $$\sigma^2 = \frac{1}{N} \sum_{i=1}^N (x_i - \mu)^2$$

3. **Standard Deviation ($\sigma$)**:
   $$\sigma = \sqrt{\sigma^2}$$

4. **Two-Sigma Thresholding ($\mu \pm 2\sigma$)**:
   $$\text{Threshold}_{\text{upper}} = \mu + 2\sigma, \quad \text{Threshold}_{\text{lower}} = \mu - 2\sigma$$

5. **Outlier Classification**:
   A measurement $x_i$ is flagged as an anomaly (`isOutlier = true`) if:
   $$x_i > \text{Threshold}_{\text{upper}} \quad \lor \quad x_i < \text{Threshold}_{\text{lower}}$$

This statistical computation is encapsulated within `src/services/statsService.ts`, ensuring deterministic and consistent evaluation across both sensor-level and network-aggregated endpoints.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="img/measurement-pipeline.dark.png">
    <img src="img/measurement-pipeline.png" alt="GeoControl Telemetry Ingestion & Outlier Detection Pipeline" width="100%">
  </picture>
</p>

---

## Setup & Installation

### Prerequisites

- **Node.js** (v20+ recommended LTS)
- **npm** (v10+)
- **Docker & Docker Compose** (optional, for containerized deployments)

### Local Development (SQLite)

1. **Clone the repository and install dependencies**:

   ```bash
   git clone https://github.com/Iulian2556/GeoControl.git
   cd GeoControl
   npm install
   ```

2. **Initialize Database and Default Admin Account**:
   Executes migrations on the SQLite database and seeds the default administrator account (`root:rootpassword`):

   ```bash
   npm run create-root
   ```

3. **Start Development Server**:

   ```bash
   npm run dev
   ```

   The API will listen at `http://localhost:5000`. Swagger documentation is available at `http://localhost:5000/api/v1/doc`.

### Production Deployment (Docker Compose)

The multi-container architecture orchestrates the frontend SPA, backend API server, and MySQL database:

```bash
# Navigate to the docker directory
cd docker

# Build backend and start all services
docker compose up --build -d

# Check running services
docker compose ps

# View service logs
docker compose logs -f backend

# Stop services and tear down containers
docker compose down

# Stop services and remove persistent database volumes
docker compose down -v
```

---

## REST API Specification

The API adheres to standard REST conventions, strict HTTP status codes, and URI versioning (`/api/v1`). Interactive Swagger UI documentation is served locally at `/api/v1/doc`. Request bodies and responses exchange data via `application/json`, secured through Bearer JWT authentication and Role-Based Access Control (`Admin`, `Operator`, `Viewer`).

### 1. Authentication Routes (`/api/v1/auth`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `POST` | `/` | Public | Body: `{ "username": "string", "password": "string" }` | `200` | `400`, `401`, `500` | Authenticates credentials and returns a signed JWT bearer token |

### 2. User Management Routes (`/api/v1/users`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/` | `Admin` | None | `200` | `401`, `403`, `500` | Retrieves all registered system users |
| `POST` | `/` | `Admin` | Body: `{ "username": "...", "password": "...", "type": "Admin" \| "Operator" \| "Viewer" }` | `201` | `400`, `401`, `403`, `409`, `500` | Registers a new user account with assigned role |
| `GET` | `/{username}` | `Admin` | Path: `username` (string) | `200` | `401`, `403`, `404`, `500` | Retrieves profile and role details for a specific user |
| `DELETE` | `/{username}` | `Admin` | Path: `username` (string) | `204` | `401`, `403`, `404`, `500` | Permanently deletes a specific user account |

### 3. Network Lifecycle Routes (`/api/v1/networks`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/` | `Admin`, `Operator`, `Viewer` | None | `200` | `401`, `403`, `500` | Lists all monitored IoT networks |
| `POST` | `/` | `Admin`, `Operator` | Body: `{ "code": "string", "name": "string", "description": "string" }` | `201` | `400`, `401`, `403`, `409`, `500` | Creates a new IoT network entity |
| `GET` | `/{networkCode}` | `Admin`, `Operator`, `Viewer` | Path: `networkCode` (string) | `200` | `401`, `403`, `404`, `500` | Retrieves details and topology of a specific network |
| `PATCH` | `/{networkCode}` | `Admin`, `Operator` | Path: `networkCode`<br>Body: `{ "name"?: "string", "description"?: "string" }` | `204` | `400`, `401`, `403`, `404`, `500` | Updates network configuration attributes |
| `DELETE` | `/{networkCode}` | `Admin`, `Operator` | Path: `networkCode` (string) | `204` | `401`, `403`, `404`, `500` | Removes a network and cascades related gateways and sensors |

### 4. Gateway Lifecycle Routes (`/api/v1/networks/{networkCode}/gateways`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/` | `Admin`, `Operator`, `Viewer` | Path: `networkCode` (string) | `200` | `401`, `403`, `404`, `500` | Retrieves all gateways attached to a network |
| `POST` | `/` | `Admin`, `Operator` | Path: `networkCode`<br>Body: `{ "macAddress": "string", "name": "string", "description": "string" }` | `201` | `400`, `401`, `403`, `404`, `409`, `500` | Registers a new field gateway under a network |
| `GET` | `/{gatewayMac}` | `Admin`, `Operator`, `Viewer` | Path: `networkCode`, `gatewayMac` | `200` | `401`, `403`, `404`, `500` | Retrieves details of a specific gateway |
| `PATCH` | `/{gatewayMac}` | `Admin`, `Operator` | Path: `networkCode`, `gatewayMac`<br>Body: `{ "name"?: "string", "description"?: "string" }` | `204` | `400`, `401`, `403`, `404`, `500` | Updates gateway configuration metadata |
| `DELETE` | `/{gatewayMac}` | `Admin`, `Operator` | Path: `networkCode`, `gatewayMac` | `204` | `401`, `403`, `404`, `500` | Removes a gateway and its attached sensors |

### 5. Sensor Lifecycle Routes (`/api/v1/networks/{networkCode}/gateways/{gatewayMac}/sensors`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/` | `Admin`, `Operator`, `Viewer` | Path: `networkCode`, `gatewayMac` | `200` | `401`, `403`, `404`, `500` | Lists all sensors connected to a gateway |
| `POST` | `/` | `Admin`, `Operator` | Path: `networkCode`, `gatewayMac`<br>Body: `{ "macAddress": "string", "name": "string", "description": "string", "variable": "string" }` | `201` | `400`, `401`, `403`, `404`, `409`, `500` | Enrolls a new sensor hardware node under a gateway |
| `GET` | `/{sensorMac}` | `Admin`, `Operator`, `Viewer` | Path: `networkCode`, `gatewayMac`, `sensorMac` | `200` | `401`, `403`, `404`, `500` | Retrieves details and variable definition for a sensor |
| `PATCH` | `/{sensorMac}` | `Admin`, `Operator` | Path: `networkCode`, `gatewayMac`, `sensorMac`<br>Body: `{ "name"?: "string", "description"?: "string", "variable"?: "string" }` | `204` | `400`, `401`, `403`, `404`, `500` | Updates sensor parameters |
| `DELETE` | `/{sensorMac}` | `Admin`, `Operator` | Path: `networkCode`, `gatewayMac`, `sensorMac` | `204` | `401`, `403`, `404`, `500` | Decommissions a sensor and its telemetry observations |

### 6. Sensor Telemetry & Analytics Routes (`/api/v1/networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `POST` | `/measurements` | `Admin`, `Operator` | Body: `[{ "value": number, "timestamp": "ISO8601" }]` | `201` | `400`, `401`, `403`, `404`, `500` | Submits a batch array of time-series sensor measurements |
| `GET` | `/measurements` | `Admin`, `Operator`, `Viewer` | Query: `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Queries sensor measurements with temporal range filtering |
| `GET` | `/stats` | `Admin`, `Operator`, `Viewer` | Query: `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Computes arithmetic mean, variance, and thresholds for a sensor |
| `GET` | `/outliers` | `Admin`, `Operator`, `Viewer` | Query: `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Filters and extracts two-sigma anomaly measurements for a sensor |

### 7. Network Telemetry & Analytics Routes (`/api/v1/networks/{networkCode}`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/measurements` | `Admin`, `Operator`, `Viewer` | Query: `sensorMacs?`, `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Retrieves aggregated measurements across a network |
| `GET` | `/stats` | `Admin`, `Operator`, `Viewer` | Query: `sensorMacs?`, `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Computes aggregated statistics across an entire network |
| `GET` | `/outliers` | `Admin`, `Operator`, `Viewer` | Query: `sensorMacs?`, `startDate?`, `endDate?` | `200` | `400`, `401`, `403`, `404`, `500` | Extracts outliers across selected network sensors |

---

## Quality Assurance & Testing Harness

The codebase is validated by a automated test suite executed via Jest and Supertest, ensuring complete coverage across functional requirements (FR1-FR6).

### Test Hierarchy & Structure

- **Unit Tests (`test/unit`)**: Isolated verification of individual service modules (`authService`, `mapperService`, `statsService`, `validationService`, `errorService`) and repository data layers using mocked dependencies.
- **Integration Tests (`test/integration`)**: Verification of middleware chains, Express routing mappings, and controller-to-service contracts.
- **End-to-End Tests (`test/e2e`)**: Comprehensive black-box HTTP request tests against an in-memory SQLite database instance, exercising complete lifecycle paths for Users, Networks, Gateways, Sensors, and Measurements.
- **Postman Collection (`test/postman_collection`)**: Standalone API collection (`GeoControl API Full Test Suite.postman_collection.json`) for manual verification and exploratory testing.

### Running Automated Tests

```bash
# Execute full test suite with coverage report
npm test

# Run tests in watch mode
npx jest --watch
```
