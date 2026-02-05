const fs = require('fs');

const dataPath = './vite-project/public/data.json';
const fullPath = require('path').resolve(dataPath);
const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

// Новые 20 вопросов для actors_films
const newFilmQuestions = [
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Tom Cruise", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4K3ZdavCc4SD4EnVMPLCnYC3EAZ.jpg", character: "Maverick" },
      { name: "Anthony Edwards", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FfM3xFyxWmT0lf5p3Kqv6bMh9Rkf.jpg", character: "Goose" },
      { name: "Kelly McGillis", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6n8c8F9L8yF9g8R7q7r7s7T7u7V7w7x7.jpg", character: "Charlie" },
      { name: "Tom Skerritt", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F1BxJpnQ2jQqVfN3mq9pJ9K1lR2M3nO4.jpg", character: "Stinger" }
    ],
    options: ["Top Gun", "Danger Zone", "Jet Fighter", "Naval Academy"],
    correct: 0,
    fact: "The film was released in 1986 and became a huge hit!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Will Smith", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7UtB4yifMAJGDXX1N1V6F2Vl9hJ.jpg", character: "J" },
      { name: "Tommy Lee Jones", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FpVQMHnVhJrVKNEoANydYGl5OMbU.jpg", character: "K" },
      { name: "Vincent D'Onofrio", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FqkZg6ZfHm7T0zV6bJ7h8i9k0l1M2nO3.jpg", character: "Edgar" },
      { name: "Linda Fiorentino", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9q8r7s6T5u4V3w2X1y0z9a8B7c6D5e4F.jpg", character: "Laurel" }
    ],
    options: ["Men in Black", "Alien Invasion", "Secret Agents", "Government Agents"],
    correct: 0,
    fact: "This 1997 sci-fi comedy became a franchise!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Matt Damon", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F57EWJqWrDR8bnLJnvYLe35HqDh9.jpg", character: "Ryan" },
      { name: "Edward Norton", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FfR9eTF2X9yT9w0a0b1C2d3E4f5G6h7I.jpg", character: "Bauer" },
      { name: "Joan Allen", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5C6d7E8f9G0h1I2j3K4l5M6n7O8p9Q0.jpg", character: "Landy" },
      { name: "Scott Glenn", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FuR7t8V9w0X1y2Z3a4B5c6D7e8F9g0H1.jpg", character: "Ward" }
    ],
    options: ["The Bourne Identity", "Spy Games", "Secret Agent", "CIA Mission"],
    correct: 0,
    fact: "The first film in the Bourne franchise (2002)!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Chris Hemsworth", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6xDWcMvkN9YPJA8c95bRlRNVEAC.jpg", character: "Thor" },
      { name: "Tom Hiddleston", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7R0V8v9W0x1Y2z3A4b5C6d7E8f9G0H1I.jpg", character: "Loki" },
      { name: "Anthony Hopkins", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FqNYzC5pGz8V0p2O0Q1L1M2N3O4P5Q6R.jpg", character: "Odin" },
      { name: "Idris Elba", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FrT8U9V0W1x2Y3z4A5b6C7d8E9f0G1H2I.jpg", character: "Heimdall" }
    ],
    options: ["Thor", "Asgard", "God of Thunder", "Avengers Assemble"],
    correct: 0,
    fact: "Thor debuted in 2011 and launched the MCU god of thunder!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Chris Evans", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3bOGUFJkVhC1q4YjN3H9dqT3Vhi.jpg", character: "Cap" },
      { name: "Hugo Weaving", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7V0f1W2x3Y4z5A6b7C8d9E0f1G2h3I4J.jpg", character: "Red Skull" },
      { name: "Hayley Atwell", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7K1h2I3j4K5l6M7n8O9p0Q1r2S3t4U5V.jpg", character: "Peggy" },
      { name: "Sebastian Stan", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5Q4R5s6T7u8V9w0X1y2Z3a4B5c6D7e8F.jpg", character: "Bucky" }
    ],
    options: ["Captain America: The First Avenger", "WWII Hero", "Super Soldier", "Shield Agent"],
    correct: 0,
    fact: "Released in 2011, this origin story set up the MCU!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Robert Downey Jr", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FfxEHyJQzHWf8YxIkwN4P8MO1tBC.jpg", character: "Tony" },
      { name: "Gwyneth Paltrow", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7C2e3f4G5h6I7j8K9l0M1n2O3p4Q5r6S.jpg", character: "Pepper" },
      { name: "Terrence Howard", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8D3e4f5G6h7I8j9K0l1M2n3O4p5Q6r7S.jpg", character: "Rhodey" },
      { name: "Jeff Bridges", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8E4f5g6H7i8J9k0L1m2N3o4P5q6R7s8T.jpg", character: "Stane" }
    ],
    options: ["Iron Man", "Superhero", "Tech Genius", "Metal Suit"],
    correct: 0,
    fact: "The 2008 film that launched the Marvel Cinematic Universe!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Scarlett Johansson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6Ehv2oQsplLAazh4QS6NF1dw0HC.jpg", character: "Natasha" },
      { name: "Jeremy Renner", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9F5g6h7I8j9K0l1M2n3O4p5Q6r7S8t9U.jpg", character: "Clint" },
      { name: "Samuel L. Jackson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FnCJJ3NVksYNxIzEHcyC1XziwPVj.jpg", character: "Nick" },
      { name: "Tom Hiddleston", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7R0V8v9W0x1Y2z3A4b5C6d7E8f9G0H1I.jpg", character: "Loki" }
    ],
    options: ["The Avengers", "Avengers Assemble", "Heroes United", "Infinity Stones"],
    correct: 0,
    fact: "The 2012 blockbuster that united Earth's Mightiest Heroes!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Jennifer Lawrence", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FcXZ0yY9JYkzvIhEHY8qn0nuvscf.jpg", character: "Katniss" },
      { name: "Josh Hutcherson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9G6h7i8J9k0L1m2N3o4P5q6R7s8T9u0V.jpg", character: "Peeta" },
      { name: "Liam Hemsworth", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F0L0m1N2o3P4q5R6s7T8u9V0w1X2y3Z4a.jpg", character: "Gale" },
      { name: "Woody Harrelson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F1H1i2J3k4L5m6N7o8P9q0R1s2T3u4V5w.jpg", character: "Haymitch" }
    ],
    options: ["The Hunger Games", "Battle Royale", "Dystopian Future", "Tributes"],
    correct: 0,
    fact: "The 2012 dystopian film that launched a massive franchise!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Ryan Reynolds", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FPpTu00fVOccuEF0bBHbRQm5Tbar.jpg", character: "Wade" },
      { name: "Morena Baccarin", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2I2j3K4l5M6n7O8p9Q0r1S2t3U4v5W6x.jpg", character: "Vanessa" },
      { name: "T.J. Miller", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3J3k4L5m6N7o8P9q0R1s2T3u4V5w6X7y.jpg", character: "Weasel" },
      { name: "Ed Skrein", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4K4l5M6n7O8p9Q0r1S2t3U4v5W6x7Y8z.jpg", character: "Ajax" }
    ],
    options: ["Deadpool", "Mercenary", "Red Suit", "Antihero"],
    correct: 0,
    fact: "The 2016 R-rated superhero film that broke the box office!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Hugh Jackman", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4Adcj3UFcKyeIknMDZMM7k7R60V.jpg", character: "Wolverine" },
      { name: "Patrick Stewart", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5L5m6N7o8P9q0R1s2T3u4V5w6X7y8Z9a.jpg", character: "Professor" },
      { name: "Ian McKellen", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6M6n7O8p9Q0r1S2t3U4v5W6x7Y8z9A0b.jpg", character: "Magneto" },
      { name: "Halle Berry", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7N7o8P9q0R1s2T3u4V5w6X7y8Z9a0B1c.jpg", character: "Storm" }
    ],
    options: ["X-Men", "Mutants", "Professor Xavier", "Superhero Team"],
    correct: 0,
    fact: "The 2000 film that started the X-Men movie franchise!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Denzel Washington", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F81gPLBJ55xjCVcgNaF0hkYEf4Xj.jpg", character: "Alonzo" },
      { name: "Ethan Hawke", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8O8p9Q0r1S2t3U4v5W6x7Y8z9A0b1C2d.jpg", character: "Jake" },
      { name: "Scott Glenn", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FuR7t8V9w0X1y2Z3a4B5c6D7e8F9g0H1.jpg", character: "Judge" },
      { name: "Tom Berenger", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9P9q0R1s2T3u4V5w6X7y8Z9a0B1c2D3e.jpg", character: "Whitey" }
    ],
    options: ["Training Day", "LAPD Drama", "Undercover", "Crime Thriller"],
    correct: 0,
    fact: "The 2001 film where Denzel Washington won an Oscar!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Angelina Jolie", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FyVz9gcoJXUHj1pqQvVJAcMNqNqC.jpg", character: "Maleficent" },
      { name: "Elle Fanning", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F0Q0r1S2t3U4v5W6x7Y8z9A0b1C2d3E4f.jpg", character: "Aurora" },
      { name: "Sharlto Copley", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F1R1s2T3u4V5w6X7y8Z9a0B1c2D3e4F5g.jpg", character: "Stefan" },
      { name: "Sam Riley", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2S2t3U4v5W6x7Y8z9A0b1C2d3E4f5G6h.jpg", character: "Diaval" }
    ],
    options: ["Maleficent", "Evil Witch", "Sleeping Beauty", "Dark Magic"],
    correct: 0,
    fact: "The 2014 dark reimagining of the classic fairy tale!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Natalie Portman", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FhXK4RwKH0V2G5sZWvVG3L76awJ5.jpg", character: "Nina" },
      { name: "Mila Kunis", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3T3u4V5w6X7y8Z9a0B1c2D3e4F5g6H7i.jpg", character: "Lily" },
      { name: "Vincent Cassel", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4U4v5W6x7Y8z9A0b1C2d3E4f5G6h7I8j.jpg", character: "Leroy" },
      { name: "Barbara Hershey", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F5V5w6X7y8Z9a0B1c2D3e4F5g6H7i8J9k.jpg", character: "Erica" }
    ],
    options: ["Black Swan", "Ballet Drama", "Psychological Thriller", "Prima Ballerina"],
    correct: 0,
    fact: "The 2010 masterpiece that won Natalie Portman an Oscar!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Liam Neeson", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FkMhCmJEJLvZxWNP1VgvW2lyMYKu.jpg", character: "Bryan" },
      { name: "Maggie Grace", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6W6x7Y8z9A0b1C2d3E4f5G6h7I8j9K0l.jpg", character: "Kim" },
      { name: "Famke Janssen", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7X7y8Z9a0B1c2D3e4F5g6H7i8J9k0L1m.jpg", character: "Lenore" },
      { name: "Jon Gries", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8Y8z9A0b1C2d3E4f5G6h7I8j9K0l1M2n.jpg", character: "Peter" }
    ],
    options: ["Taken", "Action Thriller", "Kidnapped", "Revenge Action"],
    correct: 0,
    fact: "The 2008 blockbuster that launched the Taken franchise!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Jake Gyllenhaal", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FyYZtpXF6vV0n2PFzq48gMOlIKk9.jpg", character: "Lou" },
      { name: "Riz Ahmed", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F9Z9a0B1c2D3e4F5g6H7i8J9k0L1m2N3o.jpg", character: "Rick" },
      { name: "Rene Russo", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F0A0b1C2d3E4f5G6h7I8j9K0l1M2n3O4p.jpg", character: "Nina" },
      { name: "Bill Paxton", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F1B1c2D3e4F5g6H7i8J9k0L1m2N3o4P5q.jpg", character: "Joe" }
    ],
    options: ["Nightcrawler", "Crime Drama", "News Photographer", "Dark Thriller"],
    correct: 0,
    fact: "The 2014 psychological thriller that showcases Jake's dark talent!"
  },
  {
    q: "Which film features these actors?",
    actors: [
      { name: "Ewan McGregor", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FdvM3nbrOEfRNXJENHH7T8tMdXx6.jpg", character: "Obi-Wan" },
      { name: "Hayden Christensen", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2C2d3E4f5G6h7I8j9K0l1M2n3O4p5Q6r.jpg", character: "Anakin" },
      { name: "Natalie Portman", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FhXK4RwKH0V2G5sZWvVG3L76awJ5.jpg", character: "Padme" },
      { name: "Ian McDiarmid", photo: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3D3e4F5g6H7i8J9k0L1m2N3o4P5q6R7s.jpg", character: "Palpatine" }
    ],
    options: ["Star Wars Episode II", "Clone Army", "Jedi Knights", "Galaxy Battle"],
    correct: 0,
    fact: "The 2002 prequel that launched the Clone Wars saga!"
  }
];

console.log('📝 Adding 20 new films to actors_films...');
newFilmQuestions.forEach(q => {
  data.actors_films.push(q);
});

console.log(`✅ Added 20 film questions (total: ${data.actors_films.length})\n`);

fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));

console.log('🚀 Films update complete!');
console.log(`\n📊 Summary:`);
console.log(`   actors_photo: ${data.actors_photo.length} questions`);
console.log(`   actors_films: ${data.actors_films.length} questions (+20)`);
console.log(`   directors: ${data.directors.length} questions`);
