const fs = require('fs');
const path = require('path');

// TMDB API ключ (используем тестовый, но можно добавить свой)
const API_KEY = '8265bd1679663a7ea12ac168da84d1ef'; // Публичный тестовый ключ

// Фильмы для получения информации о кастах
const MOVIES = [
  { id: 597, title: 'Titanic' },
  { id: 155, title: 'The Dark Knight' },
  { id: 27205, title: 'Inception' },
  { id: 550, title: 'Fight Club' },
  { id: 13, title: 'Forrest Gump' },
  { id: 680, title: 'Pulp Fiction' },
  { id: 238, title: 'The Godfather' },
  { id: 120, title: 'The Lord of the Rings: The Fellowship of the Ring' },
  { id: 603, title: 'The Matrix' },
  { id: 157336, title: 'Interstellar' },
  { id: 98, title: 'Gladiator' },
  { id: 671, title: "Harry Potter and the Philosopher's Stone" },
  { id: 278, title: 'The Shawshank Redemption' },
  { id: 807, title: 'Se7en' },
  { id: 18785, title: 'The Hangover' },
  { id: 640, title: 'Catch Me If You Can' },
  { id: 745, title: 'The Sixth Sense' },
  { id: 73, title: 'American History X' },
  { id: 769, title: 'GoodFellas' },
  { id: 497, title: 'The Green Mile' }
];

async function fetchMovieCast(movieId) {
  try {
    const url = `https://api.themoviedb.org/3/movie/${movieId}/credits?api_key=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    const data = await response.json();
    
    // Возвращаем актёров с фото
    return data.cast
      .filter(a => a.profile_path) // Только те, у кого есть фото
      .slice(0, 4) // Берём первых 4
      .map(a => ({
        name: a.name,
        photo: `https://image.tmdb.org/t/p/w500${a.profile_path}`,
        character: a.character || 'Unknown'
      }));
  } catch (error) {
    console.error(`Error fetching cast for movie ${movieId}:`, error.message);
    return [];
  }
}

async function fetchMovieDetails(movieId) {
  try {
    const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Error fetching movie details for ${movieId}:`, error.message);
    return null;
  }
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function generateQuestions() {
  const questions = [];
  
  for (const movie of MOVIES) {
    try {
      console.log(`Fetching data for: ${movie.title}...`);
      
      // Получаем кастинг фильма
      const cast = await fetchMovieCast(movie.id);
      if (cast.length < 2) {
        console.log(`  ⚠️  Not enough actors with photos for ${movie.title}, skipping...`);
        continue;
      }

      // Получаем информацию о фильме
      const details = await fetchMovieDetails(movie.id);
      if (!details) continue;

      // Генерируем неправильные варианты ответов (другие фильмы)
      const otherMovies = MOVIES.filter(m => m.id !== movie.id);
      const wrongOptions = shuffleArray(otherMovies)
        .slice(0, 3)
        .map(m => m.title);

      // Перемешиваем все варианты
      const allOptions = shuffleArray([movie.title, ...wrongOptions]);
      const correctIndex = allOptions.indexOf(movie.title);

      const question = {
        q: "In which movie did this cast appear?",
        actors: cast,
        options: allOptions,
        correct: correctIndex,
        fact: `${movie.title} (${details.release_date?.split('-')[0] || 'N/A'}) - ${details.overview?.substring(0, 100) || 'No description'}...`
      };

      questions.push(question);
      console.log(`  ✓ Added: ${movie.title}`);

      // Задержка между запросами (чтобы не перегружать API)
      await new Promise(r => setTimeout(r, 300));

    } catch (error) {
      console.error(`Error processing ${movie.title}:`, error.message);
    }
  }

  return questions;
}

async function main() {
  console.log('🎬 Generating cast questions from TMDB API...\n');
  
  const questions = await generateQuestions();
  
  console.log(`\n✨ Generated ${questions.length} questions\n`);
  
  // Сохраняем в cast_questions.json
  const castQuestionsPath = path.join(__dirname, 'cast_questions.json');
  fs.writeFileSync(castQuestionsPath, JSON.stringify({ actors_films: questions }, null, 2));
  console.log(`✓ Saved to cast_questions.json`);
  
  // Обновляем data.json
  const dataPath = path.join(__dirname, 'vite-project', 'public', 'data.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  data.actors_films = questions;
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  console.log(`✓ Updated data.json\n`);
  
  console.log('Done! Refresh your browser to see the changes.');
}

main();
