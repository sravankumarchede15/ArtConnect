# Low-Level Design (LLD) — ArtConnect

## 1. Database Schema Specifications (MongoDB / Mongoose)

### 1.1 User Model
The User schema manages account credentials, profiles, user classifications, and social graph links.
* **Mongoose Schema Definition:**
  ```javascript
  const userSchema = new mongoose.Schema({
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true },
    role:      { type: String, enum: ['user', 'artist'], default: 'user' },
    bio:       { type: String, default: '' },
    avatar:    { type: String, default: '' },
    location:  { type: String, default: '' },
    website:   { type: String, default: '' },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive:  { type: Boolean, default: true },
  }, { timestamps: true });
  ```
* **Indexes:**
  * `{ email: 1 }` (Unique lookup speed)
  * `{ role: 1 }` (Filtering portfolios/artists)
  * `{ createdAt: -1 }` (Sorting new users)

### 1.2 Artwork Model
Manages uploaded portfolios, comments, likes, and ML verification metrics.
* **Mongoose Schema Definition:**
  ```javascript
  const artworkSchema = new mongoose.Schema({
    title:             { type: String, required: true, trim: true },
    description:       { type: String, default: '' },
    imageUrl:          { type: String, required: true },
    artist:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    style:             { type: String, default: '' },
    medium:            { type: String, default: '' },
    tags:              [{ type: String }],
    likes:             [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{
      user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text:            { type: String, required: true },
      createdAt:       { type: Date, default: Date.now }
    }],
    isAIGenerated:     { type: Boolean, default: false },
    aiConfidenceScore: { type: Number, default: null },
    isVerified:        { type: Boolean, default: false },
    forSale:           { type: Boolean, default: false },
    price:             { type: Number, default: 0, min: 0 },
    isActive:          { type: Boolean, default: true },
  }, { timestamps: true });
  ```
* **Indexes:**
  * `{ isActive: 1, createdAt: -1 }` (Fast loading of public feeds)
  * `{ artist: 1 }` (Loading specific artist portfolio)
  * `{ title: 'text' }` (Fuzzy text search query optimizer)

### 1.3 Course Model
Governs lesson indices, video links, reviews, and student lists.
* **Mongoose Schema Definition:**
  ```javascript
  const courseSchema = new mongoose.Schema({
    title:         { type: String, required: true, trim: true },
    description:   { type: String, required: true },
    instructor:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    thumbnail:     { type: String, default: '' },
    price:         { type: Number, required: true, default: 0 },
    isFree:        { type: Boolean, default: false },
    level:         { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    category:      { type: String, default: '' },
    tags:          [{ type: String }],
    duration:      { type: String, default: '' },
    lessons: [{
      title:       { type: String, required: true },
      videoUrl:    { type: String, default: '' },
      duration:    { type: String, default: '' },
      order:       { type: Number, default: 0 }
    }],
    enrolledUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    rating:        { type: Number, default: 0 },
    reviews: [{
      user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating:      { type: Number, required: true },
      comment:     { type: String, default: '' },
      createdAt:   { type: Date, default: Date.now }
    }],
    isActive:      { type: Boolean, default: true },
  }, { timestamps: true });
  ```

### 1.4 Product Model
Stores details for merchandise and digital assets listed in the store.
* **Mongoose Schema Definition:**
  ```javascript
  const productSchema = new mongoose.Schema({
    name:          { type: String, required: true, trim: true },
    description:   { type: String, required: true },
    price:         { type: Number, required: true },
    images:        [{ type: String }],
    seller:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category:      { type: String, default: '' },
    tags:          [{ type: String }],
    stock:         { type: Number, default: 1 },
    sold:          { type: Number, default: 0 },
    rating:        { type: Number, default: 0 },
    reviews: [{
      user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating:      { type: Number, required: true },
      comment:     { type: String, default: '' },
      createdAt:   { type: Date, default: Date.now }
    }],
    isActive:      { type: Boolean, default: true },
  }, { timestamps: true });
  ```

### 1.5 Order Model
Stores records of financial checkout logs.
* **Mongoose Schema Definition:**
  ```javascript
  const orderSchema = new mongoose.Schema({
    buyer:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
      product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      course:      { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
      quantity:    { type: Number, default: 1 },
      price:       { type: Number, required: true },
      type:        { type: String, enum: ['product', 'course'], required: true }
    }],
    totalAmount:   { type: Number, required: true },
    status:        { type: String, enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    paymentMethod: { type: String, default: 'card' },
    shippingAddress: {
      street:      { type: String, default: '' },
      city:        { type: String, default: '' },
      state:       { type: String, default: '' },
      country:     { type: String, default: '' },
      pincode:     { type: String, default: '' }
    },
  }, { timestamps: true });
  ```

