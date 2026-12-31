/*
 * Exercise library — ported from Arise (github.com/henrygoldsmith07-wq/arise, commit 92408b7).
 * Source: src/lib/data/exercises-primary.js (+ exercises-coverage.js for the dip) — fields kept verbatim.
 * Licence: MIT (see arise LICENSE, (c) Henry Goldsmith).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DaywardLibrary = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EXERCISES = [
   {
    "id": "push-up",
    "name": "Push-up",
    "muscle": "Chest",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Hands under shoulders"
    ],
    "substitution": [
     "bench-press-dumbbell",
     "chest-press-machine",
     "bench-press-barbell",
     "incline-push-up"
    ]
   },
   {
    "id": "bench-press-barbell",
    "name": "Barbell Bench Press",
    "muscle": "Chest",
    "equipment": [
     "barbell",
     "bench"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Feet planted"
    ],
    "substitution": [
     "bench-press-dumbbell"
    ]
   },
   {
    "id": "bench-press-dumbbell",
    "name": "Dumbbell Bench Press",
    "muscle": "Chest",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Neutral wrists"
    ],
    "substitution": [
     "incline-dumbbell-press",
     "dumbbell-fly",
     "decline-dumbbell-press"
    ]
   },
   {
    "id": "incline-dumbbell-press",
    "name": "Incline Dumbbell Press",
    "muscle": "Chest",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Bench at 30°"
    ],
    "substitution": [
     "bench-press",
     "incline-bench-press",
     "decline-bench-press",
     "decline-dumbbell-press"
    ]
   },
   {
    "id": "incline-push-up",
    "name": "Incline Push-up",
    "muscle": "Chest",
    "equipment": [
     "bodyweight",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push",
     "low-impact"
    ],
    "cues": [
     "Hands elevated"
    ],
    "substitution": []
   },
   {
    "id": "cable-fly",
    "name": "Cable Fly",
    "muscle": "Chest",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Constant tension"
    ],
    "substitution": [
     "machine-fly",
     "incline-cable-fly"
    ]
   },
   {
    "id": "pull-up",
    "name": "Pull-up",
    "muscle": "Back",
    "equipment": [
     "pullup-bar"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "pull",
     "grip"
    ],
    "cues": [
     "Dead hang start"
    ],
    "substitution": [
     "band-row",
     "dumbbell-row",
     "lat-pulldown",
     "chin-up"
    ]
   },
   {
    "id": "lat-pulldown",
    "name": "Lat Pulldown",
    "muscle": "Back",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Lean slightly back"
    ],
    "substitution": [
     "straight-arm-pulldown",
     "chin-up",
     "close-grip-lat-pulldown",
     "assisted-pull-up"
    ]
   },
   {
    "id": "dumbbell-row",
    "name": "Single-Arm Dumbbell Row",
    "muscle": "Back",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull",
     "unilateral",
     "grip"
    ],
    "cues": [
     "Flat back"
    ],
    "substitution": [
     "face-pull",
     "cable-row",
     "barbell-row",
     "chest-supported-row"
    ]
   },
   {
    "id": "barbell-row",
    "name": "Barbell Row",
    "muscle": "Back",
    "equipment": [
     "barbell"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Hinge to ~45°"
    ],
    "substitution": [
     "cable-row",
     "t-bar-row",
     "dumbbell-bent-over-row",
     "one-arm-dumbbell-row"
    ]
   },
   {
    "id": "cable-row",
    "name": "Seated Cable Row",
    "muscle": "Back",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Chest proud"
    ],
    "substitution": [
     "single-arm-cable-row",
     "chest-supported-row"
    ]
   },
   {
    "id": "inverted-row",
    "name": "Inverted Row",
    "muscle": "Back",
    "equipment": [
     "pullup-bar"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull",
     "grip",
     "low-impact"
    ],
    "cues": [
     "Body straight as a plank"
    ],
    "substitution": [
     "childs-pose"
    ]
   },
   {
    "id": "bodyweight-squat",
    "name": "Bodyweight Squat",
    "muscle": "Legs",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "compound"
    ],
    "cues": [
     "Knees track toes"
    ],
    "substitution": [
     "goblet-squat",
     "barbell-squat",
     "split-squat",
     "burpee"
    ]
   },
   {
    "id": "barbell-squat",
    "name": "Barbell Back Squat",
    "muscle": "Legs",
    "equipment": [
     "barbell"
    ],
    "level": "Advanced",
    "tags": [
     "compound"
    ],
    "cues": [
     "Brace hard"
    ],
    "substitution": [
     "front-squat",
     "leg-press"
    ]
   },
   {
    "id": "goblet-squat",
    "name": "Goblet Squat",
    "muscle": "Legs",
    "equipment": [
     "dumbbells",
     "kettlebell"
    ],
    "level": "Beginner",
    "tags": [
     "compound"
    ],
    "cues": [
     "Elbows inside knees"
    ],
    "substitution": [
     "barbell-squat",
     "bulgarian-split-squat",
     "step-up",
     "front-squat"
    ]
   },
   {
    "id": "leg-press",
    "name": "Leg Press (Machine)",
    "muscle": "Legs",
    "equipment": [
     "machine"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "low-impact"
    ],
    "cues": [
     "Feet shoulder-width"
    ],
    "substitution": [
     "hack-squat",
     "leg-extension",
     "smith-machine-squat",
     "belt-squat"
    ]
   },
   {
    "id": "lunge",
    "name": "Forward Lunge",
    "muscle": "Legs",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "unilateral"
    ],
    "cues": [
     "Front knee over ankle"
    ],
    "substitution": [
     "split-squat",
     "bulgarian-split-squat",
     "step-up",
     "wall-sit"
    ]
   },
   {
    "id": "bulgarian-split-squat",
    "name": "Bulgarian Split Squat",
    "muscle": "Legs",
    "equipment": [
     "bench",
     "dumbbells"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "unilateral"
    ],
    "cues": [
     "Front shin vertical"
    ],
    "substitution": [
     "walking-lunge",
     "reverse-lunge",
     "heel-elevated-goblet-squat",
     "front-foot-elevated-split-squat"
    ]
   },
   {
    "id": "calf-raise",
    "name": "Calf Raise",
    "muscle": "Legs",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "low-impact"
    ],
    "cues": [
     "Full stretch at the bottom"
    ],
    "substitution": [
     "single-leg-calf-raise",
     "fast-feet",
     "wall-calf-stretch"
    ]
   },
   {
    "id": "romanian-deadlift",
    "name": "Romanian Deadlift",
    "muscle": "Glutes",
    "equipment": [
     "barbell"
    ],
    "level": "Intermediate",
    "tags": [
     "compound"
    ],
    "cues": [
     "Soft knee"
    ],
    "substitution": [
     "glute-bridge",
     "kettlebell-swing",
     "good-morning",
     "sumo-deadlift"
    ]
   },
   {
    "id": "hip-thrust",
    "name": "Hip Thrust",
    "muscle": "Glutes",
    "equipment": [
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound"
    ],
    "cues": [
     "Shoulders on bench"
    ],
    "substitution": [
     "glute-bridge",
     "hip-abduction-machine",
     "cable-pull-through",
     "cable-kickback"
    ]
   },
   {
    "id": "glute-bridge",
    "name": "Glute Bridge",
    "muscle": "Glutes",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "low-impact"
    ],
    "cues": [
     "Feet flat"
    ],
    "substitution": [
     "single-leg-glute-bridge",
     "barbell-glute-bridge",
     "glute-focused-back-extension",
     "curtsy-lunge"
    ]
   },
   {
    "id": "overhead-press-barbell",
    "name": "Barbell Overhead Press",
    "muscle": "Shoulders",
    "equipment": [
     "barbell"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Brace glutes and abs"
    ],
    "substitution": [
     "pike-push-up"
    ]
   },
   {
    "id": "overhead-press-dumbbell",
    "name": "Dumbbell Overhead Press",
    "muscle": "Shoulders",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Ribs down"
    ],
    "substitution": [
     "pike-push-up",
     "overhead-press-barbell",
     "arnold-press",
     "machine-shoulder-press"
    ]
   },
   {
    "id": "lateral-raise",
    "name": "Lateral Raise",
    "muscle": "Shoulders",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "isolation"
    ],
    "cues": [
     "Slight lean"
    ],
    "substitution": [
     "band-lateral-raise",
     "rear-delt-fly",
     "seated-dumbbell-press"
    ]
   },
   {
    "id": "face-pull",
    "name": "Face Pull",
    "muscle": "Shoulders",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "pull"
    ],
    "cues": [
     "Elbows high"
    ],
    "substitution": [
     "dumbbell-shrug",
     "reverse-pec-deck",
     "shrug",
     "scapular-push-up"
    ]
   },
   {
    "id": "bicep-curl",
    "name": "Dumbbell Bicep Curl",
    "muscle": "Arms",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "unilateral"
    ],
    "cues": [
     "Elbows pinned"
    ],
    "substitution": [
     "band-curl",
     "hammer-curl",
     "barbell-curl",
     "preacher-curl-machine"
    ]
   },
   {
    "id": "hammer-curl",
    "name": "Hammer Curl",
    "muscle": "Arms",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "grip"
    ],
    "cues": [
     "Neutral grip"
    ],
    "substitution": [
     "preacher-curl-machine",
     "incline-dumbbell-curl",
     "concentration-curl",
     "spider-curl"
    ]
   },
   {
    "id": "tricep-pushdown",
    "name": "Tricep Pushdown (Cable)",
    "muscle": "Arms",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Elbows pinned to ribs"
    ],
    "substitution": [
     "overhead-tricep-extension",
     "skullcrusher",
     "machine-dip",
     "skull-crusher"
    ]
   },
   {
    "id": "overhead-tricep-extension",
    "name": "Overhead Tricep Extension",
    "muscle": "Arms",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Elbows narrow"
    ],
    "substitution": [
     "skullcrusher",
     "rope-tricep-pushdown",
     "close-grip-push-up"
    ]
   },
   {
    "id": "tricep-dip-bench",
    "name": "Bench Dip",
    "muscle": "Arms",
    "equipment": [
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Shoulders down"
    ],
    "substitution": [
     "tricep-pushdown",
     "close-grip-push-up",
     "machine-dip",
     "dip"
    ]
   },
   {
    "id": "plank",
    "name": "Plank",
    "muscle": "Core",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "core-stability"
    ],
    "cues": [
     "Forearms & toes"
    ],
    "substitution": [
     "dead-bug",
     "hanging-knee-raise",
     "leg-raise",
     "farmer-carry"
    ]
   },
   {
    "id": "dead-bug",
    "name": "Dead Bug",
    "muscle": "Core",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "core-stability",
     "low-impact"
    ],
    "cues": [
     "Lower back pressed to floor"
    ],
    "substitution": [
     "hanging-knee-raise",
     "bird-dog",
     "pallof-press"
    ]
   },
   {
    "id": "hanging-knee-raise",
    "name": "Hanging Knee Raise",
    "muscle": "Core",
    "equipment": [
     "pullup-bar"
    ],
    "level": "Intermediate",
    "tags": [
     "core-stability",
     "grip"
    ],
    "cues": [
     "No swinging"
    ],
    "substitution": [
     "leg-raise"
    ]
   },
   {
    "id": "pallof-press",
    "name": "Pallof Press",
    "muscle": "Core",
    "equipment": [
     "cable",
     "bands"
    ],
    "level": "Beginner",
    "tags": [
     "core-stability"
    ],
    "cues": [
     "Stand side-on to the anchor"
    ],
    "substitution": [
     "cable-crunch",
     "cable-woodchop",
     "half-kneeling-pallof-press",
     "cable-pallof-hold"
    ]
   },
   {
    "id": "run-easy",
    "name": "Easy Run",
    "muscle": "Cardio",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "conditioning",
     "low-impact"
    ],
    "cues": [
     "Conversational pace"
    ],
    "substitution": [
     "brisk-walk",
     "cycle",
     "indoor-row"
    ]
   },
   {
    "id": "brisk-walk",
    "name": "Brisk Walk",
    "muscle": "Cardio",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "conditioning",
     "low-impact"
    ],
    "cues": [
     "Arms pumping"
    ],
    "substitution": [
     "jump-rope"
    ]
   },
   {
    "id": "jump-rope",
    "name": "Jump Rope",
    "muscle": "Cardio",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "conditioning"
    ],
    "cues": [
     "Light on toes"
    ],
    "substitution": [
     "standing-calf-raise",
     "seated-calf-raise",
     "donkey-calf-raise",
     "leg-press-calf-raise"
    ]
   },
   {
    "id": "kettlebell-swing",
    "name": "Kettlebell Swing",
    "muscle": "Full body",
    "equipment": [
     "kettlebell"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "explosive"
    ],
    "cues": [
     "Hip hinge power"
    ],
    "substitution": [
     "farmer-carry",
     "thruster",
     "burpee",
     "kettlebell-romanian-deadlift"
    ]
   },
   {
    "id": "farmer-carry",
    "name": "Farmer Carry",
    "muscle": "Full body",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "grip"
    ],
    "cues": [
     "Heavy pair"
    ],
    "substitution": [
     "barbell-side-bend",
     "wrist-extension"
    ]
   },
   {
    "id": "thruster",
    "name": "Dumbbell Thruster",
    "muscle": "Full body",
    "equipment": [
     "dumbbells"
    ],
    "level": "Advanced",
    "tags": [
     "compound",
     "explosive",
     "push"
    ],
    "cues": [
     "Front squat into press"
    ],
    "substitution": [
     "burpee"
    ]
   },
   {
    "id": "chest-dip",
    "name": "Chest Dip",
    "muscle": "Chest",
    "equipment": [
     "bodyweight"
    ],
    "level": "Intermediate",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Retract shoulder blades"
    ],
    "substitution": []
   },
   {
    "id": "chest-press-machine",
    "name": "Machine Chest Press",
    "muscle": "Chest",
    "equipment": [
     "machine"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Handles at chest height"
    ],
    "substitution": [
     "bench-press-dumbbell",
     "push-up"
    ]
   },
   {
    "id": "incline-bench-press",
    "name": "Incline Barbell Press",
    "muscle": "Chest",
    "equipment": [
     "barbell",
     "bench"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Bar to upper chest"
    ],
    "substitution": [
     "incline-dumbbell-press",
     "bench-press-barbell"
    ]
   },
   {
    "id": "dumbbell-fly",
    "name": "Dumbbell Fly",
    "muscle": "Chest",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Soft elbows"
    ],
    "substitution": [
     "cable-fly",
     "bench-press-dumbbell"
    ]
   },
   {
    "id": "chin-up",
    "name": "Chin-up",
    "muscle": "Back",
    "equipment": [
     "pullup-bar"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Chin over the bar"
    ],
    "substitution": [
     "pull-up",
     "lat-pulldown"
    ]
   },
   {
    "id": "chest-supported-row",
    "name": "Chest-Supported Row",
    "muscle": "Back",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Chest glued to the bench"
    ],
    "substitution": [
     "dumbbell-row",
     "cable-row"
    ]
   },
   {
    "id": "straight-arm-pulldown",
    "name": "Straight-Arm Pulldown",
    "muscle": "Back",
    "equipment": [
     "cable"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "pull"
    ],
    "cues": [
     "Arms long, slight bend"
    ],
    "substitution": [
     "lat-pulldown"
    ]
   },
   {
    "id": "band-row",
    "name": "Band Row",
    "muscle": "Back",
    "equipment": [
     "bands"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Squeeze shoulder blades"
    ],
    "substitution": [
     "cable-row",
     "dumbbell-row"
    ]
   },
   {
    "id": "front-squat",
    "name": "Barbell Front Squat",
    "muscle": "Legs",
    "equipment": [
     "barbell"
    ],
    "level": "Advanced",
    "tags": [
     "compound"
    ],
    "cues": [
     "Elbows high"
    ],
    "substitution": [
     "barbell-squat",
     "goblet-squat"
    ]
   },
   {
    "id": "step-up",
    "name": "Step-up",
    "muscle": "Legs",
    "equipment": [
     "dumbbells",
     "bench"
    ],
    "level": "Beginner",
    "tags": [
     "compound",
     "unilateral"
    ],
    "cues": [
     "Drive through the top leg"
    ],
    "substitution": [
     "lunge",
     "goblet-squat"
    ]
   },
   {
    "id": "leg-extension",
    "name": "Leg Extension",
    "muscle": "Legs",
    "equipment": [
     "machine"
    ],
    "level": "Beginner",
    "tags": [
     "isolation"
    ],
    "cues": [
     "Squeeze quads at the top"
    ],
    "substitution": [
     "bodyweight-squat"
    ]
   },
   {
    "id": "wall-sit",
    "name": "Wall Sit",
    "muscle": "Legs",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "low-impact"
    ],
    "cues": [
     "Thighs parallel to the floor"
    ],
    "substitution": [
     "bodyweight-squat"
    ]
   },
   {
    "id": "sumo-deadlift",
    "name": "Sumo Deadlift",
    "muscle": "Glutes",
    "equipment": [
     "barbell"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "pull"
    ],
    "cues": [
     "Knees track over toes"
    ],
    "substitution": [
     "romanian-deadlift"
    ]
   },
   {
    "id": "hip-abduction-machine",
    "name": "Hip Abduction Machine",
    "muscle": "Glutes",
    "equipment": [
     "machine"
    ],
    "level": "Beginner",
    "tags": [
     "isolation"
    ],
    "cues": [
     "Squeeze knees out"
    ],
    "substitution": [
     "glute-bridge"
    ]
   },
   {
    "id": "arnold-press",
    "name": "Arnold Press",
    "muscle": "Shoulders",
    "equipment": [
     "dumbbells"
    ],
    "level": "Intermediate",
    "tags": [
     "compound",
     "push"
    ],
    "cues": [
     "Rotate palms out"
    ],
    "substitution": [
     "overhead-press-dumbbell"
    ]
   },
   {
    "id": "rear-delt-fly",
    "name": "Rear Delt Fly",
    "muscle": "Shoulders",
    "equipment": [
     "dumbbells"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "pull"
    ],
    "cues": [
     "Thumbs slightly down"
    ],
    "substitution": [
     "face-pull"
    ]
   },
   {
    "id": "barbell-curl",
    "name": "Barbell Curl",
    "muscle": "Arms",
    "equipment": [
     "barbell"
    ],
    "level": "Beginner",
    "tags": [
     "isolation",
     "pull"
    ],
    "cues": [
     "Elbows pinned to ribs"
    ],
    "substitution": [
     "bicep-curl",
     "hammer-curl"
    ]
   },
   {
    "id": "skullcrusher",
    "name": "Skullcrusher",
    "muscle": "Arms",
    "equipment": [
     "barbell",
     "bench"
    ],
    "level": "Intermediate",
    "tags": [
     "isolation",
     "push"
    ],
    "cues": [
     "Elbows narrow"
    ],
    "substitution": [
     "overhead-tricep-extension",
     "tricep-pushdown"
    ]
   },
   {
    "id": "bird-dog",
    "name": "Bird-Dog",
    "muscle": "Core",
    "equipment": [
     "bodyweight"
    ],
    "level": "Beginner",
    "tags": [
     "core-stability"
    ],
    "cues": [
     "Hips square"
    ],
    "substitution": [
     "dead-bug"
    ]
   },
   {
    "id": "cable-woodchop",
    "name": "Cable Woodchop",
    "muscle": "Core",
    "equipment": [
     "cable"
    ],
    "level": "Intermediate",
    "tags": [
     "core-stability"
    ],
    "cues": [
     "Rotate through the hips"
    ],
    "substitution": [
     "pallof-press"
    ]
   },
   {
    "id": "indoor-row",
    "name": "Indoor Row",
    "muscle": "Cardio",
    "equipment": [
     "machine"
    ],
    "level": "Beginner",
    "tags": [
     "conditioning",
     "low-impact"
    ],
    "cues": [
     "Legs first, then arms"
    ],
    "substitution": [
     "run-easy",
     "brisk-walk"
    ]
   }
  ];
  var ALIAS = { bench: 'bench-press-barbell', 'incline-db': 'incline-dumbbell-press', dips: 'chest-dip', lateral: 'lateral-raise' };
  var BY_ID = {};
  EXERCISES.forEach(function (e) { BY_ID[e.id] = e; });
  var MUSCLES = [];
  EXERCISES.forEach(function (e) { if (MUSCLES.indexOf(e.muscle) < 0) MUSCLES.push(e.muscle); });
  var EQUIPMENT = [];
  EXERCISES.forEach(function (e) { (e.equipment || []).forEach(function (q) { if (EQUIPMENT.indexOf(q) < 0) EQUIPMENT.push(q); }); });

  function exerciseById(id) {
    if (BY_ID[id]) return BY_ID[id];
    if (ALIAS[id] && BY_ID[ALIAS[id]]) return BY_ID[ALIAS[id]];
    return null;
  }
  function muscleFor(id) {
    var e = exerciseById(id);
    return e ? e.muscle : 'Other';
  }
  function filterExercises(opts) {
    opts = opts || {};
    var q = String(opts.query || '').trim().toLowerCase();
    var muscle = opts.muscle && opts.muscle !== 'All' ? opts.muscle : '';
    var equip = opts.equipment;
    if (typeof equip === 'string') equip = equip && equip !== 'All' ? [equip] : [];
    equip = (equip || []).map(function (x) { return String(x).toLowerCase(); });
    return EXERCISES.filter(function (e) {
      if (muscle && e.muscle !== muscle) return false;
      if (equip.length && !(e.equipment || []).some(function (x) { return equip.indexOf(String(x).toLowerCase()) >= 0; })) return false;
      if (q && e.name.toLowerCase().indexOf(q) < 0 && e.muscle.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  return { EXERCISES: EXERCISES, MUSCLES: MUSCLES, EQUIPMENT: EQUIPMENT, ALIAS: ALIAS, exerciseById: exerciseById, muscleFor: muscleFor, filterExercises: filterExercises };
});
