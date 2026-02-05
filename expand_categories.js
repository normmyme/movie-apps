const fs = require('fs');

const dataPath = './vite-project/public/data.json';
const fullPath = require('path').resolve(dataPath);
const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

// Новые 20 актёров для actors_photo
const newActors = [
  { name: "Tom Cruise", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4K3ZdavCc4SD4EnVMPLCnYC3EAZ.jpg", hint: "Known for: Mission Impossible, Top Gun, Jerry Maguire" },
  { name: "Will Smith", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7UtB4yifMAJGDXX1N1V6F2Vl9hJ.jpg", hint: "Known for: Fresh Prince, Independence Day, Men in Black" },
  { name: "Matt Damon", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F57EWJqWrDR8bnLJnvYLe35HqDh9.jpg", hint: "Known for: Bourne, Saving Private Ryan, Good Will Hunting" },
  { name: "Johnny Depp", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F7Tz2v0M80K9FUxGxe4pTwVTN7UM.jpg", hint: "Known for: Pirates of Caribbean, Edward Scissorhands, Sleepy Hollow" },
  { name: "Chris Hemsworth", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6xDWcMvkN9YPJA8c95bRlRNVEAC.jpg", hint: "Known for: Thor, Avengers, Mad Max Fury Road" },
  { name: "Chris Evans", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3bOGUFJkVhC1q4YjN3H9dqT3Vhi.jpg", hint: "Known for: Captain America, Avengers, Snowpiercer" },
  { name: "Robert Downey Jr", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FfxEHyJQzHWf8YxIkwN4P8MO1tBC.jpg", hint: "Known for: Iron Man, Avengers, Sherlock Holmes" },
  { name: "Chris Pratt", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F83o3koL82jh0X1oR21RA2O2xvTi.jpg", hint: "Known for: Guardians Galaxy, Jurassic World, Parks and Rec" },
  { name: "Mark Ruffalo", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FzUCnqWFXoVe7gFuoH7K9WvRtcgF.jpg", hint: "Known for: Hulk, Avengers, Spotlight" },
  { name: "Scarlett Johansson", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F6Ehv2oQsplLAazh4QS6NF1dw0HC.jpg", hint: "Known for: Black Widow, Avengers, Lost in Translation" },
  { name: "Jennifer Lawrence", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FcXZ0yY9JYkzvIhEHY8qn0nuvscf.jpg", hint: "Known for: Hunger Games, Silver Linings, X-Men" },
  { name: "Angelina Jolie", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FyVz9gcoJXUHj1pqQvVJAcMNqNqC.jpg", hint: "Known for: Maleficent, Tomb Raider, Mr & Mrs Smith" },
  { name: "Natalie Portman", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FhXK4RwKH0V2G5sZWvVG3L76awJ5.jpg", hint: "Known for: Star Wars, Black Swan, V for Vendetta" },
  { name: "Ryan Reynolds", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FPpTu00fVOccuEF0bBHbRQm5Tbar.jpg", hint: "Known for: Deadpool, Green Lantern, Aviation" },
  { name: "Hugh Jackman", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F4Adcj3UFcKyeIknMDZMM7k7R60V.jpg", hint: "Known for: Wolverine, Les Miserables, The Prestige" },
  { name: "Denzel Washington", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F81gPLBJ55xjCVcgNaF0hkYEf4Xj.jpg", hint: "Known for: Training Day, American Gangster, Equalizer" },
  { name: "Liam Neeson", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FkMhCmJEJLvZxWNP1VgvW2lyMYKu.jpg", hint: "Known for: Taken, Schindler's List, Star Wars Phantom Menace" },
  { name: "Samuel L. Jackson", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FnCJJ3NVksYNxIzEHcyC1XziwPVj.jpg", hint: "Known for: Avengers, Pulp Fiction, Nick Fury" },
  { name: "Ewan McGregor", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FdvM3nbrOEfRNXJENHH7T8tMdXx6.jpg", hint: "Known for: Star Wars, Trainspotting, Doctor Strange" },
  { name: "Jake Gyllenhaal", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FyYZtpXF6vV0n2PFzq48gMOlIKk9.jpg", hint: "Known for: Nightcrawler, Southpaw, Prisoners" }
]

// Новые 20 режиссёров
const newDirectors = [
  { name: "Steven Spielberg", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FtS3_fF6i3ycBfaKb8dUL0DQq3gX.jpg", hint: "Directed: Jaws, E.T., Schindler's List, Jurassic Park" },
  { name: "Christopher Nolan", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FlXJF2oPP1N0FzL0e8RQGr5hCMDQ.jpg", hint: "Directed: Inception, Dark Knight, Interstellar, Oppenheimer" },
  { name: "Martin Scorsese", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FwYZ9FLwvJcOQx4mEsJ5FwVEiPT4.jpg", hint: "Directed: Taxi Driver, Goodfellas, Casino, The Irishman" },
  { name: "Quentin Tarantino", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2j1aq1tg3y99y5M9jnB5RTiQhGZ.jpg", hint: "Directed: Pulp Fiction, Kill Bill, Inglorious Basterds, Once Upon" },
  { name: "Francis Ford Coppola", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2wXy7DzHYq8gDGMjblCaYAVG6qz.jpg", hint: "Directed: Godfather, Godfather II, Apocalypse Now" },
  { name: "David Fincher", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FuWCPxOUw5z0vWVG0Cq0L40M7xGX.jpg", hint: "Directed: Se7en, Fight Club, Zodiac, The Social Network" },
  { name: "Denis Villeneuve", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2LDhEt3oJGxU4VrDXbPxWNkK2zH.jpg", hint: "Directed: Dune, Blade Runner 2049, Prisoners, Arrival" },
  { name: "Ridley Scott", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FdFiWIBrIBXyI7scMr7tBFnvwR8.jpg", hint: "Directed: Alien, Blade Runner, Gladiator, The Martian" },
  { name: "Stanley Kubrick", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FqfM0aVN0J3cxDLbQqNwH5vljVSg.jpg", hint: "Directed: 2001, A Clockwork Orange, Shining, Full Metal Jacket" },
  { name: "James Cameron", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FvdMq6DyLTK7zAKO1z4d6Wvjg8Cv.jpg", hint: "Directed: Terminator, Aliens, Titanic, Avatar" },
  { name: "Peter Jackson", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8aYSLzXgFJqcMBPX4WaTHXvGMBA.jpg", hint: "Directed: Lord of the Rings, The Hobbit, King Kong" },
  { name: "George Lucas", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FxBLtJJ2WVEcY8f3x3fhQ2c1X19u.jpg", hint: "Directed: Star Wars Episodes I-III, American Graffiti" },
  { name: "Woody Allen", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FyMVzMMJvQCM3m5sQcIVnrLv3p0n.jpg", hint: "Directed: Annie Hall, Manhattan, Midnight in Paris" },
  { name: "Tim Burton", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F8Xv0kV4X3T5w5T5TXXaF4L3P7M8.jpg", hint: "Directed: Edward Scissorhands, Corpse Bride, Sweeney Todd" },
  { name: "Martin Scorsese", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FwYZ9FLwvJcOQx4mEsJ5FwVEiPT4.jpg", hint: "Directed: Taxi Driver, Goodfellas, Casino, The Irishman" },
  { name: "Ang Lee", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F3R0W8rKr1TzYvqb6ZLSYgS2dqVd.jpg", hint: "Directed: Crouching Tiger, Hulk, Life of Pi, Brokeback Mountain" },
  { name: "Spike Lee", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FzJ1mFAoD6A9W9HoW3D5CZEn7xXf.jpg", hint: "Directed: Do the Right Thing, Malcom X, 25th Hour" },
  { name: "Paul Thomas Anderson", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2Fjp8ZZwmCnpC1QY6sJoNYu1tOVUq.jpg", hint: "Directed: There Will Be Blood, Boogie Nights, The Master" },
  { name: "Joel Coen", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2F2iRxHHxKMEfP1GsZdXhXFZZCJfA.jpg", hint: "Directed: Fargo, Big Lebowski, No Country for Old Men" },
  { name: "Terrence Malick", image: "https://res.cloudinary.com/dxgol00nc/image/fetch/w_250,h_350,c_fill,f_webp,q_70/https%3A%2F%2Fmedia.themoviedb.org%2Ft%2Fp%2Fw300_and_h450_face%2FvYPvYfkdqiPE3u5M8CELNs8hJT4.jpg", hint: "Directed: The Thin Red Line, Tree of Life, Knight of Cups" }
]

// Добавляем 20 новых актёров в actors_photo
console.log('📝 Adding 20 new actors to actors_photo...');
newActors.forEach(actor => {
  data.actors_photo.push({
    q: "Who is this actor/actress?",
    image: actor.image,
    options: [actor.name, "Tom Hanks", "Christian Bale", "Meryl Streep"],
    correct: 0,
    hint: actor.hint
  });
  // Shuffle options
  const opts = data.actors_photo[data.actors_photo.length - 1].options;
  data.actors_photo[data.actors_photo.length - 1].options = opts.sort(() => Math.random() - 0.5);
});

console.log(`✅ Added 20 actors to actors_photo (total: ${data.actors_photo.length})\n`);

// Добавляем 20 режиссёров в directors
console.log('📝 Adding 20 directors with questions...');
newDirectors.forEach(director => {
  data.directors.push({
    q: "Who is this director?",
    image: director.image,
    options: [director.name, "Steven Spielberg", "Christopher Nolan", "Quentin Tarantino"],
    correct: 0,
    hint: director.hint
  });
  // Shuffle options
  const opts = data.directors[data.directors.length - 1].options;
  data.directors[data.directors.length - 1].options = opts.sort(() => Math.random() - 0.5);
});

console.log(`✅ Added 20 directors (total: ${data.directors.length})\n`);

// Сохраняем обновленный data.json
fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));

console.log('🚀 All categories updated!');
console.log(`\n📊 Summary:`);
console.log(`   actors_photo: ${data.actors_photo.length} questions (was 20, +20)`);
console.log(`   actors_films: ${data.actors_films.length} questions (stays 20)`);
console.log(`   directors: ${data.directors.length} questions (was 0, +20)`);
console.log(`\n✨ Ready to play! 🎬`);
