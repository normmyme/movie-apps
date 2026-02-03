# 🏗️ Архитектура Movie Quiz с Firebase

## 📐 Общая схема

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (GitHub Pages)               │
│  https://lillymollybaby.github.io/movie-quiz/            │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  index.html │  │   app.js     │  │  style.css   │   │
│  │             │  │              │  │              │   │
│  │ - Auth UI   │  │ - Firebase   │  │ - Chat UI    │   │
│  │ - Chat UI   │  │ - Game Logic │  │ - Animations │   │
│  │ - Game UI   │  │ - Chat Logic │  │ - Responsive │   │
│  └─────────────┘  └──────────────┘  └──────────────┘   │
│                                                           │
└─────────────────────────────────────────────────────────┘
                            │
                            │ Firebase SDK
                            ▼
┌─────────────────────────────────────────────────────────┐
│                 BACKEND (Firebase Cloud)                 │
│              movie-quiz-c7919.firebaseapp.com            │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────┐  ┌──────────────────┐             │
│  │  Authentication  │  │ Realtime Database│             │
│  │                  │  │                  │             │
│  │ Email/Password   │  │ /users/          │             │
│  │ User Management  │  │ /chat/messages/  │             │
│  │ Session Tokens   │  │ /presence/       │             │
│  └──────────────────┘  └──────────────────┘             │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
USER ACTION                  FIREBASE AUTH              APP STATE
─────────────────────────────────────────────────────────────────

[Register Form]
  │
  ├─► Email + Password ──► createUser() ──► User Created
  │                              │
  │                              ├─► Save to /users/
  │                              │
  │                              └─► onAuthStateChanged()
  │                                        │
  │                                        ▼
  └──────────────────────────────► [Home Screen]


[Login Form]
  │
  ├─► Email + Password ──► signIn() ──► Session Token
  │                              │
  │                              └─► onAuthStateChanged()
  │                                        │
  │                                        ▼
  └──────────────────────────────► [Home Screen]


[Logout]
  │
  ├─► Click Logout ──► signOut() ──► Remove Session
  │                         │
  │                         └─► Remove Presence
  │                                   │
  │                                   ▼
  └─────────────────────────► [Auth Screen]
```

---

## 💬 Chat System Architecture

```
┌────────────────────────────────────────────────────────┐
│                     CHAT COMPONENTS                     │
├────────────────────────────────────────────────────────┤
│                                                          │
│  1. INPUT                                                │
│     [Text Input] ──► [Send Button]                      │
│           │                │                             │
│           └────────────────┴──► sendChatMessage()       │
│                                        │                 │
│                                        ▼                 │
│  2. FIREBASE WRITE                                       │
│     database.ref('chat/messages').push({                │
│       text: "...",                                       │
│       username: "...",                                   │
│       userId: "...",                                     │
│       timestamp: Date.now()                              │
│     })                                                   │
│           │                                              │
│           ▼                                              │
│  3. FIREBASE SYNC (Real-time)                            │
│     All clients receive: 'child_added' event             │
│           │                                              │
│           ▼                                              │
│  4. DISPLAY                                              │
│     displayChatMessage() ──► Append to DOM               │
│                                                          │
└────────────────────────────────────────────────────────┘
```

---

## 👥 Presence System

```
CONNECT                 FIREBASE                  UI UPDATE
───────────────────────────────────────────────────────────

User opens app
     │
     ├─► Login ──► set presence/[uid]
     │                   │
     │                   ├─► online: true
     │                   ├─► username: "..."
     │                   └─► lastSeen: timestamp
     │
     ▼
onDisconnect() ──► Auto remove on disconnect
     │
     ▼
All clients listen ──► Count users ──► Update "X online"
```

---

## 🗄️ Database Structure

```
movie-quiz-c7919 (Firebase Project)
│
├── Authentication
│   └── Users (managed by Firebase Auth)
│       ├── [uid1]: email, password_hash
│       ├── [uid2]: email, password_hash
│       └── ...
│
└── Realtime Database
    │
    ├── users/
    │   ├── [uid1]/
    │   │   ├── username: "Alex"
    │   │   ├── email: "alex@email.com"
    │   │   ├── nickname: "Alex123"
    │   │   ├── birthdate: "2000-01-01"
    │   │   ├── avatarUrl: "data:image/..."
    │   │   ├── bestStreak: 15
    │   │   ├── totalScore: 230
    │   │   ├── gamesPlayed: 12
    │   │   └── createdAt: 1706889600000
    │   │
    │   └── [uid2]/
    │       └── ...
    │
    ├── chat/
    │   └── messages/
    │       ├── [-NxYz123]/
    │       │   ├── text: "Hi everyone!"
    │       │   ├── username: "Alex"
    │       │   ├── userId: "[uid1]"
    │       │   └── timestamp: 1706889700000
    │       │
    │       └── [-NxYz456]/
    │           └── ...
    │
    └── presence/
        ├── [uid1]/
        │   ├── online: true
        │   ├── username: "Alex"
        │   └── lastSeen: 1706889800000
        │
        └── [uid2]/
            └── ...
```

---

## 🔒 Security Rules Logic

```
DATABASE RULE                    WHAT IT DOES
──────────────────────────────────────────────────────────

