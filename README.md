# Sahayog

A full-stack web application connecting communities through service and support. Built with modern technologies to provide a seamless user experience.

## 🚀 Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Axios** - HTTP client
- **React Hot Toast** - Notification system

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe development
- **MongoDB** - Database (with Mongoose ODM)
- **JWT** - Authentication
- **Bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email services
- **Google Generative AI (Gemini)** - AI integration
- **Zod** - Schema validation
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local instance or MongoDB Atlas)
- npm or yarn package manager

## 🔧 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd sahayog
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sahayog
SECRET_KEY=your_secret_key_here

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="Sahayog Support" <sahayog@gmail.com>

# Gemini Configuration
GEMINI_API_KEY=your_gemini_api_key

# Audio/video calls (all optional — see "Audio & Video Calls" below)
# STUN_URLS=stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302
# TURN_URLS=turn:turn.example.com:3478,turns:turn.example.com:5349
# TURN_SECRET=your_coturn_static_auth_secret
# TURN_CREDENTIAL_TTL_SECONDS=3600
# TURN_USERNAME=
# TURN_CREDENTIAL=
# CALL_RING_TIMEOUT_MS=30000
# CALL_START_RATE_LIMIT_MAX=5
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

## 🏃 Running the Application

### Start Backend
```bash
cd backend
npm run dev
```
The backend server will run on `http://localhost:5000`

### Start Frontend
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:3000`

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## 📁 Project Structure

```
sahayog/
├── backend/
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── controllers/  # Route controllers
│   │   ├── database/     # Database connection
│   │   ├── server.ts     # Express server setup
│   │   └── index.ts      # Application entry point
│   ├── uploads/          # File uploads
│   │   ├── documents/
│   │   ├── donations/
│   │   └── profile/
│   ├── .env              # Environment variables
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/
│   │   ├── (_auth)/      # Authentication routes
│   │   ├── (_dashboard)/ # Dashboard routes
│   │   ├── assets/       # Static assets
│   │   ├── layout.tsx    # Root layout
│   │   └── globals.css   # Global styles
│   ├── public/           # Public assets
│   ├── package.json
│   └── next.config.ts
└── README.md
```

## 🔐 Features

- **User Authentication** - Secure JWT-based authentication
- **File Uploads** - Support for documents, donations, and profile pictures
- **Email Services** - Email notifications via Nodemailer
- **AI Integration** - Google Gemini AI for intelligent features
- **Chat & Calls** - Real-time donor ↔ NGO chat (Socket.IO) with peer-to-peer audio/video calls (WebRTC)
- **Database** - MongoDB for data persistence
- **Security** - Helmet for security headers, CORS configuration
- **Validation** - Zod schema validation
- **Logging** - Morgan for HTTP request logging

## 🌐 API Endpoints

The backend API runs on port 5000 and provides RESTful endpoints for:
- User authentication and authorization
- File uploads and management
- Email services
- AI-powered features

## 📧 Email Configuration

For email functionality, configure Gmail with App Password:
1. Enable 2-factor authentication on your Google account
2. Generate an App Password from Google Account settings
3. Use the App Password in the `EMAIL_PASS` environment variable

## 📞 Audio & Video Calls

Donors and verified NGOs who share a donation in progress can call each other
from the chat header (phone / camera buttons). Calls ring on any dashboard page.

**How it works**
- Audio and video flow **peer-to-peer over WebRTC** — media never passes through
  the Sahayog server. No paid calling SDK is used.
- **Socket.IO** (the existing chat connection, authenticated with the same JWT)
  carries the signalling: `call:start`, `call:accept`, `call:reject`, `call:end`,
  `call:signal` (offer/answer/ICE candidates, mic/camera state) and `call:sync`;
  the server sends `call:incoming`, `call:ringing`, `call:accepted`,
  `call:rejected`, `call:missed`, `call:ended` and relays `call:signal`.
- The server checks every call against the conversation: only its donor and
  NGO, only while the NGO is verified and the chat is open, one call per user
  at a time. Unanswered calls are marked missed after `CALL_RING_TIMEOUT_MS`.
- Every call is recorded in the chat history ("Missed voice call",
  "Outgoing video call · 2:31", "Declined"…) with a **Call back** button. A
  missed call stays unread for the person who missed it, so it shows in the
  chat list and the sidebar badge even if they were offline at the time.

**Requirements**
- Browsers only allow camera/microphone on **HTTPS** (or `localhost`), so
  production must be served over HTTPS.
- Call state is held in the API process's memory. Running more than one API
  instance would need the Socket.IO Redis adapter and a shared call store.

**STUN / TURN**
- STUN (finding each peer's public address) uses Google's free public servers
  by default — no setup needed. Most home/office connections work with STUN alone.
- Some networks (strict corporate firewalls, many mobile carriers) block direct
  connections; those calls need a **TURN relay**. Set `TURN_URLS` plus either:
  - `TURN_SECRET` — for a self-hosted [coturn](https://github.com/coturn/coturn)
    with `use-auth-secret` / `static-auth-secret`. The backend issues
    short-lived credentials per call, so no long-term password reaches browsers. **(Recommended)**
  - `TURN_USERNAME` / `TURN_CREDENTIAL` — a fixed pair (e.g. from a hosted TURN
    provider's free tier). These are sent to the two people in a call, so use
    credentials scoped to TURN only.
- TURN settings live only in the backend `.env`; the frontend never contains them.

**Costs to expect**
- *Calls themselves:* free — no per-minute charges.
- *Sahayog server:* signalling is a few KB per call, so no meaningful load.
- *TURN relay (only if you add one):* relayed calls pass all media through the
  TURN server. Video uses roughly 0.5–2.5 Mbps per direction (≈ 0.5–1 GB per
  hour-long video call); audio about 50–100 kbps. A small VPS running coturn
  (≈ $5–10/month) usually includes 1–2 TB of transfer; hosted TURN services
  bill per GB beyond a free tier. Typically only 10–20% of calls need TURN.
- *Users:* video calls use their own mobile data / bandwidth.

## 🤖 AI Integration

The project uses Google's Generative AI (Gemini) for AI-powered features. Configure your API key in the `.env` file.

## 🛠️ Development Scripts

### Backend
- `npm run dev` - Start development server with nodemon
- `npm run build` - Compile TypeScript
- `npm start` - Start production server

### Frontend
- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 📝 License

ISC

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For support, email accfourth031@gmail.com or open an issue in the repository.
