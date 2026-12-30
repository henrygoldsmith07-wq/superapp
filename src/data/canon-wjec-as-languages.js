/*
 * Dayward learning canon — strand: WJEC AS and languages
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
    "id": "as-mathematics",
    "strand": "wjec-as-languages",
    "title": "WJEC AS Mathematics",
    "blurb": "Pure maths and statistics for the first year of the WJEC A-level — the five ideas that carry the most marks.",
    "lessons": [
      {
        "title": "Algebra and functions",
        "body": "Complete the square to read off a quadratic vertex, and use the discriminant b² − 4ac to tell how many real roots an equation has. The factor and remainder theorems let you divide cubics and quartics without long division.",
        "quiz": {
          "q": "For x² + 6x + 5 = 0, what is the discriminant?",
          "options": [
            "16",
            "56",
            "−4"
          ],
          "a": 0
        }
      },
      {
        "title": "Coordinate geometry and circles",
        "body": "Straight lines, midpoints and perpendicular gradients, then the circle equation (x − a)² + (y − b)² = r². The tangent to a circle is perpendicular to the radius at the point of contact.",
        "quiz": {
          "q": "A circle has equation (x − 3)² + (y + 2)² = 25. What is its centre?",
          "options": [
            "(3, −2)",
            "(−3, 2)",
            "(3, 2)"
          ],
          "a": 0
        }
      },
      {
        "title": "Sequences and the binomial expansion",
        "body": "Recognise arithmetic (common difference) and geometric (common ratio) sequences, and know the nth term and sum formulas. The binomial expansion turns (a + b)^n into nCr terms; use Pascal's triangle when n is small.",
        "quiz": {
          "q": "What is the 4th term of the binomial expansion of (1 + x)^5?",
          "options": [
            "10x³",
            "5x³",
            "5x⁴"
          ],
          "a": 0
        }
      },
      {
        "title": "Differentiation and its uses",
        "body": "The derivative gives the gradient and rate of change; differentiate powers, then find stationary points by setting dy/dx = 0. The second derivative decides whether each point is a maximum or a minimum.",
        "quiz": {
          "q": "What is the gradient of y = x³ at x = 2?",
          "options": [
            "12",
            "8",
            "6"
          ],
          "a": 0
        }
      },
      {
        "title": "Statistics and probability",
        "body": "Describe data with mean, standard deviation and scatter diagrams; use the product rule for independent events. The binomial distribution B(n, p) models a count of successes in n fixed trials.",
        "quiz": {
          "q": "A fair coin is flipped 3 times. What is P(exactly 2 heads)?",
          "options": [
            "3/8",
            "1/2",
            "1/4"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "as-physics",
    "strand": "wjec-as-languages",
    "title": "WJEC AS Physics",
    "blurb": "Mechanics, waves and electricity — the AS year as five working models rather than a list of formulas.",
    "lessons": [
      {
        "title": "Kinematics and SUVAT",
        "body": "Speed, velocity, acceleration and the four SUVAT equations for constant acceleration. Draw a velocity–time graph first: the gradient is acceleration and the area is displacement.",
        "quiz": {
          "q": "A car accelerates from rest at 2 m/s² for 5 s. How far does it travel?",
          "options": [
            "25 m",
            "10 m",
            "50 m"
          ],
          "a": 0
        }
      },
      {
        "title": "Forces, Newton's laws and momentum",
        "body": "Free-body diagrams turn a problem into forces; resolve on slopes and use F = ma along each direction. Momentum is conserved in collisions, and impulse equals force × time.",
        "quiz": {
          "q": "A 2 kg trolley accelerates at 3 m/s². What net force acts on it?",
          "options": [
            "6 N",
            "1.5 N",
            "0.67 N"
          ],
          "a": 0
        }
      },
      {
        "title": "Work, energy and power",
        "body": "Work done is force × distance along the force, stored as kinetic or potential energy. Efficiency compares useful output with total input, and power is energy per second.",
        "quiz": {
          "q": "What is the kinetic energy of a 4 kg mass moving at 3 m/s?",
          "options": [
            "18 J",
            "12 J",
            "36 J"
          ],
          "a": 0
        }
      },
      {
        "title": "Waves and optics",
        "body": "Describe waves with frequency, wavelength, speed and amplitude (v = fλ), and tell transverse from longitudinal. For light, the refractive index n = sin i / sin r, and total internal reflection starts above the critical angle.",
        "quiz": {
          "q": "A wave has frequency 50 Hz and wavelength 4 m. What is its speed?",
          "options": [
            "200 m/s",
            "12.5 m/s",
            "54 m/s"
          ],
          "a": 0
        }
      },
      {
        "title": "Electricity: current, voltage and resistance",
        "body": "Current is charge per second (Q = It), voltage is energy per coulomb, and V = IR for an ohmic conductor. Combine resistors in series (add) and parallel, and read I–V graphs to identify components.",
        "quiz": {
          "q": "Two 6 Ω resistors are connected in parallel. What is the total resistance?",
          "options": [
            "3 Ω",
            "12 Ω",
            "6 Ω"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "as-chemistry",
    "strand": "wjec-as-languages",
    "title": "WJEC AS Chemistry",
    "blurb": "Atoms, bonding, energy and the first organic series — the physical and organic core of the AS year.",
    "lessons": [
      {
        "title": "Atomic structure and electron configuration",
        "body": "Atoms have protons, neutrons and electrons; isotopes differ only in neutrons. Electrons fill shells and subshells (1s, 2s, 2p…) and that configuration explains periodic trends in ionisation energy.",
        "quiz": {
          "q": "How is the electron configuration of oxygen (8 electrons) written?",
          "options": [
            "1s² 2s² 2p⁴",
            "1s² 2s² 2p⁶",
            "1s² 2s⁴ 2p²"
          ],
          "a": 0
        }
      },
      {
        "title": "Bonding and structure",
        "body": "Ionic lattices come from metal plus non-metal, covalent molecules from non-metals, and metallic bonding from positive ions in a sea of electrons. Structure decides melting point, solubility and conductivity.",
        "quiz": {
          "q": "Which type of structure does magnesium oxide form?",
          "options": [
            "Giant ionic lattice",
            "Simple molecular",
            "Metallic lattice"
          ],
          "a": 0
        }
      },
      {
        "title": "Energetics",
        "body": "Exothermic reactions release heat (ΔH negative); endothermic reactions absorb it. Hess's law lets you add enthalpy changes round a cycle, and bond-breaking minus bond-making estimates ΔH.",
        "quiz": {
          "q": "Which sign of ΔH describes an endothermic reaction?",
          "options": [
            "Positive",
            "Negative",
            "Zero"
          ],
          "a": 0
        }
      },
      {
        "title": "Kinetics and equilibria",
        "body": "Rate rises with temperature, concentration, pressure and catalysts, which lower the activation energy. Le Chatelier's principle predicts how an equilibrium shifts when conditions change.",
        "quiz": {
          "q": "What does a catalyst do to the activation energy?",
          "options": [
            "Lowers it",
            "Raises it",
            "Removes it completely"
          ],
          "a": 0
        }
      },
      {
        "title": "Organic chemistry basics",
        "body": "Homologous series share a general formula: alkanes (CnH2n+2), alkenes (CnH2n) and halogenoalkanes. Alkenes decolourise bromine water in an addition reaction; alkanes undergo substitution with halogens in UV light.",
        "quiz": {
          "q": "What is the general formula of the alkenes?",
          "options": [
            "CnH2n",
            "CnH2n+2",
            "CnH2n+1OH"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "as-biology",
    "strand": "wjec-as-languages",
    "title": "WJEC AS Biology",
    "blurb": "Cells, molecules, membranes and exchange — the AS year built around how living systems move and use matter.",
    "lessons": [
      {
        "title": "Cell structure and microscopy",
        "body": "Compare eukaryotic and prokaryotic cells, and the organelles that share the work inside them. Magnification = image size ÷ actual size, and electron microscopes resolve far more than light ones.",
        "quiz": {
          "q": "Which organelle produces ATP during aerobic respiration?",
          "options": [
            "Mitochondrion",
            "Ribosome",
            "Golgi apparatus"
          ],
          "a": 0
        }
      },
      {
        "title": "Biological molecules and enzymes",
        "body": "Carbohydrates, lipids, proteins and nucleic acids are built from repeating units joined by condensation reactions. Enzymes are biological catalysts whose active-site shape explains specificity and the effect of temperature and pH.",
        "quiz": {
          "q": "What is the monomer of a protein?",
          "options": [
            "Amino acid",
            "Glucose",
            "Fatty acid"
          ],
          "a": 0
        }
      },
      {
        "title": "Membranes and transport",
        "body": "The fluid mosaic model has a phospholipid bilayer with proteins and cholesterol embedded. Diffusion, osmosis and active transport move substances across it; osmosis moves water towards the higher solute concentration.",
        "quiz": {
          "q": "Which transport process requires ATP?",
          "options": [
            "Active transport",
            "Simple diffusion",
            "Osmosis"
          ],
          "a": 0
        }
      },
      {
        "title": "Cell division and DNA",
        "body": "Mitosis makes two genetically identical cells for growth and repair; meiosis halves the chromosome number for gametes. DNA replication is semi-conservative and the genetic code is read in base triplets (codons).",
        "quiz": {
          "q": "Which base pairs with guanine in DNA?",
          "options": [
            "Cytosine",
            "Adenine",
            "Thymine"
          ],
          "a": 0
        }
      },
      {
        "title": "Exchange surfaces and transport",
        "body": "Large, thin, well-vascularised surfaces speed up exchange — alveoli, villi and gills. Fick's law (surface area × difference ÷ thickness) explains the design, and the heart pumps blood round the double circulation.",
        "quiz": {
          "q": "Which feature is NOT part of Fick's law for diffusion?",
          "options": [
            "Blood colour",
            "Surface area",
            "Thickness of the surface"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "french-maintenance",
    "strand": "wjec-as-languages",
    "title": "French maintenance (AS–A level)",
    "blurb": "Keeping French alive between lessons: ten minutes a day of speaking, listening, vocabulary and exam-shaped writing.",
    "lessons": [
      {
        "title": "A daily 10-minute speaking habit",
        "body": "Speak aloud every day, even if only to yourself: describe your morning, your plan, one thing you noticed. Record 30 seconds and replay it once to hear the sounds you missed — fluency grows from repetition, not grammar drills alone.",
        "quiz": {
          "q": "What is the suggested daily speaking slot?",
          "options": [
            "10 minutes speaking aloud every day",
            "Two hours once a week",
            "Only right before exams"
          ],
          "a": 0
        }
      },
      {
        "title": "Tenses you keep forgetting",
        "body": "The présent describes what is happening and what is generally true; the passé composé uses avoir or être plus a past participle for completed actions. The imparfait sets the scene and describes past habits, while the futur simple (je ferai) handles the future in writing.",
        "quiz": {
          "q": "Which tense is used for a completed past action?",
          "options": [
            "Passé composé",
            "Imparfait",
            "Présent"
          ],
          "a": 0
        }
      },
      {
        "title": "Listening practice",
        "body": "Follow a short French news bulletin (RFI's Journal en français facile) four or five times a week and note five unknown words. Listen once just for the topic, then again for detail — natural-speed radio trains your ear faster than slow recordings.",
        "quiz": {
          "q": "What should you do on the first pass of a news bulletin?",
          "options": [
            "Listen for the topic",
            "Translate every word",
            "Read the transcript first"
          ],
          "a": 0
        }
      },
      {
        "title": "Vocabulary that sticks",
        "body": "Learn the 1,000 most frequent French words before rarer ones — they cover the vast majority of everyday texts. Group new words by topic (school, food, travel) and recycle each one in a sentence instead of flashcards alone.",
        "quiz": {
          "q": "Which words give the best return first?",
          "options": [
            "The most frequent words",
            "The longest words",
            "Words that look like English"
          ],
          "a": 0
        }
      },
      {
        "title": "Writing and exam-style tasks",
        "body": "For the essay, use a three-part shape: point, evidence or example, then a short conclusion. Vary sentence openers (D'abord, Ensuite, Pourtant) and leave time to re-read for agreements.",
        "quiz": {
          "q": "Which opener signals a contrast in a French essay?",
          "options": [
            "Pourtant",
            "D'abord",
            "Ensuite"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "welsh-maintenance",
    "strand": "wjec-as-languages",
    "title": "Welsh maintenance (AS–A level)",
    "blurb": "A daily Welsh habit: speaking frames, soft mutation, listening to Radio Cymru and exam-shaped writing.",
    "lessons": [
      {
        "title": "A daily 10-minute habit",
        "body": "Speak Welsh for ten minutes a day: describe your day, read a short paragraph aloud, or answer three prompts in full sentences. Little and often beats one long session, and speaking aloud is what examiners hear.",
        "quiz": {
          "q": "Which habit keeps Welsh alive best?",
          "options": [
            "10 minutes every day",
            "3 hours once a month",
            "Only reading in silence"
          ],
          "a": 0
        }
      },
      {
        "title": "The sentence patterns behind everything",
        "body": "Learn the core frames: Dw i'n … (I am …), Mae e'n … (he/it is …) and the past Wnes i … (I did …). Welsh puts the verb first, so start every sentence with the verb chunk and fill in the rest.",
        "quiz": {
          "q": "Which sentence means 'I am learning'?",
          "options": [
            "Dw i'n dysgu",
            "Mae hi'n tyfu",
            "Wnes i ddysgu"
          ],
          "a": 0
        }
      },
      {
        "title": "Treigladau — soft mutation",
        "body": "Certain words trigger a soft mutation: c → g, p → b, t → d, d → dd, and g disappears. Learn the triggers (dy, fy, a, and feminine nouns after 'n) inside short phrases rather than as a rule list.",
        "quiz": {
          "q": "What does a soft mutation do to 't'?",
          "options": [
            "It becomes d",
            "It becomes b",
            "It becomes g"
          ],
          "a": 0
        }
      },
      {
        "title": "Listening and watching",
        "body": "Use Welsh-language audio daily: a Radio Cymru programme or an S4C clip, subtitles on for a second pass. Don't stop at every word — get the sense first, then replay for two or three new phrases.",
        "quiz": {
          "q": "What is the recommended first pass over a Welsh clip?",
          "options": [
            "Get the overall sense",
            "Look up every word",
            "Read the transcript first"
          ],
          "a": 0
        }
      },
      {
        "title": "Speaking and writing for the exam",
        "body": "Record a two-minute spoken answer on a familiar topic (school, hobbies, weekend plans) and write a short diary entry daily. Vary past, present and future in each piece — that shows grammatical range.",
        "quiz": {
          "q": "Which tenses should a strong Welsh answer use?",
          "options": [
            "Past, present and future",
            "Only the past",
            "Only the present"
          ],
          "a": 0
        }
      }
    ]
  }
];
});
