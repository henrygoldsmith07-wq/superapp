/* Dayward Learning Canon — Money and risk.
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
      id: 'money-economics',
      strand: 'money-and-risk',
      title: 'Economics: incentives and trade-offs',
      blurb: 'The baseline lens: people respond to incentives, and every choice has an opportunity cost.',
      lessons: [
        {
          title: 'Scarcity and opportunity cost',
          body: 'Every choice costs the next-best alternative, not just the money you spend. Naming what you give up — time, attention, a different job — turns vague FOMO into a real comparison.',
          quiz: { q: 'What is the opportunity cost of a purchase?', options: ['The sticker price only', 'The next-best thing you give up', 'The tax on the item'], a: 1 }
        },
        {
          title: 'Supply, demand and prices',
          body: 'Prices coordinate millions of decisions: when demand outruns supply, prices rise and producers respond. Price ceilings and subsidies can help some buyers while creating shortages or surpluses.',
          quiz: { q: 'When demand rises faster than supply, prices usually...', options: ['fall', 'rise', 'stay fixed'], a: 1 }
        },
        {
          title: 'Incentives and second-order effects',
          body: 'People optimise for the incentives in front of them, including rules meant to help. Always ask "and then what?" — a policy\'s second-order effect is often the real story.',
          quiz: { q: 'A policy\'s second-order effects are...', options: ['what happens after the first effect, intended or not', 'always zero', 'only relevant to large countries'], a: 0 }
        },
        {
          title: 'Inflation, interest and real returns',
          body: 'Inflation is the rate at which cash loses buying power; interest is the price of time. Compare returns after both, because a 5% return with 4% inflation is only a 1% real gain.',
          quiz: { q: 'A 5% return with 4% inflation gives a real return of about...', options: ['1%', '5%', '9%'], a: 0 }
        }
      ]
    },
    {
      id: 'money-financial-literacy',
      strand: 'money-and-risk',
      title: 'Financial literacy: cash flow, buffers and debt',
      blurb: 'The personal balance sheet: know what comes in, what goes out, and what you owe.',
      lessons: [
        {
          title: 'Know your numbers: cash flow and net worth',
          body: 'Cash flow is income minus spending each month; net worth is assets minus liabilities on a given day. Track both monthly — you cannot fix a number you never look at.',
          quiz: { q: 'Net worth equals...', options: ['income minus rent', 'assets minus liabilities', 'savings plus spending'], a: 1 }
        },
        {
          title: 'The emergency buffer comes first',
          body: 'Three to six months of essential spending in easy-access savings turns a job loss, boiler or hospital visit into an inconvenience instead of a new loan. Build the buffer before investing in anything you cannot access quickly.',
          quiz: { q: 'How much of an emergency buffer is commonly recommended?', options: ['1 week', '3–6 months of essentials', '5 years'], a: 1 }
        },
        {
          title: 'Debt: order it by cost, not by size',
          body: 'Compare APRs: a 20% credit card compounds against you faster than a 4% student loan. Avalanche (highest rate first) saves the most money and snowball (smallest balance first) buys faster wins — both beat minimum payments.',
          quiz: { q: 'The avalanche method pays off...', options: ['the smallest balance first', 'the highest interest rate first', 'the loan with the longest term'], a: 1 }
        },
        {
          title: 'Boring wrappers, low fees',
          body: 'Use tax-advantaged accounts such as a workplace pension or ISA before taxable ones, and take any employer match because it is an instant return. Low-cost diversified index funds beat most active picks over decades after fees.',
          quiz: { q: 'A workplace pension employer match is...', options: ['a tax', 'an instant return on contributions', 'only worth it over 50'], a: 1 }
        }
      ]
    },
    {
      id: 'money-accounting',
      strand: 'money-and-risk',
      title: 'Accounting: reading the scoreboard',
      blurb: 'Three statements, a handful of ratios and one question that matters: is cash coming in?',
      lessons: [
        {
          title: 'The three statements',
          body: 'The profit and loss statement shows performance over a period; the balance sheet is a snapshot of assets, liabilities and equity; the cash flow statement explains the change in cash. Read all three together.',
          quiz: { q: 'Which statement is a snapshot at a single point in time?', options: ['Profit and loss', 'Balance sheet', 'Cash flow'], a: 1 }
        },
        {
          title: 'Accrual profit is not cash',
          body: 'Accrual accounting records revenue when it is earned, not when the money arrives. A company can report profit while running out of cash, so always check the cash flow statement.',
          quiz: { q: 'A profitable company can still fail if...', options: ['it has no cash to pay bills', 'its margin is high', 'it has too much equity'], a: 0 }
        },
        {
          title: 'The balance-sheet equation',
          body: 'Assets equal liabilities plus equity, and the equation always balances. Working capital (current assets minus current liabilities) tells you whether a business can pay this year\'s bills.',
          quiz: { q: 'Working capital is...', options: ['current assets minus current liabilities', 'total assets minus cash', 'profit plus depreciation'], a: 0 }
        },
        {
          title: 'Margins and return ratios',
          body: 'Gross margin shows pricing power; net margin shows what survives operating costs, interest and tax; return on equity shows how hard shareholder capital works. Compare them with the same industry, over several years.',
          quiz: { q: 'Gross margin is...', options: ['(revenue − cost of goods sold) ÷ revenue', 'revenue ÷ shares', 'cash ÷ debt'], a: 0 }
        }
      ]
    },
    {
      id: 'money-risk-management',
      strand: 'money-and-risk',
      title: 'Risk management: size, ruin and redundancy',
      blurb: 'Risk is what you are exposed to, not just what feels scary. Survive first, optimise second.',
      lessons: [
        {
          title: 'Name the risk and size it',
          body: 'Write down what could go wrong, how likely it is and what it would cost; expected value is probability times impact. Risks you can afford to lose are bets; risks that end the game are not.',
          quiz: { q: 'Expected value is...', options: ['probability × impact', 'impact − probability', 'probability ÷ impact'], a: 0 }
        },
        {
          title: 'Ruin is the one outcome to avoid',
          body: 'If a loss would wipe you out or keep you up at night, the bet is too big regardless of expected value. The Kelly criterion says to bet a fraction of your edge, and in practice many investors use half-Kelly or less.',
          quiz: { q: 'Kelly sizing is meant to...', options: ['maximise growth without risking ruin', 'double every bet', 'avoid all risk'], a: 0 }
        },
        {
          title: 'Diversify and keep dry powder',
          body: 'Concentrated bets feel exciting, but a single surprise can erase years; spread exposure across assets, employers and income streams. A cash reserve is not lazy money — it lets you act when others are forced to sell.',
          quiz: { q: 'Why keep a cash reserve?', options: ['to act when others are forced to sell', 'to avoid all investing', 'to pay more tax'], a: 0 }
        },
        {
          title: 'Pre-mortems and cheap insurance',
          body: 'Before a big decision, assume it failed and write the most likely reasons; fix the ones you can. Insure against catastrophic, low-probability losses such as health, home and liability, and self-insure the small stuff.',
          quiz: { q: 'A pre-mortem asks...', options: ['whether the plan is legal', 'what would have caused the plan to fail', 'who is to blame'], a: 1 }
        }
      ]
    },
    {
      id: 'money-asymmetric-risk',
      strand: 'money-and-risk',
      title: 'Asymmetric risk: small bets, big payoffs',
      blurb: 'Convexity: cap the downside and leave the upside open — in money, projects and careers.',
      lessons: [
        {
          title: 'Convexity: capped downside, open upside',
          body: 'A convex bet costs little if it fails and pays a lot if it works: a cheap experiment, a side project, a 20-minute call with someone you admire. Limit exposure to a few percent of your time and money and let the big outcomes run.',
          quiz: { q: 'A convex bet has...', options: ['limited downside and large upside', 'limited upside and large downside', 'equal upside and downside'], a: 0 }
        },
        {
          title: 'The barbell',
          body: 'Taleb\'s barbell puts 85–90% of resources in the safest place and 10–15% in aggressive experiments, avoiding the fragile middle. On the safe side you can take no risk; on the risky side you can afford the most.',
          quiz: { q: 'In a barbell strategy, most of your resources go to...', options: ['the riskiest bets', 'very safe assets', 'mid-risk bets'], a: 1 }
        },
        {
          title: 'Cheap tests and optionality',
          body: 'Before committing months, run the cheapest test that can kill or confirm the idea: a landing page, one interview, a weekend prototype. Reversible decisions should be made fast; irreversible ones slowly.',
          quiz: { q: 'A good cheap test is one that...', options: ['confirms your idea', 'can kill the idea before you spend big', 'takes a year'], a: 1 }
        },
        {
          title: 'Power laws and base rates',
          body: 'Outcomes in most creative and investing fields follow power laws, where a few results carry everything. Check base rates — what happens to most people who try this? — before trusting a single exciting story, including your own.',
          quiz: { q: 'Base rates are...', options: ['how similar cases usually turn out', 'the central bank interest rate', 'your personal best result'], a: 0 }
        }
      ]
    },
    {
      id: 'money-compounding',
      strand: 'money-and-risk',
      title: 'Compounding: time is the multiplier',
      blurb: 'Small consistent returns — and costs — compound into numbers that surprise almost everyone.',
      lessons: [
        {
          title: 'The mechanics of compounding',
          body: 'Compounding earns returns on previous returns: the rule of 72 says money doubles in about 72 divided by the return percent years, so 7% doubles roughly every decade. Starting ten years earlier often beats doubling your monthly contribution.',
          quiz: { q: 'The rule of 72 estimates...', options: ['when money doubles', 'your tax rate', 'the inflation rate'], a: 0 }
        },
        {
          title: 'Fees and debt compound too',
          body: 'A 1% annual fee can consume roughly a quarter of a 30-year investment return, and a 20% APR card doubles an unpaid balance in under four years. Costs compound exactly like returns — just against you.',
          quiz: { q: 'A 1% annual fee over 30 years...', options: ['is negligible', 'can eat about a quarter of returns', 'doubles your return'], a: 1 }
        },
        {
          title: 'Time in the market beats timing',
          body: 'Missing the ten best days over a long period can cut returns dramatically, and those days are impossible to predict. Automate contributions, stay invested through downturns and rebalance on a calendar, not on headlines.',
          quiz: { q: 'Missing the best days in the market...', options: ['has little effect', 'is common with timing strategies', 'can sharply cut your returns'], a: 2 }
        },
        {
          title: 'Compound the rest of your life',
          body: 'Skills, reputation, relationships and health follow the same curve, so small daily reps are worth more the longer the run. The opposite is also true: sleep debt, money debt and bad habits compound against you.',
          quiz: { q: 'At 7% a year, money doubles in roughly...', options: ['3 years', '10 years', '30 years'], a: 1 }
        }
      ]
    },
    {
      id: 'money-capital-allocation',
      strand: 'money-and-risk',
      title: 'Capital allocation: where each pound goes',
      blurb: 'Allocation is the highest-leverage money decision: how you split resources across safety, growth and experiments.',
      lessons: [
        {
          title: 'Allocate before you spend',
          body: 'Split income on purpose: essentials, a safety buffer, long-term growth and a small experiment budget. The exact percentages matter less than the fact that every pound has a job.',
          quiz: { q: 'The main point of allocating income is...', options: ['every pound has a job before you spend', 'maximising spending', 'avoiding all budgets'], a: 0 }
        },
        {
          title: 'Opportunity cost is the benchmark',
          body: 'Judge every idea against the next-best use of the same money or hour: paying debt, an index fund, a holiday or sleep. If it cannot beat that benchmark after risk, it is a hobby rather than an investment.',
          quiz: { q: 'A good default benchmark for an investment is...', options: ['a lottery ticket', 'the next-best use of the same money', 'your last purchase'], a: 1 }
        },
        {
          title: 'Reinvest where the return is highest',
          body: 'Capital should find the highest risk-adjusted return; for most people that is a low-cost index fund, a cheap pension and a few skills. Cut anything that loses money steadily, including subscriptions and projects funded out of habit.',
          quiz: { q: 'Capital should flow to...', options: ['the highest risk-adjusted return', 'the newest idea', 'the most exciting story'], a: 0 }
        },
        {
          title: 'Rebalance and keep a rulebook',
          body: 'Write your allocation down and revisit it once or twice a year, or when a holding drifts more than a few percentage points. Rules beat willpower: a simple written plan, executed automatically, is hard to beat.',
          quiz: { q: 'Rebalancing means...', options: ['chasing winners', 'bringing holdings back to your target allocation', 'selling everything in a downturn'], a: 1 }
        }
      ]
    }
  ];
});
