/* Canon seed strands - so the Courses screen works before the rest of the canon lands. */
window.CANON = window.CANON || [];
window.CANON.push({ id: 'money', name: 'Money and markets', blurb: 'Interest, inflation and risk in three short courses.', courses: [
  { id: 'mo-compound', title: 'Compound returns', body: 'Interest earns interest. 100 pounds at 5% a year doubles in about 14 years; time in the market does most of the work.',
    quiz: { q: 'At 5% a year, 100 pounds doubles in roughly...', options: ['14 years', '5 years', '40 years'], answer: 0 } },
  { id: 'mo-inflation', title: 'Inflation', body: 'Prices drift up around 2-3% a year, so cash under the mattress loses value. A 5% return in a 3% inflation year is 2% real.',
    quiz: { q: 'A 5% return with 3% inflation is a real return of...', options: ['2%', '5%', '8%'], answer: 0 } },
  { id: 'mo-risk', title: 'Risk and return', body: 'Higher expected returns come with bigger swings. Diversifying spreads the luck across holdings.',
    quiz: { q: 'Diversification is mainly for...', options: ['spreading risk', 'guaranteeing returns', 'avoiding tax'], answer: 0 } },
] });
window.CANON.push({ id: 'food', name: 'Food and nutrition', blurb: 'Protein, fibre and the plate.', courses: [
  { id: 'fo-protein', title: 'Protein per meal', body: 'Aim for 1.6-2.2 g of protein per kg a day, spread over three meals. A palm-sized portion is a good anchor.',
    quiz: { q: 'For a 75 kg person, protein target is about...', options: ['120-165 g a day', '30 g a day', '300 g a day'], answer: 0 } },
  { id: 'fo-fibre', title: 'Fibre', body: 'Fibre slows a meal down and keeps you full. Most people get half of the 30 g a day worth aiming for.',
    quiz: { q: 'Fibre mainly...', options: ['slows digestion and keeps you full', 'adds sugar', 'blocks protein'], answer: 0 } },
] });
window.CANON.push({ id: 'health', name: 'Health and the body', blurb: 'Sleep and movement.', courses: [
  { id: 'he-sleep', title: 'Sleep debt', body: 'Sleep debt does not clear in one long lie-in. The regular bedtime does more than the weekend catch-up.',
    quiz: { q: 'Sleep debt is best repaid by...', options: ['regular nights', 'one long lie-in', 'ignoring it'], answer: 0 } },
  { id: 'he-movement', title: 'Movement snacks', body: 'Short bursts of movement add up. A 10-minute walk after a meal counts toward the week.',
    quiz: { q: 'A movement snack is...', options: ['a short burst of activity', 'a protein bar', 'a rest day'], answer: 0 } },
] });
window.CANON.push({ id: 'comm', name: 'Communication', blurb: 'Listening and getting to the point.', courses: [
  { id: 'co-listen', title: 'Active listening', body: 'Repeat the other person\'s point in your own words before you answer. Most arguments are two people answering a point nobody made.',
    quiz: { q: 'Active listening starts with...', options: ['restating what you heard', 'your counter-point', 'changing the subject'], answer: 0 } },
  { id: 'co-point', title: 'The one-line point', body: 'Say the headline first, then the detail. A reader who stops after one line should still know what you want.',
    quiz: { q: 'The headline goes...', options: ['first', 'last', 'in the footer'], answer: 0 } },
] });
window.CANON.push({ id: 'tech', name: 'Technology', blurb: 'How systems store and shape data.', courses: [
  { id: 'te-encrypt', title: 'Encryption at rest', body: 'Data encrypted on disk is unreadable without the key. It protects a stolen laptop; it does nothing about a leaked password.',
    quiz: { q: 'Encryption at rest protects against...', options: ['a stolen device', 'a weak password', 'phishing'], answer: 0 } },
  { id: 'te-bias', title: 'Algorithms inherit data', body: 'A model trained on biased data repeats the bias with extra confidence. Ask what the training set left out.',
    quiz: { q: 'Models inherit bias from...', options: ['their training data', 'their colour scheme', 'their server'], answer: 0 } },
] });
window.CANON.push({ id: 'law', name: 'Law and rights', blurb: 'Contracts and consent in plain words.', courses: [
  { id: 'la-contract', title: 'What a contract needs', body: 'Offer, acceptance, consideration and an intention to be bound. If one is missing there is no contract to enforce.',
    quiz: { q: 'Which is NOT needed for a contract?', options: ['A written document', 'An offer', 'Acceptance'], answer: 0 } },
  { id: 'la-privacy', title: 'Consent is specific', body: 'Permission for one use is not permission for every use. Read what you are agreeing to and to whom.',
    quiz: { q: 'Consent given for one purpose...', options: ['does not cover every purpose', 'covers everything', 'cannot be withdrawn'], answer: 0 } },
] });
window.CANON.push({ id: 'work', name: 'Work and careers', blurb: 'Attention and feedback.', courses: [
  { id: 'wo-block', title: 'Block the important', body: 'The urgent fills the day. Block one hour for the important before the inbox opens.',
    quiz: { q: 'Deep work is best protected by...', options: ['blocking time early', 'answering email first', 'multitasking'], answer: 0 } },
  { id: 'wo-feedback', title: 'Feedback in three parts', body: 'Name the behaviour, the effect, and the ask. \'When you interrupt, I lose my thread; let me finish.\'',
    quiz: { q: 'Good feedback names...', options: ['the behaviour and its effect', 'the person\'s character', 'only the feeling'], answer: 0 } },
] });
window.CANON.push({ id: 'env', name: 'Environment and energy', blurb: 'Watts, kWh and waste.', courses: [
  { id: 'en-kwh', title: 'Watts and kWh', body: 'A 100 W bulb for 10 hours is 1 kWh. Multiply power by time to compare devices fairly.',
    quiz: { q: 'A 100 W bulb on for 10 hours uses...', options: ['1 kWh', '10 kWh', '100 kWh'], answer: 0 } },
  { id: 'en-reduce', title: 'Reduce beats recycle', body: 'The cheapest energy is the energy not used. Reduce first, reuse second, recycle last.',
    quiz: { q: 'The first step in the waste hierarchy is...', options: ['reduce', 'recycle', 'reuse'], answer: 0 } },
] });
