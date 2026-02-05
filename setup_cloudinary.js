const fs = require('fs');
const path = require('path');

const CLOUDINARY_NAME = 'dxgol00nc';

// Функция для конвертирования TMDB URL в Cloudinary URL
function convertToCloudinary(url) {
  if (!url || !url.includes('media.themoviedb.org')) {
    return url;
  }
  
  // Берём оригинальный URL и передаём через Cloudinary fetch
  const encodedUrl = encodeURIComponent(url);
  return `https://res.cloudinary.com/${CLOUDINARY_NAME}/image/fetch/w_300,h_450,c_fill,q_auto/${encodedUrl}`;
}

// Обновляем cast_questions.json
console.log('📝 Updating cast_questions.json...');
const castPath = './cast_questions.json';
const castData = JSON.parse(fs.readFileSync(castPath, 'utf8'));

castData.actors_films.forEach((question, idx) => {
  if (question.actors && Array.isArray(question.actors)) {
    question.actors.forEach((actor, actorIdx) => {
      const oldUrl = actor.photo;
      actor.photo = convertToCloudinary(oldUrl);
      if (oldUrl !== actor.photo) {
        console.log(`  ✓ Q${idx + 1} Actor${actorIdx + 1}: ${actor.name}`);
      }
    });
  }
});

fs.writeFileSync(castPath, JSON.stringify(castData, null, 2));
console.log(`✅ cast_questions.json updated\n`);

// Обновляем data.json
console.log('📝 Updating data.json...');
const dataPath = './vite-project/public/data.json';
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let photoCount = 0;
let actorCount = 0;

// actors_photo
if (data.actors_photo && Array.isArray(data.actors_photo)) {
  data.actors_photo.forEach((question, idx) => {
    if (question.image) {
      const oldUrl = question.image;
      question.image = convertToCloudinary(oldUrl);
      if (oldUrl !== question.image) {
        photoCount++;
      }
    }
  });
}

// actors_films
if (data.actors_films && Array.isArray(data.actors_films)) {
  data.actors_films.forEach((question, idx) => {
    if (question.actors && Array.isArray(question.actors)) {
      question.actors.forEach((actor) => {
        if (actor.photo) {
          const oldUrl = actor.photo;
          actor.photo = convertToCloudinary(oldUrl);
          if (oldUrl !== actor.photo) {
            actorCount++;
          }
        }
      });
    }
  });
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log(`✅ data.json updated`);
console.log(`  - actors_photo images: ${photoCount}`);
console.log(`  - actors_films actors: ${actorCount}\n`);

console.log('🚀 Cloudinary setup complete!');
console.log(`\n📊 Configuration:`);
console.log(`   Cloud Name: ${CLOUDINARY_NAME}`);
console.log(`   Format: https://res.cloudinary.com/${CLOUDINARY_NAME}/image/fetch/w_300,h_450,c_fill,q_auto/[URL]`);
console.log(`\n✨ Benefits:`);
console.log(`   ✓ Automatic image optimization`);
console.log(`   ✓ Auto quality adjustment (q_auto)`);
console.log(`   ✓ Fast global CDN`);
console.log(`   ✓ Lazy loading support`);