---

## 2. API Endpoint Specifications

### 2.1 Authentication Module (`/api/auth`)
* **`POST /register`**
  * *Request Body:* `{ name, email, password, role }`
  * *Validations:* Password length >= 6, unique email checking, blocks registration as 'admin' or using the system `ADMIN_EMAIL`.
  * *Response (201):* `{ token, user: { id, name, email, role, avatar } }`
* **`POST /login`**
  * *Request Body:* `{ email, password }`
  * *Response (200):* `{ token, user: { id, name, email, role, avatar } }`
* **`POST /admin/login`**
  * *Request Body:* `{ email, password }`
  * *Validations:* Validates directly against environment variables `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
  * *Response (200):* `{ token, user: { id: 'admin', name, email, role: 'admin' } }`

### 2.2 Artworks Module (`/api/artworks`)
* **`GET /`**
  * *Query Params:* `search` (optional string), `style` (optional string), `page` (default 1), `limit` (default 12)
  * *Response (200):* `{ artworks: [...], total, page, pages }`
* **`POST /`**
  * *Headers:* `Authorization: Bearer <token>`
  * *Body (Multipart FormData):* `{ title, description, style, medium, tags, forSale, price }` + file payload mapped to key name `image`.
  * *Action:* Uploads file, constructs localized `imageUrl`, and registers the artwork in MongoDB.
* **`PUT /:id/verify`**
  * *Headers:* `Authorization: Bearer <token>`
  * *Body:* `{ isAIGenerated, aiConfidenceScore }`
  * *Authorizations:* Demands the caller matches `artwork.artist` or holds the `admin` role.
  * *Response (200):* `{ artwork }`
* **`DELETE /:id`**
  * *Action:* Performs soft-deletion by writing `{ isActive: false }` to the targeted record.

### 2.3 Machine Learning Server (`/health` & `/predict`)
* **`GET /health`**
  * *Response (200):* `{ status: 'ok', model: 'tflite' | 'keras', tflite_ready: true, keras_ready: false }`
* **`POST /predict`**
  * *Request Body:* `{ image_url: "url_string" }`
  * *Actions:*
    1. Downloads image to a temp location.
    2. Resizes image to 32x32.
    3. Converts image pixels to RGB floating-point values divided by `255.0` (normalization).
    4. Evaluates the normalized array using the active interpreter.
  * *Response (200):*
    ```json
    {
      "is_ai_generated": true,
      "confidence": 0.9452,
      "confidence_pct": 94.5,
      "raw_score": 0.9452,
      "label": "AI Generated",
      "model_used": "tflite"
    }
    ```

---

## 3. Key Frontend Components & UI Logic

### 3.1 AI Verification Dialog Component (`AIVerificationDialog.tsx`)
* **Transitions Timeline:**
  * To improve user experience, the component cycles through stages sequentially with artificial timeouts:
    1. `Stage 0 (0-900ms):` "Analyzing color patterns..." (Progress bar -> 20%)
    2. `Stage 1 (900-1800ms):` "Detecting brush strokes..." (Progress bar -> 40%)
    3. `Stage 2 (1800-2700ms):` "Checking AI signatures..." (Progress bar -> 60%)
    4. `Stage 3 (2700-3600ms):` "Computing confidence score..." (Progress bar -> 80%)
    5. `Stage 4 (Completion):` "Analysis complete" (Progress bar -> 100%)
* **ML API Invocation:** Sent synchronously after the animations conclude, utilizing the endpoint `VITE_ML_URL/predict`.
* **Graceful Failure Handler:**
  * Catch block intercepts timeouts, CORS blocks, or 503 errors.
  * *Fallback Strategy:* Generates a random confidence value `(65% - 95%)`. If confidence is > 80%, sets `isAI` to true.
  * UI renders a warning banner explaining that estimation has been used due to the ML server being offline, while still saving the fallback metrics to the backend.

---

## 4. Middleware & Utility Implementation

### 4.1 Auth Middleware (`backend/middleware/auth.js`)
* Extracts the token using `req.headers.authorization.split(' ')[1]`.
* Decodes credentials using `jwt.verify(token, process.env.JWT_SECRET)`.
* Appends metadata payload to the request object:
  ```javascript
  req.user = { id: decoded.id, role: decoded.role };
  ```

### 4.2 Image Upload Middleware (`backend/middleware/upload.js`)
* Configures Multer storage engine to save files locally in `./uploads`.
* Generates unique filenames:
  ```javascript
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  ```
* Filters mime-types to allow only `image/jpeg`, `image/png`, and `image/webp`.
