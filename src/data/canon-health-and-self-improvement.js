/* Dayward Learning Canon — Health and self-improvement.
 * UMD-style data file: exports the course array in Node and pushes it into window.CANON in the browser.
 * Pure data, no DOM. Schema: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a } }] }
 */
(function (root, factory) {
  var courses = factory();
  if (typeof module === 'object' && module.exports) { module.exports = courses; return; }
  root.CANON = root.CANON || [];
  for (var i = 0; i < courses.length; i++) root.CANON.push(courses[i]);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return [
    {
      id: 'health-fitness',
      strand: 'health-and-self-improvement',
      title: 'Fitness and resistance training',
      blurb: 'Progressive overload, enough protein and a few hard sets per muscle: strength is a skill built over time.',
      lessons: [
        {
          title: 'Progressive overload is the whole game',
          body: 'Muscles adapt to increasing demand, so add weight, reps or sets over weeks rather than repeating the same workout. Track every session; if a lift has not moved in a month, change the stimulus.',
          quiz: { q: 'Progressive overload means...', options: ['lifting the same weight forever', 'gradually increasing weight, reps or sets', 'training until you are sore'], a: 1 }
        },
        {
          title: 'Train the basics twice a week',
          body: 'Squat, hinge, push, pull, carry — two to three sessions a week builds most of the benefit. The big compound lifts give you the most muscle and strength per minute spent.',
          quiz: { q: 'How often is enough to build most of the benefit?', options: ['once a month', 'two to three sessions a week', 'twice a day every day'], a: 1 }
        },
        {
          title: 'Volume and effort',
          body: 'Roughly 10–20 hard sets per muscle group per week, taken close to failure with one to three reps in reserve, is a reliable target for growth. Doing two more reps than last week beats a perfect plan you never repeat.',
          quiz: { q: 'How many hard sets per muscle group per week is a reasonable target?', options: ['1–2', '10–20', '100+'], a: 1 }
        },
        {
          title: 'Recovery is part of the session',
          body: 'Muscle grows after training, not during it, so seven to nine hours of sleep, a rest day or two a week and enough food are the actual builders. Soreness is a poor progress marker; the log is the honest one.',
          quiz: { q: 'Muscle grows mainly...', options: ['during the workout', 'after training, with food and sleep', 'only on rest days with no training'], a: 1 }
        }
      ]
    },
    {
      id: 'health-nutrition',
      strand: 'health-and-self-improvement',
      title: 'Nutrition and protein',
      blurb: 'Energy balance decides weight; protein, fibre and whole foods decide what that weight is made of.',
      lessons: [
        {
          title: 'Energy balance comes first',
          body: 'Weight trends follow calories in versus calories out, though the body fights sudden changes. Aim for a small deficit or surplus of about 300–500 calories and judge it over four weeks, not one day.',
          quiz: { q: 'A sensible way to judge a diet is...', options: ['after one day', 'over four weeks', 'by how extreme it feels'], a: 1 }
        },
        {
          title: 'Protein protects muscle',
          body: 'Aim for roughly 1.6–2.2 grams of protein per kilogram of body weight per day, spread across meals. It is the most filling macronutrient, keeps muscle during a cut and costs more energy to digest.',
          quiz: { q: 'How much protein per kg of bodyweight per day is a common target?', options: ['0.2–0.4 g', '1.6–2.2 g', '10 g'], a: 1 }
        },
        {
          title: 'Fibre, plants and the 80/20 rule',
          body: 'Target about 30 grams of fibre a day from vegetables, fruit, beans and whole grains, and keep ultra-processed food to roughly 20% of calories. The best diet is the one you can keep for five years.',
          quiz: { q: 'The 80/20 rule here means...', options: ['eat 80% protein', 'aim for about 80% whole foods and 20% treats', 'train 80% of the time'], a: 1 }
        },
        {
          title: 'Hydration and alcohol',
          body: 'Drink water to thirst rather than forcing litres, because heat and training matter more than any eight-glasses rule. Alcohol costs sleep quality and adds empty calories, so keep the average low.',
          quiz: { q: 'Which nutrient most fills you up and protects muscle in a deficit?', options: ['Sugar', 'Protein', 'Alcohol'], a: 1 }
        }
      ]
    },
    {
      id: 'health-sleep',
      strand: 'health-and-self-improvement',
      title: 'Sleep: the night shift',
      blurb: 'Seven to nine hours of regular sleep is the cheapest performance drug there is — and the one most people skip.',
      lessons: [
        {
          title: 'Why sleep is non-negotiable',
          body: 'Adults need roughly seven to nine hours, and short sleep slows reaction time, appetite regulation and memory. Staying awake for 17–19 hours impairs performance about as much as mid-level alcohol impairment.',
          quiz: { q: 'How many hours do most adults need?', options: ['4–5', '7–9', '10–12'], a: 1 }
        },
        {
          title: 'Regular wake time anchors everything',
          body: 'Going to bed and waking at the same times, especially waking, sets the body clock more reliably than any bedtime hack. Morning daylight within an hour of waking strengthens it further.',
          quiz: { q: 'Which cue most reliably sets your body clock?', options: ['A consistent wake time and morning light', 'Going to bed whenever', 'Late-night screen time'], a: 0 }
        },
        {
          title: 'Light and caffeine timing',
          body: 'Bright light at night delays melatonin, so dim screens and lights in the last hour before bed. Caffeine has a half-life of about five to six hours, so an afternoon coffee is still working at bedtime.',
          quiz: { q: 'Caffeine has a half-life of roughly...', options: ['30 minutes', '5–6 hours', '2 days'], a: 1 }
        },
        {
          title: 'Pressure: the 20-minute rule',
          body: 'If you cannot sleep after roughly 20 minutes, get up and do something boring in dim light until drowsy. A wind-down routine — shower, stretch, notes for tomorrow — gives the brain permission to switch off.',
          quiz: { q: 'If you cannot sleep after about 20 minutes in bed, you should...', options: ['lie there trying harder', 'get up and do something dull in dim light', 'have a strong coffee'], a: 1 }
        }
      ]
    },
    {
      id: 'health-walking',
      strand: 'health-and-self-improvement',
      title: 'Walking: the underrated base',
      blurb: 'A daily walk is the cheapest health intervention on the list: low injury risk, big benefits, and it stacks with everything else.',
      lessons: [
        {
          title: 'The step count that matters',
          body: 'Large studies find mortality risk falls steeply up to about 7,000–8,000 steps a day for adults over 60 and 8,000–10,000 for younger adults, then levels off. You do not need 10,000 to get most of the benefit.',
          quiz: { q: 'Mortality risk falls steeply up to roughly what daily step count?', options: ['1,000', '7,000–8,000', '30,000'], a: 1 }
        },
        {
          title: 'Walk after meals',
          body: 'A ten-minute walk after eating blunts the blood-sugar spike better than the same walk at another time. It is also the easiest way to add movement without needing the gym.',
          quiz: { q: 'When is the best time to walk for blood sugar?', options: ['Right after a meal', 'Before eating', 'Only on an empty stomach'], a: 0 }
        },
        {
          title: 'Outdoors beats the treadmill',
          body: 'Time outside adds daylight and mood benefits that a treadmill misses, and a brisk pace (you can talk but not sing) is enough for cardiovascular gain. Distance matters less than regularity.',
          quiz: { q: 'A brisk walking pace is best described as...', options: ['you can talk but not sing', 'you cannot speak', 'strolling'], a: 0 }
        },
        {
          title: 'Make it the default',
          body: 'Take calls walking, park further away and pair the walk with a podcast or a friend. Walking becomes a habit that survives busy weeks and sore days when it is the easy option.',
          quiz: { q: 'Which makes walking more likely to stick?', options: ['Making it a social ritual or walking the phone calls', 'Waiting for perfect weather', 'Only doing it when motivated'], a: 0 }
        }
      ]
    },
    {
      id: 'health-habits',
      strand: 'health-and-self-improvement',
      title: 'Environment design and habits',
      blurb: 'You do not rise to your goals; you fall to the friction of your environment.',
      lessons: [
        {
          title: 'Habits are cue, routine, reward',
          body: 'Every habit is a loop: a cue triggers a routine that delivers a reward. To build one, make the cue obvious and the reward immediate; to break one, remove the cue or make the routine harder.',
          quiz: { q: 'The habit loop is...', options: ['cue, routine, reward', 'plan, fail, try', 'idea, feeling, action'], a: 0 }
        },
        {
          title: 'Cut friction to 20 seconds',
          body: 'Make the wanted behaviour 20 seconds easier — trainers by the door, phone charging in another room — and the unwanted one 20 seconds harder. Small friction changes beat big bursts of willpower.',
          quiz: { q: 'The 20-second rule says to...', options: ['make good habits easier and bad ones harder', 'work for 20 seconds then rest', 'give up after 20 days'], a: 0 }
        },
        {
          title: 'Implementation intentions and stacking',
          body: 'Write "When X happens, I will do Y" and attach new habits to existing ones: after brushing my teeth, I stretch. Specific if-then plans roughly double follow-through in research.',
          quiz: { q: 'An implementation intention is...', options: ['a goal you write down', 'an if-then plan for a specific situation', 'a reward for failing'], a: 1 }
        },
        {
          title: 'Design the environment for identity',
          body: 'Surround yourself with people and cues that match who you are becoming: a gym bag at work, a journal on the pillow. Every rep is a vote for the person you want to be.',
          quiz: { q: 'Environment design works because...', options: ['it removes the need to rely on willpower', 'it guarantees success', 'it replaces practice'], a: 0 }
        }
      ]
    },
    {
      id: 'health-fear',
      strand: 'health-and-self-improvement',
      title: 'Fear and exposure',
      blurb: 'Avoidance keeps fear alive; structured exposure teaches the brain that the thing you are avoiding is survivable.',
      lessons: [
        {
          title: 'Avoidance feeds the fear',
          body: 'Each time you dodge what scares you, relief rewards the avoidance and the fear grows. The way out is deliberate, repeated exposure, not waiting until you feel brave.',
          quiz: { q: 'What tends to make a fear worse?', options: ['Avoiding the feared thing', 'Exposure', 'Slow breathing'], a: 0 }
        },
        {
          title: 'Build an exposure ladder',
          body: 'List the feared situation in steps from mildly uncomfortable to hard, then work up in order, staying with each step until the anxiety drops by about half. Repeat the step a few times before moving up.',
          quiz: { q: 'An exposure ladder orders feared situations...', options: ['from hardest to easiest', 'from mildly uncomfortable to hard', 'randomly'], a: 1 }
        },
        {
          title: 'Name the feeling and reappraise',
          body: 'Putting a label on fear — "this is my brain predicting danger, not danger itself" — reduces its grip. Long slow exhales, longer than the inhale, signal safety to the nervous system.',
          quiz: { q: 'A sign you are ready to move up a rung is...', options: ['you feel no fear at all', 'anxiety on the rung has dropped roughly by half', 'you finished it once in a panic'], a: 1 }
        },
        {
          title: 'Do it imperfectly',
          body: 'Shrink the task until it is doable: a two-minute call, one line of a scary email, one question in a meeting. Confidence comes from acting before feeling ready, not the other way round.',
          quiz: { q: 'Confidence usually comes from...', options: ['acting before you feel ready', 'waiting to feel ready', 'reading about other people'], a: 0 }
        }
      ]
    },
    {
      id: 'health-creative',
      strand: 'health-and-self-improvement',
      title: 'Creative hobbies: play as practice',
      blurb: 'Making things for no reason is serious brain food: it builds taste, tolerance for imperfection and a life outside outcomes.',
      lessons: [
        {
          title: 'Quantity beats quality',
          body: 'The pottery teacher who graded on volume produced better pots than the one grading on a single perfect pot, in a story from the book Art & Fear. Make a lot of imperfect things on purpose.',
          quiz: { q: 'The pottery class story suggests...', options: ['one perfect pot beats many', 'volume of attempts leads to better work', 'grading improves creativity'], a: 1 }
        },
        {
          title: 'Pick constraints, not blank pages',
          body: 'A blank page invites paralysis; a constraint — one colour, ten minutes, a single chord progression — makes the first move obvious. Constraints also give you something to break later.',
          quiz: { q: 'A constraint helps because...', options: ['it removes the blank page', 'it guarantees a masterpiece', 'it stops you learning'], a: 0 }
        },
        {
          title: 'Keep it outcome-free',
          body: 'Have one hobby where nobody is scoring you: play the instrument badly, draw in a cheap notebook, build the silly thing. Separating craft from outcome keeps the joy that makes practice sustainable.',
          quiz: { q: 'Keeping one hobby outcome-free...', options: ['wastes your time', 'keeps the joy that sustains practice', 'is only for beginners'], a: 1 }
        },
        {
          title: 'Steal like an honest artist',
          body: 'Copy the structure of what you love, not the finished words or images, and combine two influences to find your own voice. A notes app of small observations is raw material for years.',
          quiz: { q: 'Stealing like an artist means...', options: ['copying finished work', 'borrowing structure and combining influences', 'avoiding all influences'], a: 1 }
        }
      ]
    },
    {
      id: 'health-peace',
      strand: 'health-and-self-improvement',
      title: 'Peace practices: slowing the nervous system',
      blurb: 'Short, repeatable practices that shift you out of fight-or-flight and back into the present.',
      lessons: [
        {
          title: 'The physiological sigh',
          body: 'Inhale twice through the nose, then exhale slowly through the mouth — one or two rounds lowers stress within seconds. The long exhale is the active ingredient, and the double inhale reinflates the air sacs.',
          quiz: { q: 'The active ingredient in the physiological sigh is...', options: ['the double inhale', 'the long exhale', 'holding your breath'], a: 1 }
        },
        {
          title: 'Longer exhales',
          body: 'Counting four in, four hold, four out, four hold gives the mind a simple job while the body settles. A longer exhale than inhale, such as four in and six out, is the quickest switch for anxiety.',
          quiz: { q: 'For settling anxiety, breathing works best when...', options: ['inhale is longer than exhale', 'exhale is longer than inhale', 'you breathe only through your mouth'], a: 1 }
        },
        {
          title: 'Mindfulness in ten minutes',
          body: 'Focus on the breath, notice the mind wandering, and come back without judging yourself — the noticing and returning is the exercise. Ten minutes daily beats an hour once a month.',
          quiz: { q: 'Mindfulness is mostly the practice of...', options: ['emptying your mind', 'noticing wandering and returning', 'sitting for an hour'], a: 1 }
        },
        {
          title: 'Gratitude and time in green space',
          body: 'Name three specific things that went well today, because specificity beats generic thankfulness. Even twenty minutes in a park or a tree-lined street lowers cortisol and lifts mood.',
          quiz: { q: 'A gratitude practice works better when you...', options: ['repeat phrases you have heard', 'name specific things that went well', 'only do it on good days'], a: 1 }
        }
      ]
    },
    {
      id: 'health-humour',
      strand: 'health-and-self-improvement',
      title: 'Humour and wit: a trainable skill',
      blurb: 'Comedy is pattern recognition plus timing: notice absurdity, connect two distant ideas and leave a little space for the laugh.',
      lessons: [
        {
          title: 'Benign violations',
          body: 'Laughter often comes from a benign violation: something that breaks a rule and feels safe at the same time. Mismatched orders, mild contradictions and safe absurdities get the laugh.',
          quiz: { q: 'Benign violation theory says humour comes from...', options: ['a violation that feels safe', 'pure surprise with no tension', 'telling a story perfectly'], a: 0 }
        },
        {
          title: 'Callbacks and the rule of three',
          body: 'Set up an idea twice and break the pattern on the third mention, then return to a joke from earlier, which is a callback. Callbacks reward attention and are an easy win in conversation.',
          quiz: { q: 'A callback is...', options: ['a joke that returns to something said earlier', 'a phone call joke', 'explaining the joke'], a: 0 }
        },
        {
          title: 'Timing is the pause',
          body: 'Say the line and wait; comedians call the pause the pocket. Half a second of silence before the punchline does more for a joke than any word.',
          quiz: { q: 'Timing a joke depends most on...', options: ['talking faster', 'the pause before the punchline', 'using complicated words'], a: 1 }
        },
        {
          title: 'Practise observing',
          body: 'Keep a notes file of absurd things you notice, odd headlines and good lines you hear. Say "yes, and" in conversation and learn to laugh at yourself first, because it makes the room safe for everyone else.',
          quiz: { q: 'The rule of three works because...', options: ['lists always need three items', 'the third item breaks the pattern', 'three is a lucky number'], a: 1 }
        }
      ]
    }
  ];
});
