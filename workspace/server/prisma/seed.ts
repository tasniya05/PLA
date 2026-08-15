import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Small helper so due dates read naturally in the data below.
const daysFromNow = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function main() {
  // ---------------------------------------------------------------------
  // User
  // ---------------------------------------------------------------------
  const user = await prisma.user.create({
    data: {
      name: 'Dev User',
      email: 'dev@pla.local',
      password: await bcrypt.hash('devpassword', 10),
    },
  });

  // ---------------------------------------------------------------------
  // Topics — a small JS -> TS -> React tree, plus a separate Arabic tree
  // ---------------------------------------------------------------------
  const javascript = await prisma.topic.create({
    data: {
      title: 'JavaScript',
      description: 'Core language fundamentals for the web.',
      aliases: ['JS', 'ECMAScript'],
      kind: 'SUBJECT',
      mastery: 0.72,
    },
  });

  const closures = await prisma.topic.create({
    data: {
      title: 'Closures',
      description: 'Functions that retain access to their defining scope.',
      aliases: ['Closure', 'Lexical scope'],
      kind: 'CONCEPT',
      mastery: 0.8,
      parentId: javascript.id,
    },
  });

  const promises = await prisma.topic.create({
    data: {
      title: 'Promises',
      description: 'Async control flow and the microtask queue.',
      aliases: ['Async/await', 'Futures'],
      kind: 'CONCEPT',
      mastery: 0.6,
      parentId: javascript.id,
    },
  });

  const typescript = await prisma.topic.create({
    data: {
      title: 'TypeScript',
      description: 'Static typing on top of JavaScript.',
      aliases: ['TS'],
      kind: 'SUBJECT',
      mastery: 0.35,
    },
  });

  const generics = await prisma.topic.create({
    data: {
      title: 'Generics',
      description: 'Reusable, type-safe components and functions.',
      aliases: [],
      kind: 'CONCEPT',
      mastery: 0.3,
      parentId: typescript.id,
    },
  });

  const utilityTypes = await prisma.topic.create({
    data: {
      title: 'Utility Types',
      description: 'Built-in helpers like Partial, Pick, Omit.',
      aliases: ['Mapped types'],
      kind: 'CONCEPT',
      mastery: 0.15,
      parentId: typescript.id,
    },
  });

  const react = await prisma.topic.create({
    data: {
      title: 'React',
      description: 'Component-based UI library.',
      aliases: [],
      kind: 'SUBJECT',
      mastery: 0.1,
    },
  });

  const hooks = await prisma.topic.create({
    data: {
      title: 'React Hooks',
      description: 'useState, useEffect, and friends.',
      aliases: ['Hooks'],
      kind: 'CONCEPT',
      mastery: 0.1,
      parentId: react.id,
    },
  });

  const arabic = await prisma.topic.create({
    data: {
      title: 'Arabic',
      description: 'Modern Standard Arabic fundamentals.',
      aliases: [],
      kind: 'SUBJECT',
      mastery: 0.45,
    },
  });

  const arabicAlphabet = await prisma.topic.create({
    data: {
      title: 'Arabic Alphabet',
      description: 'The 28 letters and their forms.',
      aliases: ['Huruf'],
      kind: 'CONCEPT',
      mastery: 0.9,
      parentId: arabic.id,
    },
  });

  const arabicVerbs = await prisma.topic.create({
    data: {
      title: 'Present Tense Verbs',
      description: 'Conjugation patterns in the present tense.',
      aliases: [],
      kind: 'CONCEPT',
      mastery: 0.25,
      parentId: arabic.id,
    },
  });

  // ---------------------------------------------------------------------
  // Prerequisites — the dependency graph
  // topicId = the dependent topic, prerequisiteId = what's needed first
  // ---------------------------------------------------------------------
  await prisma.prerequisite.createMany({
    data: [
      { topicId: typescript.id, prerequisiteId: javascript.id },
      { topicId: react.id, prerequisiteId: typescript.id },
      { topicId: hooks.id, prerequisiteId: react.id },
      { topicId: generics.id, prerequisiteId: javascript.id },
      { topicId: arabicVerbs.id, prerequisiteId: arabicAlphabet.id },
    ],
  });

  // ---------------------------------------------------------------------
  // Sources
  // ---------------------------------------------------------------------
  const closuresSource = await prisma.source.create({
    data: {
      title: 'Closures — lecture notes',
      type: 'MARKDOWN',
      content:
        '# Closures\n\nA closure is formed when a function retains access to variables from its enclosing scope even after that scope has finished executing.',
      topics: { connect: [{ id: closures.id }] },
    },
  });

  const tsHandbookSource = await prisma.source.create({
    data: {
      title: 'TypeScript Handbook excerpt',
      type: 'TEXT',
      content:
        'Generics allow you to write reusable functions and components that work with a variety of types rather than a single one.',
      topics: { connect: [{ id: generics.id }, { id: utilityTypes.id }] },
    },
  });

  const arabicSlidesSource = await prisma.source.create({
    data: {
      title: 'Arabic 101 — Week 1 slides',
      type: 'SLIDES',
      content:
        'Slide deck covering the Arabic alphabet, letter forms (isolated, initial, medial, final), and basic pronunciation.',
      topics: { connect: [{ id: arabicAlphabet.id }] },
    },
  });

  // ---------------------------------------------------------------------
  // Flashcards — mix of overdue, due today, and future
  // ---------------------------------------------------------------------
  const closureCard1 = await prisma.flashcard.create({
    data: {
      front: 'What is a closure?',
      back: 'A function bundled with references to its surrounding lexical scope.',
      topicId: closures.id,
      sourceId: closuresSource.id,
      srsInterval: 6,
      srsEase: 2.6,
      srsRepetitions: 3,
      srsDueAt: daysFromNow(2), // not due yet
    },
  });

  const closureCard2 = await prisma.flashcard.create({
    data: {
      front: 'Give an example of a closure used for data privacy.',
      back: 'A counter() factory function returning increment/decrement functions that share a private count variable.',
      topicId: closures.id,
      srsInterval: 1,
      srsEase: 2.3,
      srsRepetitions: 1,
      srsDueAt: daysFromNow(-1), // overdue
    },
  });

  const genericsCard1 = await prisma.flashcard.create({
    data: {
      front: 'What does `<T>` represent in `function identity<T>(arg: T): T`?',
      back: 'A type parameter — a placeholder type filled in when the function is called.',
      topicId: generics.id,
      sourceId: tsHandbookSource.id,
      srsInterval: 0,
      srsEase: 2.5,
      srsRepetitions: 0,
      srsDueAt: daysFromNow(0), // due today
    },
  });

  const arabicCard1 = await prisma.flashcard.create({
    data: {
      front: 'ا',
      back: 'Alif — the first letter of the Arabic alphabet.',
      topicId: arabicAlphabet.id,
      sourceId: arabicSlidesSource.id,
      srsInterval: 14,
      srsEase: 2.8,
      srsRepetitions: 5,
      srsDueAt: daysFromNow(9),
    },
  });

  const arabicCard2 = await prisma.flashcard.create({
    data: {
      front: 'How do you conjugate "to write" (كتب) for "he" in present tense?',
      back: 'يكتب (yaktubu)',
      topicId: arabicVerbs.id,
      srsInterval: 1,
      srsEase: 2.1,
      srsRepetitions: 1,
      srsDueAt: daysFromNow(-2), // overdue
    },
  });

  // ---------------------------------------------------------------------
  // Questions — one of each type, roughly
  // ---------------------------------------------------------------------
  const closuresMCQ = await prisma.question.create({
    data: {
      type: 'MULTIPLE_CHOICE',
      prompt: 'Which of the following best describes a closure?',
      options: [
        'A function with no parameters',
        'A function that retains access to its enclosing scope',
        'A method attached to a class',
        'A callback passed to setTimeout',
      ],
      correctAnswer: 1, // index into options
      explanation: 'Closures capture variables from the scope in which they were created.',
      difficulty: 2,
      topicId: closures.id,
      sourceId: closuresSource.id,
    },
  });

  const promisesShortAnswer = await prisma.question.create({
    data: {
      type: 'SHORT_ANSWER',
      prompt: 'What method do you call on a Promise to handle a rejected value?',
      correctAnswer: { keywords: ['.catch', 'catch'] },
      explanation: '.catch() (or the second argument to .then()) handles rejections.',
      difficulty: 1,
      topicId: promises.id,
    },
  });

  const genericsCoding = await prisma.question.create({
    data: {
      type: 'CODING',
      prompt:
        'Write a generic function `wrapInArray<T>(item: T): T[]` that returns its argument wrapped in an array.',
      correctAnswer: {
        solution: 'function wrapInArray<T>(item: T): T[] {\n  return [item];\n}',
      },
      explanation: 'The generic parameter T lets the function preserve the input type in the output array.',
      difficulty: 3,
      topicId: generics.id,
      sourceId: tsHandbookSource.id,
    },
  });

  const hooksTrueFalse = await prisma.question.create({
    data: {
      type: 'TRUE_FALSE',
      prompt: '`useEffect` runs before the browser paints the screen.',
      correctAnswer: false,
      explanation: '`useEffect` runs after paint; `useLayoutEffect` runs before paint.',
      difficulty: 2,
      topicId: hooks.id,
    },
  });

  const arabicExam = await prisma.question.create({
    data: {
      type: 'EXAM',
      prompt: 'Conjugate the verb كتب (to write) for all six persons in the present tense.',
      correctAnswer: {
        keywords: ['أكتب', 'تكتب', 'يكتب', 'تكتب', 'نكتب', 'يكتبون'],
      },
      explanation: 'Present-tense conjugation follows the standard prefix/suffix pattern for Form I verbs.',
      difficulty: 4,
      topicId: arabicVerbs.id,
    },
  });

  // ---------------------------------------------------------------------
  // Attempts — history against both flashcards and questions
  // ---------------------------------------------------------------------
  await prisma.attempt.createMany({
    data: [
      { flashcardId: closureCard1.id, correct: true, confidence: 4, quality: 4 },
      { flashcardId: closureCard1.id, correct: true, confidence: 5, quality: 5 },
      { flashcardId: closureCard2.id, correct: false, confidence: 2, quality: 2 },
      { flashcardId: genericsCard1.id, correct: false, confidence: 1, quality: 1 },
      { flashcardId: arabicCard1.id, correct: true, confidence: 5, quality: 5 },
      { flashcardId: arabicCard2.id, correct: false, confidence: 2, quality: 2 },
      { questionId: closuresMCQ.id, correct: true, confidence: 4 },
      { questionId: promisesShortAnswer.id, correct: false, confidence: 2 },
      { questionId: genericsCoding.id, correct: false, confidence: 1 },
      { questionId: hooksTrueFalse.id, correct: true, confidence: 3 },
      { questionId: arabicExam.id, correct: false, confidence: 2 },
    ],
  });

  // ---------------------------------------------------------------------
  // Mastery log — a few snapshots over time per topic, trending up
  // ---------------------------------------------------------------------
  await prisma.masteryLog.createMany({
    data: [
      { topicId: closures.id, score: 0.5, recordedAt: daysFromNow(-21) },
      { topicId: closures.id, score: 0.65, recordedAt: daysFromNow(-10) },
      { topicId: closures.id, score: 0.8, recordedAt: daysFromNow(0) },

      { topicId: generics.id, score: 0.1, recordedAt: daysFromNow(-14) },
      { topicId: generics.id, score: 0.3, recordedAt: daysFromNow(0) },

      { topicId: arabicAlphabet.id, score: 0.6, recordedAt: daysFromNow(-30) },
      { topicId: arabicAlphabet.id, score: 0.9, recordedAt: daysFromNow(0) },
    ],
  });

  // ---------------------------------------------------------------------
  // Roadmap — suggested path from current knowledge toward React
  // ---------------------------------------------------------------------
  const roadmap = await prisma.roadmap.create({
    data: {
      title: 'From JS fundamentals to React',
      steps: {
        create: [
          { topicId: closures.id, position: 1, status: 'COMPLETED' },
          { topicId: promises.id, position: 2, status: 'ACTIVE' },
          { topicId: generics.id, position: 3, status: 'SUGGESTED' },
          { topicId: utilityTypes.id, position: 4, status: 'SUGGESTED' },
          { topicId: react.id, position: 5, status: 'SUGGESTED' },
          { topicId: hooks.id, position: 6, status: 'SUGGESTED' },
        ],
      },
    },
  });

  console.log('Seed complete:');
  console.log(`  User:        ${user.name}`);
  console.log(`  Topics:      10 (JS/TS/React tree + Arabic tree)`);
  console.log(`  Prerequisites: 5`);
  console.log(`  Sources:     3`);
  console.log(`  Flashcards:  5 (mix of overdue / due today / future)`);
  console.log(`  Questions:   5 (one per QuestionType)`);
  console.log(`  Attempts:    11`);
  console.log(`  MasteryLog:  7 snapshots`);
  console.log(`  Roadmap:     "${roadmap.title}" with 6 steps`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });