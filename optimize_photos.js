const fs = require('fs');

// Читаем data.json
const dataPath = './vite-project/public/data.json';
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Функция для замены w500 на w342 (оптимальный размер для быстрой загрузки)
function optimizeUrls(obj) {
  if (Array.isArray(obj)) {
    obj.forEach(item => optimizeUrls(item));
  } else if (obj !== null && typeof obj === 'object') {
    Object.keys(obj).forEach(key => {
      if (typeof obj[key] === 'string' && obj[key].includes('image.tmdb.org')) {
        // Заменяем w500 на w342 для оптимизации размера
        obj[key] = obj[key].replace('/w500/', '/w342/');
      } else if (typeof obj[key] === 'object') {
        optimizeUrls(obj[key]);
      }
    });
  }
}

optimizeUrls(data);

// Сохраняем обновленный файл
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log('✓ Optimized all photo URLs from w500 to w342');
