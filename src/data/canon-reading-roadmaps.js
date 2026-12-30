/*
 * Dayward learning canon — strand: Reading roadmaps
 * Pure data (no DOM). Browser: pushes every course into window.CANON.
 * Node: module.exports = the array of courses.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.CANON = root.CANON || []).push.apply(root.CANON, factory());
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return [
  {
    "id": "philosophy",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Philosophy",
    "blurb": "Five short movements through the Western tradition — from Plato's cave to Wittgenstein's puzzles — chosen to hook you from the first page.",
    "lessons": [
      {
        "title": "Plato's Republic — the cave and the question",
        "body": "Start with the Allegory of the Cave: prisoners mistake shadows for reality until one is turned around. The Republic is a long argument about justice and the good life, so read it as a conversation rather than a textbook.",
        "quiz": {
          "q": "In Plato's Allegory of the Cave, what do the prisoners see at first?",
          "options": [
            "Shadows on the wall",
            "The sun",
            "Real objects"
          ],
          "a": 0
        }
      },
      {
        "title": "Descartes' Meditations — doubt everything",
        "body": "Descartes throws out everything he can doubt and finds one thing left: 'I think, therefore I am'. Read the Meditations alongside Russell's The Problems of Philosophy as a map of the questions.",
        "quiz": {
          "q": "What conclusion does Descartes reach after doubting everything?",
          "options": [
            "I think, therefore I am",
            "The world is an illusion",
            "God must be evil"
          ],
          "a": 0
        }
      },
      {
        "title": "Hume's Enquiry — what can we know?",
        "body": "Hume argues that we only ever see one billiard ball follow another, never the 'cause' itself. His fork between relations of ideas and matters of fact is still the baseline for empiricist philosophy.",
        "quiz": {
          "q": "What does Hume say we actually observe when one ball strikes another?",
          "options": [
            "One event following another",
            "A hidden force",
            "A universal law"
          ],
          "a": 0
        }
      },
      {
        "title": "Mill's On Liberty — the harm principle",
        "body": "Mill argues the only reason to interfere with someone's freedom is to prevent harm to others. Read On Liberty (1859) for the harm principle and a model of liberal argument.",
        "quiz": {
          "q": "What is the only reason Mill allows for limiting an individual's freedom?",
          "options": [
            "Preventing harm to others",
            "Offending public taste",
            "Improving the person"
          ],
          "a": 0
        }
      },
      {
        "title": "Where next — Nietzsche and Wittgenstein",
        "body": "Beyond Good and Evil asks how values are made; Wittgenstein's Philosophical Investigations argues that meaning lives in use, not in definitions. After these two you will have your own map of what to read next.",
        "quiz": {
          "q": "For Wittgenstein, what does the meaning of a word lie in?",
          "options": [
            "Its use in language",
            "Its dictionary definition",
            "Its etymology"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "classics-greece-and-rome",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Classics — Greece and Rome",
    "blurb": "Eight books that define the Greek and Roman world — epic, history, tragedy and philosophy.",
    "lessons": [
      {
        "title": "Homer's Iliad and Odyssey",
        "body": "The Iliad is a few weeks of a long war, ending not in victory but in grief and pity; the Odyssey follows one of its heroes trying to get home. Read the Odyssey first for adventure, the Iliad first for the root of the epic.",
        "quiz": {
          "q": "Which Homeric poem tells the story of Odysseus's journey home?",
          "options": [
            "The Odyssey",
            "The Iliad",
            "The Aeneid"
          ],
          "a": 0
        }
      },
      {
        "title": "Herodotus and Thucydides — inventing history",
        "body": "Herodotus tells the story of the Persian Wars and the peoples around them; Thucydides writes the History of the Peloponnesian War as a hard analysis of power and motive. Herodotus is a storyteller, Thucydides the first political scientist.",
        "quiz": {
          "q": "Who wrote the History of the Peloponnesian War?",
          "options": [
            "Thucydides",
            "Herodotus",
            "Livy"
          ],
          "a": 0
        }
      },
      {
        "title": "Greek tragedy — Sophocles and Euripides",
        "body": "Oedipus Rex turns a man's investigation of a murder into the discovery of his own identity; Medea stages a betrayal and its terrible revenge. Both are short and fast — read them aloud.",
        "quiz": {
          "q": "Who wrote Oedipus Rex?",
          "options": [
            "Sophocles",
            "Euripides",
            "Aeschylus"
          ],
          "a": 0
        }
      },
      {
        "title": "Virgil's Aeneid and Ovid's Metamorphoses",
        "body": "Virgil's Aeneid turns the founding of Rome into an epic of duty and loss; Ovid's Metamorphoses strings myths of transformation into one poem. Read the Aeneid for the Roman answer to Homer and Ovid for the stories that fed Western art.",
        "quiz": {
          "q": "The Aeneid tells the story of which hero?",
          "options": [
            "Aeneas",
            "Odysseus",
            "Achilles"
          ],
          "a": 0
        }
      },
      {
        "title": "Roman prose and Stoic philosophy — Cicero and Marcus Aurelius",
        "body": "Cicero's letters and speeches show the Roman Republic at its most fragile; the Meditations of Marcus Aurelius are a Roman emperor's private Stoic notes to himself. Pair them to see philosophy in public life and in private.",
        "quiz": {
          "q": "Who wrote the Meditations, a Stoic's private notebook?",
          "options": [
            "Marcus Aurelius",
            "Cicero",
            "Seneca"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "economics",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Economics",
    "blurb": "Five books that teach you to read the economy like an economist — from Smith and Keynes to behavioural economics.",
    "lessons": [
      {
        "title": "Adam Smith — The Wealth of Nations (Book I)",
        "body": "Smith describes how the division of labour makes a nation rich and how self-interest can, through markets, produce order. You can skip the chapters on corn prices; the first three chapters and the pin-factory example are the point.",
        "quiz": {
          "q": "What famous example does Smith use at the start of The Wealth of Nations?",
          "options": [
            "A pin factory",
            "A sheep farm",
            "A railway"
          ],
          "a": 0
        }
      },
      {
        "title": "John Maynard Keynes — The General Theory (chapters 1–3)",
        "body": "Keynes argues that an economy can settle into equilibrium with high unemployment because demand, not just supply, decides output. The first chapters set up his attack on the old classical view.",
        "quiz": {
          "q": "What does Keynes say can leave an economy stuck at high unemployment?",
          "options": [
            "Too little demand",
            "Excessive supply of gold",
            "Too few workers"
          ],
          "a": 0
        }
      },
      {
        "title": "Acemoglu & Robinson — Why Nations Fail",
        "body": "The book's claim is simple: institutions that are inclusive encourage investment and growth, while extractive ones do the opposite. Expect Big Theory built on big historical examples, from the Aztecs to Botswana.",
        "quiz": {
          "q": "Why Nations Fail blames what for national prosperity or poverty?",
          "options": [
            "Inclusive or extractive institutions",
            "Geography alone",
            "Culture alone"
          ],
          "a": 0
        }
      },
      {
        "title": "Kahneman — Thinking, Fast and Slow",
        "body": "Kahneman divides thinking into System 1 (fast, intuitive) and System 2 (slow, deliberate), then shows the biases each produces. This is the behavioural lens economists now use to test their models.",
        "quiz": {
          "q": "Which system does Kahneman call fast and intuitive?",
          "options": [
            "System 1",
            "System 2",
            "System 0"
          ],
          "a": 0
        }
      },
      {
        "title": "Banerjee & Duflo — Poor Economics",
        "body": "The authors use randomised trials to see what actually helps people living on under a dollar a day: vaccines, schooling, microcredit. It is a masterclass in testing economics instead of arguing about it.",
        "quiz": {
          "q": "What method do Banerjee and Duflo use to test poverty interventions?",
          "options": [
            "Randomised controlled trials",
            "Historical narrative",
            "Mathematical proof"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "psychology",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Psychology",
    "blurb": "Five books on how people think, feel and behave — from the brain to the crowd.",
    "lessons": [
      {
        "title": "Kahneman — Thinking, Fast and Slow",
        "body": "Two systems: fast intuition and slow reasoning, and the biases that come from trusting the first. Read it as the field's best map of how judgement goes wrong.",
        "quiz": {
          "q": "What does Kahneman call the slow, effortful system?",
          "options": [
            "System 2",
            "System 1",
            "The unconscious"
          ],
          "a": 0
        }
      },
      {
        "title": "Sapolsky — Behave",
        "body": "Sapolsky traces one behaviour back through neuroscience, hormones, evolution and culture. It is a long book: read the first chapter and one chapter per system, and it becomes a tour of the whole field.",
        "quiz": {
          "q": "Behave explains behaviour by moving through which levels?",
          "options": [
            "Neuroscience, hormones, evolution and culture",
            "Only childhood experience",
            "Only genetics"
          ],
          "a": 0
        }
      },
      {
        "title": "Oliver Sacks — The Man Who Mistook His Wife for a Hat",
        "body": "Case studies of neurological patients — a man who cannot recognise faces, a woman who loses the sense of her own body. Sacks shows what brain damage reveals about normal minds.",
        "quiz": {
          "q": "What kind of writing is The Man Who Mistook His Wife for a Hat?",
          "options": [
            "Clinical case studies",
            "A novel",
            "A statistics textbook"
          ],
          "a": 0
        }
      },
      {
        "title": "Cialdini — Influence",
        "body": "Six principles of persuasion — reciprocity, commitment, social proof, liking, authority and scarcity. You will see the techniques everywhere after reading it, which is roughly the point.",
        "quiz": {
          "q": "Which is one of Cialdini's principles of influence?",
          "options": [
            "Social proof",
            "Cognitive dissonance",
            "Operant conditioning"
          ],
          "a": 0
        }
      },
      {
        "title": "Pinker — The Blank Slate",
        "body": "Pinker argues that the mind is not a blank sheet on which experience writes — biology constrains how we think and feel. It is a useful counterweight to purely social explanations.",
        "quiz": {
          "q": "What does Pinker mean by 'the blank slate'?",
          "options": [
            "The idea the mind starts empty",
            "A memory test",
            "A type of brain scan"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "mathematics",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Mathematics",
    "blurb": "Five books about mathematics as a human activity — its problems, proofs and people.",
    "lessons": [
      {
        "title": "Hardy — A Mathematician's Apology",
        "body": "A short essay by a working mathematician on why pure mathematics is worth doing. Hardy's claim that his work had no practical use has aged ironically — his number theory underpins modern cryptography.",
        "quiz": {
          "q": "What kind of book is A Mathematician's Apology?",
          "options": [
            "An essay defending pure mathematics",
            "A calculus textbook",
            "A biography of Newton"
          ],
          "a": 0
        }
      },
      {
        "title": "Polya — How to Solve It",
        "body": "Polya's book is a practical list of heuristics: understand the problem, look for a related one, work backwards, check the answer. It applies to exam problems and real problems alike.",
        "quiz": {
          "q": "How to Solve It is a book about what?",
          "options": [
            "Problem-solving strategies",
            "The history of calculus",
            "Statistics"
          ],
          "a": 0
        }
      },
      {
        "title": "Nagel & Newman — Gödel's Proof",
        "body": "A short walk through Gödel's incompleteness theorem: any consistent system of arithmetic contains true statements it cannot prove. Read it slowly; each chapter is short, and the proof is genuinely beautiful.",
        "quiz": {
          "q": "What does Gödel's first incompleteness theorem show?",
          "options": [
            "Some true statements cannot be proved in the system",
            "Arithmetic is inconsistent",
            "All proofs are finite"
          ],
          "a": 0
        }
      },
      {
        "title": "Simon Singh — Fermat's Last Theorem",
        "body": "The story of a 350-year-old conjecture, Andrew Wiles's proof, and the mathematics that got there. It reads like a thriller and the number theory is explained properly.",
        "quiz": {
          "q": "Who published the proof of Fermat's Last Theorem in the 1990s?",
          "options": [
            "Andrew Wiles",
            "Bernhard Riemann",
            "Carl Friedrich Gauss"
          ],
          "a": 0
        }
      },
      {
        "title": "Kanigel — The Man Who Knew Infinity",
        "body": "The life of Srinivasa Ramanujan, a self-taught clerk in colonial India whose notebooks reached the Cambridge mathematician Hardy. It is a study of how mathematical talent emerges and who gets to do mathematics.",
        "quiz": {
          "q": "Which Cambridge mathematician invited Ramanujan to England?",
          "options": [
            "G. H. Hardy",
            "Isaac Newton",
            "Alan Turing"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "russian-literature",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Russian literature",
    "blurb": "Five Russian books that give you the whole tradition — from Pushkin's verse to the Soviet century.",
    "lessons": [
      {
        "title": "Pushkin — Eugene Onegin",
        "body": "A verse novel about a bored aristocrat, a poet who loves him, and a letter that goes unanswered. Pushkin's style is light and exact — read the translation whose voice you enjoy, then reread the letter scene.",
        "quiz": {
          "q": "What form is Eugene Onegin written in?",
          "options": [
            "A verse novel",
            "A play",
            "A short story"
          ],
          "a": 0
        }
      },
      {
        "title": "Gogol — Dead Souls",
        "body": "A con man travels through Russia buying the souls of dead serfs still on the tax rolls. Gogol's comedy is also an indictment of a corrupt bureaucracy.",
        "quiz": {
          "q": "What does the hero of Dead Souls buy?",
          "options": [
            "Dead serfs on the tax rolls",
            "A country estate",
            "A printing press"
          ],
          "a": 0
        }
      },
      {
        "title": "Dostoevsky — Crime and Punishment",
        "body": "A poor student murders a pawnbroker and spends the rest of the novel in the mind's aftermath. Guilt becomes the plot; read it for the ideas, not the crime.",
        "quiz": {
          "q": "Who is the main character of Crime and Punishment?",
          "options": [
            "Raskolnikov",
            "Razumov",
            "Pierre Bezukhov"
          ],
          "a": 0
        }
      },
      {
        "title": "Tolstoy — Anna Karenina",
        "body": "Anna's affair and Levin's search for meaning alternate in one of the great social panoramas of the 19th century. Read the first line, then commit: the book's power is in the long middle.",
        "quiz": {
          "q": "Who wrote Anna Karenina?",
          "options": [
            "Tolstoy",
            "Dostoevsky",
            "Chekhov"
          ],
          "a": 0
        }
      },
      {
        "title": "Chekhov and Bulgakov — the short story and the Soviet century",
        "body": "Chekhov's short stories and The Cherry Orchard show people missing their chances; Bulgakov's The Master and Margarita adds the devil to Stalin's Moscow. Together they take the tradition from observation to hallucination.",
        "quiz": {
          "q": "Which Bulgakov novel features the devil in Soviet Moscow?",
          "options": [
            "The Master and Margarita",
            "The Cherry Orchard",
            "Dead Souls"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "investing",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Investing",
    "blurb": "Five books that build a sensible investing mindset before you risk a penny of real money.",
    "lessons": [
      {
        "title": "Graham — The Intelligent Investor",
        "body": "Graham separates investing from speculation and introduces the 'margin of safety'. Read the first half; every serious investor has read it twice.",
        "quiz": {
          "q": "What key phrase does Graham use for buying at a discount to value?",
          "options": [
            "Margin of safety",
            "Compound interest",
            "Market timing"
          ],
          "a": 0
        }
      },
      {
        "title": "Bogle — The Little Book of Common Sense Investing",
        "body": "John Bogle, founder of Vanguard, argues for low-cost index funds: you cannot reliably beat the market, so buy the whole market cheaply. It is the case for simple, cheap, diversified investing in under 250 pages.",
        "quiz": {
          "q": "Which product does Bogle recommend for most investors?",
          "options": [
            "Low-cost index funds",
            "Individual stocks",
            "Options"
          ],
          "a": 0
        }
      },
      {
        "title": "Malkiel — A Random Walk Down Wall Street",
        "body": "The classic argument that markets are hard to beat and active managers rarely do. It also walks you through mutual funds, bonds and modern portfolio theory.",
        "quiz": {
          "q": "What is the book's title a metaphor for?",
          "options": [
            "That prices move unpredictably",
            "That the market is a casino",
            "That index funds lose money"
          ],
          "a": 0
        }
      },
      {
        "title": "Lynch — One Up On Wall Street",
        "body": "A famous fund manager argues that ordinary investors can spot good companies in daily life before Wall Street does. It is optimistic, readable, and a good counterweight to the academic view.",
        "quiz": {
          "q": "What does Lynch encourage ordinary investors to do?",
          "options": [
            "Notice good companies in everyday life",
            "Trade daily",
            "Borrow to invest"
          ],
          "a": 0
        }
      },
      {
        "title": "Howard Marks — The Most Important Thing",
        "body": "Marks's memo-style essays on risk, cycles, contrarianism and second-level thinking. The core message: risk is what is left when you have done your homework.",
        "quiz": {
          "q": "What does Marks say risk means?",
          "options": [
            "The possibility of permanent loss",
            "Share price volatility only",
            "A guarantee of return"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "science-fiction",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Science fiction",
    "blurb": "Five starting points into modern science fiction — from Shelley's monster to Herbert's desert planet.",
    "lessons": [
      {
        "title": "Mary Shelley — Frankenstein",
        "body": "Often called the first science-fiction novel: a scientist creates life and then abandons it. The creature's loneliness and eloquence make the book far more than a horror story.",
        "quiz": {
          "q": "What does Frankenstein's creature ask Victor to make for him?",
          "options": [
            "A companion",
            "A fortune",
            "A ship"
          ],
          "a": 0
        }
      },
      {
        "title": "H. G. Wells — The Time Machine and The War of the Worlds",
        "body": "Wells invents the time-travel adventure and the Martian invasion in two short novels. Both use science as a mirror for Victorian anxieties about class and empire.",
        "quiz": {
          "q": "Which Wells novel tells of a Martian invasion of Victorian England?",
          "options": [
            "The War of the Worlds",
            "The Time Machine",
            "The Invisible Man"
          ],
          "a": 0
        }
      },
      {
        "title": "Isaac Asimov — I, Robot and Foundation",
        "body": "I, Robot plays the three laws of robotics against each other; Foundation imagines a new kind of history as science. Together they define the classic 'idea' science fiction of the golden age.",
        "quiz": {
          "q": "How many laws of robotics does Asimov's I, Robot famously set out?",
          "options": [
            "Three",
            "Two",
            "Ten"
          ],
          "a": 0
        }
      },
      {
        "title": "Ursula K. Le Guin — The Left Hand of Darkness",
        "body": "A human envoy spends a winter crossing an ice world whose people have no fixed sex. It is among the warmest and most intelligent novels science fiction has produced.",
        "quiz": {
          "q": "What is the central difference of the people in The Left Hand of Darkness?",
          "options": [
            "They have no fixed sex",
            "They read minds",
            "They live forever"
          ],
          "a": 0
        }
      },
      {
        "title": "Frank Herbert — Dune",
        "body": "Politics, religion, ecology and empire collide on the desert planet Arrakis. Read it for world-building at its most complete; the trade in spice is the oil of its future.",
        "quiz": {
          "q": "On which planet is Dune set?",
          "options": [
            "Arrakis",
            "Tatooine",
            "Solaris"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "strategy",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Strategy",
    "blurb": "Five books that shape how leaders, generals and founders think about winning — and about what winning costs.",
    "lessons": [
      {
        "title": "Sun Tzu — The Art of War",
        "body": "Thirteen short chapters of maxims on deception, position and winning without fighting. The best advice is still the first: know yourself and know your enemy.",
        "quiz": {
          "q": "Which maxim comes from The Art of War?",
          "options": [
            "Know yourself and know your enemy",
            "Fortune favours the bold",
            "Divide and conquer"
          ],
          "a": 0
        }
      },
      {
        "title": "Clausewitz — On War (selected chapters)",
        "body": "Clausewitz sees war as politics by other means, full of friction and fog. You need not read it all: the chapters on the nature of war, friction and the centre of gravity reward the persistence.",
        "quiz": {
          "q": "How does Clausewitz describe war?",
          "options": [
            "A continuation of politics by other means",
            "A science of perfect calculation",
            "A knightly game"
          ],
          "a": 0
        }
      },
      {
        "title": "Machiavelli — The Prince",
        "body": "A short handbook on getting and keeping power, written to win the favour of a Medici ruler. The 'Machiavellian' is not the point: it is a job description for a Renaissance prince.",
        "quiz": {
          "q": "Who wrote The Prince?",
          "options": [
            "Machiavelli",
            "Clausewitz",
            "Sun Tzu"
          ],
          "a": 0
        }
      },
      {
        "title": "Michael Porter — Competitive Strategy",
        "body": "Porter's five forces — rivalry, entrants, substitutes, buyer power and supplier power — remain the standard template for analysing an industry. Start with chapter 1 rather than cover to cover.",
        "quiz": {
          "q": "How many forces are in Porter's five forces model?",
          "options": [
            "Five",
            "Three",
            "Seven"
          ],
          "a": 0
        }
      },
      {
        "title": "Richard Rumelt — Good Strategy Bad Strategy",
        "body": "Rumelt's kernel: diagnosis, guiding policy, coherent action. He dislikes 'fluffy' strategy with big goals and no answers, which is why the book is still quoted in boardrooms.",
        "quiz": {
          "q": "What are the three parts of Rumelt's strategy kernel?",
          "options": [
            "Diagnosis, guiding policy, coherent action",
            "Vision, mission, values",
            "Goals, targets, budgets"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "physics",
    "strand": "reading-roadmaps",
    "title": "Reading roadmap: Physics",
    "blurb": "Five books that carry you from Newton to quantum gravity without a lecture hall.",
    "lessons": [
      {
        "title": "Feynman — Six Easy Pieces (or The Feynman Lectures, Vol. I)",
        "body": "Feynman's lectures on atoms, energy, gravity and quantum behaviour are the friendliest on-ramp to physics. Start with 'Atoms in Motion' and read it with a pencil.",
        "quiz": {
          "q": "Which chapter opens Six Easy Pieces?",
          "options": [
            "Atoms in Motion",
            "The Theory of Relativity",
            "Quantum Chaos"
          ],
          "a": 0
        }
      },
      {
        "title": "Einstein — Relativity: The Special and the General Theory",
        "body": "Einstein's own popular exposition of relativity is short and geometric: read it if you want to see what the theory actually says rather than the quotes. It is the rare case of the theory's author explaining it plainly.",
        "quiz": {
          "q": "Who wrote the popular book Relativity: The Special and the General Theory?",
          "options": [
            "Einstein",
            "Newton",
            "Hawking"
          ],
          "a": 0
        }
      },
      {
        "title": "Hawking — A Brief History of Time",
        "body": "A tour from the Big Bang and black holes to the search for a theory of everything. It is a product of its time, but it is still one of the best-selling science books ever written.",
        "quiz": {
          "q": "Which Stephen Hawking book is this roadmap's third stop?",
          "options": [
            "A Brief History of Time",
            "The Fabric of the Cosmos",
            "The First Three Minutes"
          ],
          "a": 0
        }
      },
      {
        "title": "Steven Weinberg — The First Three Minutes",
        "body": "A physicist describes the first three minutes after the Big Bang with a historian's care. The first two chapters are the clearest short summary of cosmology you will find.",
        "quiz": {
          "q": "What does The First Three Minutes describe?",
          "options": [
            "The early universe after the Big Bang",
            "The first three minutes of a chemical reaction",
            "Newton's first three laws"
          ],
          "a": 0
        }
      },
      {
        "title": "Brian Greene — The Elegant Universe",
        "body": "String theory, extra dimensions and the dream of unifying quantum mechanics with gravity, told through vivid analogies. Useful as a map of the frontier, even if the frontier has moved.",
        "quiz": {
          "q": "Which theory does The Elegant Universe explain?",
          "options": [
            "String theory",
            "The germ theory of disease",
            "Plate tectonics"
          ],
          "a": 0
        }
      }
    ]
  }
];
});
