# Movie Quiz - Modular Architecture

## Project Structure

```
src/
├── main.js                 # Main entry point
├── style.css               # Legacy styles (gradual migration)
├── firebase/
│   ├── config.js           # Firebase initialization
│   └── auth.js             # Authentication functions
├── state/
│   └── index.js            # Centralized state management
├── modules/
│   ├── achievements.js     # Achievement system
│   ├── chat.js             # Real-time chat
│   ├── friends.js          # Friends & invites system
│   ├── history.js          # Game history tracking
│   ├── levels.js           # Quiz level definitions
│   ├── multiplayer.js      # 1v1 multiplayer game
│   ├── notifications.js    # Push notifications
│   ├── profile.js          # User profile management
│   └── quiz.js             # Single-player quiz logic
├── ui/
│   ├── loader.js           # Loading screen
│   └── navigation.js       # Screen navigation
├── utils/
│   └── helpers.js          # Utility functions
└── styles/
    ├── index.css           # CSS entry point
    ├── variables.css       # CSS custom properties
    ├── base.css            # Global resets
    └── components/
        ├── buttons.css     # Button styles
        ├── forms.css       # Form styles
        ├── loader.css      # Loader styles
        ├── modal.css       # Modal styles
        ├── navigation.css  # Navigation styles
        └── toast.css       # Toast notifications
```

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Module Overview

### Firebase
- **config.js**: Firebase app initialization and exports (auth, database, VAPID_KEY)
- **auth.js**: Login, register, logout, presence system

### State Management
- **state/index.js**: Centralized state with getters and setters for all app state

### Feature Modules
- **quiz.js**: Single-player quiz game logic
- **multiplayer.js**: 1v1 multiplayer with matchmaking
- **chat.js**: Real-time chat with Firebase
- **friends.js**: Friend requests, invites, game invitations
- **profile.js**: User profile viewing and editing
- **achievements.js**: Achievement definitions and checking
- **history.js**: Match history tracking
- **levels.js**: Quiz category definitions
- **notifications.js**: Push notification setup

### UI Modules
- **loader.js**: Show/hide loading screen
- **navigation.js**: Screen switching and nav state

### Utilities
- **helpers.js**: Common functions (toast, escapeHtml, shuffleArray, formatTimeAgo, etc.)

## CSS Architecture

CSS follows a modular approach with:
- CSS Variables for theming
- Component-based organization
- Legacy style.css for backwards compatibility

## Legacy Support

The original `main.old.js` (3663 lines) is preserved for reference. 
The new modular structure maintains full functionality while being more maintainable.
