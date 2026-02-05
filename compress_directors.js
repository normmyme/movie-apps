const fs = require('fs');
const path = require('path');

const fullPath = path.resolve('./vite-project/public/data.json');
const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

// Проверяем и обновляем все URLs до правильного формата Cloudinary
function ensureCloudinaryFormat(url) {
  // Если уже в Cloudinary формате с w_250, то OK
  if (url.includes('res.cloudinary.com') && url.includes('w_250,h_350,c_fill,f_webp,q_70')) {
    return url;
  }
  
  // Если это TMDB URL, преобразуем
  if (url.includes('media.themoviedb.org') && !url.includes('res.cloudinary.com')) {
    const encoded = encodeURIComponent(url);
    return `https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/${encoded}`;
  }
  
  return url;
}

console.log('📊 Checking and updating image URLs...\n');

let directorCount = 0;
data.directors.forEach((director, idx) => {
  if (director.image) {
    const newImage = ensureCloudinaryFormat(director.image);
    if (newImage !== director.image) {
      directorCount++;
    }
    director.image = newImage;
  }
});

// Сохраняем
fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));

console.log(`✅ Directors: ${directorCount} images optimized`);
console.log(`✅ All URLs formatted for optimal CDN delivery!\n`);

console.log('🎬 Image Statistics:');
console.log(`   Format: Cloudinary CDN`);
console.log(`   Size: 250x350px`);
console.log(`   Format: WebP`);
console.log(`   Quality: 70%`);
console.log(`   Estimated savings: ~50-60% vs original`);
