# CollabDocs: Real-Time Collaborative Document Editor

**COMPANY:** CODTECH IT SOLUTIONS

**NAME:** K.V. NANDAPRIYA

**INTERN ID:** CTIS9805

**DOMAIN:** MERN STACK WEB DEVELOPMENT

**DURATION:** 8 WEEKS

**MENTOR:** NEELA SANTHOSH

---

## 📝 Task Description

The objective of this project is to design, develop, and deploy **CollabDocs**, a **Real-Time Collaborative Document Editor** built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and **Socket.IO**. The application enables multiple users to edit the same document simultaneously with instant synchronization through WebSockets. Document content is automatically stored in **MongoDB**, allowing users to continue editing after refreshing or rejoining the room.

### Core Features Implemented

1. **Real-Time Collaborative Editing**
   - Multiple users can edit the same document simultaneously.
   - Instant synchronization using Socket.IO.
   - No page refresh required.

2. **Room-Based Collaboration**
   - Create a new room with a unique room code.
   - Join existing rooms using the room code.
   - Independent collaboration across multiple rooms.

3. **Live User Activity**
   - Online users list.
   - Online user count.
   - User join notifications.
   - User leave notifications.
   - Live typing indicator.

4. **Automatic Document Saving**
   - Documents are automatically saved to MongoDB.
   - Existing documents are loaded automatically when users rejoin.
   - Debounced database updates improve performance.

5. **Modern Responsive Interface**
   - Premium Glassmorphism UI.
   - Responsive layout for desktop, tablet, and mobile.
   - Clean and user-friendly interface.

---

## 🛠️ Technical Stack & Tools Used

### Frontend (Client-Side)

- React.js (Vite)
- React Router DOM
- Socket.IO Client
- Axios
- Context API
- CSS3 (Glassmorphism Design)

### Backend (Server-Side)

- Node.js
- Express.js
- Socket.IO
- REST API
- MVC Architecture

### Database

- **MongoDB**
- Mongoose ODM

---

## 🌐 Platforms & Development Environment

- **Frontend:** React + Vite
- **Backend:** Node.js + Express.js
- **Database:** MongoDB
- **Version Control:** Git & GitHub
- **Deployment:**
  - Vercel (Frontend)
  - Render (Backend)
  - MongoDB Atlas (Database)

---

## 📌 Application Scope

CollabDocs can be used for:

- Team collaboration
- Online documentation
- Educational projects
- Classroom note sharing
- Live meeting notes
- Project planning
- Collaborative writing

---

## ⚡ Socket.IO Events Used

### Client → Server

- `join-room`
- `document-change`
- `typing-start`
- `typing-stop`

### Server → Client

- `receive-change`
- `user-joined`
- `user-left`
- `load-document`

These events provide instant document synchronization, typing updates, online user tracking, and automatic document loading.

---

## 💾 Database

The application uses **MongoDB** to store collaborative documents.

Each document contains:

- Room ID
- Document Content
- Last Updated Timestamp

Whenever users edit the document, changes are automatically saved to MongoDB using a debounced save mechanism, ensuring efficient database operations while preserving all edits.

---

## 📸 Output Screenshots

### 1. Home Page (Create / Join Room)

![Home Page](screenshots/home-page.png)

*Landing page allowing users to create a new collaboration room or join an existing room using a unique room code.*

---

### 2. Join Existing Room

![Join Room](screenshots/join-room.png)

*Users can join an existing collaborative document by entering their display name and room code.*

---

### 3. Real-Time Collaborative Editor

![Collaborative Editor](screenshots/editor.png)

*The editor displays the shared document, online users, room code, document statistics, and automatic save status while synchronizing changes in real time.*

---

### 4. Multi-User Collaboration

![Multi User Collaboration](screenshots/realtime-collaboration.png)

*Two browser windows connected to the same room demonstrate live document synchronization using Socket.IO without requiring a page refresh.*

---

## 🧪 Testing

The application was tested by:

- Opening the application in multiple browser tabs.
- Joining the same room from different users.
- Verifying instant document synchronization.
- Confirming typing indicators.
- Monitoring online user count.
- Refreshing the browser to verify document persistence in MongoDB.
- Testing responsiveness across desktop, tablet, and mobile devices.

---

## ✨ Key Features

- Real-Time Document Collaboration
- Multi-User Editing
- Socket.IO WebSocket Communication
- Room-Based Collaboration
- Online User List
- Online User Count
- Typing Indicator
- User Join & Leave Notifications
- MongoDB Document Persistence
- Responsive Glassmorphism UI
- Auto Save Functionality
- MVC Backend Architecture

---

## 🚀 Future Enhancements

- Rich text formatting
- PDF/DOCX export
- Document version history
- Authentication and user profiles
- Cursor position synchronization
- Comments and annotations
- Document sharing permissions

---

## 🏁 Conclusion

**CollabDocs** successfully demonstrates a **Real-Time Collaborative Document Editor** built using the **MERN Stack** and **Socket.IO**. The application enables multiple users to edit documents simultaneously with instant synchronization through WebSockets while storing document data securely in **MongoDB**. With room-based collaboration, live user tracking, typing indicators, automatic saving, and a modern responsive interface, the project fulfills all the requirements of the **CODTECH MERN Stack Internship Task**.