users/$uid
  .read: true                → Anyone can read user profiles
  .write: $uid === auth.uid  → Only owner can update

chat/messages
  .read: auth != null        → Only logged-in users can read
  .write: auth != null       → Only logged-in users can write
  validate: length <= 500    → Messages must be ≤ 500 chars

presence/$uid
  .read: true                → Anyone can see who's online
  .write: $uid === auth.uid  → Only owner can set status
```

---

## 🎮 Game Flow with Firebase

```
START GAME
    │
    ├─► Load questions from data.json (local)
    │
    ├─► Play quiz (local state)
    │   ├─► Timer
    │   ├─► Lives
    │   └─► Score
    │
    └─► END GAME
          │
          ├─► Calculate final score
          │
          └─► UPDATE FIREBASE
                │
                ├─► users/[uid]/gamesPlayed += 1
                ├─► users/[uid]/totalScore += score
                ├─► users/[uid]/bestStreak = max(old, new)
                │
                └─► SYNC COMPLETE
                      │
                      └─► Show results
```

---

## 📊 Data Flow Diagram

```
┌──────────┐
│   USER   │
└────┬─────┘
     │
     ├─────────────┬─────────────┬──────────────┐
     │             │             │              │
     ▼             ▼             ▼              ▼
┌─────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐
│  Auth   │  │  Game   │  │   Chat   │  │ Profile  │
└────┬────┘  └────┬────┘  └────┬─────┘  └────┬─────┘
     │            │             │             │
     ▼            ▼             ▼             ▼
┌────────────────────────────────────────────────────┐
│              FIREBASE REALTIME DATABASE            │
│  /users/     /chat/messages/    /presence/         │
└────────────────────────────────────────────────────┘
     │
     ├─► Real-time Sync
     │
     ▼
┌──────────┐
│ All Users│ ◄─── Instant updates
└──────────┘
```

---

## 🌐 Network Communication

```
CLIENT                    WEBSOCKET               SERVER
───────────────────────────────────────────────────────────

Connect ──────────────────────────────► Establish connection
                                              │
Auth State ◄────────────────────────── Check JWT token
                                              │
Listen ──────────────────────────────► Subscribe to paths
                                              │
Write ───────────────────────────────► Validate & Write
                                              │
          ◄────────────────────────── Broadcast to all
                                              │
Read ────────────────────────────────► Fetch data
                                              │
          ◄────────────────────────── Send response
```

---

## 🎯 Event Listeners

```javascript
// Auth State
auth.onAuthStateChanged(user => {
  if (user) {
    loadUserData()
    setupPresence()
    setupChatListeners()
  } else {
    showAuthScreen()
  }
})

// Chat Messages
chatRef.on('child_added', snapshot => {
  displayMessage(snapshot.val())
})

// Online Users
presenceRef.on('value', snapshot => {
  updateOnlineCount(snapshot.numChildren())
})

// Connection Status
connectedRef.on('value', snapshot => {
  if (snapshot.val()) {
    setUserOnline()
  }
})
```

---

## 📱 Responsive Architecture

```
MOBILE (<768px)          TABLET (768-1024px)      DESKTOP (>1024px)
─────────────────────────────────────────────────────────────────────

Stack layout             Side-by-side             Wide layout
                         
[Chat]                   [Game] [Chat]            [Game]  [Chat]  [Info]
[Game]                   ───────────────          ─────────────────────
[Profile]                [Profile]                [Profile] [Stats]
                         
Touch optimized          Mixed input              Mouse/keyboard
Swipe gestures           Touch + click            Keyboard shortcuts
```

---

## 🔄 State Management

```
LOCAL STATE (Browser)         FIREBASE STATE (Cloud)
──────────────────────────────────────────────────────

quiz = {                      users/[uid]/ {
  qIndex: 2,                    gamesPlayed: 12,
  lives: 3,                     totalScore: 230,
  streak: 5,        ──SYNC──►   bestStreak: 15,
  ...local only                 ...persisted
}                             }

currentQ = {...}              chat/messages/ {
timer = 15                      ...shared messages
locked = false                }
```

---

## 💾 Caching Strategy

```
SERVICE WORKER (sw.js)
│
├─► Cache Static Assets
│   ├─ index.html
│   ├─ app.js
│   ├─ style.css
│   └─ data.json
│
└─► Network First for Firebase
    (Always fresh data)
```

---

## 🚀 Performance Optimization

1. **Firebase Queries:**
   - Limit messages: `.limitToLast(50)`
   - Index on timestamp for fast queries

2. **Local Caching:**
   - Game data in memory
   - Only sync on game end

3. **Realtime Updates:**
   - WebSocket for instant chat
   - Presence auto-cleanup

4. **Asset Loading:**
   - Service Worker caching
   - Lazy load images

---

## 🔮 Future Enhancements

```
PLANNED FEATURES:

1. Firebase Storage
   └─► Upload avatars to cloud storage

2. Cloud Functions
   ├─► Auto-moderate chat
   └─► Generate leaderboards

3. Analytics
   └─► Track user engagement

4. Push Notifications
   └─► New message alerts
```

---

**Архитектура оптимизирована для:**
- ⚡ Быстрой работы
- 🔄 Реал-тайм синхронизации
- 🔐 Безопасности данных
- 📱 Мобильных устройств
- 🌐 Масштабируемости

