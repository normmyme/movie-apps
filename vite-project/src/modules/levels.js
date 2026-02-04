// Levels Module
import { showOnly } from '../ui/navigation.js';
import { setCurrentCategory, setSelectedLevel } from '../state/index.js';

/**
 * Level definitions for quiz categories
 */
export const LEVELS = [
  { 
    id: "actors_photo", 
    pill: "level 1", 
    name: "Actors by photo", 
    icon: "🎭", 
    grad: "linear-gradient(90deg,#ff5a7a,#ff9a5a)", 
    desc: "Guess actors by photo." 
  },
  { 
    id: "actors_films", 
    pill: "level 2", 
    name: "Actors by films", 
    icon: "🍿", 
    grad: "linear-gradient(90deg,#2f7dff,#37c6ff)", 
    desc: "Guess the actor from film titles." 
  },
  { 
    id: "directors", 
    pill: "level 3", 
    name: "Directors", 
    icon: "🎬", 
    grad: "linear-gradient(90deg,#8b5cff,#ff88d8)", 
    desc: "Guess the director by name/photo." 
  },
  { 
    id: "directors_films", 
    pill: "level 4", 
    name: "Directors by films", 
    icon: "📽️", 
    grad: "linear-gradient(90deg,#23c58b,#8be8c9)", 
    desc: "Guess the director from filmography." 
  },
  { 
    id: "random", 
    pill: "level 5", 
    name: "Random", 
    icon: "🎲", 
    grad: "linear-gradient(90deg,#ffb703,#fb8500)", 
    desc: "Mixed questions from all categories." 
  }
];

/**
 * Render home screen with level cards
 */
export function renderHome(currentUserData) {
  console.log('renderHome called. currentUserData:', currentUserData);
  if (!currentUserData) {
    console.log('No user data, skipping render');
    return;
  }
  
  const cards = document.getElementById("levelCards");
  if (!cards) {
    console.log('levelCards element not found!');
    return;
  }
  
  console.log('Rendering', LEVELS.length, 'level cards');
  cards.innerHTML = "";
  
  LEVELS.forEach(lv => {
    const el = document.createElement("div");
    el.className = "level-card";
    el.style.background = lv.grad;
    el.innerHTML = `
      <div class="level-left">
        <span class="level-pill">${lv.pill}</span>
        <div class="level-name">${lv.name}</div>
      </div>
      <div class="level-icon">${lv.icon}</div>
    `;
    
    el.onclick = () => {
      console.log('level selected:', lv.id);
      setSelectedLevel(lv);
      
      document.getElementById("levelIllus").textContent = lv.icon;
      document.getElementById("levelPill").textContent = lv.pill;
      document.getElementById("levelTitle").textContent = lv.name;
      document.getElementById("levelDesc").textContent = lv.desc;
      
      const levelScreen = document.getElementById('levelScreen');
      showOnly(levelScreen);
    };
    
    cards.appendChild(el);
  });
  
  console.log('Cards rendered successfully');
}

/**
 * Get level by ID
 */
export function getLevelById(id) {
  return LEVELS.find(lv => lv.id === id);
}

/**
 * Get all levels
 */
export function getAllLevels() {
  return LEVELS;
}
