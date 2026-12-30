/*
 * Learning Canon — strand: People and society.
 * Pure data, no DOM: pushing 28 courses into window.CANON (or this module's exports).
 * Each course: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options, a } }] }
 */
(function (root) {
  "use strict";
  var CANON = root.CANON = root.CANON || [];
  var strand = "people-and-society";
  var courses = [
    {
      id: "people-society-game-theory",
      strand: strand,
      title: "Game Theory",
      blurb: "How rational players choose when each person's best move depends on what the others do.",
      lessons: [
        {
          title: "Zero-sum and non-zero-sum games",
          body: "A zero-sum game is one where one player's gain is exactly another's loss, as in poker or an auction for a single item. Most of life is non-zero-sum: a trade or a friendship can leave both sides better off. The first question in any game is which kind you are actually playing.",
          quiz: { q: "Which situation is closest to a zero-sum game?", options: ["Splitting a fixed pot of money between two people", "Two neighbours building a shared fence", "A mentor teaching an apprentice"], a: 0 }
        },
        {
          title: "The prisoner's dilemma",
          body: "Two suspects are questioned separately: each does better by confessing, yet both would do better by staying silent, so rational play lands them in a worse outcome. The dilemma shows how individually sensible choices can produce a collectively bad result. It helps explain arms races, price wars and overfishing.",
          quiz: { q: "What makes the prisoner's dilemma a dilemma?", options: ["The best choice for each is to stay silent", "Each player's rational choice leads to a worse result for both", "The police cannot keep the prisoners apart"], a: 1 }
        },
        {
          title: "Nash equilibrium",
          body: "A Nash equilibrium is a combination of strategies where no player wants to change their move alone, given what everyone else is doing. It does not have to be a good outcome: traffic jams and price-fixing are equilibria too. John Nash's 1950 insight reframed how economists think about stability in competition.",
          quiz: { q: "In a Nash equilibrium...", options: ["every player is getting the best possible outcome", "no player gains by changing strategy alone", "one player can dictate the outcome"], a: 1 }
        },
        {
          title: "Repeated games and tit-for-tat",
          body: "When the same players meet again and again, cooperation becomes possible because tomorrow's retaliation matters today. In Robert Axelrod's 1980 computer tournament, the simple tit-for-tat strategy — cooperate first, then copy the opponent's last move — beat more complex strategies. It works because it is nice, retaliatory, forgiving and clear.",
          quiz: { q: "Why did tit-for-tat do well in Axelrod's tournament?", options: ["It never retaliated", "It exploited its opponents immediately", "It cooperated first, retaliated once, then forgave"], a: 2 }
        }
      ]
    },
    {
      id: "people-society-behavioural-economics",
      strand: strand,
      title: "Behavioural Economics",
      blurb: "Why real people do not behave like the rational calculator in the textbook.",
      lessons: [
        {
          title: "Bounded rationality",
          body: "Herbert Simon argued people are not fully rational optimisers: with limited time, information and attention we satisfice — we pick a good-enough option. Behavioural economics studies the systematic ways these limits show up. It describes people as predictably irrational rather than random.",
          quiz: { q: "What does satisficing mean?", options: ["Choosing the option that is good enough rather than the best possible", "Always picking the cheapest option", "Letting someone else decide"], a: 0 }
        },
        {
          title: "Loss aversion",
          body: "Kahneman and Tversky found that losses loom roughly twice as large as equivalent gains. This is why a 50 pound loss stings more than a 50 pound win pleases, and why we cling to things we already own (the endowment effect). It helps explain why people hold losing shares and resist cancelling a subscription.",
          quiz: { q: "Loss aversion means people...", options: ["feel the pain of a loss more strongly than the pleasure of an equal gain", "prefer losses to gains", "only care about money"], a: 0 }
        },
        {
          title: "Anchoring",
          body: "Anchoring is the pull an initial number has on later estimates: a higher starting price makes a counter-offer higher, even when the anchor is arbitrary. In Tversky and Kahneman's wheel-of-fortune experiment, a random spin shifted people's answers about the share of African UN states. Anchors shape salaries, rent and discounts.",
          quiz: { q: "Why does the wheel-of-fortune experiment matter?", options: ["It shows people were doing mental arithmetic", "It shows a random number can shift an unrelated estimate", "It proves anchors are always accurate"], a: 1 }
        },
        {
          title: "Nudges and defaults",
          body: "Richard Thaler and Cass Sunstein showed that changing defaults, such as opt-out organ donation or automatic pension enrolment, moves behaviour far more than persuasion. A nudge keeps the choice open but makes the better option the easy one. The approach relies on people sticking with the status quo unless something pushes them.",
          quiz: { q: "What makes something a nudge rather than a mandate?", options: ["It forces the better option", "It keeps the choice open but changes the default", "It pays people to comply"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-incentive-structures",
      strand: strand,
      title: "Incentive Structures",
      blurb: "What gets rewarded gets done, and sometimes it goes badly wrong.",
      lessons: [
        {
          title: "What gets rewarded gets done",
          body: "Incentives cover money, status, autonomy, time and belonging, and people respond to the whole bundle rather than pay alone. When a bonus rewards hours rather than results, people work longer rather than better. Designing an incentive means asking what behaviour it makes rational.",
          quiz: { q: "What is the key question when designing an incentive?", options: ["What behaviour does this make rational?", "How much money can I pay?", "How can I reward everyone equally?"], a: 0 }
        },
        {
          title: "Perverse incentives and the cobra effect",
          body: "In colonial Delhi, a bounty on cobras led people to breed them for the reward; when the bounty ended, the released snakes made the problem worse. Goodhart's law captures the same trap: when a measure becomes a target, it stops being a good measure. Teachers teaching to the test and surgeons rejecting high-risk cases are cousins.",
          quiz: { q: "What does Goodhart's law say?", options: ["Any measure will eventually be wrong", "When a measure becomes a target, it stops being a good measure", "Goodhart's law only applies to money"], a: 1 }
        },
        {
          title: "Principal and agent",
          body: "The principal-agent problem is when the person acting (the agent) has different information and interests from the person paying (the principal). Firms use monitoring, equity pay and reporting to narrow the gap. Every good contract tries to line up what the agent wants with what the principal wants.",
          quiz: { q: "A classic principal-agent problem is...", options: ["two firms merging", "a manager whose pay rewards her own short-term results, not the owner's long-term value", "a customer returning a product"], a: 1 }
        },
        {
          title: "Extrinsic and intrinsic motivation",
          body: "Rewards can crowd out intrinsic motivation: children paid to draw stop drawing for fun (the overjustification effect). Deci and Ryan's self-determination theory says people thrive on autonomy, competence and relatedness. Unconditional pay protects these; pay for what people already love can erode them.",
          quiz: { q: "Self-determination theory names three basic needs. Which set?", options: ["Money, status, security", "Autonomy, competence, relatedness", "Speed, accuracy, effort"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-negotiation",
      strand: strand,
      title: "Negotiation",
      blurb: "Getting to a deal that holds — for both sides.",
      lessons: [
        {
          title: "BATNA",
          body: "Your BATNA is your best alternative to a negotiated agreement: what you will do if no deal happens. From Fisher and Ury's 1981 book Getting to Yes, it sets the walk-away point of any deal. A strong BATNA is worth more than a good argument at the table.",
          quiz: { q: "BATNA stands for...", options: ["Best Alternative To a Negotiated Agreement", "Basic Agreement Terms for a New Accord", "Bargaining Against The Negotiator's Anchor"], a: 0 }
        },
        {
          title: "Interests, not positions",
          body: "A position is what someone demands; an interest is why they demand it. The classic example is two sisters quarrelling over an orange: one wanted the peel for baking, the other the juice. Asking why often reveals a deal that gives both more.",
          quiz: { q: "In the orange story, what was the sisters' real conflict?", options: ["Different interests — peel vs juice", "A pure zero-sum fight over the whole fruit", "A disagreement over price"], a: 0 }
        },
        {
          title: "Anchors and the first offer",
          body: "Opening offers shape the range that follows, the anchoring effect at the negotiating table. A first anchor also sets a tone: extreme anchors can look aggressive unless they come with a justification. Anchoring is most useful when you know your own BATNA.",
          quiz: { q: "A strong anchoring move is usually...", options: ["to accept the first number", "to open first or set a clear reference point with a reason", "to refuse to state any number"], a: 1 }
        },
        {
          title: "Calibrated questions and tactical empathy",
          body: "Former FBI negotiator Chris Voss recommends listening for what the other side fears and asking calibrated how or what questions. Questions like 'How am I supposed to do that?' make the other person solve your problem. The method is built on tactical empathy: understanding their position without agreeing with it.",
          quiz: { q: "What is tactical empathy?", options: ["Agreeing with everything the other side says", "Understanding the other side's position without agreeing with it", "Crying on purpose"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-psychology",
      strand: strand,
      title: "Psychology",
      blurb: "The science of how people think, feel and act — and why the obvious answer is often wrong.",
      lessons: [
        {
          title: "What psychology actually studies",
          body: "Psychology is the scientific study of how people think, feel and act, from brain chemistry to group behaviour. It runs on evidence: experiments, longitudinal studies and replication. A single famous study is not a law.",
          quiz: { q: "What makes psychological knowledge reliable?", options: ["A famous study that went viral", "Replication and converging evidence", "Personal intuition"], a: 1 }
        },
        {
          title: "Perception is a construction",
          body: "The brain builds what you see from incomplete signals, so expectations change perception: the same wine scores higher when its price is higher. Optical illusions show the shortcuts in action. What you experience as seeing is really an inference.",
          quiz: { q: "What does the wine-price experiment suggest?", options: ["Expectation can change the perceived taste", "People can taste prices", "Cheap wine is never enjoyed"], a: 0 }
        },
        {
          title: "Memory is reconstructive",
          body: "Remembering is not replaying a recording: each recall rewrites the memory. Elizabeth Loftus showed that leading questions change what eyewitnesses report, and that false memories can be planted. Confidence in a memory is not evidence it is right.",
          quiz: { q: "Which statement matches memory research?", options: ["A confident witness is always accurate", "Memory is stored like a video and replayed", "Recall can change memory, so confidence is not accuracy"], a: 2 }
        },
        {
          title: "The stress response",
          body: "When a threat is detected the body mobilises for fight or flight: faster heart, sharper focus, more energy. The same system helps you meet a deadline and can harm you when it never switches off. Chronic stress impairs sleep, memory and immunity.",
          quiz: { q: "What is the cost of a stress response that never switches off?", options: ["Nothing — stress is always helpful", "It can impair sleep, memory and immunity", "It only affects muscles"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-human-nature",
      strand: strand,
      title: "Human Nature",
      blurb: "The evolved tendencies we all carry — and the loud defaults they set.",
      lessons: [
        {
          title: "Evolution's toolkit",
          body: "Human nature is a set of tendencies shaped by natural selection: attachment to kin, reciprocity, fear of loss, status seeking. They are not commands — they are loud defaults. Understanding them explains much of what people do when they are not thinking about it.",
          quiz: { q: "Evolutionary tendencies are best described as...", options: ["commands we cannot resist", "strong defaults that can be overridden", "learned habits"], a: 1 }
        },
        {
          title: "Reciprocity",
          body: "Humans are strongly wired to repay favours, for good and for ill: gifts create obligation, and a free sample raises the chance of a purchase. Reciprocity underpins trust in trade, friendship and politics. Evolutionary anthropologists think it began as repeated exchange among people who would meet again.",
          quiz: { q: "Why did reciprocity probably evolve?", options: ["People met once and never again", "People met repeatedly, so a favour would likely be returned", "It was invented by advertising"], a: 1 }
        },
        {
          title: "The social brain",
          body: "Primates live in groups and seem to have brains sized for it: Robin Dunbar linked neocortex size to group size, roughly 150 for humans. The social brain hypothesis says our large minds evolved to handle relationships, gossip and reputations. Social pain uses some of the same brain circuitry as physical pain.",
          quiz: { q: "The social brain hypothesis links brain size to...", options: ["group size and social complexity", "running speed", "how much a species eats"], a: 0 }
        },
        {
          title: "Self-deception and reputation",
          body: "People often believe their own excuses because a good story keeps a good reputation. Robert Trivers argued self-deception evolved to hide deception from others more effectively. That is why bias is so hard to detect from the inside.",
          quiz: { q: "Trivers's theory of self-deception says it exists because...", options: ["lying is good", "believing your own story helps you deceive others", "people have poor memories"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-sociology",
      strand: strand,
      title: "Sociology",
      blurb: "How societies shape the people in them — and how people reshape societies.",
      lessons: [
        {
          title: "Structure and agency",
          body: "Sociology asks how much of your life is shaped by social forces (class, education, city) versus your own choices. Structure is the pattern of institutions and norms; agency is your capacity to act. Good sociology explains why agency works better with some structures than others.",
          quiz: { q: "Structure and agency refer to...", options: ["buildings versus people", "social forces versus individual choice", "law versus family"], a: 1 }
        },
        {
          title: "Social facts and anomie",
          body: "Émile Durkheim argued that social facts — shared norms, values and institutions — are real things that constrain individuals. He called the breakdown of shared rules anomie and linked it to rising suicide rates. His 1897 study was among the first to show social conditions shape personal outcomes.",
          quiz: { q: "Anomie means...", options: ["the breakdown of shared norms and rules", "a type of government", "a fear of crowds"], a: 0 }
        },
        {
          title: "Rationalisation and bureaucracy",
          body: "Max Weber showed modern societies reorganise around efficiency and rules, a process he called rationalisation. Bureaucracy, the clock and double-entry bookkeeping all push the same direction. The flip side is an iron cage: rules that become fixed and impersonal.",
          quiz: { q: "Weber's iron cage describes...", options: ["a prison design", "the entrapment of modern life in rational, rule-bound systems", "a form of protest"], a: 1 }
        },
        {
          title: "Capital and habitus",
          body: "Pierre Bourdieu argued that power is also cultural: besides money (economic capital) people hold social capital (connections) and cultural capital (taste, credentials). Habitus is the set of dispositions absorbed from your upbringing that colours what feels natural. Schools often evaluate habitus as if it were merit.",
          quiz: { q: "Which is not one of Bourdieu's forms of capital?", options: ["Social capital", "Cultural capital", "Athletic capital"], a: 2 }
        }
      ]
    },
    {
      id: "people-society-anthropology",
      strand: strand,
      title: "Anthropology",
      blurb: "What it means to study a culture from the inside.",
      lessons: [
        {
          title: "Culture is learned",
          body: "E. B. Tylor's 1871 definition made it clear that culture — the complex whole of knowledge, beliefs, art, morals, law and custom — is learned and shared, not inherited. A child raised in another family can live an utterly different life. Culture is not a possession but a practice.",
          quiz: { q: "According to Tylor, culture is...", options: ["inherited in the genes", "learned and shared", "limited to art and music"], a: 1 }
        },
        {
          title: "Participant observation",
          body: "Bronislaw Malinowski's study of the Trobriand Islands set the method: live among people, watch their everyday life, and record it in context rather than through a questionnaire. Anthropology's core evidence comes from being there. This is why ethnographies are long and detailed.",
          quiz: { q: "Participant observation means the researcher...", options: ["lives among the people studied", "distributes questionnaires", "observes from a lab"], a: 0 }
        },
        {
          title: "The gift",
          body: "Marcel Mauss's The Gift (1925) showed that gift exchange is rarely free: giving, receiving and repaying create an ongoing bond. In many societies the potlatch gave away wealth to build honour. The gift is a social contract in disguise.",
          quiz: { q: "Mauss's key claim about the gift is that it...", options: ["is purely economic", "creates and renews relationships through obligations", "is always anonymous"], a: 1 }
        },
        {
          title: "Cultural relativism",
          body: "Cultural relativism says you should understand a practice within its own culture before judging it. It is a method, not a claim that anything goes. The trick is explaining practices well without abandoning your own moral judgment.",
          quiz: { q: "Cultural relativism is best understood as...", options: ["the view that all practices are morally equal", "a method for understanding a practice in its own context", "a law against judging"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-social-dynamics",
      strand: strand,
      title: "Social Dynamics",
      blurb: "The invisible rules of groups: norms, conformity, ties and status.",
      lessons: [
        {
          title: "Norms",
          body: "Norms are the unspoken rules of a group: what to wear, how close to stand, what to say at a funeral. They are enforced by approval, disapproval, gossip and shame rather than by law. They are invisible until someone breaks one.",
          quiz: { q: "Social norms are mainly enforced by...", options: ["the police", "approval and disapproval", "written contracts"], a: 1 }
        },
        {
          title: "Conformity",
          body: "In Solomon Asch's line experiments (1951), many people agreed with an obviously wrong answer to match the group. People conform when the group is confident and unanimous. Conformity is not gullibility; it is a way of managing uncertainty about reality and belonging.",
          quiz: { q: "In Asch's line experiment, participants conformed because...", options: ["they could not see the lines", "they were paid to", "the unanimous group pulled them toward the wrong answer"], a: 2 }
        },
        {
          title: "Weak ties",
          body: "Mark Granovetter's 1973 study showed people more often found jobs through acquaintances than through close friends. Weak ties bridge separate clusters and carry new information. That is why a broad network of loose contacts is so valuable.",
          quiz: { q: "Why do weak ties help in finding jobs?", options: ["They bridge separate groups and bring new information", "They are more trustworthy than friends", "They always owe you a favour"], a: 0 }
        },
        {
          title: "Status and prestige",
          body: "Status is how others rank us; prestige is status given freely for skill or respect. Status hierarchies form fast even in new groups. Much social behaviour is a negotiation over face and standing.",
          quiz: { q: "Prestige is...", options: ["status taken by force", "status given freely for skill or respect", "money"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-leadership",
      strand: strand,
      title: "Leadership",
      blurb: "What leaders actually do when the title is stripped away.",
      lessons: [
        {
          title: "What leaders actually do",
          body: "Research on leadership converges on a few behaviours: clarifying direction, giving people the resources and room to act, and removing obstacles. Leadership is less a personality trait than a claim on followers' trust. The trait lists in old textbooks predict performance poorly.",
          quiz: { q: "Leadership research points most strongly to...", options: ["a fixed set of heroic traits", "clarifying direction, enabling people and removing obstacles", "charisma above all"], a: 1 }
        },
        {
          title: "Situational leadership",
          body: "Hersey and Blanchard's model says style should follow the person and the task: direct a novice, coach a developing one, support a capable one and delegate to an expert. Leaders who use one style with everyone lose people at both ends. The model is a simple map, not a law.",
          quiz: { q: "Situational leadership says a leader should...", options: ["use the same style with everyone", "match their style to the person's competence and the task", "always delegate"], a: 1 }
        },
        {
          title: "Psychological safety",
          body: "Amy Edmondson's research found teams with high psychological safety — safe to ask, admit mistakes and challenge — learn faster and perform better. Google's Project Aristotle (2015) found it the strongest predictor of team performance. It is built by inviting dissent and owning uncertainty.",
          quiz: { q: "Psychological safety means a team member feels safe to...", options: ["leave early", "speak up, ask questions and admit mistakes", "ignore the manager"], a: 1 }
        },
        {
          title: "Servant leadership",
          body: "Robert Greenleaf's 1970 essay asked whether the people served grow as persons. A servant leader measures success by the growth of those led, not only by the results achieved. It is a stance, not a technique: the leader's needs come last.",
          quiz: { q: "Greenleaf's servant leader measures success by...", options: ["the leader's personal status", "the growth of the people served", "how many meetings they run"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-attachment-theory",
      strand: strand,
      title: "Attachment Theory",
      blurb: "How early bonds shape the way we love, trust and ask for help.",
      lessons: [
        {
          title: "Bowlby and the bond",
          body: "John Bowlby argued that infants are born ready to form a lasting attachment to a caregiver as a survival strategy. Attachment is not just about food: Harlow's monkeys preferred a soft surrogate without milk to a wire one with it. The bond becomes a template for later relationships.",
          quiz: { q: "Harlow's monkey experiments showed attachment is...", options: ["only about food", "about comfort and contact as well as food", "learned from television"], a: 1 }
        },
        {
          title: "The strange situation",
          body: "Mary Ainsworth's 1970s procedure observed how one-year-olds react when a parent leaves and returns. It identified secure, avoidant and ambivalent patterns, with a disorganised type added later. Secure children use the caregiver as a secure base to explore.",
          quiz: { q: "A secure child in the strange situation...", options: ["ignores the parent completely", "uses the parent as a safe base to explore and is comforted on return", "cannot be soothed at all"], a: 1 }
        },
        {
          title: "Internal working models",
          body: "Early experiences become working models: expectations about whether others are available and whether I am worthy of care. These models run automatically and can be updated by new relationships. That is why a later relationship can change how a person attaches.",
          quiz: { q: "Internal working models are...", options: ["unchangeable", "expectations about self and others that new relationships can update", "the same for everyone"], a: 1 }
        },
        {
          title: "Adult attachment and repair",
          body: "Adults show attachment styles too — secure, anxious or avoidant — measured in close relationships. Anxious people check for closeness; avoidant people pull back when it intensifies. Repair matters more than perfection: rupture followed by repair is how trust grows.",
          quiz: { q: "In attachment terms, repair means...", options: ["avoiding all conflict", "coming back together after a rupture", "pretending nothing happened"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-emotional-regulation",
      strand: strand,
      title: "Emotional Regulation",
      blurb: "What you can actually do with a feeling once it shows up.",
      lessons: [
        {
          title: "The process model",
          body: "James Gross models regulation as a sequence: situation selection, situation modification, attention, appraisal, response. Intervening early is easiest; once the emotion is fully fired you are fighting its response. That is why avoiding a trigger beats calming down afterwards.",
          quiz: { q: "Why is early intervention easier in Gross's model?", options: ["Because you can act before the emotion's response fires", "Because emotions never change", "Because appraisal is impossible"], a: 0 }
        },
        {
          title: "Reappraisal and suppression",
          body: "Cognitive reappraisal — changing how you think about an event — reduces negative emotion and costs little. Expressive suppression — hiding the feeling — leaves you just as bothered and raises physiological stress. Reappraisal works better when it is realistic, not when you are lying to yourself.",
          quiz: { q: "Which strategy costs more physiologically?", options: ["Cognitive reappraisal", "Expressive suppression", "Neither has any cost"], a: 1 }
        },
        {
          title: "Name it to tame it",
          body: "Putting feelings into words — affect labelling — reduces arousal: brain imaging shows a calmer amygdala and more prefrontal activity. Matthew Lieberman summarises it as name it to tame it. Precision helps: 'anxious' and 'disappointed' lead to different actions.",
          quiz: { q: "Affect labelling works because...", options: ["naming a feeling reduces its intensity", "it distracts you", "it makes you forget the event"], a: 0 }
        },
        {
          title: "Pause and distress tolerance",
          body: "HALT asks whether you are Hungry, Angry, Lonely or Tired, because those states change what feels reasonable. Sometimes the wise move is a 90-second pause before acting. DBT's STOP skill — Stop, Take a step back, Observe, Proceed mindfully — gives a concrete script.",
          quiz: { q: "What does the STOP skill ask you to do first?", options: ["Solve the problem immediately", "Stop and take a step back", "Tell everyone how you feel"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-systems-of-power",
      strand: strand,
      title: "Systems of Power",
      blurb: "Who gets to decide, who gets to speak, and how the rules are made.",
      lessons: [
        {
          title: "Power is relational",
          body: "Max Weber defined power as the capacity to get your way despite resistance. It is not a possession; it lives in the relation between people. Weber named three kinds of legitimate authority: traditional, charismatic and legal-rational.",
          quiz: { q: "Weber's three types of legitimate authority are...", options: ["traditional, charismatic, legal-rational", "democracy, monarchy, oligarchy", "hard, soft, smart"], a: 0 }
        },
        {
          title: "Discipline and knowledge",
          body: "Michel Foucault argued that modern power works by shaping what counts as normal, not just by punishing. Prisons, clinics, schools and statistics classify people and make them self-correcting. Knowledge and power produce each other.",
          quiz: { q: "For Foucault, modern power works mainly by...", options: ["guarding every street", "shaping what counts as normal", "paying citizens"], a: 1 }
        },
        {
          title: "Hard, soft and smart power",
          body: "Joseph Nye distinguished hard power (force and payment) from soft power (attraction and persuasion). Smart power is the mix. Most powerful institutions use all three at once.",
          quiz: { q: "Soft power means...", options: ["military force", "getting others to want what you want through attraction", "bribing officials"], a: 1 }
        },
        {
          title: "Institutions and path dependence",
          body: "Institutions are the rules of the game: laws, norms and organisations. Path dependence means early choices at critical junctures constrain later ones, from QWERTY keyboards to constitutional design and colonial borders. Institutions distribute power, not just efficiency.",
          quiz: { q: "Path dependence means...", options: ["early choices constrain later options", "history repeats itself", "institutions never change"], a: 0 }
        }
      ]
    },
    {
      id: "people-society-narrative-and-propaganda",
      strand: strand,
      title: "Narrative and Propaganda",
      blurb: "How stories persuade, and the tricks designed to skip your judgment.",
      lessons: [
        {
          title: "The story instinct",
          body: "People understand the world through stories: a good narrative — character, threat, resolution — is easier to remember and repeat than a list of facts. Narrative is the mind's default format for meaning. That is why a single vivid story can outweigh a table of averages.",
          quiz: { q: "Why do stories persuade so effectively?", options: ["They are easier to remember and repeat than facts", "They always contain statistics", "They are always true"], a: 0 }
        },
        {
          title: "Propaganda techniques",
          body: "The Institute for Propaganda Analysis (1937) named techniques still in use: bandwagon ('everyone does it'), transfer (borrow prestige), glittering generalities, testimonial, name-calling and card-stacking. Each is designed to trigger an emotional decision that skips evaluation.",
          quiz: { q: "Glittering generalities work by...", options: ["citing primary sources", "using big glowing words that carry feeling without evidence", "repeating a statistic"], a: 1 }
        },
        {
          title: "Framing and agenda setting",
          body: "Framing chooses which aspects are salient: describing a tax as a burden or a contribution changes approval. Agenda setting is the power to decide what is discussed at all. Media influence is often about what is made important, not what is true.",
          quiz: { q: "Agenda setting is about...", options: ["deciding which topics get discussed", "the truth of each claim", "the design of a newspaper"], a: 0 }
        },
        {
          title: "Disinformation and inoculation",
          body: "Disinformation is false content spread with intent to mislead; misinformation is the same without intent. Prebunking, or inoculation, exposes people to weakened versions of a claim before they meet it so they can spot the tactics later. Debunking is harder than prevention because beliefs resist correction.",
          quiz: { q: "Prebunking works by...", options: ["removing false posts after they spread", "exposing people to weakened versions of a claim before they meet it", "banning the topic"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-rhetoric",
      strand: strand,
      title: "Rhetoric",
      blurb: "The ancient craft of finding the best available means of persuasion.",
      lessons: [
        {
          title: "Ethos, pathos, logos",
          body: "Aristotle named three appeals: ethos (credibility), pathos (emotion) and logos (reason). Good rhetoric balances all three: credibility to be trusted, emotion to move people, logic to justify. A missing leg usually shows in the audience's resistance.",
          quiz: { q: "An appeal built on the speaker's character and credibility is...", options: ["pathos", "ethos", "logos"], a: 1 }
        },
        {
          title: "Kairos",
          body: "Kairos is the right moment — the opportune time for a speech, a proposal, a question. The same words fail at the wrong time. Timing is part of the argument.",
          quiz: { q: "Kairos refers to...", options: ["the speaker's mask", "the opportune moment", "a rhetorical flourish"], a: 1 }
        },
        {
          title: "Figures of speech",
          body: "Rhetorical figures shape attention: anaphora (repetition at the start, as in 'We shall fight on the beaches'), antithesis (contrast) and tricolon (rule of three). Kennedy's 'ask not what your country can do for you' stacks antithesis and chiasmus. Named shapes are a toolkit, not an ornament.",
          quiz: { q: "Repeating the same opening words across successive phrases is...", options: ["anaphora", "anachronism", "metonymy"], a: 0 }
        },
        {
          title: "Steelmanning",
          body: "Steelmanning is restating an opponent's argument in its strongest form before answering it. It makes your response more credible and often improves your own case. The opposite, the straw man, is the most common rhetorical cheat.",
          quiz: { q: "Steelmanning means...", options: ["attacking the weakest version of an argument", "presenting the strongest version of an argument before answering it", "repeating your opponent"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-linguistics",
      strand: strand,
      title: "Linguistics",
      blurb: "The systematic study of language: sounds, structures, meaning and use.",
      lessons: [
        {
          title: "The sign is arbitrary",
          body: "Ferdinand de Saussure showed that the link between sound and meaning is conventional: 'tree' or 'arbor' would both do. Language is a system of differences: meaning lives in the relations between signs. That is why translation is possible at all, and never exact.",
          quiz: { q: "Saussure's principle of arbitrariness means...", options: ["the link between sound and meaning is conventional", "words are natural sounds", "all languages share one vocabulary"], a: 0 }
        },
        {
          title: "Levels of language",
          body: "Linguists separate phonology (sounds), morphology (word parts), syntax (sentence structure), semantics (meaning) and pragmatics (meaning in context). Each level has its own rules and patterns of change. You can read every word and still miss what a sentence does.",
          quiz: { q: "Pragmatics studies...", options: ["how sounds are produced", "meaning in context", "the origin of words"], a: 1 }
        },
        {
          title: "Universal grammar and its critics",
          body: "Noam Chomsky proposed that children are born with a universal grammar that narrows the set of possible languages. Usage-based linguists argue grammar emerges from general learning and interaction. The debate is still central: nature, nurture or both.",
          quiz: { q: "The usage-based view of grammar argues that...", options: ["grammar is innate", "grammar emerges from learning and interaction", "grammar cannot be studied"], a: 1 }
        },
        {
          title: "Grice's maxims",
          body: "H. P. Grice argued conversation runs on a cooperative principle and four maxims: quantity, quality, relation and manner. We interpret what people mean by assuming they are trying to be informative, truthful, relevant and clear. Flouting a maxim is how irony and implication work.",
          quiz: { q: "Which of these is NOT one of Grice's maxims?", options: ["Quantity", "Quality", "Flattery"], a: 2 }
        }
      ]
    },
    {
      id: "people-society-semiology",
      strand: strand,
      title: "Semiology",
      blurb: "How signs make meaning — and how culture hides inside the obvious.",
      lessons: [
        {
          title: "Signifier and signified",
          body: "Saussure's sign is made of a signifier (the form) and a signified (the concept). The relation between them is conventional, not natural. The same word or image can carry different signifieds in different cultures.",
          quiz: { q: "In Saussure's terms, the signified is...", options: ["the sound or written form", "the concept the sign points to", "the object in the world"], a: 1 }
        },
        {
          title: "Icon, index, symbol",
          body: "Charles Sanders Peirce split signs by how they point: an icon resembles its object (a photograph), an index is caused by or points to it (smoke means fire), and a symbol is conventional (a word, a flag). Advertisements use all three at once.",
          quiz: { q: "Smoke standing for fire is which kind of sign?", options: ["Icon", "Index", "Symbol"], a: 1 }
        },
        {
          title: "Myth and connotation",
          body: "Roland Barthes showed how denotation (the literal meaning) is turned into connotation (a cultural idea). A photo of a soldier saluting denotes a man; its connotation is national honour. Myth naturalises culture as if it were nature.",
          quiz: { q: "Barthes's myth is...", options: ["an ancient story", "the way culture comes to feel natural through connotation", "a lie"], a: 1 }
        },
        {
          title: "Codes and reading",
          body: "Film's shot choices, lighting and colour are social codes that come to feel natural. Stuart Hall's encoding/decoding model shows people can read a text in a preferred, negotiated or oppositional way. Reading against the grain shows that culture is contested.",
          quiz: { q: "Hall's oppositional reading means the audience...", options: ["accepts the intended meaning", "reads against the intended meaning", "cannot understand the text"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-ethics",
      strand: strand,
      title: "Ethics",
      blurb: "How to think about right and wrong without pretending the answers are easy.",
      lessons: [
        {
          title: "Consequences and rules",
          body: "Consequentialism judges acts by their outcomes; utilitarianism wants the greatest good for the greatest number. Deontology judges acts by duty and principle: Kant's categorical imperative says act only on a rule you could will as universal. Most real dilemmas involve both.",
          quiz: { q: "Kant's categorical imperative is a test for...", options: ["maximising happiness", "acting only on rules you could will as universal", "following the majority"], a: 1 }
        },
        {
          title: "Virtue ethics",
          body: "Aristotle asked not what to do but who to be: the virtues are traits of character, such as courage, honesty and justice, found on the golden mean between excess and deficiency. Courage, for example, sits between cowardice and recklessness. Ethics is then a practice you grow into.",
          quiz: { q: "Aristotle's golden mean is the virtuous point between...", options: ["two vices: excess and deficiency", "pleasure and pain", "duty and consequences"], a: 0 }
        },
        {
          title: "The trolley problem",
          body: "Philippa Foot's trolley problem asks whether to pull a lever that kills one to save five. People are more willing to redirect a threat than to push a man from a bridge, which simple utilitarianism struggles to explain. The puzzle exposes how moral judgment mixes rules, feelings and outcomes.",
          quiz: { q: "Why is the footbridge version of the trolley problem a puzzle?", options: ["Most people say yes to the lever but no to pushing the man, though the numbers match", "The numbers are different", "It has no victims"], a: 0 }
        },
        {
          title: "Justice and care",
          body: "John Rawls asked what principles you would choose behind a veil of ignorance, not knowing your place in society; his answer was justice as fairness. Carol Gilligan added care ethics: relationships and responsibility matter alongside impartial rules. Both ask what we owe each other.",
          quiz: { q: "The veil of ignorance is a device for...", options: ["deciding fairly by not knowing who you will be", "hiding a judgment", "testing a legal rule"], a: 0 }
        }
      ]
    },
    {
      id: "people-society-political-philosophy",
      strand: strand,
      title: "Political Philosophy",
      blurb: "What justifies power, and what makes a society just.",
      lessons: [
        {
          title: "The social contract",
          body: "Hobbes traded freedom for security; Locke argued government exists to protect natural rights and can be overthrown; Rousseau grounded legitimacy in the general will of the people. Social contract theory asks what justifies state power.",
          quiz: { q: "Who argued government exists to protect natural rights?", options: ["Thomas Hobbes", "John Locke", "Karl Marx"], a: 1 }
        },
        {
          title: "Negative and positive liberty",
          body: "Isaiah Berlin separated negative liberty — freedom from interference — from positive liberty — freedom to fulfil oneself. They collide: a tax limits the freedom to keep your money to expand the freedom to be educated. Naming which freedom you mean changes the argument.",
          quiz: { q: "Freedom from interference is...", options: ["positive liberty", "negative liberty", "absolute liberty"], a: 1 }
        },
        {
          title: "Justice and the veil of ignorance",
          body: "Rawls's two principles: basic liberties for all, and inequalities allowed only if they benefit the least well-off (the difference principle). The veil of ignorance makes you decide fairly by not knowing who you will be.",
          quiz: { q: "Rawls's difference principle allows inequality only when it...", options: ["makes everyone richer", "benefits the least well-off", "is voted for"], a: 1 }
        },
        {
          title: "Dissent and civil disobedience",
          body: "Political philosophy also asks how to disagree well. Thoreau's Civil Disobedience and Martin Luther King Jr's Letter from Birmingham Jail argued that an unjust law may be broken openly, and with willingness to accept the penalty, to appeal to a shared sense of justice.",
          quiz: { q: "Civil disobedience as King described it is...", options: ["secret violence", "open, nonviolent law-breaking done with willingness to accept the penalty", "leaving the country"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-social-psychology",
      strand: strand,
      title: "Social Psychology",
      blurb: "How other people — even invisible ones — change what you think and do.",
      lessons: [
        {
          title: "Attribution",
          body: "Attribution theory (Heider, Kelley) explains how people infer the causes of behaviour. The fundamental attribution error is overestimating character and underestimating situation: a driver cuts in and we call them a jerk, not late for a hospital. The same shortcut is one you apply in reverse to yourself.",
          quiz: { q: "The fundamental attribution error is...", options: ["blaming the situation too much", "overestimating character and underestimating the situation", "forgetting people's names"], a: 1 }
        },
        {
          title: "Cognitive dissonance",
          body: "Festinger's theory: holding conflicting beliefs creates discomfort that people reduce by changing a belief or adding justification. In his 1959 experiment, people paid $1 to say a boring task was fun later rated it as enjoyable. Being paid a lot, they had no need to change their minds.",
          quiz: { q: "Why did the $1 group rate the boring task as more enjoyable?", options: ["The task really was fun", "They had less justification for their lie, so they changed their attitude", "They were paid more than the $20 group"], a: 1 }
        },
        {
          title: "The bystander effect",
          body: "Kitty Genovese's 1964 murder prompted Darley and Latané's experiments: the more bystanders present, the slower any one responds. The cause is a diffusion of responsibility. Interventions work: point at one person and say you need help.",
          quiz: { q: "The bystander effect refers to...", options: ["people helping less when more people are around", "crowds getting angry", "people helping strangers more in cities"], a: 0 }
        },
        {
          title: "Us and them",
          body: "Henri Tajfel's minimal group experiments showed that arbitrary labels — even a preference for one painter — create in-group favouritism. Allport's contact hypothesis says contact reduces bias when groups have equal status, shared goals, cooperation and institutional support. The conditions are what matter.",
          quiz: { q: "Tajfel's minimal group studies showed that...", options: ["people need deep differences to discriminate", "even arbitrary groups trigger in-group favouritism", "only adults show bias"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-evolutionary-psychology",
      strand: strand,
      title: "Evolutionary Psychology",
      blurb: "Explaining human minds as products of selection — and testing those claims carefully.",
      lessons: [
        {
          title: "Natural and sexual selection",
          body: "Darwin described two mechanisms: natural selection, where traits that help survival and reproduction spread, and sexual selection, where traits that win mates spread — like the peacock's tail. Human psychology is expected to carry adaptations from both.",
          quiz: { q: "The peacock's tail is an example of...", options: ["natural selection", "sexual selection", "genetic drift"], a: 1 }
        },
        {
          title: "Mismatch",
          body: "Our minds evolved in environments unlike today's. Mismatch theory explains why sugar, screens and status are so compelling: reactions that suited small hunter-gatherer groups misfire in modern cities. It is a hypothesis, testable against what the ancestral environment was actually like.",
          quiz: { q: "Mismatch theory explains why...", options: ["ancestral reactions misfire in modern settings", "people are perfectly adapted", "evolution has stopped"], a: 0 }
        },
        {
          title: "The mind as modular",
          body: "Evolutionary psychologists describe the mind not as a blank slate but as a collection of modules: systems for faces, cheaters, language, food. Gould and Lewontin warned that not every trait is an adaptation — some are byproducts or spandrels. The hard part is telling them apart.",
          quiz: { q: "Gould and Lewontin's warning about adaptation is that...", options: ["every trait is an adaptation", "some traits are byproducts, not adaptations", "evolution cannot be studied"], a: 1 }
        },
        {
          title: "Reading the evidence",
          body: "Evidence for evolutionary claims can be thin: just-so stories that are hard to test or too flexible to falsify. Good studies use cross-cultural data, comparative evidence, experiments and predictions made before the data. A plausible story is not yet a finding.",
          quiz: { q: "A 'just-so story' in evolutionary psychology is...", options: ["a well-tested finding", "a plausible but unfalsified explanation", "a fairy tale"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-crowd-psychology",
      strand: strand,
      title: "Crowd Psychology",
      blurb: "What happens to judgement when people gather — panic, or something smarter?",
      lessons: [
        {
          title: "Contagion and deindividuation",
          body: "Gustave Le Bon's 1895 book The Crowd portrayed crowds as irrational, contagious and lowering the individual. His image shaped how elites saw the French Revolution — and it exaggerates how mindless crowds actually are. Le Bon's descriptions were rarely based on research.",
          quiz: { q: "Le Bon's The Crowd argued that crowds...", options: ["make people rational", "make individuals irrational and suggestible", "are always peaceful"], a: 1 }
        },
        {
          title: "Deindividuation research",
          body: "Zimbardo's 1969 study suggested anonymity makes people less self-aware and more likely to break norms. The 1971 Stanford prison experiment became famous but has strong methodological criticism: demand characteristics, coaching by the experimenter. Modern work shows anonymity can also increase prosocial behaviour.",
          quiz: { q: "What does modern research say about anonymity?", options: ["It always makes people violent", "It can increase antisocial or prosocial behaviour depending on norms", "It has no effect"], a: 1 }
        },
        {
          title: "Emergent norm theory",
          body: "Turner and Killian's emergent norm theory holds that crowds are not structureless: they form norms quickly and people follow the emerging consensus. This explains why a crowd can act with remarkable order. The crowd's rules are made in the moment.",
          quiz: { q: "Emergent norm theory says a crowd...", options: ["has no rules at all", "forms new norms quickly", "always becomes violent"], a: 1 }
        },
        {
          title: "The wisdom of crowds",
          body: "James Surowiecki's conditions for a wise crowd: diversity of opinion, independence, decentralisation and aggregation. When people can copy one another, the crowd loses its wisdom through herding and information cascades. Independence is the ingredient most easily lost.",
          quiz: { q: "Which condition is most easily lost when people can see each other's choices?", options: ["Aggregation", "Independence", "Diversity"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-persuasion",
      strand: strand,
      title: "Persuasion",
      blurb: "The levers that change minds — and how to resist the cheap ones.",
      lessons: [
        {
          title: "Cialdini's principles",
          body: "Robert Cialdini identified six levers: reciprocity, commitment and consistency, social proof, liking, authority and scarcity. They work because they are usually reliable shortcuts. They can also be abused: fake reviews, artificial deadlines, a white coat.",
          quiz: { q: "Which is NOT one of Cialdini's six principles?", options: ["Scarcity", "Reciprocity", "Randomness"], a: 2 }
        },
        {
          title: "Elaboration Likelihood Model",
          body: "Petty and Cacioppo's model: with high motivation and ability to think, people take the central route (arguments) and persuasion lasts. When attention is low they take the peripheral route (cues like attractiveness, authority, mood), and the effect fades. That is why strong arguments need attention to work.",
          quiz: { q: "The peripheral route is used when people...", options: ["have low motivation or ability to think", "are highly engaged in the argument", "disagree strongly"], a: 0 }
        },
        {
          title: "Commitment",
          body: "Foot-in-the-door: a tiny request first makes a larger one more likely (Freedman and Fraser, 1966). Consistency matters: people prefer to act in ways that match their past commitments. The same drive can be used to sell, recruit or keep a habit going.",
          quiz: { q: "The foot-in-the-door technique works because...", options: ["people like free gifts", "people want to stay consistent with a small first commitment", "people are always generous"], a: 1 }
        },
        {
          title: "Resistance and reactance",
          body: "Reactance theory (Brehm) says when a freedom is threatened, people want it more. Pushy tactics backfire; so does forbidding a message, which can make it more attractive. Inoculation and forewarning help people resist persuasion.",
          quiz: { q: "Reactance explains why...", options: ["forbidding something can make it more appealing", "people always obey", "arguments never work"], a: 0 }
        }
      ]
    },
    {
      id: "people-society-body-language",
      strand: strand,
      title: "Body Language",
      blurb: "What the face, voice, gaze and posture actually communicate — and where the hype stops.",
      lessons: [
        {
          title: "Channels of nonverbal communication",
          body: "Nonverbal signals run through face, posture, gaze, gesture, touch, distance (proxemics) and voice (paralanguage). Edward Hall showed that space has culturally specific rules. These channels combine and often contradict each other.",
          quiz: { q: "Proxemics is the study of...", options: ["how people use space and personal distance", "how people move their eyebrows", "how words are shaped"], a: 0 }
        },
        {
          title: "Kinesics",
          body: "Paul Ekman and Wallace Friesen classified gestures: emblems (stand-ins for words), illustrators (accompanying speech), affect displays, regulators (turn-taking) and adaptors (self-touching). Crossed arms may mean comfort or cold, not defiance. Meaning comes from context and baseline.",
          quiz: { q: "Self-touching movements such as rubbing your arm are classed as...", options: ["emblems", "adaptors", "regulators"], a: 1 }
        },
        {
          title: "Microexpressions and what they do not tell",
          body: "Microexpressions are brief facial expressions that can leak emotion, but reading them reliably is harder than training products claim. Meta-analyses find lie detection accuracy barely above chance. Behaviour without a baseline and context is not evidence.",
          quiz: { q: "What does the research say about detecting lies from body language?", options: ["Accuracy is barely above chance", "It is nearly perfect", "Only experts can do it accurately"], a: 0 }
        },
        {
          title: "Culture and context",
          body: "Display rules differ by culture: when to smile, how much eye contact shows respect, how close to stand. The same gesture means different things in different places — a thumbs-up, a nod, the OK sign. Context and baselines are what make an expression meaningful.",
          quiz: { q: "Display rules are...", options: ["cultural norms about when and how to show emotion", "laws about gestures", "types of facial expression"], a: 0 }
        }
      ]
    },
    {
      id: "people-society-emotional-intelligence",
      strand: strand,
      title: "Emotional Intelligence",
      blurb: "Noticing, understanding and working with feelings — yours and other people's.",
      lessons: [
        {
          title: "Four branches",
          body: "Salovey and Mayer defined EI as four abilities: perceiving emotions, using them to think, understanding them and managing them. It is measured as an ability, not just a personality trait. That framing matters: ability can be trained.",
          quiz: { q: "Mayer and Salovey's model of EI has how many branches?", options: ["Four", "Two", "Ten"], a: 0 }
        },
        {
          title: "Goleman's model",
          body: "Daniel Goleman's 1995 book popularised five components: self-awareness, self-regulation, motivation, empathy and social skill. Self-awareness is the base of the rest. His claims about EI predicting success were bigger than the evidence — the underlying skills still matter.",
          quiz: { q: "In Goleman's model, the foundation of the others is...", options: ["Self-awareness", "Empathy", "Social skill"], a: 0 }
        },
        {
          title: "Self-awareness",
          body: "Self-awareness means noticing your emotions as they happen, knowing your triggers, and asking for feedback. It can be practised in a minute: name what you feel and why, now. Journaling and regular check-ins are the standard homework.",
          quiz: { q: "Self-awareness in practice begins with...", options: ["noticing what you feel and why, as it happens", "suppressing emotions", "guessing others' feelings"], a: 0 }
        },
        {
          title: "Empathy and granularity",
          body: "Empathy comes in flavours: cognitive (perspective), emotional (feeling with) and compassion (feeling for, with a wish to help). Emotional granularity — a richer emotional vocabulary — is linked to better regulation. 'I'm frustrated' is more useful than 'I'm fine'.",
          quiz: { q: "Emotional granularity means...", options: ["having a more precise vocabulary for feelings", "hiding emotions", "feeling everything at once"], a: 0 }
        }
      ]
    },
    {
      id: "people-society-one-on-one-communication",
      strand: strand,
      title: "1-on-1 Communication",
      blurb: "The listening, questions and feedback that make a conversation count.",
      lessons: [
        {
          title: "Active listening",
          body: "Carl Rogers named the active listening loop: hear, reflect, clarify, summarise. Paraphrasing back what you heard — 'So you are worried that...' — lets the other person feel heard and correct you. Listening is a skill, not a pause.",
          quiz: { q: "Active listening includes...", options: ["paraphrasing back what you heard", "planning your reply while they talk", "asking only closed questions"], a: 0 }
        },
        {
          title: "Questions",
          body: "Open questions start a story; closed questions test a fact. 'What happened next?' gets far more than 'Did you have a good time?'. Ask one question at a time and leave room to answer it.",
          quiz: { q: "Which is an open question?", options: ["Did you agree with the plan?", "What happened next?", "Was it on Tuesday?"], a: 1 }
        },
        {
          title: "Feedback",
          body: "The SBI model gives feedback in three parts: Situation, Behaviour, Impact. 'In the 9am call, you interrupted the client, and they stopped asking questions.' Describe, don't judge; make it specific and timely.",
          quiz: { q: "The SBI feedback model stands for...", options: ["Situation, Behaviour, Impact", "Strength, Benefit, Idea", "Story, Blame, Instruction"], a: 0 }
        },
        {
          title: "Nonviolent Communication",
          body: "Marshall Rosenberg's NVC asks for four parts: observation without evaluation, feeling, need and request. 'When you were on your phone at dinner, I felt lonely; I'd love some attention' invites a concrete yes. The order keeps blame out of the request.",
          quiz: { q: "Which of these is an observation rather than an evaluation in NVC?", options: ["You always ignore me", "You were on your phone for most of dinner", "You are inconsiderate"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-public-speaking",
      strand: strand,
      title: "Public Speaking",
      blurb: "Saying the thing clearly, to the people in the room, without panicking.",
      lessons: [
        {
          title: "Purpose and audience",
          body: "Before the first slide, decide the one thing you want an audience to remember and who they are. A talk can inform, persuade or move; the same topic needs a different talk for each. Most weak talks skip this step.",
          quiz: { q: "The first question of speech preparation is...", options: ["What should the audience remember, and who are they?", "How many slides do I need?", "What should I wear?"], a: 0 }
        },
        {
          title: "Structure",
          body: "Open with a promise or a problem and signpost: 'Three things — here is the first'. Close by repeating the point. The rule of three runs through speeches from Julius Caesar to Obama.",
          quiz: { q: "Signposting in a talk means...", options: ["telling the audience where the argument is going", "adding more slides", "reading from notes"], a: 0 }
        },
        {
          title: "Delivery and stage fright",
          body: "Voice and pace: slow down, breathe from the belly, pause after the important line. Exposure and rehearsal reduce anxiety more than avoidance. Audiences want you to do well.",
          quiz: { q: "What reduces public speaking anxiety most reliably?", options: ["Avoiding speaking", "Rehearsal and repeated exposure", "Reading word for word"], a: 1 }
        },
        {
          title: "Concrete language and questions",
          body: "Concrete words beat abstractions: Martin Luther King Jr said 'I have a dream', not 'I have a vision statement'. In Q&A, answer briefly, check the question is answered, and it is fine to say 'I don't know'. Specific detail is what the audience remembers.",
          quiz: { q: "Why is concrete language stronger in a speech?", options: ["It sounds more formal", "It is easier to remember and picture", "It uses longer words"], a: 1 }
        }
      ]
    },
    {
      id: "people-society-social-skills-in-groups",
      strand: strand,
      title: "Social Skills in Groups",
      blurb: "Reading the room, sharing the air and moving a group to a decision.",
      lessons: [
        {
          title: "Turn-taking",
          body: "Conversation has its own mechanics: turn-taking, adjacency pairs (question then answer) and repair when a misunderstanding is fixed. People who never pause for repair seem less warm than fluent speakers. Small acknowledgements keep the floor friendly.",
          quiz: { q: "Repair in conversation means...", options: ["fixing a misunderstanding", "interrupting", "changing the topic"], a: 0 }
        },
        {
          title: "Roles and norms",
          body: "In any group, people settle into roles: the initiator, the sceptic, the peacemaker, the observer. Noticing the role you take shows your options for a different one. Roles can be useful or can be a way of avoiding responsibility.",
          quiz: { q: "Why is noticing your group role useful?", options: ["It shows your options for taking a different role", "It proves you are right", "It ends the meeting sooner"], a: 0 }
        },
        {
          title: "Conflict in groups",
          body: "Thomas and Kilmann's five modes: competing, collaborating, compromising, avoiding and accommodating. None is always right: you choose by how much the issue matters and how much the relationship does. Collaborating costs time but can create a better answer.",
          quiz: { q: "Which conflict mode is best when the issue and the relationship both matter?", options: ["Avoiding", "Collaborating", "Competing"], a: 1 }
        },
        {
          title: "Facilitation",
          body: "A facilitator's basics: an agenda, rounds (everyone speaks once), explicit time and a written decision record. Silence is a tool; so is the rule that whoever proposes an idea writes the next step. A good facilitator makes the meeting's process visible.",
          quiz: { q: "A round in a meeting means...", options: ["everyone gets a turn to speak once", "a break", "one person summarises"], a: 0 }
        }
      ]
    }
  ];

  for (var i = 0; i < courses.length; i++) CANON.push(courses[i]);
  if (typeof module === "object" && module.exports) module.exports = courses;
})(typeof globalThis !== "undefined" ? globalThis : this);
