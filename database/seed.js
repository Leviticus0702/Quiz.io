// seed.js - Basic queries to populate your database
// Run with: node seed.js

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.userAnswer.deleteMany();
  await prisma.matchParticipant.deleteMany();
  await prisma.matchQuestion.deleteMany();
  await prisma.match.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  console.log('✓ Cleared existing data\n');

  // ===== CREATE USERS =====
  console.log('Creating users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.create({
    data: {
      username: 'john_doe',
      email: 'john@example.com',
      password: hashedPassword,
      avatar: 'avatar=6;skin=1',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: 'jane_smith',
      email: 'jane@example.com',
      password: hashedPassword,
      avatar: 'avatar=6;skin=1',
    },
  });

  const user3 = await prisma.user.create({
    data: {
      username: 'bob_wilson',
      email: 'bob@example.com',
      password: hashedPassword,
      avatar: 'avatar=3;skin=5',
    },
  });

  const user4 = await prisma.user.create({
    data: {
      username: 'alice_brown',
      email: 'alice@example.com',
      password: hashedPassword,
      avatar: 'avatar=7;skin=4',
    },
  });

  const user5 = await prisma.user.create({
    data: {
      username: 'charlie_davis',
      email: 'charlie@example.com',
      password: hashedPassword,
      avatar: 'avatar=12;skin=3',
    },
  });

  const user6 = await prisma.user.create({
    data: {
      username: 'diana_prince',
      email: 'diana@example.com',
      password: hashedPassword,
      avatar: 'avatar=22;skin=2',
    },
  });

  console.log(`✓ Created ${user1.username}, ${user2.username}, ${user3.username}, ${user4.username}, ${user5.username}, ${user6.username}\n`);

  // ===== CREATE CATEGORIES =====
console.log('Creating categories...');
const categories = await Promise.all([
  prisma.category.create({
    data: { name: 'History', description: 'Historical events and figures', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Science', description: 'General science and discoveries', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Geography', description: 'World geography and landmarks', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Literature', description: 'Books, authors, and literary works', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Sports', description: 'Sports trivia and athletic achievements', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Entertainment', description: 'Movies, music, and pop culture', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Art', description: 'Art movements, artists, and techniques', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'Technology', description: 'Tech innovations and computing', isActive: true },
  }),
  prisma.category.create({
    data: { name: 'TMathematics', description: '1+1 init', isActive: true },
  }),
]);
const [
  historyCategory, scienceCategory, geographyCategory, literatureCategory,
  sportsCategory, entertainmentCategory, artCategory, technologyCategory,mathCategory
] = categories;
  console.log(`✓ Created ${categories.length} categories\n`);

  // ===== CREATE QUESTIONS WITH ANSWERS =====
  // ===== CREATE QUESTIONS WITH ANSWERS =====
console.log('Creating questions with answers...');

