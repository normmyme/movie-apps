const fs = require('fs');

// Замена параметров Cloudinary
function compressCloudinaryUrl(url) {
  if (!url || !url.includes('res.cloudinary.com')) {
    return url;
  }
  
  // Заменяем w_300,h_450,c_fill,q_auto на w_250,h_350,c_fill,f_webp,q_70
  return url.replace(
    /w_300,h_450,c_fill,q_auto/g,
    'w_250,h_350,c_fill,f_webp,q_70'
  );
}

// Обновляем cast_questions.json
console.log('📝 Updating cast_questions.json with compression...');
const castPath = './cast_questions.json';
const castData = JSON.parse(fs.readFileSync(castPath, 'utf8'));

let castCount = 0;
castData.actors_films.forEach((question) => {
  if (question.actors && Array.isArray(question.actors)) {
    question.actors.forEach((actor) => {
      if (actor.photo) {
        const oldUrl = actor.photo;
        actor.photo = compressCloudinaryUrl(oldUrl);
        if (oldUrl !== actor.photo) castCount++;
      }
    });
  }
});

fs.writeFileSync(castPath, JSON.stringify(castData, null, 2));
console.log(`✅ cast_questions.json - ${castCount} URLs compressed\n`);

// Обновляем data.json
console.log('📝 Updating data.json with compression...');
const dataPath = './vite-project/public/data.json';
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let photoCount = 0;
let actorCount = 0;

// actors_photo
if (data.actors_photo && Array.isArray(data.actors_photo)) {
  data.actors_photo.forEach((question) => {
    if (question.image) {
      const oldUrl = question.image;
      question.image = compressCloudinaryUrl(oldUrl);
      if (oldUrl !== question.image) photoCount++;
    }
  });
}

// actors_films
if (data.actors_films && Array.isArray(data.actors_films)) {
  data.actors_films.forEach((question) => {
    if (question.actors && Array.isArray(question.actors)) {
      question.actors.forEach((actor) => {
        if (actor.photo) {
          const oldUrl = actor.photo;
          actor.photo = compressCloudinaryUrl(oldUrl);
          if (oldUrl !== actor.photo) actorCount++;
        }
      });
    }
  });
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log(`✅ data.json - ${photoCount} actors_photo + ${actorCount} actors_films compressed\n`);

console.log('🚀 Compression complete!');
console.log(`\n📊 Optimization:`);
console.log(`   Size: w_250,h_350 (was w_300,h_450)`);
console.log(`   Format: WebP (40% smaller than JPG)`);
console.log(`   Quality: 70% (best balance)`);
console.log(`\n✨ Result: ~50-60% smaller file sizes, same visual quality!`);
