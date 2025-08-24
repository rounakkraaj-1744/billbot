# Billboard Image Analysis Platform

## 📌 Overview

This project allows users to upload billboard images for verification and moderation before government approval. The system uses **AI-based content moderation**, temporary storage in **AWS S3 or Cloudinary**, and **MongoDB** for metadata management. Admins and government authorities can review the uploaded content and approve or reject it.

---

## ✅ Key Features

* **Temporary File Storage**: Uploaded files are stored in a temporary bucket/folder.
* **AI Content Moderation**: Images are scanned for inappropriate or harmful content.
* **Metadata Management**: MongoDB stores upload details with a `status` field (pending, approved, rejected).
* **Automated Cleanup**: After final verification, unnecessary files are deleted to save costs.
* **Government/Admin Panel**: Approve or reject billboards.

---

## 🏗 Workflow

1. User uploads an image → stored in temporary S3/Cloudinary folder.
2. Metadata saved in MongoDB with `status = pending`.
3. AI moderation checks the content:

   * If **inappropriate** → status updated to `rejected` but kept for government verification.
   * If **safe** → status remains `pending`.
4. Government/Admin verifies:

   * If **approved** → move to permanent storage.
   * If **rejected** → delete after review.

---

## 📂 Project Structure

```
├── app.py (#backend of both app and admin panel)
├── detection.py (#ML model used for billboard detection and flag detection of billboards)
├── ......
├── frontend
│   ├── .expo
│   ├── assets
│   ├── ........
│   ├── app
│   │   ├── (tabs)
│   │   │   └── .... (#ui components)
│   ├── components
│   │       └── UploadForm.js
│   ├── admin-panel
│           └── app ... (#contains the frontend of the admin panel)
└── README.md
```

---

## ⚙️ Tech Stack

* **Frontend**: Next.js for Admin Panel and React Native for the application
* **Backend**: FastAPI
* **Database**: MongoDB / SQLite
* **Storage**: AWS S3 or Cloudinary
* **AI Moderation**: Custom ML model

---

## 🚀 Setup Instructions

### 1. Clone the repo:

```bash
git clone https://github.com/rounakkraaj-1744/billbot.git
```

### 2. Install dependencies:

```bash
# Backend
cd backend
pip install -r requirements.txt
python3 app.py

# Frontend
cd ../frontend
npm install
npm run dev

# Admin Panel
cd admin-panel
bun install
bun run dev
```

### 3. Configure Environment Variables:

Create `.env` files in **backend** and **frontend** with:

```
# Backend
MONGO_URI=your_mongodb_uri
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
CLOUDINARY_URL=your_cloudinary_url
AI_API_KEY=your_ai_api_key
```

### 4. Start the application:

```bash
# Backend
cd backend
npm start

# Frontend
cd ../frontend
npm run dev
```

---

## ✅ API Endpoints

* **POST /upload** → Upload image to temporary storage and run moderation.
* **GET /billboards** → Fetch all uploaded billboards with statuses.
* **PATCH /billboards/\:id/status** → Update status (approve/reject).

---

## 🔍 Future Enhancements

* Real-time notifications for status updates.
* Image compression to save storage costs.
* Advanced AI moderation for multilingual text detection.

---