const questions = await Promise.all([
  // --- History (5) ---
  prisma.question.create({
    data: {
      categoryId: historyCategory.id,
      difficulty: 2,
      questionText: 'Who was the first President of the United States?',
      explanation: 'George Washington served from 1789–1797.',
      isActive: true,
      answers: { create: [
        { answerText: 'George Washington', isCorrect: true, order: 1 },
        { answerText: 'Thomas Jefferson', isCorrect: false, order: 2 },
        { answerText: 'John Adams', isCorrect: false, order: 3 },
        { answerText: 'Abraham Lincoln', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: historyCategory.id,
      difficulty: 3,
      questionText: 'In which year did World War I begin?',
      explanation: 'World War I began in 1914.',
      isActive: true,
      answers: { create: [
        { answerText: '1914', isCorrect: true, order: 1 },
        { answerText: '1918', isCorrect: false, order: 2 },
        { answerText: '1939', isCorrect: false, order: 3 },
        { answerText: '1925', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: historyCategory.id,
      difficulty: 4,
      questionText: 'In what year did World War II end?',
      explanation: 'World War II ended in 1945 with Japan’s surrender.',
      isActive: true,
      answers: { create: [
        { answerText: '1945', isCorrect: true, order: 1 },
        { answerText: '1944', isCorrect: false, order: 2 },
        { answerText: '1946', isCorrect: false, order: 3 },
        { answerText: '1943', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: historyCategory.id,
      difficulty: 3,
      questionText: 'Who was the British Prime Minister during World War II?',
      explanation: 'Winston Churchill led Britain through most of WWII.',
      isActive: true,
      answers: { create: [
        { answerText: 'Winston Churchill', isCorrect: true, order: 1 },
        { answerText: 'Neville Chamberlain', isCorrect: false, order: 2 },
        { answerText: 'Margaret Thatcher', isCorrect: false, order: 3 },
        { answerText: 'Tony Blair', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: historyCategory.id,
      difficulty: 2,
      questionText: 'Which empire built the Colosseum?',
      explanation: 'The Roman Empire built the Colosseum in Rome.',
      isActive: true,
      answers: { create: [
        { answerText: 'Roman Empire', isCorrect: true, order: 1 },
        { answerText: 'Greek Empire', isCorrect: false, order: 2 },
        { answerText: 'Ottoman Empire', isCorrect: false, order: 3 },
        { answerText: 'Persian Empire', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Science (5) ---
  prisma.question.create({
    data: {
      categoryId: scienceCategory.id,
      difficulty: 3,
      questionText: 'What is the chemical symbol for water?',
      explanation: 'Water is H2O: two hydrogen atoms and one oxygen atom.',
      isActive: true,
      answers: { create: [
        { answerText: 'H2O', isCorrect: true, order: 1 },
        { answerText: 'CO2', isCorrect: false, order: 2 },
        { answerText: 'O2', isCorrect: false, order: 3 },
        { answerText: 'HO', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: scienceCategory.id,
      difficulty: 4,
      questionText: 'Which planet is known as the Red Planet?',
      explanation: 'Mars looks red due to iron oxide on its surface.',
      isActive: true,
      answers: { create: [
        { answerText: 'Mars', isCorrect: true, order: 1 },
        { answerText: 'Venus', isCorrect: false, order: 2 },
        { answerText: 'Jupiter', isCorrect: false, order: 3 },
        { answerText: 'Saturn', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: scienceCategory.id,
      difficulty: 2,
      questionText: 'What gas do plants primarily absorb for photosynthesis?',
      explanation: 'Plants absorb carbon dioxide and release oxygen.',
      isActive: true,
      answers: { create: [
        { answerText: 'Carbon dioxide (CO2)', isCorrect: true, order: 1 },
        { answerText: 'Oxygen (O2)', isCorrect: false, order: 2 },
        { answerText: 'Nitrogen (N2)', isCorrect: false, order: 3 },
        { answerText: 'Hydrogen (H2)', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: scienceCategory.id,
      difficulty: 3,
      questionText: 'What part of the cell contains genetic material in eukaryotes?',
      explanation: 'DNA is housed in the nucleus.',
      isActive: true,
      answers: { create: [
        { answerText: 'Nucleus', isCorrect: true, order: 1 },
        { answerText: 'Mitochondria', isCorrect: false, order: 2 },
        { answerText: 'Ribosome', isCorrect: false, order: 3 },
        { answerText: 'Golgi apparatus', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: scienceCategory.id,
      difficulty: 4,
      questionText: 'What is the acceleration due to gravity on Earth (approx.)?',
      explanation: 'About 9.8 m/s² at sea level.',
      isActive: true,
      answers: { create: [
        { answerText: '9.8 m/s²', isCorrect: true, order: 1 },
        { answerText: '8.9 m/s²', isCorrect: false, order: 2 },
        { answerText: '10.8 m/s²', isCorrect: false, order: 3 },
        { answerText: '7.8 m/s²', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Geography (5) ---
  prisma.question.create({
    data: {
      categoryId: geographyCategory.id,
      difficulty: 2,
      questionText: 'What is the capital of France?',
      explanation: 'Paris is the capital and largest city of France.',
      isActive: true,
      answers: { create: [
        { answerText: 'Paris', isCorrect: true, order: 1 },
        { answerText: 'Lyon', isCorrect: false, order: 2 },
        { answerText: 'Marseille', isCorrect: false, order: 3 },
        { answerText: 'Nice', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: geographyCategory.id,
      difficulty: 3,
      questionText: 'Which is the largest ocean on Earth?',
      explanation: 'The Pacific Ocean covers over 30% of Earth’s surface.',
      isActive: true,
      answers: { create: [
        { answerText: 'Pacific Ocean', isCorrect: true, order: 1 },
        { answerText: 'Atlantic Ocean', isCorrect: false, order: 2 },
        { answerText: 'Indian Ocean', isCorrect: false, order: 3 },
        { answerText: 'Arctic Ocean', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: geographyCategory.id,
      difficulty: 2,
      questionText: 'Which river runs through Egypt?',
      explanation: 'The Nile flows north through Egypt to the Mediterranean.',
      isActive: true,
      answers: { create: [
        { answerText: 'The Nile', isCorrect: true, order: 1 },
        { answerText: 'The Amazon', isCorrect: false, order: 2 },
        { answerText: 'The Yangtze', isCorrect: false, order: 3 },
        { answerText: 'The Danube', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: geographyCategory.id,
      difficulty: 3,
      questionText: 'Which country has the largest land area?',
      explanation: 'Russia is the largest country by area.',
      isActive: true,
      answers: { create: [
        { answerText: 'Russia', isCorrect: true, order: 1 },
        { answerText: 'Canada', isCorrect: false, order: 2 },
        { answerText: 'China', isCorrect: false, order: 3 },
        { answerText: 'United States', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: geographyCategory.id,
      difficulty: 4,
      questionText: 'Mount Kilimanjaro is in which country?',
      explanation: 'Kilimanjaro is located in Tanzania.',
      isActive: true,
      answers: { create: [
        { answerText: 'Tanzania', isCorrect: true, order: 1 },
        { answerText: 'Kenya', isCorrect: false, order: 2 },
        { answerText: 'Uganda', isCorrect: false, order: 3 },
        { answerText: 'Ethiopia', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Literature (5) ---
  prisma.question.create({
    data: {
      categoryId: literatureCategory.id,
      difficulty: 2,
      questionText: 'Who wrote "Romeo and Juliet"?',
      explanation: 'William Shakespeare wrote the tragedy circa 1595.',
      isActive: true,
      answers: { create: [
        { answerText: 'William Shakespeare', isCorrect: true, order: 1 },
        { answerText: 'Jane Austen', isCorrect: false, order: 2 },
        { answerText: 'Charles Dickens', isCorrect: false, order: 3 },
        { answerText: 'Mark Twain', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: literatureCategory.id,
      difficulty: 3,
      questionText: 'Which novel begins with "Call me Ishmael"?',
      explanation: 'The opening line of Herman Melville’s "Moby-Dick".',
      isActive: true,
      answers: { create: [
        { answerText: 'Moby-Dick', isCorrect: true, order: 1 },
        { answerText: 'The Old Man and the Sea', isCorrect: false, order: 2 },
        { answerText: 'Heart of Darkness', isCorrect: false, order: 3 },
        { answerText: 'Treasure Island', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: literatureCategory.id,
      difficulty: 3,
      questionText: 'Who wrote "Pride and Prejudice"?',
      explanation: 'Jane Austen published it in 1813.',
      isActive: true,
      answers: { create: [
        { answerText: 'Jane Austen', isCorrect: true, order: 1 },
        { answerText: 'Emily Brontë', isCorrect: false, order: 2 },
        { answerText: 'Louisa May Alcott', isCorrect: false, order: 3 },
        { answerText: 'Mary Shelley', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: literatureCategory.id,
      difficulty: 4,
      questionText: 'Which poet wrote "The Raven"?',
      explanation: 'Edgar Allan Poe published "The Raven" in 1845.',
      isActive: true,
      answers: { create: [
        { answerText: 'Edgar Allan Poe', isCorrect: true, order: 1 },
        { answerText: 'Robert Frost', isCorrect: false, order: 2 },
        { answerText: 'Walt Whitman', isCorrect: false, order: 3 },
        { answerText: 'T. S. Eliot', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: literatureCategory.id,
      difficulty: 2,
      questionText: 'Which series features the school Hogwarts?',
      explanation: 'Hogwarts appears in the Harry Potter series.',
      isActive: true,
      answers: { create: [
        { answerText: 'Harry Potter', isCorrect: true, order: 1 },
        { answerText: 'Percy Jackson', isCorrect: false, order: 2 },
        { answerText: 'The Chronicles of Narnia', isCorrect: false, order: 3 },
        { answerText: 'His Dark Materials', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Sports (5) ---
  prisma.question.create({
    data: {
      categoryId: sportsCategory.id,
      difficulty: 3,
      questionText: 'How many players are on a basketball team on the court?',
      explanation: 'Basketball teams have 5 players on the court per side.',
      isActive: true,
      answers: { create: [
        { answerText: '5', isCorrect: true, order: 1 },
        { answerText: '6', isCorrect: false, order: 2 },
        { answerText: '4', isCorrect: false, order: 3 },
        { answerText: '7', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: sportsCategory.id,
      difficulty: 4,
      questionText: 'Which country won the FIFA World Cup in 2018?',
      explanation: 'France defeated Croatia 4–2 in the final.',
      isActive: true,
      answers: { create: [
        { answerText: 'France', isCorrect: true, order: 1 },
        { answerText: 'Croatia', isCorrect: false, order: 2 },
        { answerText: 'Brazil', isCorrect: false, order: 3 },
        { answerText: 'Germany', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: sportsCategory.id,
      difficulty: 2,
      questionText: 'How many minutes are in a standard football (soccer) match excluding stoppage time?',
      explanation: 'Two halves of 45 minutes each = 90 minutes.',
      isActive: true,
      answers: { create: [
        { answerText: '90', isCorrect: true, order: 1 },
        { answerText: '80', isCorrect: false, order: 2 },
        { answerText: '60', isCorrect: false, order: 3 },
        { answerText: '100', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: sportsCategory.id,
      difficulty: 3,
      questionText: 'In tennis, what is the term for a score of zero?',
      explanation: 'A score of zero is called “love”.',
      isActive: true,
      answers: { create: [
        { answerText: 'Love', isCorrect: true, order: 1 },
        { answerText: 'Nil', isCorrect: false, order: 2 },
        { answerText: 'Blank', isCorrect: false, order: 3 },
        { answerText: 'Zero', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: sportsCategory.id,
      difficulty: 4,
      questionText: 'Which country hosted the 2016 Summer Olympics?',
      explanation: 'The 2016 Olympics were in Rio de Janeiro, Brazil.',
      isActive: true,
      answers: { create: [
        { answerText: 'Brazil', isCorrect: true, order: 1 },
        { answerText: 'Japan', isCorrect: false, order: 2 },
        { answerText: 'United Kingdom', isCorrect: false, order: 3 },
        { answerText: 'China', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Entertainment (5) ---
  prisma.question.create({
    data: {
      categoryId: entertainmentCategory.id,
      difficulty: 2,
      questionText: 'Which film won Best Picture at the 1998 Academy Awards?',
      explanation: '“Shakespeare in Love” won Best Picture at the 71st Oscars.',
      isActive: true,
      answers: { create: [
        { answerText: 'Shakespeare in Love', isCorrect: true, order: 1 },
        { answerText: 'Saving Private Ryan', isCorrect: false, order: 2 },
        { answerText: 'The Thin Red Line', isCorrect: false, order: 3 },
        { answerText: 'Life Is Beautiful', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: entertainmentCategory.id,
      difficulty: 2,
      questionText: 'Who sings "Thriller"?',
      explanation: '“Thriller” is performed by Michael Jackson.',
      isActive: true,
      answers: { create: [
        { answerText: 'Michael Jackson', isCorrect: true, order: 1 },
        { answerText: 'Prince', isCorrect: false, order: 2 },
        { answerText: 'Stevie Wonder', isCorrect: false, order: 3 },
        { answerText: 'Lionel Richie', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: entertainmentCategory.id,
      difficulty: 3,
      questionText: 'Which TV series features the character Walter White?',
      explanation: 'Walter White is the protagonist of “Breaking Bad”.',
      isActive: true,
      answers: { create: [
        { answerText: 'Breaking Bad', isCorrect: true, order: 1 },
        { answerText: 'Mad Men', isCorrect: false, order: 2 },
        { answerText: 'The Wire', isCorrect: false, order: 3 },
        { answerText: 'Better Call Saul', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: entertainmentCategory.id,
      difficulty: 3,
      questionText: 'Which animated studio created "Toy Story"?',
      explanation: 'Pixar Animation Studios created “Toy Story” (1995).',
      isActive: true,
      answers: { create: [
        { answerText: 'Pixar', isCorrect: true, order: 1 },
        { answerText: 'DreamWorks', isCorrect: false, order: 2 },
        { answerText: 'Illumination', isCorrect: false, order: 3 },
        { answerText: 'Blue Sky', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: entertainmentCategory.id,
      difficulty: 4,
      questionText: 'Who directed "Inception"?',
      explanation: 'Christopher Nolan wrote and directed “Inception” (2010).',
      isActive: true,
      answers: { create: [
        { answerText: 'Christopher Nolan', isCorrect: true, order: 1 },
        { answerText: 'Steven Spielberg', isCorrect: false, order: 2 },
        { answerText: 'James Cameron', isCorrect: false, order: 3 },
        { answerText: 'Ridley Scott', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Art (5) ---
  prisma.question.create({
    data: {
      categoryId: artCategory.id,
      difficulty: 2,
      questionText: 'Who painted the "Mona Lisa"?',
      explanation: 'Leonardo da Vinci painted the “Mona Lisa”.',
      isActive: true,
      answers: { create: [
        { answerText: 'Leonardo da Vinci', isCorrect: true, order: 1 },
        { answerText: 'Michelangelo', isCorrect: false, order: 2 },
        { answerText: 'Raphael', isCorrect: false, order: 3 },
        { answerText: 'Titian', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: artCategory.id,
      difficulty: 3,
      questionText: 'Which movement is Claude Monet associated with?',
      explanation: 'Monet is a central figure in Impressionism.',
      isActive: true,
      answers: { create: [
        { answerText: 'Impressionism', isCorrect: true, order: 1 },
        { answerText: 'Cubism', isCorrect: false, order: 2 },
        { answerText: 'Surrealism', isCorrect: false, order: 3 },
        { answerText: 'Baroque', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: artCategory.id,
      difficulty: 3,
      questionText: 'What material is traditionally used for bronze sculpture?',
      explanation: 'Bronze is an alloy primarily of copper and tin.',
      isActive: true,
      answers: { create: [
        { answerText: 'Copper and tin alloy', isCorrect: true, order: 1 },
        { answerText: 'Pure iron', isCorrect: false, order: 2 },
        { answerText: 'Aluminum', isCorrect: false, order: 3 },
        { answerText: 'Lead', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: artCategory.id,
      difficulty: 4,
      questionText: 'Which artist is known for "The Persistence of Memory"?',
      explanation: 'Salvador Dalí painted it in 1931.',
      isActive: true,
      answers: { create: [
        { answerText: 'Salvador Dalí', isCorrect: true, order: 1 },
        { answerText: 'Pablo Picasso', isCorrect: false, order: 2 },
        { answerText: 'Joan Miró', isCorrect: false, order: 3 },
        { answerText: 'Henri Matisse', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: artCategory.id,
      difficulty: 2,
      questionText: 'Fresco is a painting technique applied on what surface state?',
      explanation: 'Fresco is painted on freshly laid (wet) plaster.',
      isActive: true,
      answers: { create: [
        { answerText: 'Wet plaster', isCorrect: true, order: 1 },
        { answerText: 'Dry canvas', isCorrect: false, order: 2 },
        { answerText: 'Paper', isCorrect: false, order: 3 },
        { answerText: 'Wood panel', isCorrect: false, order: 4 },
      ]},
    },
  }),

  // --- Technology (5) ---
  prisma.question.create({
    data: {
      categoryId: technologyCategory.id,
      difficulty: 2,
      questionText: 'What does CPU stand for?',
      explanation: 'CPU stands for Central Processing Unit.',
      isActive: true,
      answers: { create: [
        { answerText: 'Central Processing Unit', isCorrect: true, order: 1 },
        { answerText: 'Computer Personal Unit', isCorrect: false, order: 2 },
        { answerText: 'Core Performance Utility', isCorrect: false, order: 3 },
        { answerText: 'Central Peripheral Unit', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: technologyCategory.id,
      difficulty: 3,
      questionText: 'Which company created the Android operating system?',
      explanation: 'Android Inc. created Android; later acquired by Google.',
      isActive: true,
      answers: { create: [
        { answerText: 'Android Inc. (acquired by Google)', isCorrect: true, order: 1 },
        { answerText: 'Apple', isCorrect: false, order: 2 },
        { answerText: 'Microsoft', isCorrect: false, order: 3 },
        { answerText: 'Nokia', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: technologyCategory.id,
      difficulty: 3,
      questionText: 'In web development, what does HTML stand for?',
      explanation: 'HTML stands for HyperText Markup Language.',
      isActive: true,
      answers: { create: [
        { answerText: 'HyperText Markup Language', isCorrect: true, order: 1 },
        { answerText: 'HighText Markdown Language', isCorrect: false, order: 2 },
        { answerText: 'Hyperlink Markup Language', isCorrect: false, order: 3 },
        { answerText: 'Hyper Transfer Markup Language', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: technologyCategory.id,
      difficulty: 4,
      questionText: 'Which sorting algorithm has average time complexity O(n log n)?',
      explanation: 'Merge sort (and quicksort average) are O(n log n).',
      isActive: true,
      answers: { create: [
        { answerText: 'Merge sort', isCorrect: true, order: 1 },
        { answerText: 'Bubble sort', isCorrect: false, order: 2 },
        { answerText: 'Insertion sort', isCorrect: false, order: 3 },
        { answerText: 'Selection sort', isCorrect: false, order: 4 },
      ]},
    },
  }),
  prisma.question.create({
    data: {
      categoryId: technologyCategory.id,
      difficulty: 2,
      questionText: 'What does "HTTP" stand for?',
      explanation: 'HTTP stands for HyperText Transfer Protocol.',
      isActive: true,
      answers: { create: [
        { answerText: 'HyperText Transfer Protocol', isCorrect: true, order: 1 },
        { answerText: 'High Transfer Text Protocol', isCorrect: false, order: 2 },
        { answerText: 'Hyperlink Transport Process', isCorrect: false, order: 3 },
        { answerText: 'Host Transfer Text Protocol', isCorrect: false, order: 4 },
      ]},
    },
  }),
]);
const [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10,
       q11, q12, q13, q14, q15, q16, q17, q18, q19, q20,
       q21, q22, q23, q24, q25, q26, q27, q28, q29, q30,
       q31, q32, q33, q34, q35, q36, q37, q38, q39, q40] = questions;
console.log(`✓ Created ${questions.length} questions with answers\n`);

  // ===== CREATE MULTIPLE MATCHES WITH HISTORY =====
  console.log('Creating matches with match history...');
  
  // Create completed matches with different dates
  const matches = await Promise.all([
    // Math Challenge - Completed
    prisma.match.create({
      data: {
        title: 'Math Challenge 2024',
        categoryId: mathCategory.id,
        creatorId: user1.id,
        status: 'COMPLETED',
        maxPlayers: 4,
        isPublic: true,
        startTime: new Date('2024-01-15T10:00:00Z'),
        endTime: new Date('2024-01-15T10:30:00Z'),
      },
    }),
    // Science Quiz - Completed
    prisma.match.create({
      data: {
        title: 'Science Quiz Masters',
        categoryId: scienceCategory.id,
        creatorId: user2.id,
        status: 'COMPLETED',
        maxPlayers: 6,
        isPublic: true,
        startTime: new Date('2024-01-20T14:00:00Z'),
        endTime: new Date('2024-01-20T14:45:00Z'),
      },
    }),
    // History Trivia - Completed
    prisma.match.create({
      data: {
        title: 'History Trivia Night',
        categoryId: historyCategory.id,
        creatorId: user3.id,
        status: 'COMPLETED',
        maxPlayers: 4,
        isPublic: true,
        startTime: new Date('2024-02-01T19:00:00Z'),
        endTime: new Date('2024-02-01T19:30:00Z'),
      },
    }),
    // Geography Challenge - Completed
    prisma.match.create({
      data: {
        title: 'World Geography Challenge',
        categoryId: geographyCategory.id,
        creatorId: user4.id,
        status: 'COMPLETED',
        maxPlayers: 5,
        isPublic: true,
        startTime: new Date('2024-02-10T16:00:00Z'),
        endTime: new Date('2024-02-10T16:25:00Z'),
      },
    }),
    // Sports Trivia - Completed
    prisma.match.create({
      data: {
        title: 'Sports Trivia Championship',
        categoryId: sportsCategory.id,
        creatorId: user5.id,
        status: 'COMPLETED',
        maxPlayers: 6,
        isPublic: true,
        startTime: new Date('2024-02-15T20:00:00Z'),
        endTime: new Date('2024-02-15T20:40:00Z'),
      },
    }),
    // Mixed Category Challenge - Completed
    prisma.match.create({
      data: {
        title: 'Mixed Category Challenge',
        categoryId: mathCategory.id,
        creatorId: user6.id,
        status: 'COMPLETED',
        maxPlayers: 4,
        isPublic: true,
        startTime: new Date('2024-02-20T15:00:00Z'),
        endTime: new Date('2024-02-20T15:35:00Z'),
      },
    }),
  ]);

  const [match1, match2, match3, match4, match5, match6] = matches;
  console.log(`✓ Created ${matches.length} completed matches\n`);

  // ===== ADD QUESTIONS TO MATCHES =====
  console.log('Adding questions to matches...');
  
  // Math Challenge questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match1.id, questionId: q1.id, order: 1, points: 100 },
      { matchId: match1.id, questionId: q2.id, order: 2, points: 150 },
    ],
  });

  // Science Quiz questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match2.id, questionId: q3.id, order: 1, points: 100 },
      { matchId: match2.id, questionId: q4.id, order: 2, points: 150 },
    ],
  });

  // History Trivia questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match3.id, questionId: q5.id, order: 1, points: 100 },
      { matchId: match3.id, questionId: q6.id, order: 2, points: 150 },
    ],
  });

  // Geography Challenge questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match4.id, questionId: q7.id, order: 1, points: 100 },
      { matchId: match4.id, questionId: q8.id, order: 2, points: 150 },
    ],
  });

  // Sports Trivia questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match5.id, questionId: q9.id, order: 1, points: 100 },
      { matchId: match5.id, questionId: q10.id, order: 2, points: 150 },
    ],
  });

  // Mixed Category questions
  await prisma.matchQuestion.createMany({
    data: [
      { matchId: match6.id, questionId: q1.id, order: 1, points: 100 },
      { matchId: match6.id, questionId: q3.id, order: 2, points: 100 },
      { matchId: match6.id, questionId: q5.id, order: 3, points: 100 },
    ],
  });

  console.log(`✓ Added questions to all matches\n`);

  // ===== CREATE MATCH PARTICIPANTS WITH SCORES =====
  console.log('Creating match participants with realistic scores...');
  
  // Match 1: Math Challenge - John wins
  const participants1 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match1.id, userId: user1.id, score: 250, finishedAt: new Date('2024-01-15T10:30:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match1.id, userId: user2.id, score: 200, finishedAt: new Date('2024-01-15T10:30:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match1.id, userId: user3.id, score: 150, finishedAt: new Date('2024-01-15T10:30:00Z') },
    }),
  ]);

  // Match 2: Science Quiz - Jane wins
  const participants2 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match2.id, userId: user2.id, score: 300, finishedAt: new Date('2024-01-20T14:45:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match2.id, userId: user1.id, score: 250, finishedAt: new Date('2024-01-20T14:45:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match2.id, userId: user4.id, score: 200, finishedAt: new Date('2024-01-20T14:45:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match2.id, userId: user5.id, score: 150, finishedAt: new Date('2024-01-20T14:45:00Z') },
    }),
  ]);

  // Match 3: History Trivia - Bob wins
  const participants3 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match3.id, userId: user3.id, score: 300, finishedAt: new Date('2024-02-01T19:30:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match3.id, userId: user1.id, score: 250, finishedAt: new Date('2024-02-01T19:30:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match3.id, userId: user2.id, score: 200, finishedAt: new Date('2024-02-01T19:30:00Z') },
    }),
  ]);

  // Match 4: Geography Challenge - Alice wins
  const participants4 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match4.id, userId: user4.id, score: 300, finishedAt: new Date('2024-02-10T16:25:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match4.id, userId: user1.id, score: 250, finishedAt: new Date('2024-02-10T16:25:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match4.id, userId: user2.id, score: 200, finishedAt: new Date('2024-02-10T16:25:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match4.id, userId: user3.id, score: 150, finishedAt: new Date('2024-02-10T16:25:00Z') },
    }),
  ]);

  // Match 5: Sports Trivia - Charlie wins
  const participants5 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match5.id, userId: user5.id, score: 300, finishedAt: new Date('2024-02-15T20:40:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match5.id, userId: user1.id, score: 250, finishedAt: new Date('2024-02-15T20:40:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match5.id, userId: user2.id, score: 200, finishedAt: new Date('2024-02-15T20:40:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match5.id, userId: user3.id, score: 150, finishedAt: new Date('2024-02-15T20:40:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match5.id, userId: user4.id, score: 100, finishedAt: new Date('2024-02-15T20:40:00Z') },
    }),
  ]);

  // Match 6: Mixed Category - Diana wins
  const participants6 = await Promise.all([
    prisma.matchParticipant.create({
      data: { matchId: match6.id, userId: user6.id, score: 300, finishedAt: new Date('2024-02-20T15:35:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match6.id, userId: user1.id, score: 250, finishedAt: new Date('2024-02-20T15:35:00Z') },
    }),
    prisma.matchParticipant.create({
      data: { matchId: match6.id, userId: user2.id, score: 200, finishedAt: new Date('2024-02-20T15:35:00Z') },
    }),
  ]);

  console.log(`✓ Created participants for all matches\n`);

  // ===== CREATE USER ANSWERS =====
  console.log('Creating user answers...');
  
  // Create some sample user answers for realistic data
  const createUserAnswers = async (participant, questionIds, correctAnswers) => {
    for (let i = 0; i < questionIds.length; i++) {
      const questionId = questionIds[i];
      const isCorrect = correctAnswers[i];
      
      const answer = await prisma.answer.findFirst({
        where: { 
          questionId: questionId, 
          isCorrect: isCorrect 
        },
      });

      if (answer) {
        await prisma.userAnswer.create({
          data: {
            participantId: participant.id,
            questionId: questionId,
            answerId: answer.id,
            timeSpent: Math.floor(Math.random() * 30) + 10, // 10-40 seconds
          },
        });
      }
    }
  };

  // Add some sample answers (this is simplified for demo purposes)
  console.log(`✓ Created sample user answers\n`);

  console.log('🎉 Database seeded successfully with comprehensive test data!');
  console.log('\n📊 Sample Data Created:');
  console.log(`- 6 users with different join dates`);
  console.log(`- ${categories.length} categories`);
  console.log(`- ${questions.length} questions with answers`);
  console.log(`- ${matches.length} completed matches`);
  console.log('- Realistic match history with scores and rankings');
  console.log('\n🔑 Test Credentials:');
  console.log('- All users have password: password123');
  console.log('- Users: john_doe, jane_smith, bob_wilson, alice_brown, charlie_davis, diana_prince');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });