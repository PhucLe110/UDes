# 🎨 UDes – Creative Design Sharing Platform

<p align="center">
  <strong>A modern social networking platform exclusively for designers</strong><br/>
  Showcase creativity • Discover inspiration • Powered by AI
</p>

---

## ✨ Overview

**UDes** is a specialized social networking platform built exclusively for the **designer community**. The system allows users to upload and showcase creative works, explore new ideas, and interact with others through **likes, comments, and collections**.

The platform is designed with a modern, scalable architecture, focusing on:

- ⚡ High performance and fast loading speed
- 🧠 Smooth user experience with **Optimistic UI**
- 🤖 Intelligent content management powered by **AI**

---

## 🚀 Key Features

### 🛡️ Admin Dashboard (New)

A powerful administration interface restricted to Admin users:

- **User Management**: View all users, manage roles, and remove violating accounts
- **Content Moderation**: View and delete any design in the system
- **Responsive Layout**:
  - **Table View** on Desktop for detailed data visualization
  - **Card View** on Mobile for touch-friendly interaction

---

### ⚡ Performance & Optimization

#### 📸 Smart Image Upload

- **Client-side Image Compression**  
  Images are resized and compressed directly in the browser before being sent to the AI analyzer, significantly reducing bandwidth usage.

- **Cloudinary Integration**  
  High-quality original images are uploaded directly to Cloudinary. The database only stores image URLs, reducing API payload size from **~30MB to ~50KB per page**.

- **Optimistic UI**  
  Actions such as _Like_ or _Save_ are updated instantly on the UI without waiting for server responses, creating a **zero-latency experience**.

---

### 🤖 AI Duplicate Detection

The system applies **Perceptual Hashing (pHash)** combined with the **Jimp** library:

- **Mechanism**: Converts images into a **16×16 grayscale fingerprint**
- **Comparison**: Calculates the Hamming distance between new image hashes and existing ones
- **Result**: Detects duplicate images with **over 90% accuracy**, even when:
  - File names are changed
  - Image formats are converted
  - Images are slightly resized

---

### 🌏 Discovery & Interaction

- **Smart Library**  
  The **All** tab intelligently aggregates _My Designs_, _Liked_, and _Saved_ items while removing duplicates.

- **Discover Feed**  
  A clean, responsive grid layout that allows users to easily browse the latest design trends.

- **Search & History**  
  Real-time search with locally stored search history to enhance user experience.

---

### 🔐 Authentication & Security

- **JWT-based Authentication** for secure user registration and login
- **Role-Based Access Control (RBAC)** ensuring only Admins can access management APIs
- **Password Security** using salted and hashed passwords with **bcryptjs**

---

## 🛠 Tech Stack

UDes is built on an extended **MERN Stack** architecture.

### 🎨 Frontend

- **React (Vite)** – High-performance UI development with fast HMR
- **Tailwind CSS** – Utility-first CSS framework with Dark Mode support
- **Context API** – Global state management (Auth, Theme, Language, Notifications)
- **Axios** – HTTP client with JWT interceptor support

### 🧩 Backend

- **Node.js & Express** – RESTful API development
- **MongoDB & Mongoose** – Flexible NoSQL database
- **Jimp** – Server-side image processing and pHash generation

### ☁️ Cloud Services

- **Cloudinary** – Image storage, transformation, and CDN

---

## ⚙️ Installation & Setup

### ✅ Prerequisites

- **Node.js** v14 or higher
- **MongoDB** (Local or MongoDB Atlas)
- **Cloudinary Account** (Cloud Name & Upload Preset)

---

### 🔧 Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend`directory:

```env
PORT=5000
MONGO_URI=chuoi_ket_noi_mongodb
JWT_SECRET=khoa_bi_mat_jwt
```

Initialize data (Important – creates Admin account):

```bash
node seed.js
```

**Default Admin Account**

```
Email: admin@udes.com
Mật khẩu: 123456
```

Start the backend server:

```bash
npm run dev
```

Backend runs at: **[http://localhost:5000](http://localhost:5000)**

---

### 🎨 Frontend Setup

```bash
cd frontend
npm install
```

Configure Cloudinary in:
`src/components/tabs/UploadTab.jsx`

```js
const CLOUD_NAME = "ten_cloud_cua_ban";
const UPLOAD_PRESET = "upload_preset_khong_ky_ten";
```

Start the frontend:

```bash
npm run dev
```

Access the application at: **[http://localhost:3000](http://localhost:3000)** (or the port shown in the terminal)

---

## 📁 Project Structure

```text
UDes-Project/
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/    # Business logic (Auth, Design, AI pHash)
│   ├── models/         # MongoDB schemas (User, Design)
│   ├── routes/         # API endpoints
│   ├── middleware/     # Authentication & Admin guards
│   └── seed.js         # Initial data seeder
│
└── frontend/
    ├── public/         # Static assets
    ├── src/
    │   ├── components/ # Reusable UI components
    │   ├── context/    # Global state management
    │   ├── utils/      # Helpers & API configuration
    │   ├── views/      # Pages (User, Admin Dashboard)
    │   └── App.jsx     # Main router & layout
    └── ...config files
```

## 🔄 Advanced Workflows

### 🔔 Notification System

UDes implements a **dual-notification** system to ensure users never miss important updates:

- **In-App Notifications (Bell Icon)**  
  Displays a bell icon with real-time red badge indicators for:

  - Likes
  - Comments
  - System warnings

- **Email Notifications** (powered by **Nodemailer**)  
  The system sends real emails for critical events, including:
  - Sending **OTP** for password recovery
  - **Account / Design warnings**
  - Responses from the **Support Team**

---

### ⚠️ Warning & Appeal Process (Automated)

To maintain a healthy community, UDes enforces a strict and automated moderation workflow:

1. **Warning Issued**  
   Admin issues a warning with a specific reason. The system automatically schedules **design deletion after 3 days** using a **Cron Job**.

2. **Notification Sent**  
   The user receives **both email and in-app notifications** immediately after the warning is created.

3. **Appeal Submission**  
   Users can submit an appeal **directly from the notification**, attaching proof images (uploaded via Cloudinary).

4. **Admin Review**  
   Admin reviews the appeal in the Dashboard and decides whether to:
   - **Cancel the warning** (restore the design/status), or
   - Allow the **automatic deletion** to proceed as scheduled

---

### 🔐 Password Recovery (OTP)

The secure password recovery workflow includes the following steps:

1. The user requests a password reset
2. The system generates a **6-digit OTP** and sends it via email
3. The user verifies the OTP and sets a new password

---

## 📖 Additional Pages

The platform provides comprehensive static pages to guide and support users:

- **About Us** – Introduction to UDes’s story, mission, and core values
- **User Guide** – Step-by-step instructions on using AI-powered features
- **Privacy Policy** – Transparent information about data usage and content copyright

---

## 📄 License

This project is released under the **MIT License**.

You are free to **fork this repository** and customize it for **learning or personal portfolio purposes**.

---

## 📬 Contact & Support

If you have any questions or suggestions, feel free to reach out via:

- The built-in **Contact Support form** in the website footer
- Or contact directly by email:

📧 **Email**: [phucleht110@gmail.com](mailto:phucleht110@gmail.com)  
👨‍💻 **Developer**: Phúc Lê

---

## 🤝 Contributing

This project is developed by **Phúc Lê**.

---
