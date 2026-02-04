// UI Navigation Module

// Screen elements cache
let screens = {};

/**
 * Initialize screen references
 */
export function initScreens() {
  screens = {
    auth: document.getElementById('authScreen'),
    home: document.getElementById('homeScreen'),
    level: document.getElementById('levelScreen'),
    quiz: document.getElementById('quizScreen'),
    result: document.getElementById('resultScreen'),
    leaderboard: document.getElementById('leaderboardScreen'),
    chat: document.getElementById('chatScreen'),
    achievements: document.getElementById('achievementsScreen'),
    multiplayerLobby: document.getElementById('multiplayerLobby'),
    multiplayerGame: document.getElementById('multiplayerGame'),
    multiplayerResult: document.getElementById('multiplayerResult'),
    mpMatchFound: document.getElementById('mpMatchFound')
  };
  return screens;
}

/**
 * Get screen by name
 */
export function getScreen(name) {
  return screens[name] || document.getElementById(name + 'Screen') || document.getElementById(name);
}

/**
 * Show only one screen, hide all others
 */
export function showOnly(screenOrId) {
  const screen = typeof screenOrId === 'string' ? getScreen(screenOrId) : screenOrId;
  
  // Get all screens
  const allScreens = document.querySelectorAll('.screen, section[id$="Screen"], #multiplayerLobby, #multiplayerGame, #multiplayerResult, #mpMatchFound');
  
  allScreens.forEach(s => {
    if (s === screen) {
      s.classList.remove('hidden');
    } else {
      s.classList.add('hidden');
    }
  });

  // Show/hide navigation
  const nav = document.querySelector('.nav-glass');
  if (nav) {
    const hideNavFor = ['authScreen', 'quizScreen', 'multiplayerGame', 'multiplayerLobby', 'mpMatchFound'];
    const screenId = screen?.id || '';
    if (hideNavFor.includes(screenId)) {
      nav.classList.add('nav-hidden');
    } else {
      nav.classList.remove('nav-hidden');
    }
  }
}

/**
 * Initialize bottom navigation
 */
export function initNavigation(onNavChange) {
  const navContainer = document.getElementById('navGlass') || document.querySelector('.nav-glass');
  const navIndicator = document.getElementById('navIndicator');
  const navItems = navContainer ? Array.from(navContainer.querySelectorAll('.nav-item')) : [];

  if (!navContainer || !navIndicator || navItems.length === 0) return;

  let isDragging = false;
  let targetX = 0;
  let currentX = 0;
  let activeIndex = 0;

  function getItemCenterX(item) {
    const containerRect = navContainer.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    return itemRect.left + itemRect.width / 2 - containerRect.left;
  }

  function setActiveItem(index, triggerCallback = false) {
    activeIndex = index;
    navItems.forEach((item, i) => item.classList.toggle('active', i === index));
    targetX = getItemCenterX(navItems[index]) - navIndicator.offsetWidth / 2;

    if (triggerCallback && onNavChange) {
      const navTarget = navItems[index].dataset.nav;
      onNavChange(navTarget);
    }
  }

  function getClosestItemIndex(clientX) {
    const containerRect = navContainer.getBoundingClientRect();
    const relativeX = clientX - containerRect.left;
    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < navItems.length; i++) {
      const itemCenterX = getItemCenterX(navItems[i]);
      const distance = Math.abs(itemCenterX - relativeX);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    return closestIndex;
  }

  // Animation loop
  function animate() {
    const diff = targetX - currentX;
    currentX += diff * 0.12;
    navIndicator.style.borderRadius = '50%';
    navIndicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;
    requestAnimationFrame(animate);
  }

  // Initialize
  activeIndex = Math.max(0, navItems.findIndex(item => item.classList.contains('active')));
  if (activeIndex < 0) activeIndex = 0;
  targetX = getItemCenterX(navItems[activeIndex]) - navIndicator.offsetWidth / 2;
  currentX = targetX;
  navIndicator.style.transform = `translate3d(${currentX}px, -50%, 0)`;
  requestAnimationFrame(animate);

  // Event listeners
  navContainer.addEventListener('pointerdown', (e) => {
    isDragging = true;
    navContainer.classList.add('dragging');
    navContainer.setPointerCapture?.(e.pointerId);
    const index = getClosestItemIndex(e.clientX);
    setActiveItem(index, false);
  });

  navContainer.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const index = getClosestItemIndex(e.clientX);
    if (index !== activeIndex) setActiveItem(index, false);
    
    const containerRect = navContainer.getBoundingClientRect();
    const relativeX = e.clientX - containerRect.left - navIndicator.offsetWidth / 2;
    targetX = targetX * 0.7 + relativeX * 0.3;
  });

  function handlePointerEnd(e) {
    if (isDragging) {
      isDragging = false;
      navContainer.classList.remove('dragging');
      setActiveItem(activeIndex, true);
    }
  }

  navContainer.addEventListener('pointerup', handlePointerEnd);
  navContainer.addEventListener('pointercancel', handlePointerEnd);

  // Click handlers
  navItems.forEach((item, index) => {
    item.addEventListener('click', () => setActiveItem(index, true));
  });

  return {
    setActive: setActiveItem,
    getActiveIndex: () => activeIndex
  };
}
