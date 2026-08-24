# High-Level Design (HLD) — ArtConnect

## 1. System Architecture Overview
ArtConnect follows a **decoupled, microservices-inspired 3-tier architecture** designed for separation of concerns, scalability, and ease of deployment.

```
       ┌────────────────────────────────────────────────────────┐
       │                     Client Tier                        │
       │         React + Vite + TypeScript Frontend SPA         │
       └───────────────┬─────────────────────────┬──────────────┘
                       │                         │
            Rest API (HTTP/JSON)        ML Inference (HTTP/JSON)
                       │                         │
                       ▼                         ▼
       ┌────────────────────────┐       ┌────────────────────────┐
       │     Business Tier      │       │     Inference Tier     │
       │    Node.js Express     │       │      Flask Server      │
       │     Backend Server     │       │       (ML Model)       │
       └───────────────┬────────┘       └───────────────┬────────┘
                       │                                 │
                 Mongoose ODM                      Image Retrieval
                       │                                 │
                       ▼                                 ▼
       ┌────────────────────────┐               ┌────────────────┐
       │     Database Tier      │               │  Public URL /  │
       │     MongoDB Local /    │◄──────────────┤ Upload Storage │
       │     MongoDB Atlas      │               │(Backend Uploads│
       └────────────────────────┘               └────────────────┘
```

### 1.1 Technology Stack Details
1. **Presentation (Client) Layer:** 
   * **Framework:** React 18, Vite (for rapid builds), TypeScript.
   * **Router:** React Router v7 (declarative navigation & route-guard wrappers).
   * **Styles:** Tailwind CSS.
2. **Business Logic (Backend Server) Layer:**
   * **Runtime:** Node.js.
   * **Framework:** Express.js (REST API handlers, middleware pipeline).
   * **Authentication:** JSON Web Tokens (JWT) + bcryptjs (encryption).
   * **Upload Handler:** Multer (local disk storage schema).
3. **Machine Learning Model Layer:**
   * **Runtime:** Python 3.9+.
   * **Framework:** Flask (Micro-API wrapper).
   * **Engine:** TensorFlow Lite interpreter (`tflite_runtime`) with a fallback to Keras/TensorFlow for prediction execution.
4. **Persistence Layer:**
   * **Database:** MongoDB (NoSQL document store).
   * **ODM:** Mongoose (schema validation, casting, query builders).

---

## 2. Key System Components & Responsibilities

### 2.1 React Frontend SPA
* **Routing Module:** Manages active views and enforces security states using `<ProtectedRoute>` (demands token validity via `AuthContext`) and `<AdminRoute>` (checks role configuration).
* **Context Providers (`AuthContext`, `CartContext`):** Maintain global state tree for active sessions, user roles, cart items count, and token storage in `localStorage`.
* **Verification Dialog UI:** Initiates asynchronous HTTP requests to the ML microservice, managing multi-phase user UI updates during detection.

### 2.2 Node.js Express API Gateway
* **Express Routers (`auth`, `artworks`, `courses`, `products`, `orders`, `users`):** Intercept and handle CRUD requests, returning JSON payloads.
* **Authentication Middleware (`protect`, `adminOnly`):** Validates Bearer tokens, loads current user data into the request object (`req.user`), and blocks unauthorized users.
* **Static Assets Server:** Serves uploaded files from the `/uploads` directory to make them publicly accessible by URLs.

### 2.3 Flask ML Inference Engine
* **Image Downloader Engine:** Pulls images from public URLs (sent by the client) and saves them to a temp folder, validating size limits (< 10MB).
* **Inference Pipeline:**
  * Auto-loads `ai_art_detector.tflite` on start (with fallback to `best_model.keras` if dependencies are missing).
  * Preprocesses images to a unified 32x32 RGB array normalized to `[0, 1]`.
  * Returns predictions as a percentage score indicating AI vs. human generation probability.

---

## 3. Core System Data Flows

### 3.1 Artwork Upload & AI Verification Flow
The following sequence demonstrates how a newly uploaded artwork gets evaluated for AI generation:

```mermaid
sequenceDiagram
    autonumber
    actor Artist as Artist (User)
    participant Front as React Frontend
    participant Back as Express Backend
    participant DB as MongoDB
    participant ML as Flask ML Server

    Artist->>Front: Fills out upload form & selects image file
    Front->>Back: POST /api/artworks (Multipart FormData: title, file, forSale, etc.)
    Back->>Back: Multer saves image locally to /uploads
    Back->>DB: Saves Artwork document (isVerified = false)
    Back->>Front: Returns created Artwork data with public imageUrl
    Front->>Artist: Shows uploaded artwork and "Verify AI" option
    Artist->>Front: Clicks "Verify"
    Front->>Front: Shows Stage Animations (Color patterns, brush strokes...)
    Front->>ML: POST /predict { image_url: "http://localhost:5000/uploads/img.jpg" }
    ML->>Back: Downloads target image from URL
    ML->>ML: Normalizes & preprocesses image to 32x32 RGB
    ML->>ML: Runs TFLite model prediction
    ML->>Front: Returns { is_ai_generated: true/false, confidence_pct: X }
    Front->>Back: PUT /api/artworks/:id/verify { isAIGenerated: true/false, aiConfidenceScore: X }
    Back->>DB: Updates Artwork (isVerified = true, isAIGenerated, aiConfidenceScore)
    Back->>Front: Returns updated Artwork object
    Front->>Artist: Displays verification result (Robot 🤖 / Palette 🎨 icon + Confidence %)
```

### 3.2 Authentication Flow
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Front as React Frontend
    participant Back as Express Backend
    participant DB as MongoDB

    User->>Front: Submits Email & Password
    Front->>Back: POST /api/auth/login
    Back->>DB: Looks up active User by email
    DB->>Back: Returns User hash
    Back->>Back: Verifies password via bcrypt.compare()
    Back->>Back: Generates JWT token with User ID and Role
    Back->>Front: Returns { token, user: { id, name, role } }
    Front->>Front: Stores token in localStorage & updates AuthContext
    Front->>User: Redirects to /home (or /admin if admin)
```

---

## 4. Security & Error Resiliency Architecture
* **ML Server Offline Fallback:** If the connection to the Flask server fails during verification, the frontend defaults to an evaluation simulator (generating a calculated baseline response), displays a warnings banner, and updates MongoDB so the user experience is not blocked.
* **Token Rotation & Expiry:** JWT tokens expire automatically (7 days for users, 1 day for admins). Invalid or expired tokens trigger automatic logout.
* **File System Access:** Access to backend files is constrained using structured Multer storage engines and file size limits to prevent Denial of Service (DoS) attacks.
