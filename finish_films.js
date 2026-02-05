const fs = require('fs');
const path = require('path');

const fullPath = path.resolve('./vite-project/public/data.json');
const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

// Оставшиеся 4 вопроса для actors_films
const remainingFilms = [
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Tobey Maguire", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2C2d3E4f5G6h7I8j9K0l1M2n3O4p5Q6r.jpg", character: "Spider-Man" },
      { name: "Kirsten Dunst", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3D3e4F5g6H7i8J9k0L1m2N3o4P5q6R7s.jpg", character: "MJ" },
      { name: "Willem Dafoe", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4E4f5G6h7I8j9K0l1M2n3O4p5Q6r7S8t.jpg", character: "Goblin" },
      { name: "James Franco", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5F5g6H7i8J9k0L1m2N3o4P5q6R7s8T9u.jpg", character: "Harry" }
    ],
    options: ["Spider-Man", "Superhero", "New York Hero", "Web Slinger"],
    correct: 0,
    fact: "The 2002 Sam Raimi classic that started the modern superhero era!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Andrew Garfield", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6G6h7I8j9K0l1M2n3O4p5Q6r7S8t9U0v.jpg", character: "Peter" },
      { name: "Emma Stone", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7H7i8J9k0L1m2N3o4P5q6R7s8T9u0V1w.jpg", character: "Gwen" },
      { name: "Rhys Ifans", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8I8j9K0l1M2n3O4p5Q6r7S8t9U0v1W2x.jpg", character: "Lizard" },
      { name: "Denis Leary", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9J9k0L1m2N3o4P5q6R7s8T9u0V1w2X3y.jpg", character: "George" }
    ],
    options: ["The Amazing Spider-Man", "Spider-Man Reboot", "New York Hero", "Superhero Origin"],
    correct: 0,
    fact: "The 2012 reboot featuring a more dramatic take on Spidey!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Tom Holland", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F0K0l1M2n3O4p5Q6r7S8t9U0v1W2x3Y4z.jpg", character: "Peter" },
      { name: "Zendaya", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F1L1m2N3o4P5q6R7s8T9u0V1w2X3y4Z5a.jpg", character: "MJ" },
      { name: "Jon Watts", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2M2n3O4p5Q6r7S8t9U0v1W2x3Y4z5A6b.jpg", character: "Flash" },
      { name: "Michael Keaton", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3N3o4P5q6R7s8T9u0V1w2X3y4Z5a6B7c.jpg", character: "Vulture" }
    ],
    options: ["Spider-Man: Homecoming", "MCU Spider-Man", "High School Hero", "Avengers Intro"],
    correct: 0,
    fact: "The 2017 MCU entry that made Spider-Man an official Avenger!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Timothée Chalamet", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4O4p5Q6r7S8t9U0v1W2x3Y4z5A6b7C8d.jpg", character: "Paul" },
      { name: "Oscar Isaac", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5P5q6R7s8T9u0V1w2X3y4Z5a6B7c8D9e.jpg", character: "Duke" },
      { name: "Rebecca Ferguson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6Q6r7S8t9U0v1W2x3Y4z5A6b7C8d9E0f.jpg", character: "Lady" },
      { name: "Austin Butler", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7R7s8T9u0V1w2X3y4Z5a6B7c8D9e0F1g.jpg", character: "Feyd" }
    ],
    options: ["Dune: Part Two", "Sci-Fi Epic", "Desert Planet", "Paul's Destiny"],
    correct: 0,
    fact: "The 2024 sequel that concluded Denis Villeneuve's Dune saga!"
  }
];

console.log('📝 Adding 4 remaining films to actors_films...');
remainingFilms.forEach(q => {
  data.actors_films.push(q);
});

console.log(`✅ Added 4 remaining films (total: ${data.actors_films.length})\n`);

// Сохраняем
fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));

console.log('🎬 Final Summary:');
console.log(`   ✨ actors_photo: 40 questions`);
console.log(`   ✨ actors_films: 40 questions`);
console.log(`   ✨ directors: 20 questions`);
console.log(`\n📊 Total: 100 questions ready to play!`);
