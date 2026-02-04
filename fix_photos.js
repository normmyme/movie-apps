const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'vite-project', 'public', 'data.json');
const castPath = path.join(__dirname, 'cast_questions.json');

// Читаем файлы
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const castData = JSON.parse(fs.readFileSync(castPath, 'utf8'));

// Заменяем actors_films на новые вопросы о кастах
data.actors_films = castData.actors_films;
console.log(`Added ${data.actors_films.length} cast questions to actors_films`);

// Сохраняем
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log('Saved to data.json');
