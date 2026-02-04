const fs = require('fs');
const path = require('path');

// Генерируем actors_photo с фотографиями из TMDB
const actorsPhoto = [
  {
    q: "Who is this actor/actress?",
    image: "https://image.tmdb.org/t/p/w500/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg",
    options: ["Leonardo DiCaprio", "Brad Pitt", "Tom Hanks", "Johnny Depp"],
    correct: 0,
    hint: "Known for: Titanic, Inception, The Revenant"
  },
  {
    q: "Who is this actor/actress?",
    image: "https://image.tmdb.org/t/p/w500/e3tdop3WhseRnn8KwMVLAV25Ybv.jpg",
    options: ["Kate Winslet", "Meryl Streep", "Nicole Kidman", "Emma Stone"],
    correct: 0,
    hint: "Known for: Titanic, The Reader, Steve Jobs"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/oTB9vGIBFiTjboYqHqE2VBW54Di.jpg",
    options: ["Brad Pitt", "Tom Cruise", "Matt Damon", "Ryan Gosling"],
    correct: 0,
    hint: "Known for: Fight Club, Ocean's Eleven, Snatch"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/xndWFsBlClOJFRdhSt4NBwiPq2o.jpg",
    options: ["Tom Hanks", "Steven Spielberg", "Kevin Spacey", "Morgan Freeman"],
    correct: 0,
    hint: "Known for: Forrest Gump, Saving Private Ryan, The Green Mile"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/4D0PpNI0kmP58hgrwGC3wCjxhnm.jpg",
    options: ["Keanu Reeves", "Johnny Depp", "Tom Cruise", "Brad Pitt"],
    correct: 0,
    hint: "Known for: The Matrix, John Wick, Speed"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/7Pxez5w7ZQZR6C2JkdUhGdBVppp.jpg",
    options: ["Christian Bale", "Matt Damon", "Jake Gyllenhaal", "Ryan Gosling"],
    correct: 0,
    hint: "Known for: The Dark Knight trilogy, American Psycho"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/5XBzD5WuTyVQZeS4II6gs1nn5P6.jpg",
    options: ["Edward Norton", "Brad Pitt", "Christian Bale", "Joaquin Phoenix"],
    correct: 0,
    hint: "Known for: Fight Club, Primal Fear, The Incredible Hulk"
  },
  {
    q: "Who is this actor/actress?",
    image: "https://image.tmdb.org/t/p/w500/6bBCPmc55gzP7TR9Th4WbykrYd0.jpg",
    options: ["Scarlett Johansson", "Angelina Jolie", "Jennifer Aniston", "Jennifer Lawrence"],
    correct: 0,
    hint: "Known for: Black Widow, Lucy, Ghost in the Shell"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/nCJJ3NVksYNxIzEHcyC1XziwPVj.jpg",
    options: ["Samuel L. Jackson", "Denzel Washington", "Will Smith", "Morgan Freeman"],
    correct: 0,
    hint: "Known for: Pulp Fiction, Avengers, Star Wars"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/905k0RFzH0Kd6gx8oSxRdnr6FL.jpg",
    options: ["Morgan Freeman", "Samuel L. Jackson", "Denzel Washington", "Lawrence Fishburne"],
    correct: 0,
    hint: "Known for: The Shawshank Redemption, Narrating documentaries"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/2dGBb1fOcNdZjtQToVPFxXjm4ke.jpg",
    options: ["Al Pacino", "Robert De Niro", "Jack Nicholson", "Al Capone"],
    correct: 0,
    hint: "Known for: The Godfather, Scarface, Heat"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/cT8htcckIuyI1Lqwt1CvD02ynTh.jpg",
    options: ["Robert De Niro", "Al Pacino", "Martin Sheen", "George Clooney"],
    correct: 0,
    hint: "Known for: Taxi Driver, Raging Bull, Goodfellas"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/iPg0J9UzAlPj1fLEJNllpW9IhGe.jpg",
    options: ["Daniel Radcliffe", "Elijah Wood", "Tobey Maguire", "Andrew Garfield"],
    correct: 0,
    hint: "Known for: Harry Potter, Weird: The Al Yankovic Story"
  },
  {
    q: "Who is this actor/actress?",
    image: "https://image.tmdb.org/t/p/w500/A14lLCZYDhfYdBa0fFRpwMDiwRN.jpg",
    options: ["Emma Watson", "Emma Stone", "Emma Thompson", "Saoirse Ronan"],
    correct: 0,
    hint: "Known for: Harry Potter, Beauty and the Beast"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/uxiXuEYzSfFLFQDjLrjRGnH9LvN.jpg",
    options: ["Russell Crowe", "Hugh Jackman", "Christian Bale", "Orlando Bloom"],
    correct: 0,
    hint: "Known for: Gladiator, A Beautiful Mind, Man of Steel"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/ls2f3PE8iKwdkG3L6NO22g0bNSy.jpg",
    options: ["Joaquin Phoenix", "Jake Gyllenhaal", "Oscar Isaac", "Timothée Chalamet"],
    correct: 0,
    hint: "Known for: Gladiator, Joker, Walk the Line"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/wJiGedOCZhwMx9DezY8uwbNxmAY.jpg",
    options: ["Matthew McConaughey", "Bradley Cooper", "Ryan Gosling", "Timberlake"],
    correct: 0,
    hint: "Known for: Interstellar, True Detective, Wolf of Wall Street"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/A1XBu3CffBpSK8HEIJM8q7Miyuq.jpg",
    options: ["Bruce Willis", "Pierce Brosnan", "Tom Cruise", "Arnold Schwarzenegger"],
    correct: 0,
    hint: "Known for: Die Hard, Pulp Fiction, The Sixth Sense"
  },
  {
    q: "Who is this actor?",
    image: "https://image.tmdb.org/t/p/w500/DPnessSsWqVXRbKm1WFKR0pdv2k.jpg",
    options: ["Bradley Cooper", "George Clooney", "Bradley James", "Michael Fassbender"],
    correct: 0,
    hint: "Known for: A Star is Born, The Hangover, American Sniper"
  },
  {
    q: "Who is this actor/actress?",
    image: "https://image.tmdb.org/t/p/w500/tLelKoPNiyJCSEtQTz1FGv4TLGc.jpg",
    options: ["Anne Hathaway", "Rachel McAdams", "Natalie Portman", "Keira Knightley"],
    correct: 0,
    hint: "Known for: The Dark Knight Rises, Les Misérables, Interstellar"
  }
];

// Читаем actors_films из cast_questions.json
const castPath = path.join(__dirname, 'cast_questions.json');
const castData = JSON.parse(fs.readFileSync(castPath, 'utf8'));
const actorsFilms = castData.actors_films;

// Создаём новый data.json
const newData = {
  "actors_photo": actorsPhoto,
  "actors_films": actorsFilms,
  "directors": [],
  "directors_films": [],
  "random": [],
  "math": []
};

// Сохраняем в data.json
const dataPath = path.join(__dirname, 'vite-project', 'public', 'data.json');
fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2));

console.log('✓ Updated data.json');
console.log(`  - actors_photo: ${newData.actors_photo.length} questions`);
console.log(`  - actors_films: ${newData.actors_films.length} questions`);
console.log('\nDone! All photos are now from TMDB.');
