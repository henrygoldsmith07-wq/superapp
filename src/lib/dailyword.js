/*
 * Dayward — Word of the day.
 *
 * A curated list of real English words (IPA, part of speech, plain definition, an example
 * sentence and a one-line origin) plus the pure logic around it: which word belongs to a
 * given ISO date (day number since 2026-01-01 modulo the list length — same date, same word,
 * everywhere), which days have been marked learned, and the two sound cues the widget plays.
 *
 * Sound tiers follow the Dayward hierarchy: revealing the meaning is a small, low-stakes
 * tap, so it gets one quiet high tick; marking a word learned is a completing action, so it
 * gets a weightier rising three-note phrase with a lower root and a longer tail.
 *
 * Pure functions, UMD, no DOM, no storage.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardWord = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EPOCH = '2026-01-01';
  var DAY_MS = 86400000;
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  var WORDS = [
    { word: 'halcyon', ipa: '/ˈhæl.si.ən/', pos: 'adjective', meaning: 'Calm and peaceful; a golden, happy time in the past.', example: 'The halcyon weeks before the clocks changed were the best of the year.', origin: 'Greek halkyon — the mythical kingfisher said to calm the sea.' },
    { word: 'petrichor', ipa: '/ˈpɛt.rɪ.kɔː/', pos: 'noun', meaning: 'The earthy smell after rain falls on dry ground.', example: 'She opened the window for the petrichor after the first storm of autumn.', origin: 'Coined in 1964 from Greek petra, stone, and ichor, the fluid of the gods.' },
    { word: 'serendipity', ipa: '/ˌsɛr.ənˈdɪp.ə.ti/', pos: 'noun', meaning: 'Finding something good without looking for it.', example: 'The book that changed his career was pure serendipity, left on a train seat.', origin: 'Horace Walpole, 1754, after the fairy tale The Three Princes of Serendip.' },
    { word: 'ephemeral', ipa: '/ɪˈfɛm.ər.əl/', pos: 'adjective', meaning: 'Lasting for a very short time.', example: 'The blossom is ephemeral: three days of pink, then a bare branch.', origin: 'Greek ephemeros — lasting only a day.' },
    { word: 'liminal', ipa: '/ˈlɪm.ɪ.nəl/', pos: 'adjective', meaning: 'In between; on the border of two places or stages.', example: 'The hour between last light and dark is a liminal time, neither day nor night.', origin: 'Latin limen — threshold.' },
    { word: 'susurrus', ipa: '/sʊˈsʌr.əs/', pos: 'noun', meaning: 'A soft whispering or rustling sound.', example: 'The susurrus of dry leaves followed him along the path.', origin: 'Latin susurrus — a whisper.' },
    { word: 'apricity', ipa: '/əˈprɪs.ɪ.ti/', pos: 'noun', meaning: 'The warmth of the sun in winter.', example: 'They ate lunch on the step, turning their faces to the apricity.', origin: 'Latin apricus — open to the sun.' },
    { word: 'quiddity', ipa: '/ˈkwɪd.ɪ.ti/', pos: 'noun', meaning: 'The essential nature of a thing; also a small, pedantic point.', example: 'He argued the quiddity of the tax rule for an hour and nobody thanked him.', origin: 'Latin quidditas, "whatness", from quid — what.' },
    { word: 'palimpsest', ipa: '/ˈpæl.ɪmp.sɛst/', pos: 'noun', meaning: 'Something reused or altered that still bears traces of its earlier form.', example: 'The city is a palimpsest: tram rails show through the new tarmac.', origin: 'Greek palimpsestos — scraped again; a rewritten manuscript.' },
    { word: 'gossamer', ipa: '/ˈɡɒs.ə.mər/', pos: 'noun', meaning: 'Something extremely light and delicate, like fine spider silk.', example: 'A single gossamer thread caught the light between the two branches.', origin: 'Middle English gosesomer — goose summer, the season of spider webs.' },
    { word: 'luminous', ipa: '/ˈluː.mɪ.nəs/', pos: 'adjective', meaning: 'Giving off light; clear and easy to understand.', example: 'He gave a luminous explanation of the rule in less than a minute.', origin: 'Latin lumen — light.' },
    { word: 'obdurate', ipa: '/ˈɒb.djʊ.rət/', pos: 'adjective', meaning: 'Refusing to change your mind; stubborn.', example: 'The board stayed obdurate despite three rounds of evidence.', origin: 'Latin obdurare — to harden.' },
    { word: 'ineffable', ipa: '/ɪˈnɛf.ə.bəl/', pos: 'adjective', meaning: 'Too great or extreme to be put into words.', example: 'He tried to describe the view and gave up, saying it was ineffable.', origin: 'Latin ineffabilis — that cannot be spoken.' },
    { word: 'mellifluous', ipa: '/məˈlɪf.lu.əs/', pos: 'adjective', meaning: 'Sweet or musical; pleasant to hear.', example: 'Her mellifluous voicemail greeting made you want to leave a message.', origin: 'Latin mel, honey, and fluere, to flow.' },
    { word: 'redolent', ipa: '/ˈrɛd.əl.ənt/', pos: 'adjective', meaning: 'Strongly reminding you of something; sweet-smelling.', example: 'The kitchen was redolent of rosemary and old newspapers.', origin: 'Latin redolere — to smell of.' },
    { word: 'alacrity', ipa: '/əˈlæk.rɪ.ti/', pos: 'noun', meaning: 'Quick, cheerful readiness to do something.', example: 'She took the early shift with alacrity and was done by noon.', origin: 'Latin alacer — lively.' },
    { word: 'equanimity', ipa: '/ˌɛk.wəˈnɪm.ə.ti/', pos: 'noun', meaning: 'Calmness of mind, especially under pressure.', example: 'He lost the point and took it with the same equanimity he showed in winning.', origin: 'Latin aequanimitas, from aequus, even, and animus, mind.' },
    { word: 'perspicacious', ipa: '/ˌpɜː.spɪˈkeɪ.ʃəs/', pos: 'adjective', meaning: 'Having a sharp understanding of things; quick to see what matters.', example: 'Her perspicacious question cut straight to the flaw in the plan.', origin: 'Latin perspicax — sharp-sighted.' },
    { word: 'quiescent', ipa: '/kwiˈɛs.ənt/', pos: 'adjective', meaning: 'Quiet, inactive, or dormant.', example: 'The volcano has been quiescent for seventy years.', origin: 'Latin quiescere — to rest.' },
    { word: 'recalcitrant', ipa: '/rɪˈkæl.sɪ.trənt/', pos: 'adjective', meaning: 'Stubbornly resisting authority or control.', example: 'The recalcitrant printer refused to recognise the paper tray.', origin: 'Latin recalcitrare — to kick back.' },
    { word: 'sagacious', ipa: '/səˈɡeɪ.ʃəs/', pos: 'adjective', meaning: 'Wise and showing good judgement.', example: 'His sagacious advice was to wait a week and say nothing.', origin: 'Latin sagax — of keen perception.' },
    { word: 'taciturn', ipa: '/ˈtæs.ɪ.tɜːn/', pos: 'adjective', meaning: 'Saying very little; quiet by habit.', example: 'The taciturn mechanic spoke twice, and both times it was worth hearing.', origin: 'Latin taciturnus — quiet.' },
    { word: 'ubiquitous', ipa: '/juːˈbɪk.wɪ.təs/', pos: 'adjective', meaning: 'Present everywhere at once.', example: 'Phone chargers have become ubiquitous, even in hotel rooms.', origin: 'Latin ubique — everywhere.' },
    { word: 'zephyr', ipa: '/ˈzɛf.ər/', pos: 'noun', meaning: 'A soft, gentle breeze.', example: 'A warm zephyr came off the water and turned the pages of her book.', origin: 'Greek Zephyros — god of the west wind.' },
    { word: 'acquiesce', ipa: '/ˌæk.wiˈɛs/', pos: 'verb', meaning: 'To accept something reluctantly but without protest.', example: 'He seemed to acquiesce to the plan, then quietly booked a different train.', origin: 'Latin acquiescere — to rest, to be content.' },
    { word: 'cacophony', ipa: '/kəˈkɒf.ə.ni/', pos: 'noun', meaning: 'A harsh, chaotic mix of sounds.', example: 'The kitchen at service was a cacophony of pans and shouts.', origin: 'Greek kakos, bad, and phone, sound.' },
    { word: 'deference', ipa: '/ˈdɛf.ər.əns/', pos: 'noun', meaning: 'Polite respect shown by yielding to someone else\'s wishes or judgement.', example: 'He bowed his head in deference to the visiting captain.', origin: 'Latin deferre — to carry down, to yield.' },
    { word: 'ebullient', ipa: '/ɪˈbʊl.i.ənt/', pos: 'adjective', meaning: 'Full of cheerful energy.', example: 'The ebullient crowd carried the runner the last two miles.', origin: 'Latin ebullire — to boil over.' },
    { word: 'fastidious', ipa: '/fæˈstɪd.i.əs/', pos: 'adjective', meaning: 'Very careful about detail and hard to please.', example: 'He is fastidious about tea: the water must come off the boil before pouring.', origin: 'Latin fastidiosus, from fastidium — squeamishness.' },
    { word: 'gregarious', ipa: '/ɡrɪˈɡɛə.ri.əs/', pos: 'adjective', meaning: 'Fond of company; sociable.', example: 'The gregarious dog made friends at every bench in the park.', origin: 'Latin grex — a flock.' },
    { word: 'iconoclast', ipa: '/aɪˈkɒn.ə.klæst/', pos: 'noun', meaning: 'A person who attacks beliefs and customs others hold sacred.', example: 'His first lecture as an iconoclast was to argue the textbook had it backwards.', origin: 'Greek eikon, image, and klan, to break.' },
    { word: 'juxtapose', ipa: '/ˌdʒʌk.stəˈpəʊz/', pos: 'verb', meaning: 'To place two things side by side for comparison.', example: 'The poster juxtaposes a busy road with an empty field.', origin: 'French juxtaposer, from Latin juxta, beside, and ponere, to place.' },
    { word: 'laconic', ipa: '/ləˈkɒn.ɪk/', pos: 'adjective', meaning: 'Using very few words.', example: 'His laconic reply, "It\'s fine", ended the meeting.', origin: 'Greek Lakonikos — of Sparta, known for terse speech.' },
    { word: 'munificent', ipa: '/mjuːˈnɪf.ɪ.sənt/', pos: 'adjective', meaning: 'Extremely generous, especially with money or gifts.', example: 'A munificent gift from a former student rebuilt the library roof.', origin: 'Latin munificus, from munus, a gift, and facere, to make.' },
    { word: 'nadir', ipa: '/ˈneɪ.dɪər/', pos: 'noun', meaning: 'The lowest point of something, such as a fortune or a mood.', example: 'The night of the failed launch proved to be the nadir of the year.', origin: 'Arabic nazir — opposite, the point opposite the zenith.' },
    { word: 'opulent', ipa: '/ˈɒp.jʊ.lənt/', pos: 'adjective', meaning: 'Rich, luxurious, and full.', example: 'The opulent hall was all gilded plaster and red marble.', origin: 'Latin opulentus — wealthy.' },
    { word: 'paragon', ipa: '/ˈpær.ə.ɡən/', pos: 'noun', meaning: 'A perfect example of a particular quality or type.', example: 'She was the paragon of a careful reader, pencil in hand before page one.', origin: 'Italian paragone — a touchstone used to test gold.' },
    { word: 'quandary', ipa: '/ˈkwɒn.dri/', pos: 'noun', meaning: 'A state of confusion about what to do; a dilemma.', example: 'He was in a quandary: both job offers arrived on the same morning.', origin: 'Perhaps from Latin quare — why.' },
    { word: 'reticent', ipa: '/ˈrɛt.ɪ.sənt/', pos: 'adjective', meaning: 'Reluctant to speak; unwilling to reveal feelings.', example: 'She was reticent about her plans until they were settled.', origin: 'Latin reticere — to keep silent.' },
    { word: 'salient', ipa: '/ˈseɪ.li.ənt/', pos: 'adjective', meaning: 'Most noticeable or important.', example: 'The salient fact is that the meeting was never minuted.', origin: 'Latin salire — to leap.' },
    { word: 'trepidation', ipa: '/ˌtrɛp.ɪˈdeɪ.ʃən/', pos: 'noun', meaning: 'A feeling of fear or worry about what might happen.', example: 'He opened the exam paper with the same trepidation as last year.', origin: 'Latin trepidare — to hurry, to tremble.' },
    { word: 'venerable', ipa: '/ˈvɛn.ər.ə.bəl/', pos: 'adjective', meaning: 'Given great respect, especially because of age, wisdom or character.', example: 'The venerable oak in the churchyard is older than the church.', origin: 'Latin venerari — to revere.' },
    { word: 'wistful', ipa: '/ˈwɪst.fəl/', pos: 'adjective', meaning: 'Having a vague, regretful longing for something.', example: 'She gave a wistful look at the bike she had outgrown.', origin: 'English, from an obsolete wist — quiet, intent.' },
    { word: 'zenith', ipa: '/ˈzɛn.ɪθ/', pos: 'noun', meaning: 'The highest point reached.', example: 'Ticket sales reached their zenith in the week before the final.', origin: 'Arabic samt ar-ra\'s — path above the head.' },
    { word: 'acumen', ipa: '/ˈæk.jʊ.mən/', pos: 'noun', meaning: 'The ability to make good judgements and quick decisions.', example: 'Her financial acumen saved the shop a winter\'s rent.', origin: 'Latin acumen — a point, sharpness.' },
    { word: 'assiduous', ipa: '/əˈsɪd.ju.əs/', pos: 'adjective', meaning: 'Showing great care and persistence.', example: 'His assiduous notes on every match were the scout\'s real file.', origin: 'Latin assiduus — sitting close to, diligent.' },
    { word: 'capitulate', ipa: '/kəˈpɪtʃ.ʊ.leɪt/', pos: 'verb', meaning: 'To stop resisting and surrender.', example: 'The council capitulated after the second petition.', origin: 'Medieval Latin capitulare — to draw up under headings.' },
    { word: 'dilettante', ipa: '/ˌdɪl.ɪˈtæn.ti/', pos: 'noun', meaning: 'A person who takes up an interest without serious commitment.', example: 'He paints as a dilettante, but the canvases are good.', origin: 'Italian, from dilettare — to delight.' },
    { word: 'eloquent', ipa: '/ˈɛl.ə.kwənt/', pos: 'adjective', meaning: 'Fluent and persuasive in speech or writing.', example: 'A short, eloquent paragraph did more than a hundred pages of briefing.', origin: 'Latin eloqui — to speak out.' },
    { word: 'fortuitous', ipa: '/fɔːˈtjuː.ɪ.təs/', pos: 'adjective', meaning: 'Happening by chance, often happily.', example: 'A fortuitous delay meant they missed the traffic entirely.', origin: 'Latin fortuitus, from fors — chance.' },
    { word: 'hubris', ipa: '/ˈhjuː.brɪs/', pos: 'noun', meaning: 'Excessive pride or self-confidence.', example: 'He read his own reviews and hubris set in.', origin: 'Greek hybris — arrogance.' },
    { word: 'impetuous', ipa: '/ɪmˈpɛtʃ.u.əs/', pos: 'adjective', meaning: 'Acting quickly without thinking.', example: 'An impetuous bet on the first horse cost him the afternoon.', origin: 'Latin impetuosus, from impetus — an attack.' },
    { word: 'jocular', ipa: '/ˈdʒɒk.jʊ.lər/', pos: 'adjective', meaning: 'Fond of or characterised by joking.', example: 'His jocular tone told everyone the meeting was nearly over.', origin: 'Latin jocularis, from jocus — a joke.' },
    { word: 'lucid', ipa: '/ˈluː.sɪd/', pos: 'adjective', meaning: 'Clear and easy to understand; clear-headed.', example: 'A lucid diagram saved two pages of explanation.', origin: 'Latin lucidus — bright.' },
    { word: 'magnanimous', ipa: '/mæɡˈnæn.ɪ.məs/', pos: 'adjective', meaning: 'Generous and forgiving, especially towards a rival.', example: 'He was magnanimous in defeat, and named the better side first.', origin: 'Latin magnus, great, and animus, mind.' },
    { word: 'nebulous', ipa: '/ˈnɛb.jʊ.ləs/', pos: 'adjective', meaning: 'Unclear, vague or ill-defined.', example: 'The plan stayed nebulous until someone named a date.', origin: 'Latin nebula — mist.' },
    { word: 'pragmatic', ipa: '/præɡˈmæt.ɪk/', pos: 'adjective', meaning: 'Dealing with things sensibly and realistically.', example: 'The pragmatic choice was to fix the fence before repainting the gate.', origin: 'Greek pragma — a deed.' },
    { word: 'succinct', ipa: '/səkˈsɪŋkt/', pos: 'adjective', meaning: 'Briefly and clearly expressed.', example: 'Her succinct report fitted on one page and answered every question.', origin: 'Latin succingere — to gird up from below.' },
    { word: 'tenacious', ipa: '/təˈneɪ.ʃəs/', pos: 'adjective', meaning: 'Holding firmly to something; persistent.', example: 'His tenacious grip on the last question earned him the place.', origin: 'Latin tenax, from tenere — to hold.' },
    { word: 'untenable', ipa: '/ʌnˈtɛn.ə.bəl/', pos: 'adjective', meaning: 'Unable to be defended or maintained.', example: 'The cost estimate was untenable once the survey came back.', origin: 'Latin tenere, to hold — not able to be held.' },
    { word: 'veracity', ipa: '/vəˈræs.ɪ.ti/', pos: 'noun', meaning: 'Truthfulness; accuracy.', example: 'The veracity of the quote was checked before it went to print.', origin: 'Latin verax — truthful, from verus, true.' },
    { word: 'zeal', ipa: '/ziːl/', pos: 'noun', meaning: 'Great energy or enthusiasm for a cause or goal.', example: 'He cleaned the whole shed with the zeal of a new apprentice.', origin: 'Greek zelos — a fervent spirit.' },
    { word: 'kindle', ipa: '/ˈkɪn.dəl/', pos: 'verb', meaning: 'To set alight; to arouse an emotion or interest.', example: 'A single good teacher kindled her interest in rocks.', origin: 'Old Norse kynda — to set on fire.' },
    { word: 'wane', ipa: '/weɪn/', pos: 'verb', meaning: 'To become smaller, weaker or less intense.', example: 'The applause began to wane after the third encore.', origin: 'Old English wanian — to lessen.' },
    { word: 'guile', ipa: '/ɡaɪl/', pos: 'noun', meaning: 'Sly or cunning intelligence.', example: 'He got the last ticket by guile, not by queueing.', origin: 'Old French guile — deceit.' },
    { word: 'oblique', ipa: '/əˈbliːk/', pos: 'adjective', meaning: 'Not explicit; indirect. Also: sloping, not perpendicular.', example: 'She made one oblique remark about the budget and left the room.', origin: 'Latin obliquus — slanting.' },
    { word: 'quell', ipa: '/kwɛl/', pos: 'verb', meaning: 'To put an end to, usually by force; to suppress.', example: 'A single look from the referee quelled the argument.', origin: 'Old English cwellan — to kill.' },
    { word: 'resilient', ipa: '/rɪˈzɪl.i.ənt/', pos: 'adjective', meaning: 'Able to recover quickly from difficulty; springing back.', example: 'The resilient garden came back stronger after the cold snap.', origin: 'Latin resilire — to spring back.' },
    { word: 'solace', ipa: '/ˈsɒl.ɪs/', pos: 'noun', meaning: 'Comfort in a time of grief or distress.', example: 'He found solace in the long Sunday walk.', origin: 'Latin solacium — comfort.' },
    { word: 'reverie', ipa: '/ˈrɛv.ər.i/', pos: 'noun', meaning: 'A state of pleasant daydreaming.', example: 'The doorbell broke her reverie about the coast.', origin: 'French rêverie, from rêver — to dream.' },
    { word: 'harbinger', ipa: '/ˈhɑː.bɪn.dʒər/', pos: 'noun', meaning: 'A sign that something is on its way.', example: 'The first swallow is a harbinger of summer.', origin: 'Old French herbergere — an officer who found lodging for an army.' },
    { word: 'sonorous', ipa: '/ˈsɒn.ər.əs/', pos: 'adjective', meaning: 'Capable of producing a deep, full, resonant sound.', example: 'The sonorous bell carried across the whole valley.', origin: 'Latin sonorus, from sonus — sound.' },
    { word: 'restive', ipa: '/ˈrɛs.tɪv/', pos: 'adjective', meaning: 'Restless and impatient; unable to stay still.', example: 'The restive crowd checked the time every minute.', origin: 'Old French restif — refusing to move on.' },
    { word: 'enervate', ipa: '/ˈɛn.ə.veɪt/', pos: 'verb', meaning: 'To drain of energy or vitality.', example: 'The long wait enervated everyone more than the walk itself.', origin: 'Latin enervare — to weaken by cutting the sinews.' },
    { word: 'prosaic', ipa: '/prəʊˈzeɪ.ɪk/', pos: 'adjective', meaning: 'Commonplace, dull, unimaginative.', example: 'The answer was prosaic: a loose cable.', origin: 'Latin prosa — plain speech.' },
    { word: 'mendacity', ipa: '/mɛnˈdæs.ɪ.ti/', pos: 'noun', meaning: 'Untruthfulness; a lie.', example: 'The report\'s mendacity was caught by a single footnote.', origin: 'Latin mendax — lying.' },
    { word: 'peripatetic', ipa: '/ˌpɛr.ɪ.pəˈtɛt.ɪk/', pos: 'adjective', meaning: 'Travelling from place to place; itinerant.', example: 'A peripatetic maths tutor moved between three towns each week.', origin: 'Greek peripatetikos — walking about; the school of Aristotle.' },
    { word: 'plaudit', ipa: '/ˈplɔː.dɪt/', pos: 'noun', meaning: 'An expression of praise, usually in the plural.', example: 'The film earned plaudits from every critic but sold few tickets.', origin: 'Latin plaudere — to clap.' }
  ];

  var CUES = {
    // tiny, low-stakes: one quiet high tick
    reveal: { notes: [{ freq: 1568, at: 0, dur: 0.055, gain: 0.03, type: 'sine' }] },
    // completing: a rising three-note phrase, lower root, longer tail
    learned: {
      notes: [
        { freq: 392, at: 0, dur: 0.26, gain: 0.07, type: 'triangle' },
        { freq: 523.25, at: 0.09, dur: 0.32, gain: 0.06, type: 'triangle' },
        { freq: 659.25, at: 0.18, dur: 0.6, gain: 0.055, type: 'sine' }
      ]
    }
  };

  function pad(n) { return String(n).padStart(2, '0'); }
  function toMs(iso) {
    var p = String(iso).split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }
  function fromMs(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function addDays(iso, days) { return fromMs(toMs(iso) + days * DAY_MS); }
  function daysBetween(from, to) { return Math.round((toMs(to) - toMs(from)) / DAY_MS); }
  function mod(n, m) { return ((n % m) + m) % m; }

  function indexFor(iso) { return mod(daysBetween(EPOCH, iso), WORDS.length); }

  function wordFor(iso) {
    var i = indexFor(iso);
    var w = WORDS[i];
    return {
      id: w.word, word: w.word, ipa: w.ipa, pos: w.pos, meaning: w.meaning,
      example: w.example, origin: w.origin, index: i, number: i + 1, total: WORDS.length, date: iso
    };
  }

  function normaliseMarks(marks) {
    var out = {};
    if (!marks || typeof marks !== 'object' || Array.isArray(marks)) return out;
    Object.keys(marks).forEach(function (k) {
      if (ISO.test(k) && marks[k] === true) out[k] = true;
    });
    return out;
  }

  function isLearned(marks, iso) { return !!(marks && marks[iso] === true); }

  function setLearned(marks, iso, on) {
    var out = normaliseMarks(marks);
    if (on) out[iso] = true; else delete out[iso];
    return out;
  }

  function learnedCount(marks) { return Object.keys(normaliseMarks(marks)).length; }

  // Words marked learned in the 7-day window that ends on `today` (inclusive).
  function weekCount(marks, today) {
    var m = normaliseMarks(marks);
    var from = addDays(today, -6);
    return Object.keys(m).filter(function (k) { return k >= from && k <= today; }).length;
  }

  function cue(kind) {
    var c = CUES[kind];
    if (!c) return null;
    return { kind: kind, notes: c.notes.map(function (n) { return { freq: n.freq, at: n.at, dur: n.dur, gain: n.gain, type: n.type }; }) };
  }

  return {
    EPOCH: EPOCH,
    WORDS: WORDS,
    CUES: CUES,
    addDays: addDays,
    daysBetween: daysBetween,
    indexFor: indexFor,
    wordFor: wordFor,
    normaliseMarks: normaliseMarks,
    isLearned: isLearned,
    setLearned: setLearned,
    learnedCount: learnedCount,
    weekCount: weekCount,
    cue: cue
  };
});
