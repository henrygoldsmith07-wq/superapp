/* Dayward service worker — precaches the app shell and serves it cache-first, so a reload works offline. */
const VERSION = 'dayward-shell-v23';
const SHELL = [  './',
  './src/lib/machines.js',
  './src/lib/savelater.js',
  './src/lib/countroll.js',
  './src/lib/breath.js',
  './index.html',
  './manifest.webmanifest',
  './src/styles.css',
  './src/lib/water.js',
  './src/lib/i18n.js',
  './src/lib/aiplan.js',
  './src/lib/flow.js',
  './src/lib/sound.js',
  './src/lib/loop.js',
  './src/lib/miles.js',
  './src/lib/ask.js',
  './src/lib/keys.js',
  './src/lib/focus.js',
  './src/lib/weather.js',
  './src/lib/weather-hourly.js',
  './src/lib/weather-wear.js',
  './src/lib/weather-sun.js',
  './src/lib/weather-nudges.js',
  './src/lib/weather-graph.js',
  './src/lib/envelopes.js',
  './vendor/chart.umd.min.js',
  './src/lib/chart.js',
  './src/lib/money.js',
  './src/lib/pricedrop.js',
  './src/weather-data.js',
  './src/lib/why.js',
  './src/lib/moodweather.js',
  './src/lib/body.js',
  './src/lib/reading.js',
  './src/lib/budget.js',
  './src/reading-ui.js',
  './src/lib/digest.js',
  './src/lib/heatmap.js',
  './src/lib/learn-recap.js',
  './src/lib/wins.js',
  './src/lib/memories.js',
  './src/memories-ui.js',
  './src/app.js',
  './src/whatsnew.js',
  './src/lib/whatsnew.js',
  './src/install.js',
  './src/offline.js',
  './src/lib/arise.js',
  './src/lib/habit.js',
  './src/lib/pulse.js',
  './src/lib/energy.js',
  './src/lib/bestday.js',
  './src/demo-data.js',
  './src/lib/backup.js',
  './src/lib/calendar.js',
  './src/lib/calviews.js',
  './src/lib/excuse.js',
  './src/lib/food.js',
  './src/lib/kitchen.js',
  './src/lib/nutrition.js',
  './src/lib/dbstore.js',
  './src/lib/mealplan.js',
  './src/lib/entities.js',
  './src/lib/barcode.js',
  './src/lib/off.js',
  './src/lib/foodloop.js',
  './src/lib/moodlog.js',
  './src/lib/notes.js',
  './src/lib/recovery.js',
  './src/lib/challenge.js',
  './src/lib/sources.js',
  './src/lib/runs.js',
  './src/lib/longevity.js',
  './src/lib/rhythm.js',
  './src/lib/liftplan.js',
  './src/lib/dayplan.js',
  './src/lib/healthage.js',
  './src/lib/sources-parse.js',
  './src/lib/devices.js',
  './src/lib/sleep-tips.js',
  './src/lib/screen-insights.js',
  './src/data/journal-prompts.js',
  './src/lib/review.js',
  './src/lib/judges.js',
  './src/lib/jury.js',
  './src/lib/routine.js',
  './src/lib/session.js',
  './src/lib/store.js',
  './src/lib/study.js',
  './src/lib/fsrs.js',
  './src/lib/reminders.js',
  './src/lib/notify.js',
  './src/lib/series.js',
  './src/lib/dailyword.js',
  './src/lib/teacher.js',
  './src/fonts/bricolage.woff2',
  './src/fonts/dmmono-400.woff2',
  './src/fonts/dmmono-500.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.ico',
  './favicon.svg',
  './safari-pinned-tab.svg',
  './src/lib/theme.js',
  './src/lib/lineage.js',
  './src/lib/coach.js',
  './apple-touch-icon-120.png',
  './src/lib/medal.js',
  './src/lib/achievements.js',
  './src/lib/pending.js',
  './src/food-data.js',
  './src/data/canon-careers.js',
  './src/data/canon-extra-23.js',
  './src/data/canon-extra-25.js',
  './src/data/canon-extra-26.js',
  './src/data/canon-extra-33.js',
  './src/data/canon-extra-39.js',
  './src/data/canon-health-and-self-improvement.js',
  './src/data/canon-history-meaning.js',
  './src/data/canon-ideoglyph.js',
  './src/data/canon-maths-science-computing.js',
  './src/data/canon-money-and-risk.js',
  './src/data/canon-people-and-society.js',
  './src/data/canon-reading-roadmaps.js',
  './src/data/canon-seed.js',
  './src/data/canon-thinking.js',
  './src/data/canon-wjec-as-languages.js',
  './src/data/ideoglyph.js',
  './src/lib/aicontext.js',
  './src/lib/arise-library.js',
  './src/lib/exercisedata.js',
  './src/data/exercise-dataset.json',
  './src/lib/arise-records.js',
  './src/lib/arise-coach.js',
  './src/lib/bill.js',
  './src/lib/caffeine.js',
  './src/lib/courses.js',
  './src/lib/habits.js',
  './src/lib/healthimport.js',
  './src/lib/learn.js',
  './src/lib/partner.js',
  './src/lib/protein.js',
  './src/lib/review-image.js',
  './src/lib/sleepdebt.js',
  './src/lib/station-temp.js',
  './src/lib/whatif.js',
  './src/lib/weather-live.js',
  './src/lib/coachplan.js',
  './src/lib/openreads.js',
  './src/openreads-ui.js',
  './src/lib/markdown.js',
  './src/lib/reorder.js',
  './vendor/marked.min.js',
  './vendor/purify.min.js',
  './vendor/Sortable.min.js',
  './src/lib/tasks.js',
  './src/lib/openfoodfacts.js',
  './src/openfoodfacts-ui.js',
  './src/lib/route.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.indexOf('dayward-shell-') === 0 && key !== VERSION)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        if (req.mode === 'navigate') return cache.match('./index.html');
        return fetch(req).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        });
      })
    )
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag !== 'dayward-sync') return;
  event.waitUntil(
    self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
      clients.forEach((client) => client.postMessage({ type: 'dayward:flush' }));
    })
  );
});
