/*
 * Learning Canon — Career roadmaps strand (25 courses, 100 lessons).
 * UMD-style pure data: pushes into window.CANON (array). No DOM, no build step.
 */
(function (root) {
  'use strict';
  var CANON = root.CANON = root.CANON || [];
  var courses = [
  {
    "id": "careers-ai-engineer",
    "strand": "careers",
    "title": "AI Engineer",
    "blurb": "Ship products on top of models: prompts, retrieval, evals and the glue that keeps them honest.",
    "lessons": [
      {
        "title": "1 · Get the foundations right",
        "body": "Most AI engineering work is software engineering: Python, HTTP, APIs and Git. Learn enough linear algebra and probability to read a model paper without freezing.",
        "quiz": {
          "q": "Which skill does an AI engineer use most days?",
          "options": [
            "Writing and debugging software",
            "Proving new theorems",
            "Designing hardware"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Build with models, not from scratch",
        "body": "Call hosted models through an API and keep the prompt, inputs and outputs together in version control. Most products start with prompting plus retrieval; fine-tuning comes later.",
        "quiz": {
          "q": "Where do most AI products start?",
          "options": [
            "Training a model from scratch",
            "Buying GPUs",
            "Prompting an existing model, often with retrieval"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Measure it with evals",
        "body": "An eval is a small, repeatable test set with a clear pass or fail rule. Without one you are only guessing whether a prompt change helped.",
        "quiz": {
          "q": "What does an eval give you?",
          "options": [
            "Faster inference",
            "A repeatable score you can compare against",
            "A bigger context window"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Ship it and watch it",
        "body": "Put the model behind a real endpoint, log failures and let users report bad answers. Production traffic is the best eval set you will ever get.",
        "quiz": {
          "q": "What is the best source of new eval cases?",
          "options": [
            "Real usage and its failures",
            "Wikipedia",
            "The model's training data"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-software-engineer",
    "strand": "careers",
    "title": "Software Engineer",
    "blurb": "Design, build and maintain the programs everything else runs on.",
    "lessons": [
      {
        "title": "1 · Learn one language deeply",
        "body": "Pick Python, JavaScript, Go or Java and stay with it until you can read a stack trace without panic. Then learn a second language to see which ideas are universal and which are just syntax.",
        "quiz": {
          "q": "Why learn a second language after the first?",
          "options": [
            "Employers count languages",
            "It makes code shorter",
            "It shows which ideas are universal versus syntax"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Data structures and algorithms",
        "body": "Arrays, hash maps, trees, queues, sorting and searching turn up in interviews and in real code. Practise a few problems by hand each week instead of cramming 100 the night before.",
        "quiz": {
          "q": "Which structure gives average O(1) lookups by key?",
          "options": [
            "Binary tree",
            "Hash map",
            "Linked list"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Version control and testing",
        "body": "Commit often, keep commits small and keep a test suite that runs in seconds. A bug you can reproduce in a test is a bug you have already half-fixed.",
        "quiz": {
          "q": "What does a failing test give you?",
          "options": [
            "A reproducible bug",
            "A merge conflict",
            "A deployment"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Build in public and interview",
        "body": "Ship a small app you actually use, put the code on GitHub and write down what broke. Interviews test communication as much as code, so practise explaining your decisions out loud.",
        "quiz": {
          "q": "In an interview, what matters alongside the code?",
          "options": [
            "Typing speed",
            "Silence",
            "Explaining your trade-offs clearly"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-data-scientist",
    "strand": "careers",
    "title": "Data Scientist",
    "blurb": "Answer business questions with data: analysis, statistics and a clear recommendation.",
    "lessons": [
      {
        "title": "1 · Learn the analysis stack",
        "body": "Spreadsheets, SQL and one of Python or R cover almost every junior task. SQL is the one you will use daily, so get comfortable with joins and aggregation.",
        "quiz": {
          "q": "Which tool do most data scientists use every day?",
          "options": [
            "Blender",
            "SQL",
            "Photoshop"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Statistics you can defend",
        "body": "Sampling, distributions, confidence intervals and hypothesis tests tell you when a difference is real. Correlation is not causation, and good data scientists say so out loud.",
        "quiz": {
          "q": "A metric rose 2% on 30 users. What should you check first?",
          "options": [
            "Whether the sample is big enough to matter",
            "The number of decimal places",
            "The dashboard colours"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Turn findings into a recommendation",
        "body": "A chart is only useful if it changes a decision. Lead with the answer, show one strong chart and keep the working in an appendix.",
        "quiz": {
          "q": "What makes a data science report useful?",
          "options": [
            "More pages",
            "Every chart in the dataset",
            "A clear recommendation the reader can act on"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · A portfolio that shows judgement",
        "body": "Publish two or three analyses with a question, a method and a clear result, ideally on messy real-world data. Reviewers can tell a worked example from a copied notebook.",
        "quiz": {
          "q": "What should a portfolio project start with?",
          "options": [
            "A model name",
            "A question worth answering",
            "A list of libraries"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-machine-learning-engineer",
    "strand": "careers",
    "title": "Machine Learning Engineer",
    "blurb": "Take models from a notebook to a reliable service that serves real traffic.",
    "lessons": [
      {
        "title": "1 · Solid foundations",
        "body": "Linear algebra, calculus and probability are the three languages of ML. You need enough to follow loss functions and gradient descent, not to prove theorems.",
        "quiz": {
          "q": "What does gradient descent do?",
          "options": [
            "Searches for settings that reduce error",
            "Sorts the dataset",
            "Compresses the model"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Train, evaluate, repeat",
        "body": "Split data into train and validation sets, pick a baseline and log every run. An honest validation split beats a clever model every time.",
        "quiz": {
          "q": "Why keep a validation set separate?",
          "options": [
            "To train faster",
            "To increase file size",
            "To measure performance on data the model has not seen"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Own the pipeline",
        "body": "Feature pipelines, model versioning and retraining jobs are most of the job. If a model cannot be retrained and rolled back safely, it is not ready.",
        "quiz": {
          "q": "What makes a model deployable?",
          "options": [
            "One lucky run",
            "A repeatable pipeline with rollback",
            "A good demo"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Watch it in production",
        "body": "Track drift, latency and error rates, and alert when they move. A model that silently degrades is worse than no model at all.",
        "quiz": {
          "q": "What is data drift?",
          "options": [
            "Live inputs moving away from the training data",
            "A faster GPU",
            "A new loss function"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-quant-trader",
    "strand": "careers",
    "title": "Quant Trader",
    "blurb": "Use maths, code and data to trade financial markets instead of guessing.",
    "lessons": [
      {
        "title": "1 · Maths first",
        "body": "Probability, statistics and linear algebra drive everything a quant does. Interviews usually open with expected value and conditional probability.",
        "quiz": {
          "q": "What does expected value measure?",
          "options": [
            "The best single outcome",
            "The maximum loss",
            "The average outcome over many repetitions"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Code that handles data",
        "body": "Python, pandas and SQL are table stakes, and low-latency roles add C++. You need to clean messy price data without quietly leaking future information.",
        "quiz": {
          "q": "What is look-ahead bias?",
          "options": [
            "Reading annual reports",
            "Using data that would not have been available at the time",
            "Reading a chart for too long"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Backtest honestly",
        "body": "A backtest is a research tool, not proof: include fees, slippage and survivorship bias. Many strategies that shine in a test fail because the test was too easy.",
        "quiz": {
          "q": "Which cost can turn a profitable backtest into a losing one?",
          "options": [
            "Slippage and fees",
            "A longer dataset",
            "A faster laptop"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · The hiring process",
        "body": "Quant roles usually run through maths tests, coding screens and a final interview. A clearly written research project is worth more than a list of courses.",
        "quiz": {
          "q": "What impresses quant interviewers most?",
          "options": [
            "A list of 20 courses",
            "A brand-new spreadsheet",
            "A clear write-up of a real strategy you researched"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-robotics-engineer",
    "strand": "careers",
    "title": "Robotics Engineer",
    "blurb": "Make machines sense, decide and move safely in the real world.",
    "lessons": [
      {
        "title": "1 · Mechanics and electronics",
        "body": "Robots live where software meets physics: motors, sensors, gears and actuators. Start with a small kit so you can debug a wiring fault and a control loop in one afternoon.",
        "quiz": {
          "q": "What does a PID controller adjust?",
          "options": [
            "The battery charger",
            "A motor's output to reduce the gap between target and actual",
            "A robot's colour"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Sense the world",
        "body": "Cameras, lidar and encoders give the robot its picture of the world. Learn calibration and coordinate frames early, because most early bugs are units and frames.",
        "quiz": {
          "q": "What does calibration correct?",
          "options": [
            "Sensor readings against known references",
            "The robot's name",
            "The source code licence"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Plan and control",
        "body": "Path planning and control turn a target into motor commands. Simulate first, because crashing a simulated robot is free.",
        "quiz": {
          "q": "Why simulate before real hardware?",
          "options": [
            "It is required by law",
            "Real robots cannot be programmed",
            "Failed moves cost nothing and are easy to inspect"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Safety and integration",
        "body": "E-stops, speed limits and clear operating zones are part of the design, not an afterthought. Robots usually work next to people, so safety is an engineering requirement.",
        "quiz": {
          "q": "When should safety limits be designed?",
          "options": [
            "Never",
            "At the start, alongside the motion",
            "After the first accident"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-cybersecurity-analyst",
    "strand": "careers",
    "title": "Cybersecurity Analyst",
    "blurb": "Watch for threats, understand them, and help the organisation shut the door.",
    "lessons": [
      {
        "title": "1 · Network and systems basics",
        "body": "You cannot spot an intrusion without understanding IP, DNS, ports and operating systems. A home lab and a packet capture give you a real feel for traffic.",
        "quiz": {
          "q": "What does DNS do?",
          "options": [
            "Resolves names to IP addresses",
            "Encrypts disks",
            "Compresses logs"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Learn the tools of the trade",
        "body": "SIEM dashboards, log analysis and threat intelligence turn alerts into stories. Practise on free ranges such as Hack The Box or TryHackMe.",
        "quiz": {
          "q": "What is a SIEM for?",
          "options": [
            "Sending marketing email",
            "Editing spreadsheets",
            "Collecting and correlating security logs"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Think like an attacker, work like a defender",
        "body": "Understanding common attacks such as phishing, credential stuffing and vulnerable services helps you spot them faster. A written incident report is as important as the fix.",
        "quiz": {
          "q": "What should follow every incident?",
          "options": [
            "Nothing",
            "A clear report and a fix so it cannot happen again",
            "A new password for everyone"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Certifications and the SOC",
        "body": "Roles often start in a security operations centre or a helpdesk-plus-security position. Entry certifications such as CompTIA Security+ show you know the vocabulary.",
        "quiz": {
          "q": "Where do many analysts start?",
          "options": [
            "In a security operations centre",
            "On a trading floor",
            "In a design studio"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-startup-founder",
    "strand": "careers",
    "title": "Startup Founder",
    "blurb": "Find a problem worth solving, build the smallest thing that helps, and talk to users every day.",
    "lessons": [
      {
        "title": "1 · Find a real problem",
        "body": "The best startup ideas come from problems you have lived through and can describe in one sentence. If you cannot name who has the problem, you do not have a customer yet.",
        "quiz": {
          "q": "What is the strongest sign of a real problem?",
          "options": [
            "Your friends say it is cool",
            "The market is huge",
            "People already pay for a bad solution"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Build the smallest thing",
        "body": "Ship something a stranger can use within a week, even if it is a spreadsheet and a form. Real usage teaches you more than months of planning.",
        "quiz": {
          "q": "Why ship small first?",
          "options": [
            "To spend more money",
            "To learn from real users quickly",
            "To avoid writing code"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Talk to users constantly",
        "body": "Ask what they did last time, not what they would like to have. Patterns across those conversations tell you what to build next.",
        "quiz": {
          "q": "Which question gives the most honest answer?",
          "options": [
            "What did you do the last time this problem came up?",
            "Would you use this?",
            "Do you like our logo?"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Money and runway",
        "body": "Revenue is the healthiest signal, and if you raise money, do it when the plan is clear. Keep costs small and know how many months of runway you have.",
        "quiz": {
          "q": "What does runway mean?",
          "options": [
            "The length of the pitch deck",
            "The size of the office",
            "How many months you can pay the bills"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-product-designer",
    "strand": "careers",
    "title": "Product Designer",
    "blurb": "Shape how a product looks, feels and works so people can get things done.",
    "lessons": [
      {
        "title": "1 · Learn the tools and the basics",
        "body": "Figma, typography, spacing, colour and layout are the craft. Rebuild screens you admire to train your eye, then change them to make them better.",
        "quiz": {
          "q": "What is the fastest way to learn visual craft?",
          "options": [
            "Watch a 10-hour playlist",
            "Copy excellent screens, then redesign them",
            "Read one blog post"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Design the flow, not the screen",
        "body": "A screen only makes sense in the flow around it. Map the steps a user takes, then remove one.",
        "quiz": {
          "q": "Why map the whole flow before polishing a screen?",
          "options": [
            "To cut unnecessary steps",
            "To use more frames",
            "To avoid testing"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Prototype and test",
        "body": "A clickable prototype catches problems before anyone writes code. Five users finding what confuses them is enough to start fixing it.",
        "quiz": {
          "q": "How many testers are enough for a first round?",
          "options": [
            "Five hundred",
            "None",
            "About five"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Hand off and iterate",
        "body": "Designers work inside a design system, with developers, and revise after launch. A shipped feature that needs one fix beats a perfect file nobody built.",
        "quiz": {
          "q": "What makes a hand-off good?",
          "options": [
            "An email",
            "Clear specs, states and edge cases",
            "A beautiful portfolio shot"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-product-manager",
    "strand": "careers",
    "title": "Product Manager",
    "blurb": "Decide what gets built and why, and keep every team pointing at the same outcome.",
    "lessons": [
      {
        "title": "1 · Learn the customer and the business",
        "body": "PMs spend their first weeks listening: to users, support tickets and sales calls. You need to say what the customer's problem is in one sentence.",
        "quiz": {
          "q": "What should a PM understand first?",
          "options": [
            "The customer's real problem",
            "The latest framework",
            "The stack trace"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Prioritise ruthlessly",
        "body": "Saying no is the job, because a backlog grows faster than a team ships. Rank work by the outcome it creates, not by who asked loudest.",
        "quiz": {
          "q": "What is the best reason to prioritise a feature?",
          "options": [
            "It was requested by the CEO",
            "It is easy to build",
            "It moves a metric that matters"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Communicate and measure",
        "body": "A one-page spec with a clear goal, deadline and success metric beats a 40-slide deck. After launch, check whether the metric actually moved.",
        "quiz": {
          "q": "What belongs in the first line of a spec?",
          "options": [
            "The team's holiday dates",
            "The goal and the success metric",
            "A list of colours"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Work with engineers and designers",
        "body": "The best PMs remove blockers and bring context rather than writing tickets. Trust is built by shipping together, not by status meetings.",
        "quiz": {
          "q": "What does a good PM do for engineers?",
          "options": [
            "Remove blockers and share context",
            "Assign more tickets",
            "Rewrite their code"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-data-engineer",
    "strand": "careers",
    "title": "Data Engineer",
    "blurb": "Build the pipelines that move and clean data so analysts and models can trust it.",
    "lessons": [
      {
        "title": "1 · SQL and modelling",
        "body": "You will write SQL every day: joins, window functions and schema design. Start with normalisation, then learn when denormalising for speed is worth it.",
        "quiz": {
          "q": "What does a window function do?",
          "options": [
            "Opens a new window",
            "Deletes duplicates",
            "Computes over a set of rows without collapsing them"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Pipelines and orchestration",
        "body": "Extract, transform and load jobs run on schedules and need to retry safely. Tools such as Airflow and dbt make a pipeline testable and observable.",
        "quiz": {
          "q": "Why orchestrate a pipeline?",
          "options": [
            "To avoid SQL",
            "To run steps in order with retries and visibility",
            "To make it look pretty"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Warehouses and lakes",
        "body": "Columnar warehouses such as BigQuery, Snowflake and Redshift handle analytics at scale, while lakes hold raw files. Think about partitions, costs and how the data is laid out.",
        "quiz": {
          "q": "What helps query cost most in a columnar warehouse?",
          "options": [
            "Partitioning and clustering",
            "Using more tables",
            "SELECT *"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Data quality and trust",
        "body": "Freshness checks, row counts and tests stop bad data before it reaches a dashboard. When a pipeline fails, clear alerts beat silent tables.",
        "quiz": {
          "q": "What do freshness checks catch?",
          "options": [
            "A slow laptop",
            "A CSS bug",
            "Stale or missing data"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-devops-engineer",
    "strand": "careers",
    "title": "DevOps Engineer",
    "blurb": "Make shipping code boring: automated tests, repeatable builds and reliable rollouts.",
    "lessons": [
      {
        "title": "1 · Linux and scripting",
        "body": "Shell, networking and a scripting language such as Python are the everyday tools. You should be comfortable SSH-ing into a box and finding out what is running.",
        "quiz": {
          "q": "What command shows which process is using a port?",
          "options": [
            "colour",
            "lsof",
            "chmod"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · CI/CD",
        "body": "Every change runs tests, builds an artefact and deploys automatically through staging to production. If a deploy takes more than a few clicks, it will not happen often enough.",
        "quiz": {
          "q": "What does CI do?",
          "options": [
            "Runs tests and builds on every change",
            "Designs the UI",
            "Writes the changelog"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Containers and infrastructure as code",
        "body": "Docker and Kubernetes package the app, while Terraform and its peers describe the servers in files. Restarting a service becomes a two-line diff.",
        "quiz": {
          "q": "What does infrastructure as code give you?",
          "options": [
            "A faster monitor",
            "A cheaper mouse",
            "Reviewable, repeatable environments"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Observability and on-call",
        "body": "Logs, metrics and traces tell you what broke, and runbooks tell you what to do. Blameless post-mortems turn an outage into a fix.",
        "quiz": {
          "q": "What is a blameless post-mortem?",
          "options": [
            "A new dashboard",
            "A review of an incident focused on systems, not people",
            "A meeting to fire someone"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-mobile-developer",
    "strand": "careers",
    "title": "Mobile App Developer",
    "blurb": "Build apps people open on their phones dozens of times a day.",
    "lessons": [
      {
        "title": "1 · Pick a platform and learn its language",
        "body": "iOS uses Swift and Xcode; Android uses Kotlin and Android Studio. Cross-platform tools like Flutter and React Native let you ship both from one codebase.",
        "quiz": {
          "q": "Which language is Android's first choice?",
          "options": [
            "Kotlin",
            "Swift",
            "COBOL"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Learn the mobile basics",
        "body": "Layout, navigation, state and offline storage are the core of every app. Phone constraints such as battery, flaky connections and small screens shape the design.",
        "quiz": {
          "q": "Why does offline storage matter on mobile?",
          "options": [
            "Phones have no memory",
            "It makes the app lighter",
            "Connections come and go"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Ship to a store",
        "body": "App Store and Play submissions have their own rules on privacy, screenshots and permissions. Build a checklist early so release week is boring.",
        "quiz": {
          "q": "What does the App Store review check?",
          "options": [
            "Your laptop model",
            "Privacy, permissions and content rules",
            "Your bank balance"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Measure and iterate",
        "body": "Crash reports and reviews are the fastest feedback loop you will get. Fix the top crash first, because it probably affects thousands of sessions.",
        "quiz": {
          "q": "Which metric should you watch right after launch?",
          "options": [
            "Crash rate",
            "Font count",
            "Office size"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-ux-researcher",
    "strand": "careers",
    "title": "UX Researcher",
    "blurb": "Find out what users actually do, then turn that into decisions the team can act on.",
    "lessons": [
      {
        "title": "1 · Ask good questions",
        "body": "Open questions and careful listening uncover behaviour, while leading questions only confirm what you want. Practise the five whys before your first interview.",
        "quiz": {
          "q": "Which is a good interview question?",
          "options": [
            "Wouldn't you love this feature?",
            "Do you agree our design is good?",
            "Tell me about the last time you did this"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Mix methods",
        "body": "Interviews explain why, while surveys and analytics show how many. A quick usability test with five people often catches the biggest problems.",
        "quiz": {
          "q": "What do surveys add to interviews?",
          "options": [
            "Better fonts",
            "How widespread a problem is",
            "Deeper reasons"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Synthesis and insight",
        "body": "Notes become themes, themes become findings, and findings become decisions. Write the finding so a busy PM can repeat it in one sentence.",
        "quiz": {
          "q": "What makes a research finding useful?",
          "options": [
            "It names a decision the team can make",
            "It has 12 appendices",
            "It is very long"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Bring the team along",
        "body": "Invite engineers to watch sessions and share clips, not just reports. Research that nobody saw is research that changes nothing.",
        "quiz": {
          "q": "How do you make research land?",
          "options": [
            "Email a 40-page PDF",
            "Keep it private",
            "Let the team watch sessions and see clips"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-game-developer",
    "strand": "careers",
    "title": "Game Developer",
    "blurb": "Build interactive worlds: gameplay code, physics, art pipeline and the fun loop.",
    "lessons": [
      {
        "title": "1 · Learn a game engine",
        "body": "Unity uses C#, Unreal uses C++ and Blueprints, and Godot is a friendly open-source start. Build pong before you build your dream MMO.",
        "quiz": {
          "q": "Why start with a very small game?",
          "options": [
            "To skip coding",
            "To finish something and learn the whole loop",
            "To save time on art"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Programming for games",
        "body": "Game loops, vectors, collisions and state machines appear in every game. Frame times matter, because players feel a hitch at 30 ms.",
        "quiz": {
          "q": "What does a game loop do?",
          "options": [
            "Updates state and renders each frame",
            "Saves the score",
            "Draws the menu"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Feel and polish",
        "body": "Camera, controls, feedback and sound decide whether a game feels good. A grey-box prototype lets you tune the fun before adding art.",
        "quiz": {
          "q": "What is a grey-box prototype?",
          "options": [
            "A finished game",
            "A marketing trailer",
            "A playable level with placeholder shapes"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Finish and publish",
        "body": "Game jams teach you to ship under a deadline, and itch.io lets anyone publish. A small finished game beats a big unfinished one.",
        "quiz": {
          "q": "What is a game jam?",
          "options": [
            "A graphics card",
            "A short event where you build a game in a weekend",
            "A fruit spread"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-cloud-architect",
    "strand": "careers",
    "title": "Cloud Architect",
    "blurb": "Design cloud systems that are secure, cost-effective and hard to knock over.",
    "lessons": [
      {
        "title": "1 · Learn one cloud well",
        "body": "Pick AWS, Azure or Google Cloud and learn its core services: compute, storage, networking and identity. One deep cloud beats four shallow ones.",
        "quiz": {
          "q": "Which service stores files cheaply at scale?",
          "options": [
            "Object storage",
            "A GPU driver",
            "A font library"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Design for failure",
        "body": "Spread workloads across zones, add health checks and build retries. The question is not whether a server fails, but what happens when it does.",
        "quiz": {
          "q": "Why spread across availability zones?",
          "options": [
            "To use more disk",
            "To look impressive",
            "So a single zone failure does not take the service down"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Security and identity",
        "body": "Least-privilege roles, network boundaries and encryption at rest and in transit are the baseline. Every public bucket is a headline waiting to happen.",
        "quiz": {
          "q": "What is least privilege?",
          "options": [
            "Sharing one password",
            "Giving a service only the permissions it needs",
            "Giving everyone admin rights"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Cost and diagrams",
        "body": "Architects explain trade-offs in plain diagrams and defend the cost. Estimating a bill before you build is part of the job.",
        "quiz": {
          "q": "What should an architecture diagram show?",
          "options": [
            "Components, data flow and the trade-off you chose",
            "Only logos",
            "A photograph of the office"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-business-analyst",
    "strand": "careers",
    "title": "Business Analyst",
    "blurb": "Translate what the business needs into requirements, measures and clearer processes.",
    "lessons": [
      {
        "title": "1 · Understand the process",
        "body": "Shadow the people doing the work and map the steps they actually take, not the ones on the poster. Waste hides in handoffs and re-typed data.",
        "quiz": {
          "q": "Where does waste usually hide?",
          "options": [
            "The meeting room",
            "The printer",
            "Handoffs and duplicate data entry"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Write clear requirements",
        "body": "User stories with acceptance criteria are testable and easy for a team to estimate. Vague words like fast or intuitive need a number attached.",
        "quiz": {
          "q": "What makes a requirement testable?",
          "options": [
            "A logo",
            "A concrete acceptance criterion",
            "More adjectives"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Data and measures",
        "body": "SQL, spreadsheets and dashboards turn a hunch into a KPI. If you cannot define how a number is measured, nobody will trust it.",
        "quiz": {
          "q": "Why define a KPI carefully?",
          "options": [
            "So everyone measures it the same way",
            "So it looks official",
            "To avoid numbers"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Stakeholders and change",
        "body": "The analyst keeps everyone aligned across business, tech and support. An analysis that nobody uses is a wasted month.",
        "quiz": {
          "q": "What makes a BA effective?",
          "options": [
            "Writing long documents",
            "Avoiding meetings",
            "Translating between business and technical people"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-financial-analyst",
    "strand": "careers",
    "title": "Financial Analyst",
    "blurb": "Study companies and markets and turn spreadsheets into investment and planning decisions.",
    "lessons": [
      {
        "title": "1 · Accounting and the three statements",
        "body": "The income statement, balance sheet and cash flow tell the story of a company. Learn how one flows into the others before you build a model.",
        "quiz": {
          "q": "Which statement shows profit over a period?",
          "options": [
            "Bank statement",
            "Income statement",
            "Balance sheet"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Build a model",
        "body": "Forecast revenue from drivers, then costs, then free cash flow and a valuation. A model is a set of assumptions, so make them visible and easy to change.",
        "quiz": {
          "q": "What is a financial model really built on?",
          "options": [
            "Assumptions you can test",
            "A single number",
            "A template"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Read the market and the news",
        "body": "Macro factors, interest rates and peers shape the valuation. Read the annual report itself rather than only the summary.",
        "quiz": {
          "q": "Where does the most reliable company detail come from?",
          "options": [
            "A social post",
            "A rumour",
            "The annual report"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Communicate the call",
        "body": "A one-page memo with a recommendation, a price target and the risks is more useful than 60 tabs. Practise presenting and defending it.",
        "quiz": {
          "q": "What belongs on an analyst's summary page?",
          "options": [
            "Colour swatches",
            "Recommendation, target and key risks",
            "Every spreadsheet tab"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-technical-writer",
    "strand": "careers",
    "title": "Technical Writer",
    "blurb": "Make complex products understandable with clear, accurate documentation.",
    "lessons": [
      {
        "title": "1 · Learn the product and the reader",
        "body": "You cannot write good docs for a product you have never used. Choose your reader (new user, admin, developer) and write for their task.",
        "quiz": {
          "q": "Who should you write a guide for?",
          "options": [
            "A specific reader with a specific task",
            "Everyone at once",
            "The CEO"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Write the steps",
        "body": "Start with the goal, then give the shortest numbered steps that get there. Test every step by following it on a clean setup.",
        "quiz": {
          "q": "How do you know a tutorial works?",
          "options": [
            "It looks neat",
            "It is 20 pages",
            "Someone follows it on a fresh setup"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Docs as code",
        "body": "Markdown, version control and review make documentation part of the product. Docs live with the code so they update when the feature does.",
        "quiz": {
          "q": "What does docs-as-code mean?",
          "options": [
            "Docs are optional",
            "Docs are written in plain text and reviewed like code",
            "Docs are printed"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Structure and search",
        "body": "Headings, consistent terminology and a clear structure help people find the page they need. Short pages with one task each are quicker to scan.",
        "quiz": {
          "q": "What helps a reader find the answer fastest?",
          "options": [
            "Descriptive headings and one task per page",
            "Long paragraphs",
            "Clever metaphors"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-mechanical-engineer",
    "strand": "careers",
    "title": "Mechanical Engineer",
    "blurb": "Design physical things that hold up: from brackets and engines to factories.",
    "lessons": [
      {
        "title": "1 · Learn the physics",
        "body": "Statics, dynamics, materials and thermodynamics explain why a part breaks. Free-body diagrams are the most useful habit in the degree.",
        "quiz": {
          "q": "What does a free-body diagram show?",
          "options": [
            "The colour of a part",
            "The price",
            "All the forces acting on a body"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · CAD and drawings",
        "body": "Learn one CAD tool (Fusion, SolidWorks or Onshape) and how to make a drawing someone can manufacture from. Tolerances are where designs meet reality.",
        "quiz": {
          "q": "What is a tolerance?",
          "options": [
            "A screw thread",
            "The allowed variation in a dimension",
            "A kind of paint"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Build and test prototypes",
        "body": "Measure what the prototype actually does and compare it with the model. Most first designs fail, which is why testing early is cheap.",
        "quiz": {
          "q": "Why prototype early?",
          "options": [
            "Failures are cheaper before tooling exists",
            "It looks productive",
            "To skip analysis"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Standards and the factory",
        "body": "Safety factors, codes and manufacturing limits turn a nice model into a product. Visiting a workshop teaches more than a term of slides.",
        "quiz": {
          "q": "What is a safety factor?",
          "options": [
            "A tax",
            "A type of bolt",
            "A margin between expected load and failure load"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-electrical-engineer",
    "strand": "careers",
    "title": "Electrical Engineer",
    "blurb": "Design the circuits, power and electronics that make everything else work.",
    "lessons": [
      {
        "title": "1 · Circuit theory",
        "body": "Ohm's law, Kirchhoff's laws, impedance and AC analysis are the core of every design. Build simple circuits on a breadboard to see them work.",
        "quiz": {
          "q": "What does Ohm's law state?",
          "options": [
            "Current equals frequency",
            "Voltage equals current times resistance",
            "Power equals mass times speed"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Electronics and microcontrollers",
        "body": "Diodes, transistors and an Arduino or ESP32 will teach you more than a textbook. Measure everything with a multimeter and an oscilloscope.",
        "quiz": {
          "q": "What does a transistor commonly act as?",
          "options": [
            "A switch or amplifier",
            "A resistor",
            "A battery"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Power and safety",
        "body": "Mains voltage can kill, so learn safe practice and the standards that govern wiring. Design for heat, fusing and proper isolation.",
        "quiz": {
          "q": "What is the first rule of working with mains electricity?",
          "options": [
            "Work quickly",
            "Wear headphones",
            "Isolate it and check it is safe before touching it"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Design tools and verification",
        "body": "Schematic capture, PCB layout and simulation are the professional workflow. Test the design against the spec before fabrication.",
        "quiz": {
          "q": "What does a PCB layout tool produce?",
          "options": [
            "The sales invoice",
            "The board design for manufacturing",
            "The firmware"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-biomedical-engineer",
    "strand": "careers",
    "title": "Biomedical Engineer",
    "blurb": "Engineer devices and systems that keep people healthy and help clinicians.",
    "lessons": [
      {
        "title": "1 · Engineering plus biology",
        "body": "Anatomy, physiology and signals such as ECG and EEG are your second language. Biomedical engineering sits between the lab, the clinic and the regulator.",
        "quiz": {
          "q": "Which signal measures the heart's electrical activity?",
          "options": [
            "ECG",
            "GPS",
            "HTML"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Signals and devices",
        "body": "Sensors, filters, amplifiers and embedded systems turn biology into data. A medical signal is noisy, so filtering and validation are the daily work.",
        "quiz": {
          "q": "Why filter medical signals?",
          "options": [
            "To make the screen brighter",
            "To increase battery",
            "To remove noise from the reading"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Regulation and safety",
        "body": "Medical devices need evidence of safety and effectiveness, and approval follows a documented design process. Keep a design history file from day one.",
        "quiz": {
          "q": "Why keep a design history file?",
          "options": [
            "It is optional",
            "It documents the design for regulators and audits",
            "It looks tidy"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Work with clinicians",
        "body": "Problem selection matters, so observe the ward to see what actually helps. Biomedical engineers often train staff as well as build devices.",
        "quiz": {
          "q": "What is the best way to find a useful device idea?",
          "options": [
            "Watch clinicians work and ask about their problems",
            "Copy a gadget catalogue",
            "Pick a random paper"
          ],
          "a": 0
        }
      }
    ]
  },
  {
    "id": "careers-environmental-scientist",
    "strand": "careers",
    "title": "Environmental Scientist",
    "blurb": "Study how ecosystems respond to people and turn the data into policy and action.",
    "lessons": [
      {
        "title": "1 · Fieldwork, ecology and chemistry",
        "body": "Field sampling, ecology and environmental chemistry are the core subjects. Learning to collect a sample that stands up to scrutiny is a superpower.",
        "quiz": {
          "q": "Why does sampling design matter?",
          "options": [
            "It is required to use a clipboard",
            "Samples are expensive",
            "A biased sample gives a wrong answer"
          ],
          "a": 2
        }
      },
      {
        "title": "2 · Data and GIS",
        "body": "Spreadsheets, R or Python and GIS map tools turn observations into patterns. Most questions start with where.",
        "quiz": {
          "q": "What do GIS tools handle?",
          "options": [
            "3D printing",
            "Mapping and spatial analysis",
            "Audio editing"
          ],
          "a": 1
        }
      },
      {
        "title": "3 · Environmental assessment and reporting",
        "body": "Impact assessments and reports describe what will change and how to reduce harm. Clear writing is how science reaches decision makers.",
        "quiz": {
          "q": "What is an environmental impact assessment?",
          "options": [
            "A structured study of a project's effects before approval",
            "A tax form",
            "A weather forecast"
          ],
          "a": 0
        }
      },
      {
        "title": "4 · Careers and fieldwork",
        "body": "Roles sit in consultancies, agencies, NGOs and universities, and fieldwork is often part of the job. A few real projects in your portfolio show you can do the work.",
        "quiz": {
          "q": "Where do environmental scientists often work?",
          "options": [
            "Only in banks",
            "Only in space agencies",
            "Consultancies, agencies and research bodies"
          ],
          "a": 2
        }
      }
    ]
  },
  {
    "id": "careers-marketing-manager",
    "strand": "careers",
    "title": "Marketing Manager",
    "blurb": "Find the people who want your product and speak to them clearly.",
    "lessons": [
      {
        "title": "1 · Know the customer",
        "body": "Segments, personas and customer research tell you who you are talking to. A sharp audience beats a clever slogan.",
        "quiz": {
          "q": "What should come before choosing a campaign?",
          "options": [
            "Buying ads",
            "Defining who it is for",
            "Designing the logo"
          ],
          "a": 1
        }
      },
      {
        "title": "2 · Channels and content",
        "body": "Search, social, email and partnerships reach different people in different ways. Pick two channels you can do well rather than five you cannot.",
        "quiz": {
          "q": "Which is a sign of a good channel plan?",
          "options": [
            "Two channels you can do well",
            "Everything everywhere",
            "One post"
          ],
          "a": 0
        }
      },
      {
        "title": "3 · Measure the funnel",
        "body": "Impressions, clicks, sign-ups and revenue tell you which parts of the funnel leak. Test one change at a time so you know what worked.",
        "quiz": {
          "q": "Why test one change at a time?",
          "options": [
            "To keep the dashboard empty",
            "To slow the team down",
            "So you can tell which change made the difference"
          ],
          "a": 2
        }
      },
      {
        "title": "4 · Manage a launch",
        "body": "A launch plan lists the message, the timeline and who does what. After the launch, write down what you would do differently.",
        "quiz": {
          "q": "What should a launch plan include?",
          "options": [
            "A list of competitors",
            "Message, timeline and owners",
            "Only a hashtag"
          ],
          "a": 1
        }
      }
    ]
  },
  {
    "id": "careers-teacher",
    "strand": "careers",
    "title": "Teacher",
    "blurb": "Help people learn: plan the lesson, explain it clearly and check they got it.",
    "lessons": [
      {
        "title": "1 · Learn your subject deeply",
        "body": "You cannot teach what you do not understand, and the best teachers keep learning their subject. A degree in the subject (or a related one) comes first.",
        "quiz": {
          "q": "Why does deep subject knowledge help?",
          "options": [
            "You can answer questions and spot misconceptions",
            "It makes marking faster",
            "It is required for the building"
          ],
          "a": 0
        }
      },
      {
        "title": "2 · Plan backwards from the outcome",
        "body": "Start with what students should be able to do by the end, then plan the activities that get them there. A lesson with one clear aim beats one with five.",
        "quiz": {
          "q": "What is backward planning?",
          "options": [
            "Start with the worksheet",
            "Plan the seating first",
            "Start with the learning goal and work back to the activities"
          ],
          "a": 2
        }
      },
      {
        "title": "3 · Explain and check",
        "body": "Explain in small steps, ask questions, and check everyone before moving on. A quick quiz at the end of a lesson shows what to reteach.",
        "quiz": {
          "q": "What is the point of checking understanding during a lesson?",
          "options": [
            "To grade everyone",
            "To catch misunderstandings before they build up",
            "To fill time"
          ],
          "a": 1
        }
      },
      {
        "title": "4 · Train and keep growing",
        "body": "A teaching qualification such as a PGCE in the UK and a year of classroom practice are the usual route. Great teachers are made by feedback, not born.",
        "quiz": {
          "q": "What is a typical route into teaching in the UK?",
          "options": [
            "A degree plus a PGCE and classroom placement",
            "A single online quiz",
            "No training at all"
          ],
          "a": 0
        }
      }
    ]
  }
];
  for (var i = 0; i < courses.length; i++) CANON.push(courses[i]);
  if (typeof module === 'object' && module.exports) module.exports = courses;
})(typeof globalThis !== 'undefined' ? globalThis : this);
