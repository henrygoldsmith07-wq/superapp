#!/usr/bin/env bash
# Re-clone the vendored source snapshots at the pinned commits (shallow, .git stripped).
# Usage: scripts/vendor.sh [target-dir]   (default: vendor/sources)
set -euo pipefail
DEST="${1:-vendor/sources}"
mkdir -p "$DEST/henry" "$DEST/open-source"

# henrygoldsmith07-wq/Claude-Code · MIT · Other
if [ ! -d "$DEST/henry/Claude-Code" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/Claude-Code.git "$DEST/henry/Claude-Code"
  git -C "$DEST/henry/Claude-Code" fetch --depth 1 origin 971acacfb068 && git -C "$DEST/henry/Claude-Code" checkout --detach 971acacfb068 2>/dev/null || true
  rm -rf "$DEST/henry/Claude-Code/.git"
fi
# henrygoldsmith07-wq/arise · NOASSERTION · Move
if [ ! -d "$DEST/henry/arise" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/arise.git "$DEST/henry/arise"
  git -C "$DEST/henry/arise" fetch --depth 1 origin 2bce281d38bc && git -C "$DEST/henry/arise" checkout --detach 2bce281d38bc 2>/dev/null || true
  rm -rf "$DEST/henry/arise/.git"
fi
# henrygoldsmith07-wq/best-cut-barbers · - · Other
if [ ! -d "$DEST/henry/best-cut-barbers" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/best-cut-barbers.git "$DEST/henry/best-cut-barbers"
  git -C "$DEST/henry/best-cut-barbers" fetch --depth 1 origin db9a4d99f63a && git -C "$DEST/henry/best-cut-barbers" checkout --detach db9a4d99f63a 2>/dev/null || true
  rm -rf "$DEST/henry/best-cut-barbers/.git"
fi
# henrygoldsmith07-wq/daily-debate · - · Study
if [ ! -d "$DEST/henry/daily-debate" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/daily-debate.git "$DEST/henry/daily-debate"
  git -C "$DEST/henry/daily-debate" fetch --depth 1 origin bae9a48cbfac && git -C "$DEST/henry/daily-debate" checkout --detach bae9a48cbfac 2>/dev/null || true
  rm -rf "$DEST/henry/daily-debate/.git"
fi
# henrygoldsmith07-wq/daisy-daisy-cards-gifts · - · Other
if [ ! -d "$DEST/henry/daisy-daisy-cards-gifts" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/daisy-daisy-cards-gifts.git "$DEST/henry/daisy-daisy-cards-gifts"
  git -C "$DEST/henry/daisy-daisy-cards-gifts" fetch --depth 1 origin af54a984507c && git -C "$DEST/henry/daisy-daisy-cards-gifts" checkout --detach af54a984507c 2>/dev/null || true
  rm -rf "$DEST/henry/daisy-daisy-cards-gifts/.git"
fi
# henrygoldsmith07-wq/draftwise · - · Study
if [ ! -d "$DEST/henry/draftwise" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/draftwise.git "$DEST/henry/draftwise"
  git -C "$DEST/henry/draftwise" fetch --depth 1 origin 0cc2010675f7 && git -C "$DEST/henry/draftwise" checkout --detach 0cc2010675f7 2>/dev/null || true
  rm -rf "$DEST/henry/draftwise/.git"
fi
# henrygoldsmith07-wq/eatup-pro · - · Other
if [ ! -d "$DEST/henry/eatup-pro" ]; then
  git clone --depth 1 --single-branch --branch master https://github.com/henrygoldsmith07-wq/eatup-pro.git "$DEST/henry/eatup-pro"
  git -C "$DEST/henry/eatup-pro" fetch --depth 1 origin 01672079375c && git -C "$DEST/henry/eatup-pro" checkout --detach 01672079375c 2>/dev/null || true
  rm -rf "$DEST/henry/eatup-pro/.git"
fi
# henrygoldsmith07-wq/ecosystem-shell · - · Other
if [ ! -d "$DEST/henry/ecosystem-shell" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/ecosystem-shell.git "$DEST/henry/ecosystem-shell"
  git -C "$DEST/henry/ecosystem-shell" fetch --depth 1 origin a9e511aa5783 && git -C "$DEST/henry/ecosystem-shell" checkout --detach a9e511aa5783 2>/dev/null || true
  rm -rf "$DEST/henry/ecosystem-shell/.git"
fi
# henrygoldsmith07-wq/emotion-tracker · - · Mood
if [ ! -d "$DEST/henry/emotion-tracker" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/emotion-tracker.git "$DEST/henry/emotion-tracker"
  git -C "$DEST/henry/emotion-tracker" fetch --depth 1 origin 109477ec305f && git -C "$DEST/henry/emotion-tracker" checkout --detach 109477ec305f 2>/dev/null || true
  rm -rf "$DEST/henry/emotion-tracker/.git"
fi
# henrygoldsmith07-wq/food-shopping-os · MIT · Supps
if [ ! -d "$DEST/henry/food-shopping-os" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/food-shopping-os.git "$DEST/henry/food-shopping-os"
  git -C "$DEST/henry/food-shopping-os" fetch --depth 1 origin 9713284684ca && git -C "$DEST/henry/food-shopping-os" checkout --detach 9713284684ca 2>/dev/null || true
  rm -rf "$DEST/henry/food-shopping-os/.git"
fi
# henrygoldsmith07-wq/french-practice · - · Study
if [ ! -d "$DEST/henry/french-practice" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/french-practice.git "$DEST/henry/french-practice"
  git -C "$DEST/henry/french-practice" fetch --depth 1 origin 9914fe24d486 && git -C "$DEST/henry/french-practice" checkout --detach 9914fe24d486 2>/dev/null || true
  rm -rf "$DEST/henry/french-practice/.git"
fi
# henrygoldsmith07-wq/glass-explainer · - · Other
if [ ! -d "$DEST/henry/glass-explainer" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/glass-explainer.git "$DEST/henry/glass-explainer"
  git -C "$DEST/henry/glass-explainer" fetch --depth 1 origin 8565c6d8e29e && git -C "$DEST/henry/glass-explainer" checkout --detach 8565c6d8e29e 2>/dev/null || true
  rm -rf "$DEST/henry/glass-explainer/.git"
fi
# henrygoldsmith07-wq/grahams-gents-barbers · - · Other
if [ ! -d "$DEST/henry/grahams-gents-barbers" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/grahams-gents-barbers.git "$DEST/henry/grahams-gents-barbers"
  git -C "$DEST/henry/grahams-gents-barbers" fetch --depth 1 origin 1da42ed1476f && git -C "$DEST/henry/grahams-gents-barbers" checkout --detach 1da42ed1476f 2>/dev/null || true
  rm -rf "$DEST/henry/grahams-gents-barbers/.git"
fi
# henrygoldsmith07-wq/habit-tracker · Apache-2.0 · Supps
if [ ! -d "$DEST/henry/habit-tracker" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/habit-tracker.git "$DEST/henry/habit-tracker"
  git -C "$DEST/henry/habit-tracker" fetch --depth 1 origin 9d99a0149528 && git -C "$DEST/henry/habit-tracker" checkout --detach 9d99a0149528 2>/dev/null || true
  rm -rf "$DEST/henry/habit-tracker/.git"
fi
# henrygoldsmith07-wq/henry-builds · - · Other
if [ ! -d "$DEST/henry/henry-builds" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/henry-builds.git "$DEST/henry/henry-builds"
  git -C "$DEST/henry/henry-builds" fetch --depth 1 origin 6b1760ff5d2a && git -C "$DEST/henry/henry-builds" checkout --detach 6b1760ff5d2a 2>/dev/null || true
  rm -rf "$DEST/henry/henry-builds/.git"
fi
# henrygoldsmith07-wq/honeybee-house-tearoom · - · Other
if [ ! -d "$DEST/henry/honeybee-house-tearoom" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/honeybee-house-tearoom.git "$DEST/henry/honeybee-house-tearoom"
  git -C "$DEST/henry/honeybee-house-tearoom" fetch --depth 1 origin dc500c017093 && git -C "$DEST/henry/honeybee-house-tearoom" checkout --detach dc500c017093 2>/dev/null || true
  rm -rf "$DEST/henry/honeybee-house-tearoom/.git"
fi
# henrygoldsmith07-wq/imperial-cafe · - · Other
if [ ! -d "$DEST/henry/imperial-cafe" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/imperial-cafe.git "$DEST/henry/imperial-cafe"
  git -C "$DEST/henry/imperial-cafe" fetch --depth 1 origin e2f78161923c && git -C "$DEST/henry/imperial-cafe" checkout --detach e2f78161923c 2>/dev/null || true
  rm -rf "$DEST/henry/imperial-cafe/.git"
fi
# henrygoldsmith07-wq/le-studio-site · - · Other
if [ ! -d "$DEST/henry/le-studio-site" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/le-studio-site.git "$DEST/henry/le-studio-site"
  git -C "$DEST/henry/le-studio-site" fetch --depth 1 origin 1089f798ba16 && git -C "$DEST/henry/le-studio-site" checkout --detach 1089f798ba16 2>/dev/null || true
  rm -rf "$DEST/henry/le-studio-site/.git"
fi
# henrygoldsmith07-wq/life-essential-skills · MIT · Today
if [ ! -d "$DEST/henry/life-essential-skills" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/life-essential-skills.git "$DEST/henry/life-essential-skills"
  git -C "$DEST/henry/life-essential-skills" fetch --depth 1 origin 91dc6a89f348 && git -C "$DEST/henry/life-essential-skills" checkout --detach 91dc6a89f348 2>/dev/null || true
  rm -rf "$DEST/henry/life-essential-skills/.git"
fi
# henrygoldsmith07-wq/marketing-factory · - · Other
if [ ! -d "$DEST/henry/marketing-factory" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/marketing-factory.git "$DEST/henry/marketing-factory"
  git -C "$DEST/henry/marketing-factory" fetch --depth 1 origin 44cf7c8fd1fa && git -C "$DEST/henry/marketing-factory" checkout --detach 44cf7c8fd1fa 2>/dev/null || true
  rm -rf "$DEST/henry/marketing-factory/.git"
fi
# henrygoldsmith07-wq/mental-load-tracker · - · Today
if [ ! -d "$DEST/henry/mental-load-tracker" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/mental-load-tracker.git "$DEST/henry/mental-load-tracker"
  git -C "$DEST/henry/mental-load-tracker" fetch --depth 1 origin 8ddd257ddbb8 && git -C "$DEST/henry/mental-load-tracker" checkout --detach 8ddd257ddbb8 2>/dev/null || true
  rm -rf "$DEST/henry/mental-load-tracker/.git"
fi
# henrygoldsmith07-wq/nextjs · - · Other
if [ ! -d "$DEST/henry/nextjs" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/nextjs.git "$DEST/henry/nextjs"
  git -C "$DEST/henry/nextjs" fetch --depth 1 origin 1d592594d07a && git -C "$DEST/henry/nextjs" checkout --detach 1d592594d07a 2>/dev/null || true
  rm -rf "$DEST/henry/nextjs/.git"
fi
# henrygoldsmith07-wq/open164-bloodshot-pilot · - · Other
if [ ! -d "$DEST/henry/open164-bloodshot-pilot" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/open164-bloodshot-pilot.git "$DEST/henry/open164-bloodshot-pilot"
  git -C "$DEST/henry/open164-bloodshot-pilot" fetch --depth 1 origin 94d1e790e273 && git -C "$DEST/henry/open164-bloodshot-pilot" checkout --detach 94d1e790e273 2>/dev/null || true
  rm -rf "$DEST/henry/open164-bloodshot-pilot/.git"
fi
# henrygoldsmith07-wq/open187-blood-pilot · - · Other
if [ ! -d "$DEST/henry/open187-blood-pilot" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/open187-blood-pilot.git "$DEST/henry/open187-blood-pilot"
  git -C "$DEST/henry/open187-blood-pilot" fetch --depth 1 origin 91ed139945a4 && git -C "$DEST/henry/open187-blood-pilot" checkout --detach 91ed139945a4 2>/dev/null || true
  rm -rf "$DEST/henry/open187-blood-pilot/.git"
fi
# henrygoldsmith07-wq/pulse · MIT · Insights
if [ ! -d "$DEST/henry/pulse" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/pulse.git "$DEST/henry/pulse"
  git -C "$DEST/henry/pulse" fetch --depth 1 origin b53521295fce && git -C "$DEST/henry/pulse" checkout --detach b53521295fce 2>/dev/null || true
  rm -rf "$DEST/henry/pulse/.git"
fi
# henrygoldsmith07-wq/rakazo-agent-orchestrator · Apache-2.0 · Other
if [ ! -d "$DEST/henry/rakazo-agent-orchestrator" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/rakazo-agent-orchestrator.git "$DEST/henry/rakazo-agent-orchestrator"
  git -C "$DEST/henry/rakazo-agent-orchestrator" fetch --depth 1 origin 481ddc049f8f && git -C "$DEST/henry/rakazo-agent-orchestrator" checkout --detach 481ddc049f8f 2>/dev/null || true
  rm -rf "$DEST/henry/rakazo-agent-orchestrator/.git"
fi
# henrygoldsmith07-wq/rapport · - · Other
if [ ! -d "$DEST/henry/rapport" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/rapport.git "$DEST/henry/rapport"
  git -C "$DEST/henry/rapport" fetch --depth 1 origin 8eeb67968cfd && git -C "$DEST/henry/rapport" checkout --detach 8eeb67968cfd 2>/dev/null || true
  rm -rf "$DEST/henry/rapport/.git"
fi
# henrygoldsmith07-wq/revise · - · Study
if [ ! -d "$DEST/henry/revise" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/revise.git "$DEST/henry/revise"
  git -C "$DEST/henry/revise" fetch --depth 1 origin 509b483340c9 && git -C "$DEST/henry/revise" checkout --detach 509b483340c9 2>/dev/null || true
  rm -rf "$DEST/henry/revise/.git"
fi
# henrygoldsmith07-wq/road-ready · - · Study
if [ ! -d "$DEST/henry/road-ready" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/road-ready.git "$DEST/henry/road-ready"
  git -C "$DEST/henry/road-ready" fetch --depth 1 origin da6704677f90 && git -C "$DEST/henry/road-ready" checkout --detach da6704677f90 2>/dev/null || true
  rm -rf "$DEST/henry/road-ready/.git"
fi
# henrygoldsmith07-wq/sixthstep · - · Study
if [ ! -d "$DEST/henry/sixthstep" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/sixthstep.git "$DEST/henry/sixthstep"
  git -C "$DEST/henry/sixthstep" fetch --depth 1 origin c2ff6fbe7f3d && git -C "$DEST/henry/sixthstep" checkout --detach c2ff6fbe7f3d 2>/dev/null || true
  rm -rf "$DEST/henry/sixthstep/.git"
fi
# henrygoldsmith07-wq/slimout · MIT · Other
if [ ! -d "$DEST/henry/slimout" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/slimout.git "$DEST/henry/slimout"
  git -C "$DEST/henry/slimout" fetch --depth 1 origin 8fc3bd4fb5cf && git -C "$DEST/henry/slimout" checkout --detach 8fc3bd4fb5cf 2>/dev/null || true
  rm -rf "$DEST/henry/slimout/.git"
fi
# henrygoldsmith07-wq/solstice-calendar · - · Today
if [ ! -d "$DEST/henry/solstice-calendar" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/solstice-calendar.git "$DEST/henry/solstice-calendar"
  git -C "$DEST/henry/solstice-calendar" fetch --depth 1 origin a2b92e5652ed && git -C "$DEST/henry/solstice-calendar" checkout --detach a2b92e5652ed 2>/dev/null || true
  rm -rf "$DEST/henry/solstice-calendar/.git"
fi
# henrygoldsmith07-wq/trading-bot · - · Other
if [ ! -d "$DEST/henry/trading-bot" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/henrygoldsmith07-wq/trading-bot.git "$DEST/henry/trading-bot"
  git -C "$DEST/henry/trading-bot" fetch --depth 1 origin c0eaf02185d9 && git -C "$DEST/henry/trading-bot" checkout --detach c0eaf02185d9 2>/dev/null || true
  rm -rf "$DEST/henry/trading-bot/.git"
fi
# wger-project/wger · AGPL-3.0 · move
if [ ! -d "$DEST/open-source/wger" ]; then
  git clone --depth 1 --single-branch --branch master https://github.com/wger-project/wger.git "$DEST/open-source/wger"
  git -C "$DEST/open-source/wger" fetch --depth 1 origin d4ce46b9e8ea22bddc4173e06c246b31abed52c3 && git -C "$DEST/open-source/wger" checkout --detach d4ce46b9e8ea22bddc4173e06c246b31abed52c3 2>/dev/null || true
  rm -rf "$DEST/open-source/wger/.git"
fi
# genneel/free-trainer · - · move
if [ ! -d "$DEST/open-source/free-trainer" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/genneel/free-trainer.git "$DEST/open-source/free-trainer"
  git -C "$DEST/open-source/free-trainer" fetch --depth 1 origin f40365330adf2159b60378deb817c4f349d06d71 && git -C "$DEST/open-source/free-trainer" checkout --detach f40365330adf2159b60378deb817c4f349d06d71 2>/dev/null || true
  rm -rf "$DEST/open-source/free-trainer/.git"
fi
# iSoron/uhabits · GPL-3.0 · supps
if [ ! -d "$DEST/open-source/uhabits" ]; then
  git clone --depth 1 --single-branch --branch dev https://github.com/iSoron/uhabits.git "$DEST/open-source/uhabits"
  git -C "$DEST/open-source/uhabits" fetch --depth 1 origin 82c1ff287a8ac05321bfa95b61399fa8a2d1da5b && git -C "$DEST/open-source/uhabits" checkout --detach 82c1ff287a8ac05321bfa95b61399fa8a2d1da5b 2>/dev/null || true
  rm -rf "$DEST/open-source/uhabits/.git"
fi
# waseefakhtar/dose-android · MIT · supps
if [ ! -d "$DEST/open-source/dose-android" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/waseefakhtar/dose-android.git "$DEST/open-source/dose-android"
  git -C "$DEST/open-source/dose-android" fetch --depth 1 origin cf6e2fc9b399b25b9a643a7544f4a7c1a660cf57 && git -C "$DEST/open-source/dose-android" checkout --detach cf6e2fc9b399b25b9a643a7544f4a7c1a660cf57 2>/dev/null || true
  rm -rf "$DEST/open-source/dose-android/.git"
fi
# NeoApplications/Neo-Wellbeing · GPL-2.0 · screen
if [ ! -d "$DEST/open-source/Neo-Wellbeing" ]; then
  git clone --depth 1 --single-branch --branch master https://github.com/NeoApplications/Neo-Wellbeing.git "$DEST/open-source/Neo-Wellbeing"
  git -C "$DEST/open-source/Neo-Wellbeing" fetch --depth 1 origin d37a3d8d5b53559a763a0f2aea09ee53fbaf9fca && git -C "$DEST/open-source/Neo-Wellbeing" checkout --detach d37a3d8d5b53559a763a0f2aea09ee53fbaf9fca 2>/dev/null || true
  rm -rf "$DEST/open-source/Neo-Wellbeing/.git"
fi
# vmiklos/plees-tracker · MIT · sleep
if [ ! -d "$DEST/open-source/plees-tracker" ]; then
  git clone --depth 1 --single-branch --branch master https://github.com/vmiklos/plees-tracker.git "$DEST/open-source/plees-tracker"
  git -C "$DEST/open-source/plees-tracker" fetch --depth 1 origin cf5cb0cf280857893bd14b92a965aaa11868c0b4 && git -C "$DEST/open-source/plees-tracker" checkout --detach cf5cb0cf280857893bd14b92a965aaa11868c0b4 2>/dev/null || true
  rm -rf "$DEST/open-source/plees-tracker/.git"
fi
# NimaKhajehpour/MyMood · MIT · mood
if [ ! -d "$DEST/open-source/MyMood" ]; then
  git clone --depth 1 --single-branch --branch master https://github.com/NimaKhajehpour/MyMood.git "$DEST/open-source/MyMood"
  git -C "$DEST/open-source/MyMood" fetch --depth 1 origin 688cb5fbc8963b2461d02809177557158b4bca93 && git -C "$DEST/open-source/MyMood" checkout --detach 688cb5fbc8963b2461d02809177557158b4bca93 2>/dev/null || true
  rm -rf "$DEST/open-source/MyMood/.git"
fi
# CikeSeven/jotsy · GPL-3.0 · mood
if [ ! -d "$DEST/open-source/jotsy" ]; then
  git clone --depth 1 --single-branch --branch main https://github.com/CikeSeven/jotsy.git "$DEST/open-source/jotsy"
  git -C "$DEST/open-source/jotsy" fetch --depth 1 origin e3bb31aa30e035c6a4921ecd4e2b17ad34efc7f3 && git -C "$DEST/open-source/jotsy" checkout --detach e3bb31aa30e035c6a4921ecd4e2b17ad34efc7f3 2>/dev/null || true
  rm -rf "$DEST/open-source/jotsy/.git"
fi

# Runtime dist files the app loads directly (vendor/, not vendor/sources/).
# marked 15.0.12 is the last release that ships marked.min.js (v16+ dropped it).
if [ "$DEST" = "vendor/sources" ]; then
  ROOT="$(cd "$(dirname "$0")/.." && pwd)"
  mkdir -p "$ROOT/vendor/licenses"
  fetch_dist() { [ -s "$ROOT/$1" ] || curl -fsSL --max-time 60 -o "$ROOT/$1" "$2"; }
  fetch_dist vendor/marked.min.js "https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js"
  fetch_dist vendor/purify.min.js "https://github.com/cure53/DOMPurify/releases/download/3.5.3/purify.min.js"
  fetch_dist vendor/Sortable.min.js "https://cdn.jsdelivr.net/npm/sortablejs@1.15.7/Sortable.min.js"
  fetch_dist vendor/licenses/marked.LICENSE.md "https://raw.githubusercontent.com/markedjs/marked/v15.0.12/LICENSE.md"
  fetch_dist vendor/licenses/DOMPurify.LICENSE "https://raw.githubusercontent.com/cure53/DOMPurify/3.5.3/LICENSE"
  fetch_dist vendor/licenses/Sortable.LICENSE "https://raw.githubusercontent.com/SortableJS/Sortable/1.15.7/LICENSE"
fi
