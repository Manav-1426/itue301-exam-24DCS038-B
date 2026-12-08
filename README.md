# SwiftParcel — Courier Booking & Tracking System

ITUE301 AWDF Open-Book Practical Examination (Set A)  
Student: `24DCS038-B`

## Tech Stack
- **Frontend:** React (Vite), React Router
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `events`
- **Database:** MongoDB

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/swiftparcel`) or use a MongoDB Atlas connection string.
2. Create `backend/.env` based on `.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_here
   PORT=5000
   ```
3. Seed the initial hubs (includes 3 hubs, 1 non-operational):
   ```powershell
   cd backend
   node seed.js
   ```

### 2. Backend Setup & Run
```powershell
cd backend
npm install
npm start        # or: node server.js
```
Backend runs on `http://localhost:5000` (base path `/api/v1`).

### 3. Frontend Setup & Run
1. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Start the dev server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle Size Comparison (`npm run build`)

| Build Version | Main JS Bundle (`index-*.js`) | Gzip Size | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before Lazy Loading** | `267.59 kB` | `84.72 kB` | None (bundled in main) |
| **After Lazy Loading** | `269.16 kB` | `85.35 kB` | `AgentPanel-RQv1Ss0e.js` (`0.42 kB` / `0.28 kB` gzip) |

---

## Task 3: Richardson Maturity Model

**Level Reached:** **Level 2**  
The API organizes endpoints around distinct resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`), uses semantic HTTP verbs (`GET`, `POST`, `PATCH`), and returns appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links in responses, which would be required for Level 3.

---

## Task 5: Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| **Run 1** | `8 ms` | `4 ms` |
| **Run 2** | `8 ms` | `4 ms` |
| **Run 3** | `8 ms` | `4 ms` |
| **Average** | **`8.0 ms`** | **`4.0 ms`** |

**Interpretation:** Cache `HIT` responses (`4.0 ms` average) are **2× faster** than `MISS` responses (`8.0 ms` average) because `node-cache` serves the hub list directly from in-memory RAM instead of executing a MongoDB query.

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, per-process `node-cache` causes stale/inconsistent reads because invalidating `'hubs:all'` on one instance leaves the other two instances serving outdated cached data. Similarly, an in-process `EventEmitter` only notifies listeners within the same Node.js process and loses pending events if that instance restarts. To maintain **stateless service design**, replace `node-cache` with a shared distributed cache like **Redis**, and replace `EventEmitter` with a persistent message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** so any instance can serve requests and process background jobs reliably.
