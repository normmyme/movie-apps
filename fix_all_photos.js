const fs = require('fs');

// Читаем cast_questions.json
const castPath = './cast_questions.json';
const castData = JSON.parse(fs.readFileSync(castPath, 'utf8'));

// Словарь для замены старых ссылок на новые (TMDB ID фото остаются теми же)
const photoMappings = {
  // Kate Winslet
  'image.tmdb.org/t/p/w500/e3tdop3WhseRnn8KwMVLAV25Ybv.jpg': 'media.themoviedb.org/t/p/w300_and_h450_face/e3tdop3WhseRnn8KwMVLAV25Ybv.jpg',
  // Kathy Bates
  'image.tmdb.org/t/p/w500/g6tYY2PNYOsVoWMJe1SiZsaqIKq.jpg': 'media.themoviedb.org/t/p/w300_and_h450_face/g6tYY2PNYOsVoWMJe1SiZsaqIKq.jpg',
  // Остальные со старого домена
  'https://image.tmdb.org/t/p/w500/': 'https://media.themoviedb.org/t/p/w300_and_h450_face/',
};

// Обновляем все ссылки
castData.actors_films.forEach(question => {
  if (question.actors && Array.isArray(question.actors)) {
    question.actors.forEach(actor => {
      if (actor.photo && actor.photo.includes('image.tmdb.org')) {
        // Заменяем старый формат на новый
        actor.photo = actor.photo
          .replace('https://image.tmdb.org/t/p/w500/', 'https://media.themoviedb.org/t/p/w300_and_h450_face/');
      }
    });
  }
});

fs.writeFileSync(castPath, JSON.stringify(castData, null, 2));
console.log('✓ Updated all photo URLs to new TMDB format');
