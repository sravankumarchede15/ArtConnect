# Product Requirement Document (PRD) — ArtConnect

## 1. Project Overview & Vision
**ArtConnect** is a comprehensive, full-stack online ecosystem designed for artists, art enthusiasts, students, and buyers. The platform integrates a creative portfolio sharing system, a social community hub, an e-commerce marketplace, an online academy, and a cutting-edge **Machine Learning-based AI Art Detector**.

### The Core Problem
1. **Unlabeled AI Art:** The explosion of generative AI has flooded online galleries, making it hard to distinguish human effort from machine-generated art.
2. **Fragmentation:** Creators must use multiple separate platforms to showcase portfolios, sell merchandise/prints, teach courses, and interact with their community.

### The Solution
ArtConnect solves this by offering a unified workspace where:
* **Trust is verified:** An AI artwork classification service determines whether uploaded images are human-made or AI-generated using a model trained on the CIFAKE dataset.
* **Commerce is unified:** Artists can showcase portfolios, sell physical or digital products, and monetize knowledge by uploading courses under one profile.
* **Community is engaged:** Art lovers can view, comment, like, buy, and enroll.

---

## 2. User Roles & Permissions
ArtConnect features three primary user roles, each with varying capabilities:

| Feature / Action | Guest / Unauthenticated | Regular User | Artist | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Browse Artworks, Courses & Store | Yes | Yes | Yes | Yes |
| User Registration & Login | Yes | Yes | Yes | Yes |
| Like & Comment on Artworks | No | Yes | Yes | Yes |
| Buy Products & Enroll in Courses | No | Yes | Yes | Yes |
| Upload Portfolio Artworks | No | No | Yes | Yes |
| Create & Sell Products / Courses | No | No | Yes | Yes |
| Use AI Verification on Own Art | No | No | Yes | Yes |
| Moderate Content / Users (Admin Panel) | No | No | No | Yes |

---

## 3. Functional Requirements

### 3.1 Authentication & Profile Management
* **Register/Login:** Users register with Name, Email, Password, and Role (`user` or `artist`).
* **Admin Access:** A secure Admin account with credentials specified via environment variables. Admins bypass regular registration.
* **Profile Customization:** Users can edit profile pictures (avatars), bios, locations, websites, and view their followers/following graphs.

### 3.2 Portfolio & Social Showcase (Community Hub)
* **Artwork Upload:** Artists can upload image files (JPG, PNG, WEBP) along with metadata: title, description, style (e.g., Cubism, Impressionism, Surrealism), medium (oil, digital, watercolor), tags, and commercial settings.
* **Paginated Browsing:** High-performing feed displaying public artworks, filterable by title search and style categories.
* **Interaction System:** 
  * Users can like/unlike artworks (real-time toggle).
  * Users can leave comments on artworks to share feedback.
* **Deactivation (Soft Delete):** Artwork owners or admins can remove artworks (marked as inactive, preserving comments and ratings internally).

### 3.3 AI Artwork Verification (ML Integration)
* **On-Demand Checking:** Uploaded artworks can undergo analysis to evaluate if they are AI-generated.
* **Analyzing Interface:** Users see a multi-stage loading animation representing the verification layers (e.g., pattern check, brush stroke check, signature check).
* **Machine Learning Pipeline:** The frontend calls a dedicated Python Flask service hosting a CNN model (trained on the CIFAKE database).
* **Metrics Returned:**
  * Categorical Label (`AI Generated` vs. `Human Created`).
  * Confidence level (%).
  * Raw sigmoid score.
* **Persistence:** The result (classification status & confidence score) is permanently saved on the artwork document in the database and displayed as a badge on the platform.
* **Resiliency Fallback:** If the ML prediction service is offline, the client falls back to a graceful simulation to ensure uninterrupted user flow while logging the server status.

### 3.4 Art Marketplace (Store)
* **Product Catalog:** Directory of listed items (art prints, custom canvases, painting kits, digital assets).
* **CRUD for Artists:** Artists can add, update, and delete products, uploading product image slide arrays, set stock quantities, prices, and categories.
* **Shopping Cart & Checkout:** Users add items to a persistent cart and complete simulated card transactions, creating Order records.
* **Order History:** Tracking purchases containing both physical products and course enrollments.

### 3.5 E-Learning (Courses Academy)
* **Course Creation:** Artists write curriculum details, set intermediate/beginner/advanced levels, price points, course durations, and upload video lessons.
* **Enrollment:** Users purchase or enroll in courses. Free courses support instant access.
* **Reviews & Ratings:** Enrolled students can rate courses (1-5 stars) and write reviews, updating the course's overall rating.

### 3.6 Admin Panel
* **Overview Analytics:** Key system statistics (total active users, artworks, sales volume).
* **User Management:** Access to search all users, view roles, and activate/deactivate accounts.
* **Content Moderation:** Overriding delete commands for inappropriate products, courses, or artworks.

---

## 4. Non-Functional Requirements

### 4.1 Performance & Latency
* **Inference Speed:** ML prediction response should return in less than 1.5 seconds.
* **UI Load Times:** Page transitions and paginated feeds must load in under 300ms.
* **Image Compression:** Uploaded files must be processed or constrained (< 10MB) to optimize network bandwidth.

### 4.2 Security
* **Password Security:** All passwords must be salted and hashed using bcrypt before database storage.
* **Access Tokens:** JWT authentication with expiration (7 days for users, 1 day for admins) passed via request headers.
* **Route Guards:** Client-side React Router protections and server-side middleware validation preventing unauthorized API calls (e.g., regular users cannot access artist dashboards or admin views).

### 4.3 Scalability & Portability
* **Model Deployment:** The ML model is optimized using TensorFlow Lite (`.tflite`) to reduce RAM overhead and launch instantly on low-resource environments.
* **Data Portability:** Database architecture uses flexible JSON schemas (Mongoose models) allowing easy migration and updates.
