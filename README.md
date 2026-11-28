# Multi-Channel Restaurant Management & Kitchen Execution System (PS002)

A coursework-ready starter implementation for BistroByte Hospitality.

## Included
- React + Vite premium restaurant operations UI
- Customer ordering flow (dine-in, takeaway, delivery)
- Admin menu management and order overview
- Kitchen execution board with status updates
- Spring Boot microservices: User, Menu, Order
- Netflix Eureka discovery server
- Spring Cloud API Gateway
- JWT login and role claims
- Docker Compose for the services

## Requirements
- JDK 21
- Maven 3.9+
- Node.js 20+
- Docker Desktop (optional)

## Quick start: frontend
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

The frontend includes a local demo mode so you can demonstrate the UI before starting backend services. Set `VITE_API_BASE_URL=http://localhost:8080` in `frontend/.env` to connect it to the gateway.

## Backend
Each backend service is an independent Maven project. Open separate terminals:

```powershell
cd backend/eureka-server; mvn spring-boot:run
cd backend/user-service; mvn spring-boot:run
cd backend/menu-service; mvn spring-boot:run
cd backend/order-service; mvn spring-boot:run
cd backend/api-gateway; mvn spring-boot:run
```
Start Eureka first, then services, then gateway. Eureka dashboard: http://localhost:8761

## Demo accounts
- admin@bistrobyte.com / Admin@123
- kitchen@bistrobyte.com / Kitchen@123
- customer@bistrobyte.com / Customer@123

These are development-only demo accounts. Change credentials and JWT secret before any real deployment.

## Docker
From the project root:
```powershell
docker compose up --build
```

## Important implementation notes
This is a runnable coursework MVP, not a production payment or inventory platform. Menu and order services use in-memory demo repositories in this starter, so data resets when those services restart. For production, replace them with PostgreSQL/JPA repositories, add transactional stock reservation, persistent users, refresh-token/revocation strategy, HTTPS, secrets management, and real payment-provider integration.

## Main API routes (through gateway)
- `POST /api/auth/login`
- `GET /api/menu`
- `POST /api/menu` (ADMIN)
- `PUT /api/menu/{id}` (ADMIN)
- `PATCH /api/menu/{id}/availability` (ADMIN)
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `PATCH /api/orders/{id}/status` (ADMIN/KITCHEN_STAFF)

Order statuses: PLACED, CONFIRMED, PREPARING, READY, OUT_FOR_DELIVERY, DELIVERED, CANCELLED.
Order types: DINE_IN, TAKEAWAY, DELIVERY.

## Coursework validation checklist
1. Start Eureka and verify services register.
2. Login through `/api/auth/login` and copy the JWT.
3. Call protected endpoints with `Authorization: Bearer <token>`.
4. Create/update menu items as ADMIN.
5. Place an order and verify sold-out items are rejected.
6. Update status as KITCHEN_STAFF and retrieve the order as CUSTOMER.
7. Run `mvn test` in each backend service.
