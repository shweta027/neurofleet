# 🧠 NeuroFleetX — Next-Gen AI Urban Fleet Optimization Platform

NeuroFleetX is a state-of-the-art, high-fidelity enterprise fleet tracking, telemetry, and dynamic billing platform. Built with a robust **Spring Boot** backend and a stunning, responsive **React** frontend, it delivers an intelligent smart-city mobility solution featuring automated pathfinding, dynamic transaction settlement, predictive vehicle servicing, and real-time interactive mapping.

---

## 🚀 Key Modules & A-to-Z Project Operations

### 1. 🛡️ Advanced Authentication & Governance (JWT + Role Security)
*   **Secure Access**: Implements stateless JSON Web Token (JWT) authorization protocols filtering client requests dynamically.
*   **Role-Based Dashboards**: Separated interfaces specifically tuned for:
    *   `ADMIN` (Control tower dashboards, reports, configurations, database caches)
    *   `FLEET_MANAGER` (Telemetry controls, maintenance schedulers, vehicle lists)
    *   `USER` (Booking maps, trip histories, wallets, automated PDF invoices)
    *   `DRIVER` (Ongoing assignments, dynamic route mapping, active job portals)

### 2. 🌀 Circular CSS-3D Real-time Telemetry Map
*   **Live Visual Core**: Concentric spinning radar and glowing status indicators showing fleet efficiency targets.
*   **GPS Streaming Simulations**: Interactive Leaflet markers animating actual vehicle positions dynamically across the map container.
*   **Neural Overlays**: Dynamic congestion grids classifying traffic nodes as heavy, moderate, or clear based on active route streams.

### 3. 🗺️ AI Suggester & Dynamic Path Routing
*   **Neural Suggester Engine**: Leverages Dijkstra-based mapping endpoints comparing multiple coordinate bounds.
*   **Analytics Feedback**: Suggests alternative lanes saving up to 20% in fuel and operational time, rendering real-time alert notifications upon discovering optimization anomalies.

### 4. 📲 Live Wallet Hub & UPI Scanner (Dynamic Razorpay)
*   **Real Payee Settlement**: Custom-coded dynamic UPI payment gateways directly mapped to target payee credentials:
    *   **Name**: `SHWETA NAGRAJ PURVI`
    *   **UPI Addresses**: `8421249290@ybl` (PhonePe) / `8421249290@okaxis` (GPay) / `8421249290@paytm` (Paytm)
*   **Real-time QR Codes**: Generates dynamic QR codes mapping transaction amounts on demand. Scanning this QR using real mobile scanners loads the verified payee *SHWETA NAGRAJ PURVI* instantly for real-world testing.
*   **Ledger Logs**: Seamless credit/debit logs registering add-funds and trip-deductions dynamically with automated balance syncing.

### 5. 📄 GST-Itemized PDF Invoice Engine
*   **Itemized Breakdowns**: Auto-generates formal ride receipts calculating base fares, distance charges, surge factors, and GST inputs.
*   **One-Click Downloads**: Compiles data dynamically into beautifully structured print-ready formats.

### 6. 🔧 Predictive Health & Maintenance
*   **Telemetry Logs**: Tracks battery level, current speeds, mileage logs, and engine health coefficients.
*   **Service Forecasts**: Warns managers about maintenance schedules before core mechanical failures occur, locking vehicles automatically during active work.

---

## 🛠️ Technology Stack

| Domain | Framework / Library | Description |
| :--- | :--- | :--- |
| **Backend Core** | Spring Boot 4.0.2 + Java 21 | High-performance API controllers, filters, and JPA services. |
| **Security Layer** | Spring Security 6 + JWT | Stateless credential processing and active endpoint blockers. |
| **Database Cache** | H2 In-Memory Hot Buffer | High-speed local cache (`SA` user) replicating configurations. |
| **Frontend Client** | React 18 + Vite | Premium modular SPA framework compiled with fast asset bundles. |
| **Interactive Map** | React Leaflet + OSM | Renders responsive geographic vector markers and congestion clusters. |
| **Micro-Animations**| Framer Motion | Fluid spring physics, card slides, and rotating neon orbs. |
| **System Alerts** | React Toastify | Clean interactive warning overlays. |

---

## 📂 Core Directory Structure

```text
NeuroFleet/
├── client/                     # React Frontend Client Workspace
│   ├── src/
│   │   ├── Components/         # Shared layouts, Leaflet wrappers, Topbar
│   │   │   ├── Hero.jsx        # Vibrant white 3D landing hero
│   │   │   └── mapIcons.js     # Custom Leaflet dynamic marker icons
│   │   ├── Pages/              # Dashboard pages (AdminSettings, WalletCenter)
│   │   └── App.jsx             # React client routes & protectors
│   └── vite.config.js          # Fast bundler configurations
└── neuro/                      # Spring Boot Backend REST Workspace
    ├── src/main/java/com/example/neuro/
    │   ├── config/             # Security configs, WebSockets, CORS mappings
    │   ├── controller/         # REST API endpoints (Auth, Payment, Vehicle)
    │   ├── model/              # DB Entities (Trip, User, Wallet, Invoice)
    │   └── services/           # Logic implementations (DriverAssignment)
    └── pom.xml                 # Maven dependency manager
```

---

## 📥 Getting Started & Installation

### Prerequisite Environment
*   **Java JDK**: Version 21 or higher
*   **NodeJS**: Version 20.x or higher
*   **Build Utility**: Maven 3.9+

---

### Step 1: Start the Backend REST API Server
Navigate to the backend directory and run the Maven execution script:

```bash
cd neuro
mvn spring-boot:run
```

*The backend will cleanly compile all classes, spin up Tomcat on **port 8081**, set up the H2 database standby cache, and automatically seed active vehicles and profiles.*

#### Verification Endpoints
*   **Swagger API Docs**: `http://localhost:8081/swagger-ui.html` (if configured)
*   **H2 Database Console**: `http://localhost:8081/h2-console`
    *   **JDBC URL**: `jdbc:h2:mem:neurodb`
    *   **Username**: `SA`
    *   **Password**: *[Blank]*

---

### Step 2: Launch the React Client App
In a new terminal window, navigate to the client folder, install dependencies, and boot the Vite development server:

```bash
cd client
npm install
npm run dev
```

*The frontend application will spin up instantly on **port 5173** (`http://localhost:5173/`).*

---

## 🔐 Seeded Test Credentials

To test the multi-portal command systems immediately, use these credentials to log in:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **ADMINISTRATOR** | `admin@neurofleet.com` | `admin123` |
| **FLEET MANAGER** | `manager@neurofleet.com` | `manager123` |
| **TEST PASSENGER**| `user@neurofleet.com` | `user123` |

---

## 📡 Key REST API Endpoint Map

### Authentication Gateway
*   `POST /api/auth/register` - Create new passenger/driver records.
*   `POST /api/auth/login` - Returns JWT bearer token upon validation.

### Payment & Wallet Hub
*   `GET /api/payment/wallet/balance` - Fetches active cash credits.
*   `POST /api/payment/wallet/add-funds` - Recharges balance upon verifying dynamic QR code scanner state.
*   `GET /api/payment/wallet/transactions` - Returns detailed payment ledger histories.

### Fleet Telemetry & Routing
*   `GET /api/vehicles/active-streams` - Returns real-time coordinates for live map markers.
*   `GET /api/routes/suggest` - Neural pathfinder suggests alternate time-saving paths.

---

## 🛡️ License
Distributed under the MIT License. Developed with passion for modern AI mobility management.
