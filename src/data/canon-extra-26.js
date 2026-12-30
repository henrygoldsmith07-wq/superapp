/* Dayward canon — extra courses, strand "More" (wave 2, file 26).
 * Pushes 8 courses into window.CANON. Each course:
 *   { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a } }] }
 */
(function () {
  var CANON = window.CANON = window.CANON || [];
  CANON.push(
    {
      id: 'more-learning-how-to-learn',
      strand: 'More',
      title: 'Learning how to learn',
      blurb: 'How memory actually works, and the study habits that follow from it.',
      lessons: [
        { title: 'Testing beats re-reading', body: 'Trying to remember something does more than reading it again: the effort of retrieval is what strengthens the memory. Re-reading feels productive because the text gets easier, but that fluency is not learning.', quiz: { q: 'Which scores you higher on a later test?', options: ['Re-reading the chapter twice', 'Quizzing yourself on it', 'Highlighting the key phrases'], a: 1 } },
        { title: 'Space it out', body: 'The same amount of study spread across days beats one long block, because each session arrives when the memory has faded a little and has to be rebuilt. Gaps of a day, then a few days, then a week work well.', quiz: { q: 'You have 3 hours to learn a topic over a week. Best plan?', options: ['One 3-hour block the night before', 'Three 1-hour sessions on separate days', 'Six 30-minute sessions on the same day'], a: 1 } },
        { title: 'Mix the problem types', body: 'Interleaving — alternating between related topics or problem types in one session — feels harder and sloppier than blocked practice. That difficulty is the point: you learn to pick the right method, not just run the last one you practised.', quiz: { q: 'Interleaving practice usually feels ___ and works ___.', options: ['easier; worse', 'harder; better', 'harder; the same'], a: 1 } },
        { title: 'Explain it simply', body: 'After a session, close the notes and explain the idea out loud, as if to a friend with no background. The place where your explanation turns vague is exactly where your understanding has a hole.', quiz: { q: 'What does the Feynman-style explanation reveal?', options: ['Where the understanding is still thin', 'How fast you read the chapter', 'Whether the notes look neat'], a: 0 } }
      ]
    },
    {
      id: 'more-memory-and-recall',
      strand: 'More',
      title: 'Memory and recall',
      blurb: 'The limits of working memory, and the tricks that get round them.',
      lessons: [
        { title: 'Working memory is tiny', body: 'You can hold about four chunks of information in mind at once, and only for seconds without rehearsal. Most study trouble is really this limit, not a character flaw.', quiz: { q: 'Roughly how many chunks can working memory hold at once?', options: ['About four', 'About twelve', 'About twenty'], a: 0 } },
        { title: 'Chunk it', body: 'A chunk is a group of items your memory treats as one thing: a phone number in three parts, a word instead of its letters. Expertise is largely a stock of bigger chunks, which is why an expert sees a pattern where a beginner sees twelve pieces.', quiz: { q: 'What is a chunk?', options: ['A long list of facts', 'A group of items stored as one unit', 'A single random digit'], a: 1 } },
        { title: 'Recall is a skill of its own', body: 'Memory fails at the moment of recall far more often than at the moment of storage. Practising the route back in — from a cue, a question, a blank page — is what makes knowledge usable.', quiz: { q: 'What should you practise, besides learning the material?', options: ['The route back to it, from a cue', 'Writing it out neatly', 'Reading it at speed'], a: 0 } },
        { title: 'Sleep is part of the process', body: 'A night of sleep consolidates new memories and trims what did not matter. The last thing you review before bed is not the only thing you will keep, but a good night gives the day’s learning a second pass.', quiz: { q: 'Which habit helps memory consolidate?', options: ['A full night of sleep', 'Staying up to re-read', 'Skipping breakfast'], a: 0 } }
      ]
    },
    {
      id: 'more-note-taking-systems',
      strand: 'More',
      title: 'Note-taking systems',
      blurb: 'Notes written for the person you will be in a month, not for the page.',
      lessons: [
        { title: 'Write for your future self', body: 'A note is a message to someone who has forgotten the context: you, later. If it cannot be understood without the source open beside it, it is a transcript, not a note.', quiz: { q: 'What makes a note a note rather than a transcript?', options: ['It is short', 'It makes sense without the source', 'It is written by hand'], a: 1 } },
        { title: 'The Cornell page', body: 'Divide the page into a narrow cue column and a wide notes column, with a summary strip at the bottom. Cover the notes, answer from the cues, then write the summary from memory — the layout makes recall practice the natural next step.', quiz: { q: 'What is the cue column for?', options: ['Questions to test yourself from', 'A list of sources', 'Decoration'], a: 0 } },
        { title: 'Atomic notes', body: 'A slip-box (Zettelkasten) keeps one idea per note, titled like a claim, and links it to related notes. Small notes can be recombined and found again; a forty-page document cannot.', quiz: { q: 'The Zettelkasten approach prefers:', options: ['One long running document', 'One idea per note, linked to others', 'Only highlighters and margin marks'], a: 1 } },
        { title: 'Progressive summarisation', body: 'Layer the compression over time: bold the best sentence in each paragraph on the first read, highlight the best bold on a second pass, then pull a short summary to the top. Each pass is cheap and makes the note easier to reuse.', quiz: { q: 'What is the first layer of progressive summarisation?', options: ['A one-page rewrite', 'Bolding the key sentences', 'Deleting the note'], a: 1 } }
      ]
    },
    {
      id: 'more-speed-reading',
      strand: 'More',
      title: 'Speed reading',
      blurb: 'What speed reading can and cannot do — and how to read faster with more.',
      lessons: [
        { title: 'The honest limit', body: 'Past a certain pace you stop reading and start sampling: you can skip faster, but you cannot squeeze more comprehension per word than you have attention for. Treat speed as a dial you set by purpose, not a skill you max out.', quiz: { q: 'What happens when you push speed past your comprehension limit?', options: ['You sample and skip, losing detail', 'Your eyes learn to read two lines at once', 'Nothing changes'], a: 0 } },
        { title: 'Stop the regressions', body: 'Many readers re-read the same line two or three times without noticing. A finger or a cursor gliding just under the text keeps the eyes moving forward and cut regressions sharply.', quiz: { q: 'What does a pointer under the text help with?', options: ['Stopping back-and-forth re-reading', 'Subvocalising', 'Memorising the page'], a: 0 } },
        { title: 'Skim, then read, then recall', body: 'A fast first pass — headings, first sentences, bold words — builds a map so the real read lands in place. Finish by closing the text and writing what you kept, which is also the test that the speed did not cost you understanding.', quiz: { q: 'What is the right order for reading something hard?', options: ['Read, then skim, then recall', 'Skim, read, recall', 'Recall, skim, read'], a: 1 } },
        { title: 'Choose what not to read', body: 'The biggest speed gain is selection: the article you skip costs no time at all. Spend the saved minutes on the few pages that deserve a slow read.', quiz: { q: 'What is the cheapest way to read faster overall?', options: ['Skipping pages that do not matter', 'Reading every page twice as fast', 'Never reading at all'], a: 0 } }
      ]
    },
    {
      id: 'more-attention-and-focus',
      strand: 'More',
      title: 'Attention and focus',
      blurb: 'What focus is, why it fails, and how to set the conditions for it.',
      lessons: [
        { title: 'A narrow spotlight', body: 'Attention illuminates a narrow patch of what is in front of you and dims the rest. You cannot widen the beam much, but you can choose where it points and remove the things that pull it away.', quiz: { q: 'Attention is best thought of as:', options: ['A wide floodlight', 'A narrow spotlight', 'A muscle that never tires'], a: 1 } },
        { title: 'Switching has a price', body: 'Every time you move from one task to another, part of you stays on the first one — attention residue. The cost is not the glance at the phone; it is the minutes afterwards spent half elsewhere.', quiz: { q: 'What is attention residue?', options: ['Part of your mind still on the previous task', 'Leftover notifications', 'Unread messages'], a: 0 } },
        { title: 'Set the room, not the willpower', body: 'Willpower loses to a one-tap distraction. Put the phone in another room, close the extra tabs, decide what you are working on before you sit down — make the focused action the easy one.', quiz: { q: 'Which works better than relying on willpower?', options: ['Changing the environment', 'Promising yourself harder', 'Working longer hours'], a: 0 } },
        { title: 'A target and a time box', body: 'Focus needs a job small enough to start and a finish line: “draft the first section for 25 minutes” beats “work on the report”. The timer is a permission slip to stop, which makes starting easier.', quiz: { q: 'What does a time box do?', options: ['Makes the task smaller than the todo list', 'Guarantees a finished project', 'Replaces sleep'], a: 0 } }
      ]
    },
    {
      id: 'more-digital-minimalism',
      strand: 'More',
      title: 'Digital minimalism',
      blurb: 'Use the tools; do not let the tools use the day.',
      lessons: [
        { title: 'Default to silence', body: 'Every buzz borrows the next minute and some of the one after. Turn off everything that is not a person you would answer, and let the rest arrive when you choose to look.', quiz: { q: 'Which notification deserves to interrupt you by default?', options: ['A person you would actually answer', 'An app’s weekly recap', 'A news alert'], a: 0 } },
        { title: 'What feeds optimise for', body: 'The feed is not a neutral list: it is tuned to keep you scrolling, because your attention is what is being sold. Remembering who the product is for explains why it feels hard to put down.', quiz: { q: 'Why do feeds feel hard to put down?', options: ['They are optimised to keep you scrolling', 'They are rationed by the hour', 'They only show what you searched for'], a: 0 } },
        { title: 'Rip out the feed', body: 'Many apps are useful for one job — messages, maps, notes — and harmful for the rest. Delete the feed, keep the utility, and if you miss the screen you can go looking for it on a computer.', quiz: { q: 'What is the move suggested for a useful app with a bad feed?', options: ['Keep the tool, remove the feed', 'Delete everything and shout about it', 'Use it more mindfully'], a: 0 } },
        { title: 'Choose your tools on purpose', body: 'A minimal phone is not empty, it is chosen: a short list of tools you opted into for a reason. Re-check the list every few months — apps creep back in silently.', quiz: { q: 'Digital minimalism means:', options: ['No technology at all', 'A short list of tools you chose on purpose', 'Using whatever is preinstalled'], a: 1 } }
      ]
    },
    {
      id: 'more-deep-work',
      strand: 'More',
      title: 'Deep work',
      blurb: 'Long stretches of undistracted thinking — the skill that is getting scarce.',
      lessons: [
        { title: 'Deep versus shallow', body: 'Deep work is thinking hard at the edge of your ability without distraction; shallow work is the logistical stuff you can do while distracted. Most jobs need both, but only the first one compounds.', quiz: { q: 'Which task is deep work?', options: ['Writing a difficult first draft', 'Answering quick emails', 'Sorting folders'], a: 0 } },
        { title: 'Rituals beat intentions', body: 'Pick a place, a start time and a clear finishing rule — “9:00 to 11:00 at the desk, phone in the drawer”. A ritual takes the day’s first decision out of your hands, which is where deep work usually fails.', quiz: { q: 'Why do rituals help deep work start?', options: ['They remove the decision to start', 'They are shorter than plans', 'They impress other people'], a: 0 } },
        { title: 'Get bored on purpose', body: 'If every gap in the day gets filled with a screen, your brain learns it never has to tolerate a dull minute — and it will reach for the phone the moment work gets hard. Practise walking and waiting without it.', quiz: { q: 'Why does tolerance for boredom matter?', options: ['It makes hard work possible without escaping', 'It makes you more interesting', 'It saves battery'], a: 0 } },
        { title: 'Shut down properly', body: 'End the workday with a short review: what is done, what is next, when you pick it up again. The tidy ending tells your mind the day is closed, so the evening is not spent half at the desk.', quiz: { q: 'What is the point of the shutdown routine?', options: ['Telling your mind the day is closed', 'Proving you worked hard', 'Avoiding tomorrow’s work'], a: 0 } }
      ]
    },
    {
      id: 'more-attention-residue',
      strand: 'More',
      title: 'Attention residue',
      blurb: 'Why your mind stays on the last tab — and how to clear it.',
      lessons: [
        { title: 'The half-finished mind', body: 'When you switch away from an unfinished task, part of your attention stays glued to it. That residue slows the next task down even when the first one looked “done enough”.', quiz: { q: 'What causes attention residue?', options: ['Switching away from an unfinished task', 'Too much sleep', 'A quiet room'], a: 0 } },
        { title: 'Write the next step', body: 'The mind keeps looping on unfinished work because it fears it will be forgotten. Writing the very next action — “open the file, fix table 2” — is a promise that lets you put the task down cleanly.', quiz: { q: 'What quiets an unfinished-task loop?', options: ['Writing down the next concrete step', 'Checking it one more time', 'Starting over'], a: 0 } },
        { title: 'Close the tab properly', body: 'Before moving on, name what is unfinished and when you will return to it. A task closed with a time is easier to leave than one that merely got interrupted.', quiz: { q: 'Which closing leaves the least residue?', options: ['“I will pick this up at 14:00”', '“I will get back to this later”', 'Just closing the laptop'], a: 0 } },
        { title: 'Batch the context switches', body: 'Every switch costs a little even when done well. Group similar tasks — all the calls, all the admin, all the writing — and cut the number of switches instead of trying to make each one faster.', quiz: { q: 'How do you reduce the total cost of switching?', options: ['Group similar tasks together', 'Switch faster between tasks', 'Do everything at once'], a: 0 } }
      ]
    }
  );
})();
