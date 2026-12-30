/* Canon extra courses - breathwork, mobility, posture, endurance, injury prevention, cold and heat, fasting, running form.
 * Appends to window.CANON; course shape: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a: 0..2 } }] }
 */
(function (root) {
  'use strict';
  var courses = [
    {
      id: 'breathwork',
      strand: 'More',
      title: 'Breathwork',
      blurb: 'Slow breathing you can use anywhere: how rate and nose breathing settle the body, and when a quick reset helps.',
      lessons: [
        {
          title: 'Breathe slower than you think',
          body: 'A comfortable slow rate is around six breaths a minute, roughly a four-second inhale and a six-second exhale. The longer exhale is the lever: it signals the body to settle, so spend your effort on the out-breath.',
          quiz: { q: 'Which part of the breath usually slows you down most?', options: ['A sharp inhale', 'A longer exhale', 'Holding your breath as long as possible'], a: 1 }
        },
        {
          title: 'Nose first',
          body: 'Nasal breathing filters, warms and humidifies the air and keeps the breath volume steady. If the nose feels airless, breathe smaller and slower rather than switching to your mouth.',
          quiz: { q: 'What should you do if nose breathing feels airless during a slow session?', options: ['Open your mouth wide and gulp', 'Breathe smaller and slower through the nose', 'Stop breathing for a minute'], a: 1 }
        },
        {
          title: 'Physiological sigh for a quick reset',
          body: 'Two inhales through the nose, then a long sigh out through the mouth drops arousal quickly. One to three rounds is enough before a hard moment; more is not better.',
          quiz: { q: 'What is the pattern of a physiological sigh?', options: ['One long inhale, hold, one exhale', 'Two nose inhales, then a long exhale', 'Rapid panting for 30 seconds'], a: 1 }
        },
        {
          title: 'Box breathing is optional',
          body: 'Even counts of four in, hold, out, hold suit some people and make others tense. Treat the count as a guide: if the holds feel strained, drop them and just lengthen the exhale.',
          quiz: { q: 'If holding your breath feels tense, what is the sensible adjustment?', options: ['Push the holds longer to adapt', 'Drop the holds and keep a longer exhale', 'Breathe only through the mouth'], a: 1 }
        }
      ]
    },
    {
      id: 'mobility-stretching',
      strand: 'More',
      title: 'Mobility and stretching',
      blurb: 'How to move joints through the range you actually own, and where stretching fits in a training week.',
      lessons: [
        {
          title: 'Mobility is range you control',
          body: 'Mobility is the range of motion you can own under control, not the furthest you can reach once. A slow shoulder circle or a deep squat you can pause in is a better daily measure than a one-off stretch.',
          quiz: { q: 'What separates mobility from a passive stretch?', options: ['How long you hold it', 'Whether you can control the range', 'Whether it is done standing'], a: 1 }
        },
        {
          title: 'Warm up with movement, not long holds',
          body: 'Before training, raise the temperature with five minutes of easy movement, then take the joints you are about to use through their range. Long static holds belong after the session, when the tissue is warm.',
          quiz: { q: 'What belongs just before training?', options: ['Long static holds', 'Easy movement and range work for the joints you will use', 'Only stretching the muscles you will not use'], a: 1 }
        },
        {
          title: 'Hold the stretch you can relax into',
          body: 'Stretch to a mild pull, not pain, and let the muscle relax instead of forcing it. Twenty to forty seconds per area, breathing steadily, is plenty; bouncing keeps the stretch reflex switched on.',
          quiz: { q: 'How long is a sensible stretch hold?', options: ['5 seconds', '20 to 40 seconds', '3 minutes minimum'], a: 1 }
        },
        {
          title: 'Consistency beats intensity',
          body: 'Little and often works: two minutes of hip or ankle mobility most days does more than one long session a week. Attach it to something you already do, like after brushing your teeth or after a run.',
          quiz: { q: 'What does this lesson recommend?', options: ['One long weekly session', 'Small daily mobility attached to an existing habit', 'Only mobility when you feel stiff'], a: 1 }
        }
      ]
    },
    {
      id: 'posture-ergonomics',
      strand: 'More',
      title: 'Posture and ergonomics',
      blurb: 'Set up a desk and a day of movement so no joint is stuck in one shape for hours.',
      lessons: [
        {
          title: 'The best posture is your next one',
          body: 'There is no single perfect sitting shape; the useful rule is to keep changing. Stand, shift or reset every 30 to 45 minutes so no joint or muscle holds one position for hours.',
          quiz: { q: 'What is the best posture?', options: ['Feet flat and back at 90 degrees at all times', 'The next one: posture you change often', 'Leaning back as far as possible'], a: 1 }
        },
        {
          title: 'Screen at eye level, elbows at the side',
          body: 'Set the top of the screen near eye level so the neck is not bent down for hours, and keep elbows near your ribs with shoulders relaxed. Wrists should float rather than rest on the desk edge.',
          quiz: { q: 'Where should the top of the screen sit?', options: ['Below chest height', 'Around eye level', 'Anywhere, as long as you lean forward'], a: 1 }
        },
        {
          title: 'The 20-20-20 eye rule',
          body: 'Every 20 minutes, look at something about 20 metres away for 20 seconds. It gives the focusing muscles a rest and doubles as a cue to change your sitting position too.',
          quiz: { q: 'What does the 20-20-20 rule ask you to do?', options: ['Train your neck for 20 seconds', 'Look 20 metres away for 20 seconds every 20 minutes', 'Stand for 20 minutes every hour'], a: 1 }
        },
        {
          title: 'Carrying and lifting',
          body: 'When lifting, keep the load close, hinge at the hips rather than rounding the back, and keep the path short. With a backpack, use both straps and tighten them so the load sits high on the back.',
          quiz: { q: 'How should a heavy box be lifted?', options: ['Close to the body, hinging at the hips', 'At arm length, bending the back', 'With a twist at the waist'], a: 0 }
        }
      ]
    },
    {
      id: 'endurance-training',
      strand: 'More',
      title: 'Endurance training',
      blurb: 'The three levers of endurance: an easy base, a long session that grows slowly, and one weekly dose of speed.',
      lessons: [
        {
          title: 'Easy means really easy',
          body: 'Most of your endurance work should be at a pace where you could hold a conversation. That builds the aerobic base without the fatigue that hard sessions add.',
          quiz: { q: 'How should the bulk of endurance training feel?', options: ['Hard enough that you cannot talk', 'Easy enough to hold a conversation', 'As fast as possible for short bursts'], a: 1 }
        },
        {
          title: 'The long session grows slowly',
          body: 'Increase your long run or ride by around 10% a week at most, and include a lighter week every fourth week. Tissue adapts more slowly than the lungs, which is where most overuse injuries start.',
          quiz: { q: 'What is a sensible weekly increase for the long session?', options: ['Around 10%', 'Around 50%', 'Double it each week'], a: 0 }
        },
        {
          title: 'Intervals sharpen the top end',
          body: 'Once a week, add short faster efforts, for example six times one minute hard with two minutes easy between. Keep the rest of the week easy so one quality session does not become three.',
          quiz: { q: 'How often should hard intervals appear for a beginner?', options: ['Every session', 'About once a week, with the rest easy', 'Never'], a: 1 }
        },
        {
          title: 'Taper and trust the base',
          body: 'In the last week before a target effort, cut the volume back by around half but keep a few short bursts of pace. The fitness is already banked; the taper is there so you arrive fresh.',
          quiz: { q: 'What should the week before a target effort look like?', options: ['Double the training', 'Roughly half the volume, keep a little pace', 'No training at all'], a: 1 }
        }
      ]
    },
    {
      id: 'injury-prevention',
      strand: 'More',
      title: 'Injury prevention',
      blurb: 'How overuse injuries start, what pain is telling you, and the two habits that keep joints tolerant.',
      lessons: [
        {
          title: 'Load it, do not avoid it',
          body: 'Most overuse injuries come from doing too much too soon, not from one weak spot. Build up gradually, and if a niggle appears, reduce the load rather than stopping completely.',
          quiz: { q: 'What is the usual cause of an overuse injury?', options: ['A single sudden accident', 'Doing too much, too soon', 'Training at all'], a: 1 }
        },
        {
          title: 'Pain is information, not a verdict',
          body: 'Mild discomfort that settles within a day is usually fine to train through. Sharp, one-sided pain that gets worse with each session is a signal to pull back and get it checked.',
          quiz: { q: 'Which pain should make you stop and get checked?', options: ['Mild soreness the day after a session', 'Sharp pain that worsens each session', 'A stiffness that fades in the warm-up'], a: 1 }
        },
        {
          title: 'Strength work protects joints',
          body: 'Two short sessions of strength a week, covering squats, hinges, pushing and pulling, make tendons and joints more tolerant of running and sport. Bodyweight is enough to start.',
          quiz: { q: 'How much strength work helps protect joints?', options: ['Two short sessions a week', 'Only after an injury', 'None, it is unnecessary'], a: 0 }
        },
        {
          title: 'Sleep is the best recovery tool',
          body: 'Tissue repairs mostly while you sleep, and short sleep raises injury risk. If you cannot add hours, making your sleep times regular is the next best step.',
          quiz: { q: 'What matters most for recovery?', options: ['An expensive supplement', 'Regular, sufficient sleep', 'Stretching for an hour'], a: 1 }
        }
      ]
    },
    {
      id: 'cold-heat-exposure',
      strand: 'More',
      title: 'Cold and heat exposure',
      blurb: 'What a cold shower or a sauna can and cannot do, and the safety lines around both.',
      lessons: [
        {
          title: 'Cold is a tool, not a dare',
          body: 'A short cold shower or a cool finish starts at seconds, not minutes. The goal is a controlled exposure you can stay calm through, not the longest time you can endure.',
          quiz: { q: 'How should cold exposure begin?', options: ['Seconds at a time, staying calm', 'Ten minutes as cold as possible', 'Only with ice baths'], a: 0 }
        },
        {
          title: 'Heat eases stiff muscles',
          body: 'A warm bath, sauna or hot pack raises blood flow and makes tissue feel looser. Use it after training or when stiff, not instead of a proper warm-up.',
          quiz: { q: 'When is heat most useful?', options: ['Before training instead of warming up', 'After training or when muscles feel stiff', 'Only on injuries'], a: 1 }
        },
        {
          title: 'Know when to stop',
          body: 'Get out of cold water if you shiver hard, feel numb or feel lightheaded. Skip heat and cold entirely if you have a heart or circulatory condition unless a doctor clears it.',
          quiz: { q: 'When should you skip cold or heat exposure?', options: ['After a normal workout', 'With a heart or circulatory condition, without medical advice', 'On a rest day'], a: 1 }
        },
        {
          title: 'Cold and heat do not replace training',
          body: 'These are recovery and comfort tools; the adaptation you want still comes from training. Do not let a sauna or an ice bath replace sleep or a session.',
          quiz: { q: 'What do cold and heat mainly do?', options: ['Replace training', 'Serve as recovery and comfort tools', 'Burn all your calories'], a: 1 }
        }
      ]
    },
    {
      id: 'fasting-basics',
      strand: 'More',
      title: 'Fasting basics',
      blurb: 'Time-restricted eating in plain words: what it changes, what it does not, and how to start without heroics.',
      lessons: [
        {
          title: 'Fasting is a window, not a diet',
          body: 'Time-restricted eating simply means all your meals fit inside one window, for instance ten hours. What you eat inside the window still matters more than the window itself.',
          quiz: { q: 'What does time-restricted eating change?', options: ['It replaces calorie balance', 'It limits when you eat, not what', 'It is only for athletes'], a: 1 }
        },
        {
          title: 'Hydrate and keep it simple',
          body: 'Water, black tea and black coffee do not break a fast; sugary drinks do. When you do break a longer fast, expect an ordinary meal, not a feast.',
          quiz: { q: 'Which drink breaks a fast?', options: ['Black coffee', 'Water', 'Orange juice'], a: 2 }
        },
        {
          title: 'Do not fast through problems',
          body: 'Skip or shorten a fast if you feel dizzy or get a headache that will not shift. If you have diabetes or take medication that affects blood sugar, check with a clinician first: a fast is optional.',
          quiz: { q: 'Who should check with a clinician first before fasting?', options: ['Anyone taking medication that affects blood sugar', 'Only people older than 60', 'No one'], a: 0 }
        },
        {
          title: 'Start small',
          body: 'Move your first meal an hour later for a week before stretching to twelve or fourteen hours. The habit is built by small shifts you can repeat, not by a 24-hour challenge.',
          quiz: { q: 'How should you start a fasting window?', options: ['A 24-hour fast on day one', 'Shift your first meal a little later and build up', 'Skip breakfast and lunch on the first day'], a: 1 }
        }
      ]
    },
    {
      id: 'running-form',
      strand: 'More',
      title: 'Running form',
      blurb: 'The few cues that make running quieter and lighter: tall posture, quick feet and relaxed arms.',
      lessons: [
        {
          title: 'Run tall and light',
          body: 'Good running posture is simply staying tall with a gentle lean from the ankles and a relaxed upper body. Feet should land under your hips, not far out in front of you.',
          quiz: { q: 'Where should your feet land when running?', options: ['Far out in front of you', 'Under your hips', 'Behind your back'], a: 1 }
        },
        {
          title: 'Cadence over stride length',
          body: 'A brisk, slightly quicker step rate, around 165 to 180 steps a minute, reduces overstriding and the braking force on the knees. Do not force it: it should feel easy and quiet.',
          quiz: { q: 'What does a higher cadence help reduce?', options: ['Overstriding and braking force', 'Your heart rate to zero', 'The need for shoes'], a: 0 }
        },
        {
          title: 'Arms drive the rhythm',
          body: 'Bent elbows around 90 degrees swing front to back, not across the body, and set the pace of the legs. Relaxed hands, like holding a crisp without crushing it, stop tension climbing up the arms.',
          quiz: { q: 'How should the arms swing?', options: ['Front to back with bent elbows', 'Across the chest', 'Straight and locked'], a: 0 }
        },
        {
          title: 'Build form with drills',
          body: 'Short strides, high knees and ankle bounces teach bounce and quick contacts. Add a couple of minutes after an easy run rather than trying to rebuild your stride mid-race.',
          quiz: { q: 'When is the right time to add form drills?', options: ['Mid-race', 'In a couple of minutes after an easy run', 'Instead of a warm-up'], a: 1 }
        }
      ]
    }
  ];
  root.CANON = root.CANON || [];
  for (var i = 0; i < courses.length; i++) root.CANON.push(courses[i]);
})(typeof window !== "undefined" ? window : this);
