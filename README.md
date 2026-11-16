# 🎓 UniTogether — University Collaborative Cinema & Virtual Study Lounge

<div align="center">

<img src="./frontend/assets/images/Web%20site%20mainLogo.png" alt="UniTogether Logo" width="320"/>

**A high-precision real-time collaborative web application for university students to watch lectures, study together, share screens, and communicate in synchronized virtual rooms.**

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.8+-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![PeerJS WebRTC](https://img.shields.io/badge/WebRTC-PeerJS_Mesh-333333?style=for-the-badge&logo=webrtc&logoColor=white)](https://peerjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Deployment](https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://render.com/)

</div>

---

## 📋 Table of Contents

- [About UniTogether](#-about-unitogether)
- [Instant Demo Credentials](#-instant-demo-credentials)
- [Key Features](#-key-features)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started & Local Setup](#-getting-started--local-setup)
- [Environment Variables](#-environment-variables)
- [API & WebSocket Specifications](#-api--websocket-specifications)
- [Deployment Guide](#-deployment-guide)
- [System Architecture & UML Diagrams](#-system-architecture--uml-diagrams)
- [Development Milestones](#-development-milestones)
- [Team & Acknowledgements](#-team--acknowledgements)
- [License](#-license)

---

## 🧐 About UniTogether

**UniTogether** is an all-in-one virtual study and collaborative entertainment lounge engineered specifically for university undergraduates. Built to overcome geographical distance in remote and blended learning, UniTogether allows peers to gather in virtual rooms to:

1. **Watch Synchronized Lectures & Tutorials** across YouTube or direct media sources with sub-second playback parity.
2. **Collaborate via Low-Latency WebRTC Video & Audio** alongside real-time screen sharing for code reviews and presentations.
3. **Take and Manage Digital Study Notes** directly inside their personal academic workspace.
4. **Chat and Share Study Materials** securely with in-room file attachment handling.

> 🗓 **Project Cycle:** November 03, 2025 – November 22, 2025 *(Rapid Full-Stack Development Cycle)*  
> 🎓 **Academic Scope:** Web Application Programming (WAP) Enterprise Project

---

## 🔑 Instant Demo Credentials

The backend automatically initializes an embedded SQLite database (`backend/unitogether.db`) and seeds it with default student accounts, study notes, and an active room on startup.

| User Role | Email Address | Password | Default Room Code |
|:---|:---|:---|:---|
| **Demo Student** | `student@university.ac.lk` | `password123` | **`UNI-8842`** |

> 💡 *You can also sign up for a brand-new account instantly from the login page, or sign in via Google OAuth when configured.*

---

## ✨ Key Features

### 🎬 High-Precision Video Synchronization
- **Dual Playback Engines**: Full support for both **YouTube IFrame API** and **Direct HTML5 Video** (MP4, WebM, HLS streams).
- **Sub-Second Drift Correction**: Dynamic timestamp broadcasting via WebSockets (`Socket.io`). Play, pause, seek, and rate changes synchronize instantly across all participants.
- **Room Media Queue**: Participants can queue study material, tutorial videos, and lecture recordings into a shared playlist.

### 📹 WebRTC Multi-Peer Mesh & Screen Sharing
- **Built-in PeerJS Server**: Runs on `http://localhost:5000/peerjs` without requiring external third-party TURN/STUN services for local development.
- **HD Screen Sharing**: Share code editors, slide decks, or browser tabs with room members in real-time.
- **Floating Toast Video Panel**: Movable, customizable picture-in-picture video grid showing peer camera feeds.

### 🛡️ Host Governance & Room Controls
- **Host Sync Lock**: Room hosts can restrict playback control to prevent unintended skipping or pausing.
- **Granular Permissions**: Toggle guest playback controls, guest chat privileges, and room access.
- **Access Modes**: Create **Public** discoverable rooms or **Passcode-Protected** private study circles.

### 💬 Real-Time In-Room Chat & Attachments
- **Instant Messaging**: Low-latency room chat powered by Socket.io with auto-scroll and unread counters.
- **File & Media Attachments**: Upload lecture PDFs, code snippets, and study screenshots directly into the room.
- **Safety Sanitization**: Server-side filtering blocks dangerous executable script uploads (`.html`, `.js`, etc.) to prevent stored XSS attacks.

### 📝 Academic Study Notes Manager
- **Personalized Note Editor**: Create, organize, and review subject revision notes.
- **Real-time Word & Character Counter**: Track notes with automatic date stamps and category categorization.
- **Persistent Storage**: Retained across sessions in SQLite database via student UUID isolation.

### 👤 Student Profile & University Customization
- **University Campus Affiliation**: Select campus (e.g. *SLIIT Malabe, Metro, Kandy*) and Faculty (*Computing, Business, Engineering*).
- **Avatar Customization**: Upload personalized profile avatars or choose from pre-set university avatars.
- **Theme Switcher**: Instant Dark Mode and Light Mode with persistent preference storage.

---

## 🛠 Architecture & Tech Stack

```mermaid
graph TD
    Client["Client Browser (Vanilla JS, Bootstrap 5.3, Socket.io Client, PeerJS)"]
    Server["Express.js Server (Port 5000)"]
    DB[("Embedded SQLite / Turso libSQL")]
    Socket["Socket.io WebSocket Server"]
    Peer["PeerJS WebRTC Signaling Server"]
    
    Client -->|REST API Requests & Static Files| Server
    Client <-->|Real-Time Video Sync & Chat Events| Socket
    Client <-->|Audio / Video / Screen Mesh| Peer
    Server -->|Sync & Async DB Queries| DB
    Socket -->|State Persistence| DB
```

| Layer | Technologies Used | Details |
|:---|:---|:---|
| **Frontend UI** | HTML5, CSS3, Bootstrap 5.3, FontAwesome | Semantic, mobile-responsive layout with modern glassmorphism styling |
| **Frontend Logic** | Vanilla JavaScript (ES6+), Fetch API | Clean separation of concerns (`api.js`, `app.js`, `room-sync.js`) |
| **Backend Runtime** | Node.js (v18+), Express 5.x | RESTful API server with unified static file hosting and error guards |
| **Real-Time Engine**| Socket.io v4.8 | Bidirectional event pub/sub for room synchronization and live messaging |
| **P2P Audio/Video** | WebRTC + PeerJS 1.0.2 | Mesh networking for camera feeds and live screen streaming |
| **Database** | SQLite via `better-sqlite3` (WAL mode) | High-speed, zero-config local relational database; Turso libSQL compatible |
| **Authentication** | JWT (`jsonwebtoken`) & `bcryptjs` | Stateless token authentication with Google/Facebook OAuth compatibility |
| **Deployment** | Render Web Service | Production-ready stateful cloud hosting |

---

## 📁 Project Directory Structure

```
UniTogether/
├── .env.example                               # Global environment variable template
├── .gitignore                                 # Git ignore rules (locks, env, db, uploads)
├── package.json                               # Root package configuration & run scripts
├── package-lock.json                          # Pinned dependency lockfile
├── README.md                                  # Comprehensive documentation
│
├── 1.Diagrams/                                # UML Models & System Architecture
│   ├── class diagram.drawio                   # Comprehensive domain class diagram
│   └── use case diagram.drawio                # User & Host use case model
│
├── backend/                                   # Express & Socket.io backend
│   ├── .env.example                           # Backend environment template
│   ├── client_secret_*.json                   # OAuth credentials (ignored by git)
│   ├── database.js                            # SQLite schema, tables & automatic seeding
│   ├── package.json                           # Backend package definition
│   ├── server.js                              # Main server, routes, Socket.io & PeerJS
│   ├── db/
│   │   └── database.js                        # libSQL/Turso cloud database adapter
│   ├── routes/
│   │   ├── auth.js                            # Authentication routes (login, register, OAuth)
│   │   └── rooms.js                           # Room management & playlist endpoints
│   └── uploads/                               # Storage for user avatars & chat attachments
│       └── .gitkeep
│
└── frontend/                                  # Modern Single-Origin Client
    ├── index.html                             # Hero landing page & feature showcase
    ├── assets/
    │   └── images/                            # Logos, promotional graphics & screenshots
    │       ├── Web site mainLogo.png          # Primary UniTogether brand logo
    │       ├── screen.png                     # Application preview screenshot
    │       └── ...
    ├── css/
    │   └── style.css                          # Unified global stylesheet & dark mode tokens
    ├── js/
    │   ├── api.js                             # Client HTTP API abstraction layer
    │   ├── app.js                             # Room interactions, profile, notes & UI logic
    │   └── room-sync.js                       # Precision Socket.io & WebRTC sync engine
    └── pages/
        ├── login.html                         # Student Login & Registration portal
        ├── rooms.html                         # Room Discovery, Search & Room Creator
        ├── room.html                          # Live Synchronized Cinema & Study Hub
        ├── profile.html                       # Student Profile, Settings & Study Notes
        └── contact.html                       # Feedback, Help & Support page
```

---

## 🚀 Getting Started & Local Setup

### Prerequisites

Ensure you have installed:
- **[Node.js](https://nodejs.org/)** (v18.0.0 or higher recommended)
- **[Git](https://git-scm.com/)**

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/UniTogether.git
cd UniTogether
```

---

### Step 2: Install Dependencies & Run (Unified Command)

UniTogether includes a root `package.json` that runs both the backend server, WebSockets, PeerJS, and static frontend simultaneously from a single process:

```bash
# 1. Install root dependencies
npm install

# 2. Start the application
npm start
```

> 🎯 **That's it!** Open your browser and navigate to:  
> 👉 **`http://localhost:5000`**

---

### Alternative: Running from the `backend/` Folder

If you prefer executing directly within the backend directory:

```bash
cd backend
npm install
node server.js
```

The unified server will launch on port `5000` and automatically serve the frontend pages at `http://localhost:5000`.

---

## 🔐 Environment Variables

Create a `.env` file in the `backend/` folder (or copy `.env.example`):

```bash
cp .env.example backend/.env
```

### Configurable Keys:

| Variable | Required | Default Value | Description |
|:---|:---:|:---|:---|
| `PORT` | Optional | `5000` | Port on which the HTTP, WebSocket, and PeerJS server listens |
| `NODE_ENV` | Optional | `development` | Runtime environment (`development` or `production`) |
| `JWT_SECRET` | Recommended | Built-in fallback | Secret string used to sign and verify JWT authentication tokens |
| `GOOGLE_CLIENT_ID` | Optional | - | Google OAuth 2.0 Web Client ID for Google Login / One-Tap |
| `GOOGLE_CLIENT_SECRET`| Optional | - | Google OAuth 2.0 Secret for server-side token exchange |
| `FACEBOOK_APP_ID` | Optional | - | Facebook App ID for social sign-in |
| `TURSO_DATABASE_URL`| Optional | Local SQLite | Remote libSQL database URL (e.g., `libsql://your-db.turso.io`) |
| `TURSO_AUTH_TOKEN` | Optional | - | Turso libSQL Authentication Token |

---

## 📡 API & WebSocket Specifications

### Core REST Endpoints

| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/api/health` | Health check endpoint returning server status |
| `POST` | `/api/auth/register` | Register a new university student account |
| `POST` | `/api/auth/login` | Authenticate with email/password and receive JWT token |
| `GET` | `/api/auth/me` | Fetch currently authenticated user session details |
| `POST` | `/api/auth/google` | Verify Google ID token and authenticate user |
| `GET` | `/api/users/profile` | Retrieve student profile metadata (faculty, campus, notes) |
| `PUT` | `/api/users/profile` | Update profile information, stream preferences, and avatar |
| `GET` | `/api/rooms` | Retrieve all public active study rooms |
| `POST` | `/api/rooms` | Create a new customized study room |
| `GET` | `/api/notes` | Get all personal study notes for the authenticated user |
| `POST` | `/api/notes` | Save a new revision note with title, content, and category |
| `DELETE`| `/api/notes/:id` | Delete a revision note |
| `POST` | `/api/upload` | Upload avatar or room chat attachment |

### Real-Time WebSocket Events (`Socket.io`)

| Event Name | Direction | Payload Description |
|:---|:---:|:---|
| `join-room` | Client ➔ Server | `{ roomCode, userUuid, userName, avatarUrl }` |
| `user-joined` | Server ➔ Client | Broadcasts notification and updated participant list |
| `sync-video` | Client ⇄ Server | Full state synchronization (media URL, current time, play state) |
| `video-play` | Client ⇄ Server | Broadcasts playback resume to all peers |
| `video-pause` | Client ⇄ Server | Broadcasts playback pause to all peers |
| `video-seek` | Client ⇄ Server | Broadcasts timestamp seek event to match scrub positions |
| `chat-message` | Client ⇄ Server | Dispatches real-time text message with sender details |
| `queue-updated` | Server ➔ Client | Broadcasts updated video playlist queue |
| `host-lock-toggle`| Client ⇄ Server | Toggles exclusive host playback control lock |

---

## ☁️ Deployment Guide

UniTogether is architected for seamless deployment to **[Render](https://render.com/)** as a Node.js Web Service:

1. **Push your code to GitHub**:
   ```bash
   git add .
   git commit -m "Deploy: UniTogether full-stack update"
   git push origin main
   ```
2. **Create a New Web Service on Render**:
   - Connect your GitHub repository.
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start` *(or `node backend/server.js`)*
3. **Configure Environment Variables on Render**:
   - `NODE_ENV`: `production`
   - `JWT_SECRET`: `your_secure_random_string`
   - `PORT`: `5000` *(Render sets this automatically)*
4. **Deploy**: Render will build dependencies and start the combined HTTP, WebSocket, and PeerJS server.

---

## 📐 System Architecture & UML Diagrams

Detailed architectural diagrams are included in the [`1.Diagrams/`](./1.Diagrams/) folder:

- **Class Diagram** (`1.Diagrams/class diagram.drawio`): Details the domain models, entity relationships, database schemas, controllers, and services.
- **Use Case Diagram** (`1.Diagrams/use case diagram.drawio`): Illustrates roles and interactions for Students, Hosts, and Room Guests.

---

## 📅 Development Milestones

| Phase | Duration | Milestones & Completed Features |
|:---|:---|:---|
| **Phase 1** | Week 1 (Nov 03 – Nov 09) | Core architecture, database initialization, JWT student authentication, login/signup UI, and basic room creation. |
| **Phase 2** | Week 2 (Nov 10 – Nov 16) | High-precision video synchronization engine (YouTube + MP4), PeerJS WebRTC integration, screen sharing, and live chat. |
| **Phase 3** | Week 3 (Nov 17 – Nov 22) | Host permission locks, study notes module, dark/light theme toggle, file upload sanitization, and production cloud deployment. |

---

## 👥 Team & Acknowledgements

Developed with passion by the **UniTogether Team**:

- **Frontend Engineering**: UI/UX design, Bootstrap 5.3 integration, responsive views, theme toggles, and client sync listeners.
- **Backend Engineering**: Express.js REST APIs, SQLite data layer, WebSocket event architecture, and security policies.
- **Full-Stack & DevOps**: WebRTC audio/video mesh, PeerJS signaling, file attachment handling, and Render deployment.

Special thanks to the academic instructors and peer reviewers in the Web Application Programming module.

---

## 📄 License

This project is created and maintained for academic evaluation and educational collaborative purposes. All third-party libraries and assets belong to their respective authors.

<div align="center">
  <sub>Built with ❤️ for University Students worldwide • UniTogether © 2025–2026</sub>
</div>
