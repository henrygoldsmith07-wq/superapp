/*
 * Learning Canon — strand: Maths, science and computing.
 * Pure data, no DOM. UMD: in the browser it pushes each course into window.CANON;
 * in Node it exports the array.
 *
 * Course: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a: 0..2 } }] }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var list = root.CANON || (root.CANON = []);
    var courses = factory();
    for (var i = 0; i < courses.length; i++) list.push(courses[i]);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return [
  {
    "id": "canon-mathematics",
    "strand": "maths-science-computing",
    "title": "Mathematics",
    "blurb": "The language of structure and change — from proof to calculus.",
    "lessons": [
      {
        "title": "Proof, not just examples",
        "body": "A theorem holds because its proof derives it from axioms, not because it survived a thousand checks. A single counterexample kills a universal claim, which is why mathematicians hunt for them. Example: the conjecture that every odd number is a prime plus twice a square fails at 5777.",
        "quiz": {
          "q": "What is enough to disprove a universal mathematical claim?",
          "options": [
            "One counterexample",
            "A hundred agreeing cases",
            "A famous mathematician's doubt"
          ],
          "a": 0
        }
      },
      {
        "title": "Functions and variables",
        "body": "A function is a rule that assigns exactly one output to each input. Variables let you describe a whole family of cases at once, so f(x) = x² covers every square at the same time. Calculus studies how such rules change — slopes and accumulated areas.",
        "quiz": {
          "q": "f(x) = x² maps 3 to…",
          "options": [
            "6",
            "9",
            "8"
          ],
          "a": 1
        }
      },
      {
        "title": "Limits and change",
        "body": "A derivative is a limit: the slope of a curve between two points as the gap shrinks to zero. The integral adds infinitely many thin slices to measure area or accumulated change. The fundamental theorem of calculus shows these two processes are inverses.",
        "quiz": {
          "q": "The fundamental theorem of calculus links…",
          "options": [
            "derivatives and integrals",
            "primes and squares",
            "matrices and vectors"
          ],
          "a": 0
        }
      },
      {
        "title": "Symmetry and group theory",
        "body": "A group is a collection of transformations that can be combined and undone — like rotations of a square. Group theory classifies the symmetry behind physics, molecules and codes. It shows how much structure a problem hides.",
        "quiz": {
          "q": "What is a group?",
          "options": [
            "a set of symmetries closed under composition",
            "a random collection of numbers",
            "a single equation"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "canon-statistics",
    "strand": "maths-science-computing",
    "title": "Statistics",
    "blurb": "Making sense of data — inference, uncertainty and the sample.",
    "lessons": [
      {
        "title": "Sampling and bias",
        "body": "Statistics describes a population from a sample, so the sample must resemble the population. Convenience samples — people who answer a poll — under-represent those who ignore it. The 1936 Literary Digest poll predicted the wrong US president from 2.4 million biased responses.",
        "quiz": {
          "q": "The 1936 Literary Digest poll erred mainly because…",
          "options": [
            "its sample was biased toward wealthier readers",
            "it was too small",
            "it was counted in the wrong language"
          ],
          "a": 0
        }
      },
      {
        "title": "Averages and spread",
        "body": "The mean, median and mode answer different questions, and a few outliers can drag the mean far from the typical value. Spread measures — range, variance and standard deviation — say how much the data disagree with each other. A mean without spread hides half the story.",
        "quiz": {
          "q": "Which statistic is most affected by extreme outliers?",
          "options": [
            "the median",
            "the mean",
            "the mode"
          ],
          "a": 1
        }
      },
      {
        "title": "Correlation is not causation",
        "body": "Two variables can move together because a third factor drives both, or by chance. Confounders — ice-cream sales and drowning, both driven by summer — mimic a real link. Correlation is a clue worth testing with an experiment.",
        "quiz": {
          "q": "Ice-cream sales and drowning both rise in summer. The confounder is…",
          "options": [
            "the temperature",
            "the number of swimmers only",
            "sales tax"
          ],
          "a": 0
        }
      },
      {
        "title": "p-values and evidence",
        "body": "A p-value is the chance of data this extreme if the null hypothesis is true — not the chance that the hypothesis is true. Run many tests and some will cross the 0.05 line by luck, which is why replication matters. An effect needs a size, an interval and a reason.",
        "quiz": {
          "q": "A p-value of 0.03 means…",
          "options": [
            "the null is definitely false",
            "such data would be unlikely if the null were true",
            "a 3% chance the effect is real"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "canon-probability",
    "strand": "maths-science-computing",
    "title": "Probability",
    "blurb": "From coin flips to Bayes — the rules of uncertainty.",
    "lessons": [
      {
        "title": "Counting and the sample space",
        "body": "Probability starts by listing every outcome a random process can produce. A fair die has six equally likely outcomes, so each has probability 1/6. The law of large numbers says the long-run frequency approaches the theoretical probability.",
        "quiz": {
          "q": "With a fair six-sided die, the probability of rolling a 4 is…",
          "options": [
            "1/6",
            "1/4",
            "1/2"
          ],
          "a": 0
        }
      },
      {
        "title": "Independent events and the product rule",
        "body": "Two events are independent if learning one tells you nothing about the other. For independent events, P(A and B) = P(A) × P(B). The chance of two heads in a row is 1/2 × 1/2 = 1/4.",
        "quiz": {
          "q": "Two fair coins: chance of heads on both?",
          "options": [
            "1/4",
            "1/2",
            "1/3"
          ],
          "a": 0
        }
      },
      {
        "title": "Conditional probability and Bayes' theorem",
        "body": "Conditional probability asks how likely A is given that B happened. Bayes' theorem flips it around: P(A|B) = P(B|A)P(A)/P(B). It quietly updates a belief with evidence — and explains why a cheap test for a rare disease is often wrong when positive.",
        "quiz": {
          "q": "Bayes' theorem relates P(A|B) to…",
          "options": [
            "P(B|A)",
            "P(A) + P(B)",
            "1/2"
          ],
          "a": 0
        }
      },
      {
        "title": "The gambler's fallacy and expected value",
        "body": "Each coin flip is independent, so a run of heads does not make tails 'due'. Expected value multiplies each outcome by its probability and sums them. It is the average payoff over many trials, not a promise about the next one.",
        "quiz": {
          "q": "After five heads in a row on a fair coin, tails is…",
          "options": [
            "more likely than heads",
            "less likely than heads",
            "equally likely as ever"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "canon-physics",
    "strand": "maths-science-computing",
    "title": "Physics",
    "blurb": "Matter, forces, energy — and the laws that govern motion.",
    "lessons": [
      {
        "title": "Newton's laws",
        "body": "Newton's first law says an object keeps its velocity unless a net force acts. His second, F = ma, ties force to mass and acceleration. The third says every action has an equal and opposite reaction.",
        "quiz": {
          "q": "A net force of zero means an object…",
          "options": [
            "keeps moving at constant velocity",
            "must be at rest",
            "accelerates"
          ],
          "a": 0
        }
      },
      {
        "title": "Energy and its conservation",
        "body": "Energy is the capacity to do work, measured in joules, and in a closed system it is conserved. Kinetic and potential energy trade places — a pendulum's speed becomes height and back. Friction turns ordered motion into heat.",
        "quiz": {
          "q": "Energy is conserved in a closed system because…",
          "options": [
            "kinetic and potential energy trade places",
            "energy can be created by friction",
            "mass disappears"
          ],
          "a": 0
        }
      },
      {
        "title": "Electromagnetism",
        "body": "Electric charges create electric fields, and moving charges create magnetic fields. Maxwell's equations showed light itself is an electromagnetic wave travelling at c ≈ 300,000 km/s. Faraday's induction spins the generators behind the power grid.",
        "quiz": {
          "q": "Maxwell showed that light is…",
          "options": [
            "an electromagnetic wave",
            "a stream of particles only",
            "gravity"
          ],
          "a": 0
        }
      },
      {
        "title": "Relativity",
        "body": "Einstein's special relativity says the speed of light is the same in every inertial frame, turning time and space into one four-dimensional spacetime. General relativity reads gravity as the curvature of that spacetime by mass and energy. Its predictions — GPS corrections, gravitational waves — have been measured.",
        "quiz": {
          "q": "In general relativity, gravity is…",
          "options": [
            "a force between masses",
            "the curvature of spacetime",
            "a magnetic effect"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "canon-quantum-mechanics",
    "strand": "maths-science-computing",
    "title": "Quantum mechanics",
    "blurb": "How the very small behaves — superposition, uncertainty and entanglement.",
    "lessons": [
      {
        "title": "Wave–particle duality and the double slit",
        "body": "Electrons and photons behave as waves in one experiment and as particles in another. Fire single electrons through two slits and each lands as a dot, yet the dots build an interference pattern. That pattern rules out a simple path.",
        "quiz": {
          "q": "In the double-slit experiment, single electrons build…",
          "options": [
            "an interference pattern",
            "one bright line",
            "nothing at all"
          ],
          "a": 0
        }
      },
      {
        "title": "Superposition and measurement",
        "body": "A quantum state can be a combination of possibilities, called a superposition, with an amplitude for each outcome. Born's rule says the square of an amplitude gives the probability of that outcome when measured. Until measured, the system is equally real in all those possibilities.",
        "quiz": {
          "q": "Born's rule turns amplitudes into…",
          "options": [
            "probabilities",
            "energies",
            "speeds"
          ],
          "a": 0
        }
      },
      {
        "title": "Uncertainty and the atom",
        "body": "Heisenberg's uncertainty principle says position and momentum cannot both be known with arbitrary precision. That is why electrons in atoms are described by orbitals — probability clouds, not orbits. The uncertainty is a property of nature, not a measurement failure.",
        "quiz": {
          "q": "The uncertainty principle is…",
          "options": [
            "a limit of instruments",
            "a property of quantum states",
            "a law about temperature"
          ],
          "a": 1
        }
      },
      {
        "title": "Entanglement",
        "body": "Two entangled particles share a single quantum state, so measuring one instantly constrains the other however far apart they are. Bell's theorem showed no local hidden variable can explain the correlations, and experiments confirmed quantum theory. Yet entanglement cannot send a message faster than light.",
        "quiz": {
          "q": "Bell's theorem rules out…",
          "options": [
            "quantum mechanics",
            "local hidden variables",
            "entanglement"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "canon-computer-science",
    "strand": "maths-science-computing",
    "title": "Computer science",
    "blurb": "Algorithms, data structures and the machines that run them.",
    "lessons": [
      {
        "title": "Algorithms and complexity",
        "body": "An algorithm is a finite sequence of unambiguous steps that solves a problem. Big-O notation describes how its cost grows with input size — binary search is O(log n). Choosing the right algorithm often matters more than faster hardware.",
        "quiz": {
          "q": "Binary search on a sorted list of n items is…",
          "options": [
            "O(n)",
            "O(log n)",
            "O(n²)"
          ],
          "a": 1
        }
      },
      {
        "title": "Bits, logic and the machine",
        "body": "Everything in a computer is encoded in bits, and gates like AND, OR and NOT combine them. A Turing machine is a simple theoretical device that defines what is computable. Von Neumann's stored-program design put code and data in the same memory.",
        "quiz": {
          "q": "A Turing machine defines…",
          "options": [
            "what can be computed",
            "how fast a CPU runs",
            "the size of a hard drive"
          ],
          "a": 0
        }
      },
      {
        "title": "Data structures and trade-offs",
        "body": "Arrays give O(1) lookup, linked lists give O(1) inserts at a known point, and hash tables average O(1) lookup by key. Each structure trades memory, order and speed. Picking one is a statement about which operations matter.",
        "quiz": {
          "q": "A hash table's typical lookup cost is…",
          "options": [
            "O(1)",
            "O(n)",
            "O(n log n)"
          ],
          "a": 0
        }
      },
      {
        "title": "P vs NP",
        "body": "P is the class of problems solvable in polynomial time. NP holds problems whose answers can be checked in polynomial time, and whether P = NP is the most famous open question in computing. A fast check for a solution would not by itself give a fast way to find one.",
        "quiz": {
          "q": "NP problems are those whose solutions can be…",
          "options": [
            "checked quickly",
            "ignored",
            "always found quickly"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "canon-artificial-intelligence",
    "strand": "maths-science-computing",
    "title": "Artificial intelligence",
    "blurb": "Learning from data — from perceptrons to today's language models.",
    "lessons": [
      {
        "title": "Learning from data",
        "body": "A machine-learning model adjusts its parameters to reduce error on examples. Trained on enough data, it generalises to new inputs when it captures the pattern rather than memorising the sample. Overfitting is when it memorises.",
        "quiz": {
          "q": "Overfitting means the model…",
          "options": [
            "memorises training data and fails on new data",
            "learns too slowly",
            "has too few parameters"
          ],
          "a": 0
        }
      },
      {
        "title": "Neural networks and backpropagation",
        "body": "A neural network stacks layers of simple units, each computing a weighted sum passed through a non-linear function. Backpropagation uses the chain rule to send the error gradient back through the layers. More layers let the network learn hierarchical features.",
        "quiz": {
          "q": "Backpropagation is essentially…",
          "options": [
            "the chain rule applied layer by layer",
            "a random search",
            "a sorting algorithm"
          ],
          "a": 0
        }
      },
      {
        "title": "Language models and attention",
        "body": "A language model predicts the next token from the tokens before it. The transformer's attention mechanism lets each token weigh all the others, so context is learned in parallel. Scale — data, parameters, compute — has produced surprisingly general behaviour.",
        "quiz": {
          "q": "The transformer's attention mechanism lets tokens…",
          "options": [
            "weigh every other token",
            "skip the input",
            "only look one step back"
          ],
          "a": 0
        }
      },
      {
        "title": "Alignment and limits",
        "body": "A model optimises the objective it is given, not the goal a person had in mind — that gap is the alignment problem. Evaluation, honesty and human feedback are attempts to close it. A system's confidence is not evidence that it is right.",
        "quiz": {
          "q": "The alignment problem is about…",
          "options": [
            "making a model's objective match human intent",
            "making chips faster",
            "compressing weights"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "canon-neuroscience",
    "strand": "maths-science-computing",
    "title": "Neuroscience",
    "blurb": "How neurons, synapses and circuits build the mind.",
    "lessons": [
      {
        "title": "Neurons and action potentials",
        "body": "A neuron is a cell that integrates electrical signals and fires a spike when its membrane crosses a threshold. The action potential is an all-or-nothing reversal of voltage that travels down the axon. Myelin speeds it up by letting the spike jump between nodes.",
        "quiz": {
          "q": "An action potential is…",
          "options": [
            "an all-or-nothing electrical spike",
            "a hormone released into blood",
            "a type of glial cell"
          ],
          "a": 0
        }
      },
      {
        "title": "Synapses and neurotransmitters",
        "body": "Neurons talk across a tiny gap called the synapse, releasing chemicals that bind receptors on the next cell. Glutamate is mostly excitatory, GABA mostly inhibitory, and dopamine signals prediction error and reward. Learning changes the strength of these connections.",
        "quiz": {
          "q": "A synapse is…",
          "options": [
            "the gap where one neuron signals to the next",
            "the cell body of a neuron",
            "a type of brain scan"
          ],
          "a": 0
        }
      },
      {
        "title": "Brain areas and mapping",
        "body": "The cortex is divided into areas with different jobs: visual cortex at the back, motor cortex in a strip across the top, language areas mostly on the left. Phineas Gage's 1848 accident, and later brain imaging, linked structure to function. Most tasks, though, recruit networks rather than single spots.",
        "quiz": {
          "q": "The primary visual cortex sits…",
          "options": [
            "at the back of the brain (occipital lobe)",
            "at the tip of the tongue",
            "in the brainstem"
          ],
          "a": 0
        }
      },
      {
        "title": "Memory and sleep",
        "body": "The hippocampus is crucial for forming new declarative memories, and sleep helps consolidate them. During slow-wave sleep the brain replays the day's patterns and moves them to the cortex. That is one reason a late night costs you tomorrow's learning.",
        "quiz": {
          "q": "Which brain structure is key for forming new memories?",
          "options": [
            "the hippocampus",
            "the cerebellum",
            "the medulla"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "canon-evolutionary-biology",
    "strand": "maths-science-computing",
    "title": "Evolutionary biology",
    "blurb": "How variation and selection build complexity over deep time.",
    "lessons": [
      {
        "title": "Natural selection",
        "body": "Inherited variation, limited resources and differential survival mean some variants leave more offspring. Over generations those traits spread — selection is a statistical sieve, not a conscious force. Darwin and Wallace arrived at the idea independently in 1858.",
        "quiz": {
          "q": "Evolution by natural selection requires…",
          "options": [
            "heritable variation and different reproductive success",
            "a goal set by nature",
            "only mutation"
          ],
          "a": 0
        }
      },
      {
        "title": "Genes and inheritance",
        "body": "Genes are stretches of DNA that influence traits and are copied with occasional mutations. Mendel's pea experiments uncovered discrete alleles and the laws of segregation. The modern synthesis combined Mendelian genetics with population biology.",
        "quiz": {
          "q": "Mendel's experiments showed that alleles…",
          "options": [
            "segregate into gametes",
            "blend permanently",
            "disappear in one generation"
          ],
          "a": 0
        }
      },
      {
        "title": "Speciation",
        "body": "A species is a group of populations that can interbreed, and new species form when gene flow stops long enough for divergence. Geographic separation is a common route, and islands — like Darwin's finches — are natural laboratories. Reproductive isolation is the seal on the process.",
        "quiz": {
          "q": "Speciation is completed when populations…",
          "options": [
            "become reproductively isolated",
            "live on the same island",
            "have identical DNA"
          ],
          "a": 0
        }
      },
      {
        "title": "Deep time and common descent",
        "body": "Life's history is written in shared features and shared DNA sequences: humans and chimpanzees share about 98.8% of their DNA. Fossils, radiometric dating and molecular clocks place the last universal common ancestor around 3.5–4 billion years ago. Every living thing is a distant cousin.",
        "quiz": {
          "q": "The last universal common ancestor (LUCA) lived roughly…",
          "options": [
            "3.5–4 billion years ago",
            "5,000 years ago",
            "50 million years ago"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "canon-neuroplasticity",
    "strand": "maths-science-computing",
    "title": "Neuroplasticity",
    "blurb": "The brain rewires itself with use, practice and recovery.",
    "lessons": [
      {
        "title": "Plasticity in the adult brain",
        "body": "For decades the adult brain was thought fixed, but imaging and anatomy show it changes with experience. London taxi drivers, for example, have a larger posterior hippocampus after learning the city's streets. The change is use-dependent — practice, not potential, reshapes the map.",
        "quiz": {
          "q": "The taxi-driver study found larger…",
          "options": [
            "posterior hippocampi",
            "frontal lobes",
            "spinal cords"
          ],
          "a": 0
        }
      },
      {
        "title": "Hebbian learning",
        "body": "Hebb's rule says neurons that fire together wire together — the synapse strengthens when one cell repeatedly helps fire another. Long-term potentiation, seen in the hippocampus, is the best-studied cellular version of it. This strengthening underlies much of learning.",
        "quiz": {
          "q": "Hebb's rule is often summarised as…",
          "options": [
            "neurons that fire together wire together",
            "neurons never change",
            "learning is fixed at birth"
          ],
          "a": 0
        }
      },
      {
        "title": "Critical periods",
        "body": "Some skills are far easier to pick up in an early sensitive window — a child learns a language's sounds with little accent, an adult with more effort. Hubel and Wiesel showed that a cat's visual cortex rewires during a fixed early period. Deprivation there leaves lasting effects.",
        "quiz": {
          "q": "A critical period is…",
          "options": [
            "a window in development when a circuit is especially plastic",
            "a pause in brain growth",
            "a type of neuron"
          ],
          "a": 0
        }
      },
      {
        "title": "Practice, sleep and recovery",
        "body": "Practice does not just repeat — it drives remodelling, and sleep consolidates the change overnight. Spaced repetition beats cramming because each recall re-strengthens the memory. Exercise and rest are part of the same equation.",
        "quiz": {
          "q": "Spaced repetition beats cramming because…",
          "options": [
            "each recall re-strengthens the memory",
            "it uses more coffee",
            "it skips sleep"
          ],
          "a": 0
        }
      }
    ]
  }
];
});
