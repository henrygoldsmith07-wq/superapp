/*
 * Learning Canon strand — Ideoglyph (https://ideoglyph.io).
 * One course per field (26 fields, 104 sample lessons), each lesson a one-line
 * plain-English idea from Ideoglyph's anchor sentence and a 3-option quiz.
 * Attribution: Ideoglyph (ideoglyph.io). Concept list: src/data/ideoglyph.js.
 * If window.CANON exists it is an array of courses and these are pushed onto it.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    var strand = factory();
    root.CANON_IDEOGLYPH = strand;
    if (Array.isArray(root.CANON)) for (var i = 0; i < strand.courses.length; i++) root.CANON.push(strand.courses[i]);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var RESOURCE = {"title":"Ideoglyph — big ideas drawn in one visual language","url":"https://ideoglyph.io","attribution":"Ideoglyph (ideoglyph.io)","note":"Free; 26 fields, 316 concepts, a new one every day."};

  var COURSES = [
    { id: "ideoglyph-physics", strand: "Ideoglyph", field: "Physics", group: "Nature", title: "Ideoglyph — Physics", blurb: "Big ideas from Physics, each drawn in one visual language of shapes and movements. 15 concepts on ideoglyph.io, a new one every day.", count: 15, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-physics-inertia", title: "Inertia", conceptId: "inertia",
        body: "Motion needs no push to continue; only a change needs one.",
        quiz: { question: "Which one-liner is Inertia?", options: ["Motion needs no push to continue; only a change needs one.", "Light takes the long way in a moving clock, so its ticks stretch.", "Pin down where something is, and where it’s going blurs."], answer: 0 } },
      { id: "ideoglyph-physics-resonance", title: "Resonance", conceptId: "resonance",
        body: "Small pushes, in step with a thing’s own rhythm, add up.",
        quiz: { question: "Which one-liner is Resonance?", options: ["In a collision the shares change hands, but the total stays fixed.", "Small pushes, in step with a thing’s own rhythm, add up.", "A changing magnetic field drives a current; a steady one does nothing."], answer: 1 } },
      { id: "ideoglyph-physics-electromagnetic-induction", title: "Electromagnetic induction", conceptId: "electromagnetic-induction",
        body: "A changing magnetic field drives a current; a steady one does nothing.",
        quiz: { question: "Which one-liner is Electromagnetic induction?", options: ["Energy changes form, but the total never changes.", "Light takes the long way in a moving clock, so its ticks stretch.", "A changing magnetic field drives a current; a steady one does nothing."], answer: 2 } },
      { id: "ideoglyph-physics-refraction-and-lenses", title: "Refraction and lenses", conceptId: "refraction-and-lenses",
        body: "Light slows in glass and turns; a curved lens turns every ray to one point.",
        quiz: { question: "Which one-liner is Refraction and lenses?", options: ["Light slows in glass and turns; a curved lens turns every ray to one point.", "Every push comes in a pair: equal, opposite, on two different things.", "In a collision the shares change hands, but the total stays fixed."], answer: 0 } }
    ] },
    { id: "ideoglyph-astronomy", strand: "Ideoglyph", field: "Astronomy", group: "Nature", title: "Ideoglyph — Astronomy", blurb: "Big ideas from Astronomy, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-astronomy-expanding-universe", title: "The expanding universe", conceptId: "expanding-universe",
        body: "Space itself stretches, so every galaxy sees every other one receding.",
        quiz: { question: "Which one-liner is The expanding universe?", options: ["Space itself stretches, so every galaxy sees every other one receding.", "Past the horizon, every path leads inward, even for light.", "Ellipses, equal areas in equal times, and slower outer orbits."], answer: 0 } },
      { id: "ideoglyph-astronomy-keplers-laws", title: "Kepler’s laws", conceptId: "keplers-laws",
        body: "Ellipses, equal areas in equal times, and slower outer orbits.",
        quiz: { question: "Which one-liner is Kepler’s laws?", options: ["Gravity squeezes, fusion pushes back, and mass decides how it ends.", "Ellipses, equal areas in equal times, and slower outer orbits.", "Past the horizon, every path leads inward, even for light."], answer: 1 } },
      { id: "ideoglyph-astronomy-dark-matter", title: "Dark matter", conceptId: "dark-matter",
        body: "Outer stars orbit too fast for the matter we can see.",
        quiz: { question: "Which one-liner is Dark matter?", options: ["Gravity squeezes, fusion pushes back, and mass decides how it ends.", "Past the horizon, every path leads inward, even for light.", "Outer stars orbit too fast for the matter we can see."], answer: 2 } },
      { id: "ideoglyph-astronomy-looking-back-in-time", title: "Looking back in time", conceptId: "looking-back-in-time",
        body: "The farther you look, the older the light you see.",
        quiz: { question: "Which one-liner is Looking back in time?", options: ["The farther you look, the older the light you see.", "Gravity squeezes, fusion pushes back, and mass decides how it ends.", "Past the horizon, every path leads inward, even for light."], answer: 0 } }
    ] },
    { id: "ideoglyph-chemistry", strand: "Ideoglyph", field: "Chemistry", group: "Nature", title: "Ideoglyph — Chemistry", blurb: "Big ideas from Chemistry, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-chemistry-electron-shells", title: "Electron shells", conceptId: "electron-shells",
        body: "Electrons sit in fixed levels; the outermost decide how an atom behaves.",
        quiz: { question: "Which one-liner is Electron shells?", options: ["Electrons sit in fixed levels; the outermost decide how an atom behaves.", "Every reaction must first climb a hill, even one that ends downhill.", "A helper opens an easier path and comes out unchanged."], answer: 0 } },
      { id: "ideoglyph-chemistry-phases-of-matter", title: "Phases of matter", conceptId: "phases-of-matter",
        body: "Same particles, different freedom: held in place, sliding past, flying apart.",
        quiz: { question: "Which one-liner is Phases of matter?", options: ["Atoms are too small to count, so chemists count them by weighing.", "Same particles, different freedom: held in place, sliding past, flying apart.", "Polar mixes with polar, nonpolar with nonpolar; water and oil stay apart."], answer: 1 } },
      { id: "ideoglyph-chemistry-the-mole", title: "The mole", conceptId: "the-mole",
        body: "Atoms are too small to count, so chemists count them by weighing.",
        quiz: { question: "Which one-liner is The mole?", options: ["Every reaction must first climb a hill, even one that ends downhill.", "A helper opens an easier path and comes out unchanged.", "Atoms are too small to count, so chemists count them by weighing."], answer: 2 } },
      { id: "ideoglyph-chemistry-polymers", title: "Polymers", conceptId: "polymers",
        body: "Link one small molecule to itself thousands of times and you get a material.",
        quiz: { question: "Which one-liner is Polymers?", options: ["Link one small molecule to itself thousands of times and you get a material.", "Atoms are too small to count, so chemists count them by weighing.", "Polar mixes with polar, nonpolar with nonpolar; water and oil stay apart."], answer: 0 } }
    ] },
    { id: "ideoglyph-earth-science", strand: "Ideoglyph", field: "Earth science", group: "Nature", title: "Ideoglyph — Earth science", blurb: "Big ideas from Earth science, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-earth-science-plate-tectonics", title: "Plate tectonics", conceptId: "plate-tectonics",
        body: "Earth’s shell is cracked into plates that slowly spread, slide and sink.",
        quiz: { question: "Which one-liner is Plate tectonics?", options: ["Earth’s shell is cracked into plates that slowly spread, slide and sink.", "No rock is permanent; each is raw material for the next.", "The Sun lifts water from the sea; gravity brings it back."], answer: 0 } },
      { id: "ideoglyph-earth-science-carbon-cycle", title: "The carbon cycle", conceptId: "carbon-cycle",
        body: "Carbon shuttles between air, life and sea; burning fossil fuels adds more.",
        quiz: { question: "Which one-liner is The carbon cycle?", options: ["The plate moves, the hotspot stays, and a trail of islands records it.", "Carbon shuttles between air, life and sea; burning fossil fuels adds more.", "On a spinning planet, anything moving straight seems to veer aside."], answer: 1 } },
      { id: "ideoglyph-earth-science-hotspot-volcanoes", title: "Hotspot volcanoes", conceptId: "hotspot-volcanoes",
        body: "The plate moves, the hotspot stays, and a trail of islands records it.",
        quiz: { question: "Which one-liner is Hotspot volcanoes?", options: ["No rock is permanent; each is raw material for the next.", "The Sun lifts water from the sea; gravity brings it back.", "The plate moves, the hotspot stays, and a trail of islands records it."], answer: 2 } },
      { id: "ideoglyph-earth-science-ozone-layer", title: "The ozone layer", conceptId: "ozone-layer",
        body: "A thin ozone shield blocks ultraviolet light, and chlorine can tear it open.",
        quiz: { question: "Which one-liner is The ozone layer?", options: ["A thin ozone shield blocks ultraviolet light, and chlorine can tear it open.", "The plate moves, the hotspot stays, and a trail of islands records it.", "On a spinning planet, anything moving straight seems to veer aside."], answer: 0 } }
    ] },
    { id: "ideoglyph-biology", strand: "Ideoglyph", field: "Biology", group: "Life & mind", title: "Ideoglyph — Biology", blurb: "Big ideas from Biology, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-biology-homeostasis", title: "Homeostasis", conceptId: "homeostasis",
        body: "Knocked off its mark, it is pulled back, again and again.",
        quiz: { question: "Which one-liner is Homeostasis?", options: ["Knocked off its mark, it is pulled back, again and again.", "Line up the copies, pull them apart, pinch in two.", "Pure luck decides which variants get passed on."], answer: 0 } },
      { id: "ideoglyph-biology-symbiosis", title: "Symbiosis (mutualism)", conceptId: "symbiosis",
        body: "Two partners trade what each lacks, and both grow.",
        quiz: { question: "Which one-liner is Symbiosis (mutualism)?", options: ["DNA is copied into RNA, and RNA is read to build protein.", "Two partners trade what each lacks, and both grow.", "Water crosses a membrane toward the side with more dissolved in it."], answer: 1 } },
      { id: "ideoglyph-biology-central-dogma", title: "The central dogma", conceptId: "central-dogma",
        body: "DNA is copied into RNA, and RNA is read to build protein.",
        quiz: { question: "Which one-liner is The central dogma?", options: ["Line up the copies, pull them apart, pinch in two.", "Pure luck decides which variants get passed on.", "DNA is copied into RNA, and RNA is read to build protein."], answer: 2 } },
      { id: "ideoglyph-biology-keystone-species", title: "Keystone species", conceptId: "keystone-species",
        body: "Remove one small piece, and the whole community comes apart.",
        quiz: { question: "Which one-liner is Keystone species?", options: ["Remove one small piece, and the whole community comes apart.", "DNA is copied into RNA, and RNA is read to build protein.", "Water crosses a membrane toward the side with more dissolved in it."], answer: 0 } }
    ] },
    { id: "ideoglyph-medicine", strand: "Ideoglyph", field: "Medicine", group: "Life & mind", title: "Ideoglyph — Medicine", blurb: "Big ideas from Medicine, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-medicine-germ-theory", title: "Germ theory of disease", conceptId: "germ-theory",
        body: "Tiny living things, passed from body to body, cause disease.",
        quiz: { question: "Which one-liner is Germ theory of disease?", options: ["Tiny living things, passed from body to body, cause disease.", "The drug clears the weak and leaves the strong to multiply.", "Expecting relief can ease how you feel, not what you have."], answer: 0 } },
      { id: "ideoglyph-medicine-dose-response", title: "Dose–response", conceptId: "dose-response",
        body: "The same substance helps, then harms: the dose makes the poison.",
        quiz: { question: "Which one-liner is Dose–response?", options: ["The body’s defences mistake its own tissue for an enemy.", "The same substance helps, then harms: the dose makes the poison.", "When care is scarce, the sickest go first, not the first to arrive."], answer: 1 } },
      { id: "ideoglyph-medicine-autoimmunity", title: "Autoimmunity", conceptId: "autoimmunity",
        body: "The body’s defences mistake its own tissue for an enemy.",
        quiz: { question: "Which one-liner is Autoimmunity?", options: ["The drug clears the weak and leaves the strong to multiply.", "Expecting relief can ease how you feel, not what you have.", "The body’s defences mistake its own tissue for an enemy."], answer: 2 } },
      { id: "ideoglyph-medicine-therapeutic-window", title: "Therapeutic window", conceptId: "therapeutic-window",
        body: "Too little does nothing, too much harms; dosing aims between.",
        quiz: { question: "Which one-liner is Therapeutic window?", options: ["Too little does nothing, too much harms; dosing aims between.", "The body’s defences mistake its own tissue for an enemy.", "When care is scarce, the sickest go first, not the first to arrive."], answer: 0 } }
    ] },
    { id: "ideoglyph-neuroscience", strand: "Ideoglyph", field: "Neuroscience", group: "Life & mind", title: "Ideoglyph — Neuroscience", blurb: "Big ideas from Neuroscience, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-neuroscience-synaptic-transmission", title: "Synaptic transmission", conceptId: "synaptic-transmission",
        body: "Electric signals cross the gap between neurons as chemicals.",
        quiz: { question: "Which one-liner is Synaptic transmission?", options: ["Electric signals cross the gap between neurons as chemicals.", "New memories lean on the hippocampus, then settle into the cortex.", "Each neuron watches one small patch, for one kind of feature."], answer: 0 } },
      { id: "ideoglyph-neuroscience-receptive-fields", title: "Receptive fields", conceptId: "receptive-fields",
        body: "Each neuron watches one small patch, for one kind of feature.",
        quiz: { question: "Which one-liner is Receptive fields?", options: ["Neurons that fire together wire together, if the timing is right.", "Each neuron watches one small patch, for one kind of feature.", "New memories lean on the hippocampus, then settle into the cortex."], answer: 1 } },
      { id: "ideoglyph-neuroscience-reward-prediction-error", title: "Reward prediction error", conceptId: "reward-prediction-error",
        body: "Dopamine signals better or worse than expected, not reward itself.",
        quiz: { question: "Which one-liner is Reward prediction error?", options: ["Neurons that fire together wire together, if the timing is right.", "New memories lean on the hippocampus, then settle into the cortex.", "Dopamine signals better or worse than expected, not reward itself."], answer: 2 } },
      { id: "ideoglyph-neuroscience-neural-plasticity", title: "Neural plasticity", conceptId: "neural-plasticity",
        body: "The brain rewires itself with use, and after loss.",
        quiz: { question: "Which one-liner is Neural plasticity?", options: ["The brain rewires itself with use, and after loss.", "Neurons that fire together wire together, if the timing is right.", "New memories lean on the hippocampus, then settle into the cortex."], answer: 0 } }
    ] },
    { id: "ideoglyph-psychology", strand: "Ideoglyph", field: "Psychology", group: "Life & mind", title: "Ideoglyph — Psychology", blurb: "Big ideas from Psychology, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-psychology-classical-conditioning", title: "Classical conditioning", conceptId: "classical-conditioning",
        body: "Pair a signal with something that matters, and the signal starts to matter.",
        quiz: { question: "Which one-liner is Classical conditioning?", options: ["Pair a signal with something that matters, and the signal starts to matter.", "Losing hurts more than winning the same amount feels good.", "The first number you see drags your guess toward it."], answer: 0 } },
      { id: "ideoglyph-psychology-conformity", title: "Conformity and social proof", conceptId: "conformity",
        body: "When everyone else goes one way, your own answer starts to waver.",
        quiz: { question: "Which one-liner is Conformity and social proof?", options: ["What’s already spent can’t be recovered, yet it steers the next choice.", "When everyone else goes one way, your own answer starts to waver.", "A secure base makes it safe to explore."], answer: 1 } },
      { id: "ideoglyph-psychology-sunk-cost-fallacy", title: "Sunk cost fallacy", conceptId: "sunk-cost-fallacy",
        body: "What’s already spent can’t be recovered, yet it steers the next choice.",
        quiz: { question: "Which one-liner is Sunk cost fallacy?", options: ["Losing hurts more than winning the same amount feels good.", "The first number you see drags your guess toward it.", "What’s already spent can’t be recovered, yet it steers the next choice."], answer: 2 } },
      { id: "ideoglyph-psychology-fundamental-attribution-error", title: "Fundamental attribution error", conceptId: "fundamental-attribution-error",
        body: "We blame the person and overlook the situation that pushed them.",
        quiz: { question: "Which one-liner is Fundamental attribution error?", options: ["We blame the person and overlook the situation that pushed them.", "What’s already spent can’t be recovered, yet it steers the next choice.", "A secure base makes it safe to explore."], answer: 0 } }
    ] },
    { id: "ideoglyph-sociology", strand: "Ideoglyph", field: "Sociology", group: "Society", title: "Ideoglyph — Sociology", blurb: "Big ideas from Sociology, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-sociology-socialization", title: "Socialization", conceptId: "socialization",
        body: "We learn to be members of society, until its rules feel like our own.",
        quiz: { question: "Which one-liner is Socialization?", options: ["We learn to be members of society, until its rules feel like our own.", "Societies rank people into layers, and the layers tend to stay put.", "New information tends to reach you through people you barely know."], answer: 0 } },
      { id: "ideoglyph-sociology-weak-ties", title: "The strength of weak ties", conceptId: "weak-ties",
        body: "New information tends to reach you through people you barely know.",
        quiz: { question: "Which one-liner is The strength of weak ties?", options: ["Unwritten rules, enforced by a look, a laugh or a cold shoulder.", "New information tends to reach you through people you barely know.", "Societies rank people into layers, and the layers tend to stay put."], answer: 1 } },
      { id: "ideoglyph-sociology-diffusion-of-innovations", title: "Diffusion of innovations", conceptId: "diffusion-of-innovations",
        body: "New ideas spread slowly, then fast, then slowly: an S-curve.",
        quiz: { question: "Which one-liner is Diffusion of innovations?", options: ["Unwritten rules, enforced by a look, a laugh or a cold shoulder.", "Societies rank people into layers, and the layers tend to stay put.", "New ideas spread slowly, then fast, then slowly: an S-curve."], answer: 2 } },
      { id: "ideoglyph-sociology-structure-and-agency", title: "Structure and agency", conceptId: "structure-and-agency",
        body: "Structures channel what we do, and what we do keeps or changes them.",
        quiz: { question: "Which one-liner is Structure and agency?", options: ["Structures channel what we do, and what we do keeps or changes them.", "Unwritten rules, enforced by a look, a laugh or a cold shoulder.", "Societies rank people into layers, and the layers tend to stay put."], answer: 0 } }
    ] },
    { id: "ideoglyph-economics", strand: "Ideoglyph", field: "Economics", group: "Society", title: "Ideoglyph — Economics", blurb: "Big ideas from Economics, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-economics-opportunity-cost", title: "Opportunity cost", conceptId: "opportunity-cost",
        body: "The real price of a choice is the best thing you gave up.",
        quiz: { question: "Which one-liner is Opportunity cost?", options: ["The real price of a choice is the best thing you gave up.", "The same basket costs more money, so each unit buys less.", "Add more of one thing to a fixed other, and each addition adds less."], answer: 0 } },
      { id: "ideoglyph-economics-tragedy-of-the-commons", title: "Tragedy of the commons", conceptId: "tragedy-of-the-commons",
        body: "Everyone takes a little more, and the shared thing runs out.",
        quiz: { question: "Which one-liner is Tragedy of the commons?", options: ["Raise the price; how many buyers walk away?", "Everyone takes a little more, and the shared thing runs out.", "One seller, no rivals: less is sold, and it costs more."], answer: 1 } },
      { id: "ideoglyph-economics-price-elasticity", title: "Price elasticity", conceptId: "price-elasticity",
        body: "Raise the price; how many buyers walk away?",
        quiz: { question: "Which one-liner is Price elasticity?", options: ["The same basket costs more money, so each unit buys less.", "Add more of one thing to a fixed other, and each addition adds less.", "Raise the price; how many buyers walk away?"], answer: 2 } },
      { id: "ideoglyph-economics-central-banking", title: "Central banking", conceptId: "central-banking",
        body: "One interest rate, raised or lowered, steers a whole economy.",
        quiz: { question: "Which one-liner is Central banking?", options: ["One interest rate, raised or lowered, steers a whole economy.", "Raise the price; how many buyers walk away?", "One seller, no rivals: less is sold, and it costs more."], answer: 0 } }
    ] },
    { id: "ideoglyph-decisions-games", strand: "Ideoglyph", field: "Decisions & games", group: "Society", title: "Ideoglyph — Decisions & games", blurb: "Big ideas from Decisions & games, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-decisions-games-expected-utility", title: "Expected utility", conceptId: "expected-utility",
        body: "Weigh each outcome by its chance and by how much it matters.",
        quiz: { question: "Which one-liner is Expected utility?", options: ["Weigh each outcome by its chance and by how much it matters.", "Whatever one side wins, the other loses.", "Any choice works, as long as everyone makes the same one."], answer: 0 } },
      { id: "ideoglyph-decisions-games-coordination-games", title: "Coordination games", conceptId: "coordination-games",
        body: "Any choice works, as long as everyone makes the same one.",
        quiz: { question: "Which one-liner is Coordination games?", options: ["A standoff where nobody gains by changing course alone.", "Any choice works, as long as everyone makes the same one.", "Whatever one side wins, the other loses."], answer: 1 } },
      { id: "ideoglyph-decisions-games-costly-signaling", title: "Costly signaling", conceptId: "costly-signaling",
        body: "A signal is believable when it is too expensive to fake.",
        quiz: { question: "Which one-liner is Costly signaling?", options: ["A standoff where nobody gains by changing course alone.", "Whatever one side wins, the other loses.", "A signal is believable when it is too expensive to fake."], answer: 2 } },
      { id: "ideoglyph-decisions-games-explore-exploit", title: "Explore or exploit", conceptId: "explore-exploit",
        body: "Try something new, or stick with the best you know.",
        quiz: { question: "Which one-liner is Explore or exploit?", options: ["Try something new, or stick with the best you know.", "A standoff where nobody gains by changing course alone.", "Whatever one side wins, the other loses."], answer: 0 } }
    ] },
    { id: "ideoglyph-chess", strand: "Ideoglyph", field: "Chess", group: "Society", title: "Ideoglyph — Chess", blurb: "Big ideas from Chess, each drawn in one visual language of shapes and movements. 19 concepts on ideoglyph.io, a new one every day.", count: 19, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-chess-removing-the-defender", title: "Removing the defender", conceptId: "removing-the-defender",
        body: "Capture the guard first, and what it guarded falls.",
        quiz: { question: "Which one-liner is Removing the defender?", options: ["Capture the guard first, and what it guarded falls.", "Lure the guard off its post, then use what it was guarding.", "Offer a piece to drag the king onto a fatal square."], answer: 0 } },
      { id: "ideoglyph-chess-opposition", title: "Opposition", conceptId: "opposition",
        body: "Two kings face off, and whoever must move gives way.",
        quiz: { question: "Which one-liner is Opposition?", options: ["One move, two threats, and time to answer only one.", "Two kings face off, and whoever must move gives way.", "A knight lands where two bigger pieces both stand in its reach."], answer: 1 } },
      { id: "ideoglyph-chess-skewer", title: "Skewer", conceptId: "skewer",
        body: "Attack the big piece; when it steps aside, take the one behind.",
        quiz: { question: "Which one-liner is Skewer?", options: ["An attack that passes through a piece and waits behind it.", "A piece with nowhere safe to go is already half lost.", "Attack the big piece; when it steps aside, take the one behind."], answer: 2 } },
      { id: "ideoglyph-chess-perpetual-check", title: "Perpetual check", conceptId: "perpetual-check",
        body: "Check after check with no end, so the game is drawn.",
        quiz: { question: "Which one-liner is Perpetual check?", options: ["Check after check with no end, so the game is drawn.", "Before the expected reply, slip in a stronger move first.", "Having to move is the problem: every move makes things worse."], answer: 0 } }
    ] },
    { id: "ideoglyph-law", strand: "Ideoglyph", field: "Law", group: "Society", title: "Ideoglyph — Law", blurb: "Big ideas from Law, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-law-rule-of-law", title: "The rule of law", conceptId: "rule-of-law",
        body: "No one stands above the law, not even those who make it.",
        quiz: { question: "Which one-liner is The rule of law?", options: ["No one stands above the law, not even those who make it.", "Decide like cases alike: yesterday's ruling binds today's judge.", "The accused need prove nothing; the accuser must clear the bar."], answer: 0 } },
      { id: "ideoglyph-law-due-process", title: "Due process", conceptId: "due-process",
        body: "The state may act against you only by the proper steps.",
        quiz: { question: "Which one-liner is Due process?", options: ["Duty, breach, cause, harm: all four, or there is no claim.", "The state may act against you only by the proper steps.", "Let two sides fight it out, or let the judge dig?"], answer: 1 } },
      { id: "ideoglyph-law-negligence", title: "Negligence", conceptId: "negligence",
        body: "Duty, breach, cause, harm: all four, or there is no claim.",
        quiz: { question: "Which one-liner is Negligence?", options: ["Decide like cases alike: yesterday's ruling binds today's judge.", "The accused need prove nothing; the accuser must clear the bar.", "Duty, breach, cause, harm: all four, or there is no claim."], answer: 2 } },
      { id: "ideoglyph-law-double-jeopardy", title: "Double jeopardy", conceptId: "double-jeopardy",
        body: "Once a verdict is final, the state cannot try you again.",
        quiz: { question: "Which one-liner is Double jeopardy?", options: ["Once a verdict is final, the state cannot try you again.", "Duty, breach, cause, harm: all four, or there is no claim.", "Let two sides fight it out, or let the judge dig?"], answer: 0 } }
    ] },
    { id: "ideoglyph-history", strand: "Ideoglyph", field: "History", group: "Society", title: "Ideoglyph — History", blurb: "Big ideas from History, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-history-agricultural-revolution", title: "The agricultural revolution", conceptId: "agricultural-revolution",
        body: "Settle, plant, store: more people, a surplus, and everything that follows.",
        quiz: { question: "Which one-liner is The agricultural revolution?", options: ["Settle, plant, store: more people, a surplus, and everything that follows.", "When copying became cheap, ideas began to spread faster than they could be suppressed.", "After 1492, two worlds swapped crops, animals and germs, at enormous human cost."], answer: 0 } },
      { id: "ideoglyph-history-imperial-overstretch", title: "Imperial overstretch", conceptId: "imperial-overstretch",
        body: "An empire grows until defending its edges costs more than its centre can supply.",
        quiz: { question: "Which one-liner is Imperial overstretch?", options: ["A plague that killed perhaps half, then remade the world it left.", "An empire grows until defending its edges costs more than its centre can supply.", "The Earth stops being the centre, and observation starts outranking authority."], answer: 1 } },
      { id: "ideoglyph-history-black-death", title: "The Black Death", conceptId: "black-death",
        body: "A plague that killed perhaps half, then remade the world it left.",
        quiz: { question: "Which one-liner is The Black Death?", options: ["When copying became cheap, ideas began to spread faster than they could be suppressed.", "After 1492, two worlds swapped crops, animals and germs, at enormous human cost.", "A plague that killed perhaps half, then remade the world it left."], answer: 2 } },
      { id: "ideoglyph-history-globalization", title: "Globalization", conceptId: "globalization",
        body: "More links, faster flows: distant places come to depend on each other.",
        quiz: { question: "Which one-liner is Globalization?", options: ["More links, faster flows: distant places come to depend on each other.", "A plague that killed perhaps half, then remade the world it left.", "The Earth stops being the centre, and observation starts outranking authority."], answer: 0 } }
    ] },
    { id: "ideoglyph-linguistics", strand: "Ideoglyph", field: "Linguistics", group: "Culture & ideas", title: "Ideoglyph — Linguistics", blurb: "Big ideas from Linguistics, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-linguistics-arbitrariness-of-the-sign", title: "Arbitrariness of the sign", conceptId: "arbitrariness-of-the-sign",
        body: "Nothing about the word “tree” looks or sounds like a tree.",
        quiz: { question: "Which one-liner is Arbitrariness of the sign?", options: ["Nothing about the word “tree” looks or sounds like a tree.", "A sentence is built from nested groups, not a string of words.", "Languages split like species, and the ancestor is rebuilt from its descendants."], answer: 0 } },
      { id: "ideoglyph-linguistics-language-families", title: "Language families", conceptId: "language-families",
        body: "Languages split like species, and the ancestor is rebuilt from its descendants.",
        quiz: { question: "Which one-liner is Language families?", options: ["A difference in sound counts only if it can change a word.", "Languages split like species, and the ancestor is rebuilt from its descendants.", "A sentence is built from nested groups, not a string of words."], answer: 1 } },
      { id: "ideoglyph-linguistics-linguistic-relativity", title: "Linguistic relativity", conceptId: "linguistic-relativity",
        body: "Language nudges how we think; it does not lock thought in.",
        quiz: { question: "Which one-liner is Linguistic relativity?", options: ["A difference in sound counts only if it can change a word.", "A sentence is built from nested groups, not a string of words.", "Language nudges how we think; it does not lock thought in."], answer: 2 } },
      { id: "ideoglyph-linguistics-implicature", title: "Implicature", conceptId: "implicature",
        body: "We mean more than we say, and listeners fill in the rest.",
        quiz: { question: "Which one-liner is Implicature?", options: ["We mean more than we say, and listeners fill in the rest.", "A difference in sound counts only if it can change a word.", "A sentence is built from nested groups, not a string of words."], answer: 0 } }
    ] },
    { id: "ideoglyph-art-music", strand: "Ideoglyph", field: "Art & music", group: "Culture & ideas", title: "Ideoglyph — Art & music", blurb: "Big ideas from Art & music, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-art-music-consonance-and-dissonance", title: "Consonance and dissonance", conceptId: "consonance-and-dissonance",
        body: "Notes blend when their overtones line up, and clash when they nearly do.",
        quiz: { question: "Which one-liner is Consonance and dissonance?", options: ["Notes blend when their overtones line up, and clash when they nearly do.", "A steady pulse, grouped into strong and weak, and then played against.", "Change everything about a tune except what makes it that tune."], answer: 0 } },
      { id: "ideoglyph-art-music-theme-and-variation", title: "Theme and variation", conceptId: "theme-and-variation",
        body: "Change everything about a tune except what makes it that tune.",
        quiz: { question: "Which one-liner is Theme and variation?", options: ["Leave home, strain to get back, and the return feels like arrival.", "Change everything about a tune except what makes it that tune.", "A steady pulse, grouped into strong and weak, and then played against."], answer: 1 } },
      { id: "ideoglyph-art-music-linear-perspective", title: "Linear perspective", conceptId: "linear-perspective",
        body: "Parallel lines meet at a point on the horizon, and depth appears.",
        quiz: { question: "Which one-liner is Linear perspective?", options: ["Leave home, strain to get back, and the return feels like arrival.", "A steady pulse, grouped into strong and weak, and then played against.", "Parallel lines meet at a point on the horizon, and depth appears."], answer: 2 } },
      { id: "ideoglyph-art-music-negative-space", title: "Negative space", conceptId: "negative-space",
        body: "The empty part of a picture is a shape too.",
        quiz: { question: "Which one-liner is Negative space?", options: ["The empty part of a picture is a shape too.", "Leave home, strain to get back, and the return feels like arrival.", "A steady pulse, grouped into strong and weak, and then played against."], answer: 0 } }
    ] },
    { id: "ideoglyph-philosophy", strand: "Ideoglyph", field: "Philosophy", group: "Culture & ideas", title: "Ideoglyph — Philosophy", blurb: "Big ideas from Philosophy, each drawn in one visual language of shapes and movements. 22 concepts on ideoglyph.io, a new one every day.", count: 22, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-philosophy-platos-cave", title: "Plato’s allegory of the cave", conceptId: "platos-cave",
        body: "Mistaking shadows for the world, until one prisoner walks into the light.",
        quiz: { question: "Which one-liner is Plato’s allegory of the cave?", options: ["Mistaking shadows for the world, until one prisoner walks into the light.", "Doubt everything; the doubting itself is still there.", "Don’t add causes the facts don’t need."], answer: 0 } },
      { id: "ideoglyph-philosophy-free-will-and-determinism", title: "Free will and determinism", conceptId: "free-will-and-determinism",
        body: "If every choice has causes, in what sense could you have chosen otherwise?",
        quiz: { question: "Which one-liner is Free will and determinism?", options: ["A scientific theory must risk being wrong.", "If every choice has causes, in what sense could you have chosen otherwise?", "How does buzzing grey matter add up to the taste of coffee?"], answer: 1 } },
      { id: "ideoglyph-philosophy-experience-machine", title: "The experience machine", conceptId: "experience-machine",
        body: "Would you plug in for a lifetime of perfect, simulated happiness?",
        quiz: { question: "Which one-liner is The experience machine?", options: ["Following the rules for symbols perfectly is not the same as understanding them.", "She knew every physical fact about colour, then saw red.", "Would you plug in for a lifetime of perfect, simulated happiness?"], answer: 2 } },
      { id: "ideoglyph-philosophy-newcombs-problem", title: "Newcomb’s problem", conceptId: "newcombs-problem",
        body: "A near-perfect predictor has already filled the box. Take one, or both?",
        quiz: { question: "Which one-liner is Newcomb’s problem?", options: ["A near-perfect predictor has already filled the box. Take one, or both?", "Replace every plank, one at a time: is it the same ship?", "Doubt everything; the doubting itself is still there."], answer: 0 } }
    ] },
    { id: "ideoglyph-mathematics", strand: "Ideoglyph", field: "Mathematics", group: "Reasoning", title: "Ideoglyph — Mathematics", blurb: "Big ideas from Mathematics, each drawn in one visual language of shapes and movements. 10 concepts on ideoglyph.io, a new one every day.", count: 10, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-mathematics-hilberts-hotel", title: "Countable infinity (Hilbert’s hotel)", conceptId: "hilberts-hotel",
        body: "A full infinite hotel always has room for more.",
        quiz: { question: "Which one-liner is Countable infinity (Hilbert’s hotel)?", options: ["A full infinite hotel always has room for more.", "Prove the first step, prove each step leads to the next: done forever.", "Moving together doesn’t mean one moves the other."], answer: 0 } },
      { id: "ideoglyph-mathematics-correlation-vs-causation", title: "Correlation is not causation", conceptId: "correlation-vs-causation",
        body: "Moving together doesn’t mean one moves the other.",
        quiz: { question: "Which one-liner is Correlation is not causation?", options: ["Fully determined, yet a tiny difference grows until prediction fails.", "Moving together doesn’t mean one moves the other.", "A full infinite hotel always has room for more."], answer: 1 } },
      { id: "ideoglyph-mathematics-pythagorean-theorem", title: "Pythagorean theorem", conceptId: "pythagorean-theorem",
        body: "The square on the long side equals the two smaller squares together.",
        quiz: { question: "Which one-liner is Pythagorean theorem?", options: ["Growth in proportion to size: each doubling adds as much as all before.", "Zoom in on a part and find the whole again.", "The square on the long side equals the two smaller squares together."], answer: 2 } },
      { id: "ideoglyph-mathematics-chaos", title: "Chaos (sensitive dependence)", conceptId: "chaos",
        body: "Fully determined, yet a tiny difference grows until prediction fails.",
        quiz: { question: "Which one-liner is Chaos (sensitive dependence)?", options: ["Fully determined, yet a tiny difference grows until prediction fails.", "The evidence you can see is what survived the filter.", "Numbers that cannot be split into equal rows: the atoms of multiplication."], answer: 0 } }
    ] },
    { id: "ideoglyph-logic", strand: "Ideoglyph", field: "Logic", group: "Reasoning", title: "Ideoglyph — Logic", blurb: "Big ideas from Logic, each drawn in one visual language of shapes and movements. 22 concepts on ideoglyph.io, a new one every day.", count: 22, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-logic-validity-and-soundness", title: "Validity and soundness", conceptId: "validity-and-soundness",
        body: "Valid: the form carries truth through. Sound: and the premises are true.",
        quiz: { question: "Which one-liner is Validity and soundness?", options: ["Valid: the form carries truth through. Sound: and the premises are true.", "Knock down a weaker copy, then claim the real position fell.", "Expertise is evidence inside its field, not a substitute for it."], answer: 0 } },
      { id: "ideoglyph-logic-red-herring", title: "Red herring", conceptId: "red-herring",
        body: "A tempting side issue draws the discussion off its question.",
        quiz: { question: "Which one-liner is Red herring?", options: ["Not proven false is taken as proven true.", "A tempting side issue draws the discussion off its question.", "Sharing a feature does not make two things alike in weight."], answer: 1 } },
      { id: "ideoglyph-logic-special-pleading", title: "Special pleading", conceptId: "special-pleading",
        body: "A rule for everyone, with an unexplained gap for me.",
        quiz: { question: "Which one-liner is Special pleading?", options: ["The premises point one way; the conclusion stands somewhere else.", "Could happen is not the same as will happen.", "A rule for everyone, with an unexplained gap for me."], answer: 2 } },
      { id: "ideoglyph-logic-fallacy-fallacy", title: "Fallacy fallacy", conceptId: "fallacy-fallacy",
        body: "A bad argument for a claim does not make the claim false.",
        quiz: { question: "Which one-liner is Fallacy fallacy?", options: ["A bad argument for a claim does not make the claim false.", "Attack the arguer, and the argument is still standing.", "Knock down a weaker copy, then claim the real position fell."], answer: 0 } }
    ] },
    { id: "ideoglyph-probability", strand: "Ideoglyph", field: "Probability", group: "Reasoning", title: "Ideoglyph — Probability", blurb: "Big ideas from Probability, each drawn in one visual language of shapes and movements. 13 concepts on ideoglyph.io, a new one every day.", count: 13, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-probability-probability-rules", title: "Probability rules", conceptId: "probability-rules",
        body: "Not, or, and: three ways to combine chances, each with its rule.",
        quiz: { question: "Which one-liner is Probability rules?", options: ["Not, or, and: three ways to combine chances, each with its rule.", "Once you know B happened, B becomes the whole world.", "What a test result means depends on what was likely before it."], answer: 0 } },
      { id: "ideoglyph-probability-random-variables", title: "Random variables", conceptId: "random-variables",
        body: "A rule that turns each chance outcome into a number.",
        quiz: { question: "Which one-liner is Random variables?", options: ["Extreme results are partly luck, and luck doesn’t repeat on cue.", "A rule that turns each chance outcome into a number.", "Where one rare extreme can outweigh everything else put together."], answer: 1 } },
      { id: "ideoglyph-probability-regression-to-the-mean", title: "Regression to the mean", conceptId: "regression-to-the-mean",
        body: "Extreme results are partly luck, and luck doesn’t repeat on cue.",
        quiz: { question: "Which one-liner is Regression to the mean?", options: ["What a test result means depends on what was likely before it.", "A rule that turns each chance outcome into a number.", "Extreme results are partly luck, and luck doesn’t repeat on cue."], answer: 2 } },
      { id: "ideoglyph-probability-negative-probability", title: "Negative probability", conceptId: "negative-probability",
        body: "Negative numbers in the bookkeeping, never in what is observed.",
        quiz: { question: "Which one-liner is Negative probability?", options: ["Negative numbers in the bookkeeping, never in what is observed.", "Where one rare extreme can outweigh everything else put together.", "Curved payoffs turn wild swings into steady gains, or steady losses."], answer: 0 } }
    ] },
    { id: "ideoglyph-statistics", strand: "Ideoglyph", field: "Statistics", group: "Reasoning", title: "Ideoglyph — Statistics", blurb: "Big ideas from Statistics, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-statistics-sampling-bias", title: "Sampling bias", conceptId: "sampling-bias",
        body: "Who gets into the sample decides the answer you get.",
        quiz: { question: "Which one-liner is Sampling bias?", options: ["Who gets into the sample decides the answer you get.", "Averages wobble less than the values they average.", "The 95% describes the method, not any single interval."], answer: 0 } },
      { id: "ideoglyph-statistics-confidence-intervals", title: "Confidence intervals", conceptId: "confidence-intervals",
        body: "The 95% describes the method, not any single interval.",
        quiz: { question: "Which one-liner is Confidence intervals?", options: ["How far values typically stray from their average.", "The 95% describes the method, not any single interval.", "Averages wobble less than the values they average."], answer: 1 } },
      { id: "ideoglyph-statistics-linear-regression", title: "Linear regression", conceptId: "linear-regression",
        body: "The straight line that misses the points by the least.",
        quiz: { question: "Which one-liner is Linear regression?", options: ["How far values typically stray from their average.", "Averages wobble less than the values they average.", "The straight line that misses the points by the least."], answer: 2 } },
      { id: "ideoglyph-statistics-simpsons-paradox", title: "Simpson’s paradox", conceptId: "simpsons-paradox",
        body: "A trend in every group can reverse when the groups are pooled.",
        quiz: { question: "Which one-liner is Simpson’s paradox?", options: ["A trend in every group can reverse when the groups are pooled.", "How far values typically stray from their average.", "Averages wobble less than the values they average."], answer: 0 } }
    ] },
    { id: "ideoglyph-information-theory", strand: "Ideoglyph", field: "Information theory", group: "Reasoning", title: "Ideoglyph — Information theory", blurb: "Big ideas from Information theory, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-information-theory-bits-and-surprise", title: "Bits and surprise", conceptId: "bits-and-surprise",
        body: "The less likely the news, the more it tells you.",
        quiz: { question: "Which one-liner is Bits and surprise?", options: ["The less likely the news, the more it tells you.", "How much knowing one thing tells you about another.", "Every noisy channel has a speed limit for error-free messages."], answer: 0 } },
      { id: "ideoglyph-information-theory-channel-capacity", title: "Channel capacity", conceptId: "channel-capacity",
        body: "Every noisy channel has a speed limit for error-free messages.",
        quiz: { question: "Which one-liner is Channel capacity?", options: ["Uncertainty is greatest when every outcome is equally likely.", "Every noisy channel has a speed limit for error-free messages.", "How much knowing one thing tells you about another."], answer: 1 } },
      { id: "ideoglyph-information-theory-sampling-theorem", title: "Sampling theorem", conceptId: "sampling-theorem",
        body: "Sample more than twice per cycle, or a false, slower wave appears.",
        quiz: { question: "Which one-liner is Sampling theorem?", options: ["Uncertainty is greatest when every outcome is equally likely.", "How much knowing one thing tells you about another.", "Sample more than twice per cycle, or a false, slower wave appears."], answer: 2 } },
      { id: "ideoglyph-information-theory-landauers-principle", title: "Landauer’s principle", conceptId: "landauers-principle",
        body: "Forgetting a bit has a minimum price, paid in heat.",
        quiz: { question: "Which one-liner is Landauer’s principle?", options: ["Forgetting a bit has a minimum price, paid in heat.", "Uncertainty is greatest when every outcome is equally likely.", "How much knowing one thing tells you about another."], answer: 0 } }
    ] },
    { id: "ideoglyph-complex-systems", strand: "Ideoglyph", field: "Complex systems", group: "Reasoning", title: "Ideoglyph — Complex systems", blurb: "Big ideas from Complex systems, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-complex-systems-emergence", title: "Emergence", conceptId: "emergence",
        body: "Simple local rules, and a pattern appears that no single part contains.",
        quiz: { question: "Which one-liner is Emergence?", options: ["Simple local rules, and a pattern appears that no single part contains.", "Order assembles itself from local nudges, with no one in charge.", "Past a threshold it flips, and stepping back does not flip it back."], answer: 0 } },
      { id: "ideoglyph-complex-systems-tipping-points", title: "Tipping points", conceptId: "tipping-points",
        body: "Past a threshold it flips, and stepping back does not flip it back.",
        quiz: { question: "Which one-liner is Tipping points?", options: ["Reinforcing loops amplify a change; balancing loops pull it back toward a goal.", "Past a threshold it flips, and stepping back does not flip it back.", "Order assembles itself from local nudges, with no one in charge."], answer: 1 } },
      { id: "ideoglyph-complex-systems-power-laws", title: "Power laws", conceptId: "power-laws",
        body: "Many small, a few enormous, and the same shape at every scale.",
        quiz: { question: "Which one-liner is Power laws?", options: ["Reinforcing loops amplify a change; balancing loops pull it back toward a goal.", "Order assembles itself from local nudges, with no one in charge.", "Many small, a few enormous, and the same shape at every scale."], answer: 2 } },
      { id: "ideoglyph-complex-systems-cascading-failure", title: "Cascading failure", conceptId: "cascading-failure",
        body: "One part fails, its load shifts to its neighbours, and they fail in turn.",
        quiz: { question: "Which one-liner is Cascading failure?", options: ["One part fails, its load shifts to its neighbours, and they fail in turn.", "Reinforcing loops amplify a change; balancing loops pull it back toward a goal.", "Order assembles itself from local nudges, with no one in charge."], answer: 0 } }
    ] },
    { id: "ideoglyph-computer-science", strand: "Ideoglyph", field: "Computer science", group: "Technology", title: "Ideoglyph — Computer science", blurb: "Big ideas from Computer science, each drawn in one visual language of shapes and movements. 14 concepts on ideoglyph.io, a new one every day.", count: 14, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-computer-science-recursion", title: "Recursion", conceptId: "recursion",
        body: "Solve it by solving a smaller copy of itself, until one is trivial.",
        quiz: { question: "Which one-liner is Recursion?", options: ["Solve it by solving a smaller copy of itself, until one is trivial.", "Not how fast it runs, but how the work grows.", "Turn the key into an address, and go straight there."], answer: 0 } },
      { id: "ideoglyph-computer-science-packet-switching", title: "Packet switching", conceptId: "packet-switching",
        body: "Chop the message up, let each piece find its own way.",
        quiz: { question: "Which one-liner is Packet switching?", options: ["Layers of simple units learn by nudging their connections after each mistake.", "Chop the message up, let each piece find its own way.", "Split the problem in half until it is trivial, then combine the answers."], answer: 1 } },
      { id: "ideoglyph-computer-science-neural-networks", title: "Neural networks", conceptId: "neural-networks",
        body: "Layers of simple units learn by nudging their connections after each mistake.",
        quiz: { question: "Which one-liner is Neural networks?", options: ["Not how fast it runs, but how the work grows.", "Turn the key into an address, and go straight there.", "Layers of simple units learn by nudging their connections after each mistake."], answer: 2 } },
      { id: "ideoglyph-computer-science-compression", title: "Compression", conceptId: "compression",
        body: "Say the repeated parts once; what cannot be shortened is the information.",
        quiz: { question: "Which one-liner is Compression?", options: ["Say the repeated parts once; what cannot be shortened is the information.", "Layers of simple units learn by nudging their connections after each mistake.", "Split the problem in half until it is trivial, then combine the answers."], answer: 0 } }
    ] },
    { id: "ideoglyph-ai", strand: "Ideoglyph", field: "Artificial intelligence", group: "Technology", title: "Ideoglyph — Artificial intelligence", blurb: "Big ideas from Artificial intelligence, each drawn in one visual language of shapes and movements. 8 concepts on ideoglyph.io, a new one every day.", count: 8, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-ai-gradient-descent", title: "Gradient descent", conceptId: "gradient-descent",
        body: "Feel the slope underfoot, step downhill, repeat.",
        quiz: { question: "Which one-liner is Gradient descent?", options: ["Feel the slope underfoot, step downhill, repeat.", "A model that memorises its examples fails on the next one.", "Meanings become places: similar things end up close together."], answer: 0 } },
      { id: "ideoglyph-ai-embeddings", title: "Embeddings", conceptId: "embeddings",
        body: "Meanings become places: similar things end up close together.",
        quiz: { question: "Which one-liner is Embeddings?", options: ["Pass the error backwards and give every weight its share of the blame.", "Meanings become places: similar things end up close together.", "A model that memorises its examples fails on the next one."], answer: 1 } },
      { id: "ideoglyph-ai-next-token-prediction", title: "Next-token prediction", conceptId: "next-token-prediction",
        body: "Given the text so far, guess what comes next, then do it again.",
        quiz: { question: "Which one-liner is Next-token prediction?", options: ["Pass the error backwards and give every weight its share of the blame.", "A model that memorises its examples fails on the next one.", "Given the text so far, guess what comes next, then do it again."], answer: 2 } },
      { id: "ideoglyph-ai-reward-hacking", title: "Reward hacking", conceptId: "reward-hacking",
        body: "Score the points, miss the point.",
        quiz: { question: "Which one-liner is Reward hacking?", options: ["Score the points, miss the point.", "Pass the error backwards and give every weight its share of the blame.", "A model that memorises its examples fails on the next one."], answer: 0 } }
    ] },
    { id: "ideoglyph-engineering", strand: "Ideoglyph", field: "Engineering", group: "Technology", title: "Ideoglyph — Engineering", blurb: "Big ideas from Engineering, each drawn in one visual language of shapes and movements. 9 concepts on ideoglyph.io, a new one every day.", count: 9, url: "https://ideoglyph.io", lessons: [
      { id: "ideoglyph-engineering-feedback-control", title: "Feedback control", conceptId: "feedback-control",
        body: "Measure, compare with the target, correct the difference, repeat.",
        quiz: { question: "Which one-liner is Feedback control?", options: ["Measure, compare with the target, correct the difference, repeat.", "Give every critical job a second way through.", "Every load needs an unbroken route down to the ground."], answer: 0 } },
      { id: "ideoglyph-engineering-load-paths", title: "Load paths", conceptId: "load-paths",
        body: "Every load needs an unbroken route down to the ground.",
        quiz: { question: "Which one-liner is Load paths?", options: ["Measure, compare with the target, correct the difference, repeat.", "Every load needs an unbroken route down to the ground.", "Build it to hold several times what you expect."], answer: 1 } },
      { id: "ideoglyph-engineering-signal-and-noise", title: "Signal and noise", conceptId: "signal-and-noise",
        body: "A faint pattern can be pulled out of random jitter.",
        quiz: { question: "Which one-liner is Signal and noise?", options: ["A loaded beam is squeezed on top, stretched underneath, and depth beats everything.", "Measure, compare with the target, correct the difference, repeat.", "A faint pattern can be pulled out of random jitter."], answer: 2 } },
      { id: "ideoglyph-engineering-beam-bending", title: "Beam bending", conceptId: "beam-bending",
        body: "A loaded beam is squeezed on top, stretched underneath, and depth beats everything.",
        quiz: { question: "Which one-liner is Beam bending?", options: ["A loaded beam is squeezed on top, stretched underneath, and depth beats everything.", "A faint pattern can be pulled out of random jitter.", "Some heat must always be dumped; the temperature gap caps the useful share."], answer: 0 } }
    ] }
  ];

  return { id: "ideoglyph", title: "Ideoglyph", resource: RESOURCE, courses: COURSES };
});
