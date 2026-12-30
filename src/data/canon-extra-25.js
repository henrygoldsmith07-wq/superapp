/*
 * Canon — extra courses (More strand), authored for Dayward's canon shell.
 * Pushes 8 courses into window.CANON: creative practice, writing well, storytelling,
 * design taste, colour and type, photography, film and editing, music theory.
 * Course: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a: 0..2 } }] }
 */
(function (root) {
  'use strict';
  var courses = [
    {
      id: 'creative-practice',
      strand: 'More',
      title: 'Creative practice',
      blurb: 'How to keep showing up for the work before you feel ready: fixed hours, self-set constraints, and a record of what you made.',
      lessons: [
        {
          title: 'Show up on a schedule',
          body: 'Ideas follow hours more often than hours follow ideas. Pick a fixed 30-minute slot, put it where you cannot miss it, and treat it as an appointment with someone you respect. The work you make in a bad session still counts as the entry fee for the good one.',
          quiz: { q: 'What does the lesson say comes first?', options: ['A fixed, protected slot for the work', 'A burst of inspiration', 'A finished plan for the whole project'], a: 0 }
        },
        {
          title: 'Make the constraint the brief',
          body: 'A blank page is hard because every choice is allowed. Give yourself one rule — three colours, four bars, one take — and the work gets easier to start and sharper to look at. Limits are a tool you choose, not a punishment.',
          quiz: { q: 'Why is a self-set constraint useful?', options: ['It makes the work look professional', 'It narrows the choices so you can start and judge the result', 'It guarantees the piece will be short'], a: 1 }
        },
        {
          title: 'Finish small things',
          body: 'A finished 30-second piece teaches more than an abandoned 30-minute one, because finishing shows you every weak joint. Ship small and often, then let the next one be a little more ambitious. Volume is how taste catches up with ambition.',
          quiz: { q: 'What is the main benefit of finishing small pieces often?', options: ['You build a bigger portfolio faster', 'You see where the work breaks and improve the next one', 'You avoid needing feedback from anyone'], a: 1 }
        },
        {
          title: 'Keep a log of what you made',
          body: 'Write one line after each session: what you tried, what worked, what felt off. A month of lines tells you more about your taste than any single project does. The log is also the fastest cure for the feeling that you have made nothing.',
          quiz: { q: 'What should each entry in the log contain?', options: ['Only the finished piece', 'What you tried and what worked or felt off', 'A score out of ten for your talent'], a: 1 }
        }
      ]
    },
    {
      id: 'writing-well',
      strand: 'More',
      title: 'Writing well',
      blurb: 'Plain, concrete sentences: cut the throat-clearing, use nouns and verbs that can be seen, and one idea per paragraph.',
      lessons: [
        {
          title: 'Cut the throat-clearing',
          body: 'Most first drafts start with a warm-up the reader does not need. Read the paragraph aloud and delete everything before the first sentence that says something. Almost always the paragraph begins one or two sentences in.',
          quiz: { q: 'What is the fastest way to find the real start of a paragraph?', options: ['Count its sentences', 'Read it aloud and cut everything before the first real claim', 'Add a question at the top'], a: 1 }
        },
        {
          title: 'Concrete nouns, strong verbs',
          body: 'Abstract words hide; concrete ones show. Instead of "there was a vehicle incident", write "the van clipped the gate". Strong verbs carry meaning without adverbs, so you can cut the words that prop up weak ones.',
          quiz: { q: 'Which sentence is more concrete?', options: ['A person experienced discomfort', 'The van clipped the gate', 'There was an issue with the vehicle'], a: 1 }
        },
        {
          title: 'One idea per paragraph',
          body: 'A paragraph is a single move in the argument. If you can split it with "also", it probably wants to be two paragraphs. Short paragraphs give the reader somewhere to breathe and make your structure visible at a glance.',
          quiz: { q: 'When should you split a paragraph?', options: ['When it holds more than one idea', 'When it is longer than two sentences', 'When it does not contain a quote'], a: 0 }
        },
        {
          title: 'Read it out loud',
          body: 'Your ear catches what your eye skips: the run-on, the repeated word, the sentence that dies halfway. Read the draft out loud once without editing, then mark the two places you stumbled. Fix those and leave the rest alone.',
          quiz: { q: 'What are you listening for when you read a draft aloud?', options: ['Stumbles, run-ons and repeated words', 'The exact word count', 'Fancy vocabulary'], a: 0 }
        }
      ]
    },
    {
      id: 'storytelling',
      strand: 'More',
      title: 'Storytelling',
      blurb: 'A character who wants something, a change that costs them, and a turn at the end. Structure you can use in a caption or a screenplay.',
      lessons: [
        {
          title: 'Start with change',
          body: 'A story begins where the ordinary day breaks: a door opens, a message arrives, a routine stops working. Open on that disruption, not on the backstory. The reader will learn who the person is from how they react to it.',
          quiz: { q: 'What should the opening of a story show?', options: ["The character’s full history", 'The moment the ordinary day breaks', 'A description of the setting'], a: 1 }
        },
        {
          title: 'Give the character a want',
          body: 'A want is what the character is chasing; a need is what they actually require. Make the want specific and visible — a job, a score, a letter answered — and let the story put obstacles in its way. Without a want there is nothing to root for.',
          quiz: { q: 'What is the difference between a want and a need?', options: ['The want is what they chase; the need is what they actually require', 'They are the same thing', 'The want is what the narrator wants'], a: 0 }
        },
        {
          title: 'Then, but, therefore',
          body: 'Shape the middle as a chain: something happens, but a complication blocks it, therefore the character tries a new tack. Each link raises the cost of failing. This is the same engine as the three-act structure, small enough to fit in a sentence.',
          quiz: { q: 'What does a "but" in the then/but/therefore chain do?', options: ['Repeats the last event', 'Adds a complication that raises the stakes', 'Ends the story'], a: 1 }
        },
        {
          title: 'End on the turn',
          body: 'A satisfying ending shows what changed — in the world, in the character, or in what the reader understands. It does not need to resolve everything; it needs to answer the question the opening asked. Stop just after the turn.',
          quiz: { q: 'What makes an ending feel finished?', options: ['Every loose end is tied', 'It shows what changed in answer to the opening', 'It repeats the opening line'], a: 1 }
        }
      ]
    },
    {
      id: 'design-taste',
      strand: 'More',
      title: 'Design taste',
      blurb: 'Taste is a library you build on purpose: collect good references, name why they work, and edit by subtraction.',
      lessons: [
        {
          title: 'Taste is a library',
          body: 'Good taste is a stock of references you can call on, not a feeling you are born with. Save ten pieces of work you admire and write one line about what each does well. The library does the work for you at the moment you are stuck.',
          quiz: { q: 'How do you build taste according to the lesson?', options: ['Study only famous designers', 'Collect references and name what each does well', 'Avoid looking at other people’s work'], a: 1 }
        },
        {
          title: 'One idea per screen',
          body: 'Every screen should be able to answer what it is for in a single sentence. One strong anchor, one accent, one thing that matters most beats a busy page where everything is important. Decide the hierarchy before you style anything.',
          quiz: { q: 'What is the rule of one idea per screen?', options: ['Each screen has one clear anchor and one accent', 'Each screen uses one colour only', 'Each screen shows one word'], a: 0 }
        },
        {
          title: 'Steal the principle, not the picture',
          body: 'Copying a layout gives you a pale copy; copying the reason behind it gives you something that works again. When a piece impresses you, ask what rule it is obeying — alignment, contrast, rhythm — and reuse the rule. The picture stays theirs.',
          quiz: { q: 'What should you take from a design you admire?', options: ['Its exact layout', 'The principle that makes it work', 'Its colour palette'], a: 1 }
        },
        {
          title: 'Edit by subtraction',
          body: 'The last pass is almost always removing: one border, one label, one colour that competes with the anchor. Cover a piece and ask what is doing the work; if a detail is not supporting that, cut it. Space and silence are decisions too.',
          quiz: { q: 'What does "edit by subtraction" mean?', options: ['Remove anything that is not doing work', 'Make everything smaller', 'Limit yourself to one font'], a: 0 }
        }
      ]
    },
    {
      id: 'colour-and-type',
      strand: 'More',
      title: 'Colour and type',
      blurb: 'Contrast, temperature, and pairing: how to pick colours with intent and type that carries a hierarchy.',
      lessons: [
        {
          title: 'Contrast first',
          body: 'Text has to be readable before it can be beautiful: body text needs roughly 4.5:1 contrast against its ground, and 3:1 for large type or icons. Check the numbers rather than trusting your eye on a bright screen. Nice colours that fail contrast are decoration, not design.',
          quiz: { q: 'What is the minimum contrast for body text?', options: ['2:1', '4.5:1', '10:1'], a: 1 }
        },
        {
          title: 'Warm and cool',
          body: 'Warm colours come forward and cool ones recede, which is why a warm accent reads as "here" on a cool ground. Use one temperature as the stage and the other as the event. If everything is warm, nothing feels warm.',
          quiz: { q: 'What does a warm accent on a cool ground do?', options: ['Recedes into the background', 'Reads as the thing to look at', 'Makes the page look colder'], a: 1 }
        },
        {
          title: 'One family, three weights',
          body: 'A single type family used at three weights — regular for body, semibold for headings, bold for display — looks more confident than three different fonts. Use size and weight to build the hierarchy, not extra families. Add a mono face only for numbers and labels, where alignment matters.',
          quiz: { q: 'How should a hierarchy be built first?', options: ['With more font families', 'With size and weight within one family', 'With colour alone'], a: 1 }
        },
        {
          title: 'Measure and pair',
          body: 'Measure is the length of a line of text: aim for about 45–75 characters for comfortable body copy. Pair a display face with a plain body face for contrast, and keep the line height loose enough to let the eye find the next line. Good typography is mostly spacing.',
          quiz: { q: 'What is "measure" in typography?', options: ['The line length of text', 'The font size in points', 'The space between letters'], a: 0 }
        }
      ]
    },
    {
      id: 'photography',
      strand: 'More',
      title: 'Photography',
      blurb: 'Light, framing, and distance: the three choices that decide whether a photograph is remembered.',
      lessons: [
        {
          title: 'Find the light first',
          body: 'Before the subject, look for the light: where it falls, how soft it is, which way it comes from. A plain subject in good light beats an interesting subject in flat light. Walk around a scene until you see the light making something of it.',
          quiz: { q: 'What should you look for before choosing a subject?', options: ['The light and the direction it comes from', 'The newest camera setting', 'The best angle for a portrait'], a: 0 }
        },
        {
          title: 'Frame in threes',
          body: 'Split the frame into thirds and place your subject on a line or at a crossing point, not dead centre. It gives the eye somewhere to travel and makes the image feel intentional. Then check the edges: stray objects and cut-off heads ruin more frames than bad focus.',
          quiz: { q: 'Why place the subject on a third line?', options: ['It makes the picture steadier', 'It gives the eye somewhere to travel', 'It balances the colour automatically'], a: 1 }
        },
        {
          title: 'Get closer',
          body: 'Most first shots are taken from where a bystander would stand. Step in until the subject fills the frame, or change your angle so the background reinforces the story. Closer is usually more specific and more interesting.',
          quiz: { q: 'What is the common fix suggested in the lesson?', options: ['Step closer or change the angle', 'Zoom out to show more context', 'Wait for better weather'], a: 0 }
        },
        {
          title: 'Take the second shot',
          body: 'The first frame is your warm-up; the good one usually comes right after. Shoot a few variations — a different distance, a different moment — and review them later on a bigger screen. Choose the frame where the gesture or the light peaked.',
          quiz: { q: 'Why take several frames of the same scene?', options: ['To use up the card', 'Because the best frame usually comes after the first', 'To make editing harder'], a: 1 }
        }
      ]
    },
    {
      id: 'film-and-editing',
      strand: 'More',
      title: 'Film and editing',
      blurb: 'Cuts, coverage and the first three seconds: the grammar that makes a short film read clearly.',
      lessons: [
        {
          title: 'Cut on the action',
          body: 'A cut hides best when it happens while something is moving: a hand, a step, a turn. Cut mid-motion and the eye follows the action rather than the edit. Static frames cut against static frames feel like a jump.',
          quiz: { q: 'Where should you place a cut for a clean transition?', options: ['During movement', 'Between two static shots', 'On a black frame'], a: 0 }
        },
        {
          title: 'Shoot coverage',
          body: 'Get a wide for geography, a medium for the action, and a close-up for the feeling. With all three you can shape the scene in the edit instead of being trapped in one angle. Coverage is cheap on set and impossible to add later.',
          quiz: { q: 'What does coverage let you do in the edit?', options: ['Change the story after the fact', 'Shape the scene from several angles and shot sizes', 'Improve the music track'], a: 1 }
        },
        {
          title: "Show, don’t tell with sound",
          body: 'A sound heard before the picture that causes it pulls the viewer into the next scene. A door closing off-screen, footsteps, a kettle — they tell the eye where to go next. Sound can carry a plot point that would cost a line of dialogue.',
          quiz: { q: 'What can an off-screen sound do?', options: ['Pull the viewer into the next moment', 'Fix a bad exposure', 'Replace the need for any picture'], a: 0 }
        },
        {
          title: 'Win the first three seconds',
          body: 'A short film is judged in the first three seconds: the image and the sound have to promise something. Start on the most striking frame you have and explain after. If the opening can be cut, it is not the opening.',
          quiz: { q: 'What should the first three seconds do?', options: ['Explain the plot', 'Promise something with an image and sound', 'Introduce every character'], a: 1 }
        }
      ]
    },
    {
      id: 'music-theory',
      strand: 'More',
      title: 'Music theory',
      blurb: 'A short route through notes, thirds and rhythm: intervals, triads, the grid, and why a cadence feels finished.',
      lessons: [
        {
          title: 'Intervals are distances',
          body: 'An interval is the distance between two notes, counted in steps of the scale: a second is neighbouring notes, a fifth is seven semitones. Each interval has its own colour — a fifth sounds open, a third warm, a second tense. Learn to hear the distance, not just the names.',
          quiz: { q: 'A fifth is how many semitones?', options: ['5', '7', '12'], a: 1 }
        },
        {
          title: 'Chords are stacked thirds',
          body: 'A basic triad takes a root note, adds a third above it, then another third: the major or minor chord. The middle note decides the mood — one semitone changes it from bright to dark. Almost every song you know is built from a handful of these shapes.',
          quiz: { q: 'What decides whether a triad is major or minor?', options: ['The root note', 'The third above the root', 'The loudest note'], a: 1 }
        },
        {
          title: 'Rhythm is a grid',
          body: 'Beats divide the bar into a grid, and accents on or off the grid create feel. Count in fours and clap on 2 and 4 to hear where the backbeat sits. Most groove comes from what is left out of the grid as much as what is played.',
          quiz: { q: 'Where does the backbeat usually fall in 4/4?', options: ['Beats 1 and 3', 'Beats 2 and 4', 'Between every beat'], a: 1 }
        },
        {
          title: 'Why a cadence sounds finished',
          body: 'A cadence is the pair of chords that closes a phrase, most simply the fifth chord resolving to the first. The tension of the fifth wants to fall home, the way a question wants an answer. End on the fifth instead and the phrase hangs open for the next line.',
          quiz: { q: 'Which cadence sounds most finished?', options: ['Fifth chord to first chord', 'First chord to fifth chord', 'Two chords of the same type'], a: 0 }
        }
      ]
    }
  ];
  root.CANON = root.CANON || [];
  for (var i = 0; i < courses.length; i++) root.CANON.push(courses[i]);
})(typeof window !== 'undefined' ? window : globalThis);
