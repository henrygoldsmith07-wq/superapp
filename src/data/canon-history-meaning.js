/*
 * Henry's Learning Canon — strand: History and meaning
 * 10 courses (geopolitics, military history, economic history, world history,
 * literature and tragedy, philosophy, stoicism, existentialism, epistemology,
 * history of civilisations), 3-5 lessons each, one quiz question per lesson.
 * Pure data: pushes the course objects into window.CANON.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.CANON = root.CANON || [];
    root.CANON.push.apply(root.CANON, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STRAND = 'history-meaning';

  return [
    {
      id: 'geopolitics',
      strand: STRAND,
      title: 'Geopolitics: The Map and the Game',
      blurb: 'Why states behave the way their geography and neighbours allow — from sea lanes to buffer zones.',
      lessons: [
        {
          title: 'Heartland, rimland and the maps strategists drew',
          body: 'In 1904 Halford Mackinder argued that the interior of Eurasia was the pivot on which world power turned. In the 1940s Nicholas Spykman answered that the coastal rim of Europe and East Asia mattered more, and his rimland idea shaped the American policy of containment.',
          quiz: {
            q: 'Who argued that the coastal rim of Eurasia mattered more than its interior?',
            options: ['Halford Mackinder', 'Nicholas Spykman', 'Alfred Thayer Mahan'],
            a: 1
          }
        },
        {
          title: 'Mahan and the sea lanes',
          body: 'Alfred Thayer Mahan’s 1890 study of sea power argued that navies, merchant fleets and overseas bases had made Britain great. The book pushed the United States and Germany toward naval expansion before 1914, and chokepoints such as Gibraltar, Suez and Malacca still decide who can move what.',
          quiz: {
            q: 'Which strait is a chokepoint linking the Indian Ocean to the Pacific?',
            options: ['The Strait of Malacca', 'The Bosphorus', 'The Strait of Dover'],
            a: 0
          }
        },
        {
          title: 'Buffer states and spheres of influence',
          body: 'Great powers have long preferred a weak neighbour over a strong one: Afghanistan in the nineteenth-century Great Game, Belgium in 1914, Ukraine today. A sphere of influence is an informal empire — a big state tells a small one whom it may trade with or ally with.',
          quiz: {
            q: 'What did the 19th-century “Great Game” describe?',
            options: ['Anglo-American competition over trade routes', 'Anglo-Russian rivalry over Central Asia', 'The race for African colonies'],
            a: 1
          }
        },
        {
          title: 'Nuclear weapons and the new geography',
          body: 'After 1945 missile ranges and radar replaced some of the old tyranny of distance, but geography did not stop mattering: the Cuban missile crisis of 1962 turned on the range of Soviet missiles from the Americas. Missile flight times are measured in minutes, which is why early-warning radar and Arctic routes still matter.',
          quiz: {
            q: 'Why did the 1962 Cuban missile crisis matter so much strategically?',
            options: ['Missiles based in Cuba could reach the US in minutes', 'Cuba controlled the Panama Canal', 'The USSR needed Cuban oil'],
            a: 0
          }
        }
      ]
    },
    {
      id: 'military-history',
      strand: STRAND,
      title: 'Military History: Why Battles Turn Out the Way They Do',
      blurb: 'Logistics, technology and the gap between plans and mud.',
      lessons: [
        {
          title: 'Logistics decide campaigns',
          body: 'Armies live on food, fodder, fuel and ammunition, and most failed invasions starved rather than lost a battle: Napoleon’s 1812 campaign in Russia and Operation Barbarossa in 1941 both outran their supply lines. “Amateurs talk tactics, professionals talk logistics” is the subject’s oldest cliché and its most reliable lesson.',
          quiz: {
            q: 'What does the phrase “professionals talk logistics” mean?',
            options: ['Wars are won by superior tactics', 'Supply decides what an army can do', 'Generals should plan more battles'],
            a: 1
          }
        },
        {
          title: 'The gunpowder revolution',
          body: 'Cannons helped bring down Constantinople in 1453, and by the 1500s infantry fought with pikes and matchlock muskets. The new firepower also changed fortification: low, angled trace italienne walls absorbed cannon fire better than tall medieval walls, and siege engineering became a profession.',
          quiz: {
            q: 'Which change in fortification answered the threat of cannon?',
            options: ['Taller stone walls', 'Low, angled bastioned walls', 'Deep moats only'],
            a: 1
          }
        },
        {
          title: 'Industrial war, 1914–1918',
          body: 'Railways let millions of men reach the front in days, while machine guns and massed artillery made movement across open ground lethal. The result was the trench stalemate of the Western Front — a war of attrition fought with industrial production and whole societies mobilised behind it.',
          quiz: {
            q: 'What made the Western Front a stalemate?',
            options: ['A shortage of soldiers', 'Machine guns and artillery favoured defenders', 'Both sides ran out of transport'],
            a: 1
          }
        },
        {
          title: 'Air power and the nuclear age',
          body: 'Air theorists such as Giulio Douhet and Billy Mitchell claimed bombers could break an enemy’s will by striking its cities. The firebombings and the atomic bombs on Hiroshima and Nagasaki in August 1945 tested that claim, and after 1949 mutual assured destruction made all-out war between nuclear states close to unthinkable.',
          quiz: {
            q: 'What does “mutual assured destruction” describe?',
            options: ['A doctrine where a nuclear attack means both sides are destroyed', 'A treaty banning all nuclear tests', 'A plan to destroy enemy industry only'],
            a: 0
          }
        },
        {
          title: 'Asymmetric war and insurgents',
          body: 'Weaker forces rarely seek a pitched battle: Spanish guerrillas bled Napoleon’s armies after 1808, and Algerian, Vietnamese and Afghan fighters later defeated or wore down far better-armed opponents. Insurgencies win by making the cost of staying high, so counter-insurgency is as much political as military.',
          quiz: {
            q: 'How do insurgents usually fight stronger armies?',
            options: ['By seeking one decisive battle', 'By making the occupation too costly to sustain', 'By building large navies'],
            a: 1
          }
        }
      ]
    },
    {
      id: 'economic-history',
      strand: STRAND,
      title: 'Economic History: How We Got Rich',
      blurb: 'From the Malthusian trap to the Great Divergence — why the last two centuries are the exception.',
      lessons: [
        {
          title: 'The Malthusian trap',
          body: 'Thomas Malthus argued in 1798 that population grows faster than food, so any rise in income would be eaten up by more children until living standards fell back to subsistence. For most of recorded history he was roughly right: income per person barely changed for centuries before 1800.',
          quiz: {
            q: 'What was the “Malthusian trap”?',
            options: ['Income gains got absorbed by population growth', 'Governments stopped printing money', 'Factories could not find workers'],
            a: 0
          }
        },
        {
          title: 'Institutions and the Great Divergence',
          body: 'Around 1800 north-western Europe pulled ahead of Asia in income — the “Great Divergence”. Historians such as Daron Acemoglu, Simon Johnson and James Robinson stress institutions that spread power and protected property, while coal, high wages and empire also helped Britain industrialise first.',
          quiz: {
            q: 'What does the “Great Divergence” refer to?',
            options: ['The split between Catholic and Protestant Europe', 'The gap in incomes that opened between north-west Europe and Asia after 1800', 'The falling price of coal'],
            a: 1
          }
        },
        {
          title: 'Money, silver and the gold standard',
          body: 'Silver from Potosí in Bolivia financed the Spanish empire and flooded Europe in the sixteenth century, helping trigger a long price rise. Much later the gold standard linked currencies from the 1870s, and the Bretton Woods system of 1944 pegged the dollar to gold until 1971.',
          quiz: {
            q: 'What fixed the value of the US dollar under the Bretton Woods system?',
            options: ['Gold at $35 an ounce', 'Silver at $5 an ounce', 'A basket of European currencies'],
            a: 0
          }
        },
        {
          title: 'Crashes: 1929 and 2008',
          body: 'The Wall Street crash of 1929 turned a credit boom and a banking panic into the Great Depression, and John Maynard Keynes argued governments had to spend when households would not. In 2008 a housing bust and a run on shadow banking led to the biggest bailout since the 1930s, reviving old debates about the lender of last resort.',
          quiz: {
            q: 'What did Keynes argue that governments should do in a depression?',
            options: ['Cut spending to balance budgets', 'Spend to support demand', 'Return to the gold standard'],
            a: 1
          }
        }
      ]
    },
    {
      id: 'world-history',
      strand: STRAND,
      title: 'World History: Connections That Shaped the Globe',
      blurb: 'The 7,000 miles that linked Rome to Xi’an — and the 1492 landing that rewired everything.',
      lessons: [
        {
          title: 'The Silk Roads',
          body: 'The Silk Roads were less one road than a web of caravan and sea routes linking China, Central Asia, Persia and the Mediterranean. Silk is famous, but ideas and religions travelled too — Buddhism moved east along them, and the Black Death reached Crimea from Central Asia in 1347 and then Europe.',
          quiz: {
            q: 'Which religion travelled eastward along the Silk Roads?',
            options: ['Buddhism', 'Christianity', 'Judaism'],
            a: 0
          }
        },
        {
          title: 'The Columbian exchange',
          body: 'After Columbus reached the Americas in 1492, crops, animals, people and diseases crossed the Atlantic in both directions. Smallpox killed a huge share of Native Americans, while maize, potatoes and tomatoes reached Europe, Africa and Asia and reshaped their diets and populations.',
          quiz: {
            q: 'What was the “Columbian exchange”?',
            options: ['A treaty dividing the New World between Spain and Portugal', 'The transfer of crops, animals, people and diseases between the hemispheres', 'The first European voyage around Africa'],
            a: 1
          }
        },
        {
          title: 'Empires and the Atlantic slave trade',
          body: 'From the sixteenth to the nineteenth century some 12 million Africans were forced across the Atlantic in ships, about 10.7 million reaching the Americas alive. The trade tied together European industry, African brokers and American plantations, and its profits helped finance port cities from Liverpool to Rio.',
          quiz: {
            q: 'Which statement about the Atlantic slave trade is accurate?',
            options: ['It ended in the 1600s', 'About 12 million Africans were shipped, mostly in the 18th–19th centuries', 'It only involved ships from West Africa'],
            a: 1
          }
        },
        {
          title: 'The twentieth century as a global story',
          body: 'Two world wars and a Cold War were fought across continents, and after 1945 the European empires were dismantled: India and Pakistan became independent in 1947, and seventeen African states did so in 1960. Trade, migration and communication since then have made the world more entangled than ever.',
          quiz: {
            q: 'In which year did most French African colonies become independent?',
            options: ['1945', '1960', '1975'],
            a: 1
          }
        }
      ]
    },
    {
      id: 'literature-and-tragedy',
      strand: STRAND,
      title: 'Literature and Tragedy: What the Great Stories Know',
      blurb: 'Why the oldest form of drama still explains how people fail — and what a novel can make you feel for a stranger.',
      lessons: [
        {
          title: 'Aristotle and the shape of tragedy',
          body: 'Aristotle’s Poetics calls tragedy the imitation of a serious action, and puts plot ahead of character, language and spectacle. He describes a fall caused by hamartia — a mistake or misjudgement rather than simple wickedness — and a catharsis of pity and fear in the audience.',
          quiz: {
            q: 'According to Aristotle, what did he consider the most important part of a tragedy?',
            options: ['The plot', 'The spectacle', 'The hero’s goodness'],
            a: 0
          }
        },
        {
          title: 'Shakespeare’s tragedies',
          body: 'Hamlet, Macbeth and King Lear turn the fall into an inner drama: hesitation, ambition and blindness to those close to you. The plays ask whether the fault is in the stars or in character, and consistently show a person choosing the act that undoes them.',
          quiz: {
            q: 'Whose ambition drives the murder of King Duncan in Macbeth?',
            options: ['Macbeth and Lady Macbeth', 'Banquo and Macduff', 'Duncan’s sons'],
            a: 0
          }
        },
        {
          title: 'The modern tragic sense',
          body: 'Willy Loman in Death of a Salesman is a tragedy without a king: a mediocre man ruined by his own belief in a dream. Arthur Miller argued that ordinary people can carry the tragic weight, and the play opened on Broadway in 1949.',
          quiz: {
            q: 'Who wrote Death of a Salesman (1949)?',
            options: ['Tennessee Williams', 'Arthur Miller', 'Eugene O’Neill'],
            a: 1
          }
        },
        {
          title: 'The novel and the moral imagination',
          body: 'Novels such as Austen’s Pride and Prejudice, Eliot’s Middlemarch and Tolstoy’s Anna Karenina let a reader live inside minds they might dismiss in life. George Orwell, in essays like “Why I Write”, argued that the best prose is a political act against cruelty and lies.',
          quiz: {
            q: 'Which pair of novels centre on a woman choosing whom to marry while exposing social hypocrisy?',
            options: ['Pride and Prejudice and Anna Karenina', 'Moby-Dick and Ulysses', 'Frankenstein and Dracula'],
            a: 0
          }
        }
      ]
    },
    {
      id: 'philosophy',
      strand: STRAND,
      title: 'Philosophy: The Art of Asking Better Questions',
      blurb: 'Socrates to Kant — how some of the hardest questions were first put clearly.',
      lessons: [
        {
          title: 'Socrates and the examined life',
          body: 'Socrates wrote nothing and questioned everyone, using the elenchus: a string of questions that exposed contradictions in a confident answer. In Plato’s Apology he says the unexamined life is not worth living, which is why he preferred death to keeping quiet.',
          quiz: {
            q: 'What did Socrates refuse to give up, according to Plato’s Apology?',
            options: ['His property', 'Questioning his fellow citizens', 'His travel'],
            a: 1
          }
        },
        {
          title: 'Descartes and the search for certainty',
          body: 'Descartes doubted everything he could — the senses, mathematics, even the existence of an external world — to see what survived. In the Discourse on Method (1637) one thing did: “I think, therefore I am” (cogito ergo sum), and from there he tried to rebuild knowledge on secure foundations.',
          quiz: {
            q: 'What does Descartes’ “cogito” mean?',
            options: ['I think, therefore I am', 'Knowledge is power', 'To be is to be perceived'],
            a: 0
          }
        },
        {
          title: 'Hume and the limits of reason',
          body: 'David Hume argued in his Enquiry Concerning Human Understanding (1748) that our idea of cause is really a habit: we see A followed by B so often we expect B next. He also warned that no set of “is” statements can by itself justify an “ought” without an extra premise.',
          quiz: {
            q: 'For Hume, what is our idea of causation based on?',
            options: ['A rational deduction from first principles', 'Custom or habit from repeated experience', 'God’s ordering of the world'],
            a: 1
          }
        },
        {
          title: 'Kant’s Copernican revolution',
          body: 'Kant argued in the Critique of Pure Reason (1781) that the mind does not just mirror the world but shapes what we can know through its own categories — space, time and cause. His categorical imperative tells us to act only on maxims we could will as universal laws.',
          quiz: {
            q: 'What is Kant’s categorical imperative?',
            options: ['Pursue the greatest happiness of the greatest number', 'Act only on principles you could will as universal laws', 'Obey the sovereign in all things'],
            a: 1
          }
        }
      ]
    },
    {
      id: 'stoicism',
      strand: STRAND,
      title: 'Stoicism: What You Can Control',
      blurb: 'The Greek and Roman school that asked what is up to us — and what is not.',
      lessons: [
        {
          title: 'The Stoa and its founders',
          body: 'Zeno of Citium founded the school around 300 BCE in the Painted Porch — stoa in Greek — of Athens. Its Roman heirs were Seneca the Younger, the freed slave Epictetus and the emperor Marcus Aurelius, whose private notebook is the Meditations.',
          quiz: {
            q: 'Where does the name Stoicism come from?',
            options: ['The Greek word for wisdom', 'A painted porch (stoa) in Athens', 'The founder’s family name'],
            a: 1
          }
        },
        {
          title: 'The dichotomy of control',
          body: 'Epictetus opens his handbook with the claim that some things are in our power — judgement, desire, action — and others are not: body, reputation, other people. What disturbs us is not events but our opinions about them, so the work is to notice which bucket a worry belongs to.',
          quiz: {
            q: 'According to Epictetus, what is up to us?',
            options: ['Our judgements and choices', 'Our health and reputation', 'Other people’s opinions'],
            a: 0
          }
        },
        {
          title: 'Living according to nature',
          body: 'The Stoics held that virtue is the only true good and that vices and external losses are not evils in themselves. They also saw all human beings as members of one community — Marcus Aurelius calls himself a citizen of the world — bound by a shared reason (logos).',
          quiz: {
            q: 'Which did the Stoics regard as the only true good?',
            options: ['Wealth and health', 'Virtue', 'Pleasure'],
            a: 1
          }
        },
        {
          title: 'Stoicism in practice',
          body: 'Roman Stoics practised premeditatio malorum — rehearsing what could go wrong so it would not surprise them — and kept notes to themselves, as Marcus’s Meditations show. Modern Stoicism has revived these exercises, while critics warn that the philosophy can excuse passivity or misuse “control” as a slogan.',
          quiz: {
            q: 'What was the Stoic exercise called premeditatio malorum?',
            options: ['Deliberately imagining future misfortunes', 'Meditating on a single object', 'Debating in the marketplace'],
            a: 0
          }
        }
      ]
    },
    {
      id: 'existentialism',
      strand: STRAND,
      title: 'Existentialism: Freedom and Meaning After the Fall',
      blurb: 'Kierkegaard, Nietzsche, Sartre and Camus on life without a script.',
      lessons: [
        {
          title: 'Kierkegaard and the leap',
          body: 'Søren Kierkegaard, writing as the pseudonymous Johannes de Silentio in Fear and Trembling (1843), set Abraham’s near-sacrifice of Isaac against ethical rules. He argued that truth is subjectivity — what matters is how a person commits, not just what they can prove.',
          quiz: {
            q: 'Which biblical figure is at the centre of Kierkegaard’s Fear and Trembling?',
            options: ['Job', 'Abraham', 'Moses'],
            a: 1
          }
        },
        {
          title: 'Nietzsche and the death of God',
          body: 'Nietzsche did not celebrate the death of God; he recorded it in The Gay Science (1882) as the collapse of the foundation for old values. He asked what comes next: nihilism on one side, and on the other the will to create new values, which he named the will to power.',
          quiz: {
            q: 'In which book did Nietzsche announce that “God is dead”?',
            options: ['Thus Spoke Zarathustra', 'The Gay Science', 'Beyond Good and Evil'],
            a: 1
          }
        },
        {
          title: 'Sartre: existence precedes essence',
          body: 'Jean-Paul Sartre argued that for human beings existence comes first: there is no fixed essence or blueprint, so we are “condemned to be free”. In Being and Nothingness (1943) he called pretending we had no choice “bad faith” — the waiter who acts as if his role were his whole self.',
          quiz: {
            q: 'What does Sartre’s phrase “existence precedes essence” mean?',
            options: ['We are free to define ourselves by choosing', 'Our nature is fixed at birth', 'Only things exist, not people'],
            a: 0
          }
        },
        {
          title: 'Camus and the absurd',
          body: 'Albert Camus called the collision between our hunger for meaning and an indifferent universe “the absurd”. In The Myth of Sisyphus (1942) he ends by saying we must imagine Sisyphus happy, because the struggle itself can be enough; he rejected both suicide and easy faith.',
          quiz: {
            q: 'How does Camus’ The Myth of Sisyphus end?',
            options: ['Sisyphus escapes the mountain', 'One must imagine Sisyphus happy', 'Sisyphus gives up'],
            a: 1
          }
        }
      ]
    },
    {
      id: 'epistemology',
      strand: STRAND,
      title: 'Epistemology: What It Means to Know',
      blurb: 'Justified true belief, a two-page counterexample, and why the sun will rise tomorrow.',
      lessons: [
        {
          title: 'Plato and justified true belief',
          body: 'In Plato’s Theaetetus, knowledge is explored as true belief plus an account — what philosophers came to call justified true belief. For centuries JTB was the standard answer to “what is knowledge?”',
          quiz: {
            q: 'What does the abbreviation JTB stand for in epistemology?',
            options: ['Justified true belief', 'Judgement, truth, being', 'Justified theoretical basis'],
            a: 0
          }
        },
        {
          title: 'Gettier’s 1963 counterexamples',
          body: 'In a two-page paper in Analysis in 1963, Edmund Gettier gave cases where a person has a justified true belief that is right only by luck. The Gettier problem showed JTB was not sufficient and set off decades of work on a “fourth condition”.',
          quiz: {
            q: 'What did the Gettier cases show?',
            options: ['Justified true belief is not sufficient for knowledge', 'All beliefs are unjustified', 'Knowledge requires no truth'],
            a: 0
          }
        },
        {
          title: 'Empiricism and rationalism',
          body: 'John Locke compared the mind at birth to a blank slate written on by experience, while Leibniz argued that some truths must be innate. Kant later tried to reconcile the two: experience supplies content, while the mind supplies its forms.',
          quiz: {
            q: 'Which philosopher described the mind at birth as a blank slate (tabula rasa)?',
            options: ['John Locke', 'René Descartes', 'Gottfried Leibniz'],
            a: 0
          }
        },
        {
          title: 'Induction and justification',
          body: 'Hume pointed out that no number of observed sunrises logically guarantees the next, the “problem of induction”. Modern epistemologists ask what justifies belief at all — foundations, coherence with other beliefs, or reliable processes that produce it (reliabilism).',
          quiz: {
            q: 'What is the “problem of induction”?',
            options: ['Past observations do not deductively guarantee the future', 'Induction is always irrational', 'Science cannot use experiments'],
            a: 0
          }
        }
      ]
    },
    {
      id: 'history-of-civilisations',
      strand: STRAND,
      title: 'Civilisations: From Sumer to the Present',
      blurb: 'Cities, writing, collapse and the making of the modern world-system.',
      lessons: [
        {
          title: 'The first cities',
          body: 'By about 3500 BCE Uruk in southern Mesopotamia held tens of thousands of people, fed by irrigated fields and organised through writing, which began around 3200 BCE. Hammurabi’s Code, carved around 1750 BCE, is one of the oldest surviving law collections — lex talionis, “an eye for an eye”.',
          quiz: {
            q: 'Which ancient city is usually called one of the first true cities?',
            options: ['Uruk', 'Rome', 'Athens'],
            a: 0
          }
        },
        {
          title: 'Classical worlds',
          body: 'Around the start of the Common Era, the Han empire in China, the Gupta empire in India and Rome in the Mediterranean each governed tens of millions through roads, taxes and shared ideals. They also traded with each other: Roman coin has been dug up in southern India and Chinese silk reached the Mediterranean.',
          quiz: {
            q: 'Which Indian empire ruled during the classical period (c. 320–550 CE)?',
            options: ['The Mughal empire', 'The Gupta empire', 'The Maurya empire'],
            a: 1
          }
        },
        {
          title: 'Collapse and adaptation',
          body: 'The Bronze Age collapse around 1200 BCE broke a whole network of palaces and trade routes, and in the fifth century CE Rome’s western empire dissolved while the eastern half lasted another thousand years. Jared Diamond’s Collapse (2005) argued that environmental stress can ruin societies — a thesis historians have since contested.',
          quiz: {
            q: 'What does the “Bronze Age collapse” refer to?',
            options: ['The end of the Roman empire', 'A wave of destruction across the eastern Mediterranean around 1200 BCE', 'The fall of Babylon'],
            a: 1
          }
        },
        {
          title: 'The modern world-system',
          body: 'Immanuel Wallerstein described the modern world as a system divided into a core, a periphery and a semi-periphery, bound by unequal trade. Industrial cities then pulled the core ahead, and since the late twentieth century globalisation has let some peripheries grow fast while others stayed behind — a debate still open.',
          quiz: {
            q: 'Who described the modern world as a core–periphery system?',
            options: ['Immanuel Wallerstein', 'Arnold Toynbee', 'Fernand Braudel'],
            a: 0
          }
        }
      ]
    }
  ];
});
