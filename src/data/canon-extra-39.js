/* UK personal finance — extra canon courses (thread 39).
 * Schema: { id, strand, title, blurb, lessons: [{ title, body, quiz: { q, options: [3], a } }] }
 * Pushes into window.CANON once the core canon has loaded (array, or { courses: [] } fallback).
 * Tax figures are for the current UK tax year — the lessons point readers at GOV.UK for the live number.
 */
(function (root) {
  'use strict';

  var courses = [
    {
      id: 'uk-isa',
      strand: 'More',
      title: 'ISAs: the tax-free wrapper',
      blurb: 'What an ISA holds, which type to pick, and how to open one without paying over the odds.',
      lessons: [
        {
          title: 'What an ISA actually is',
          body: 'An Individual Savings Account is a wrapper, not an investment: anything inside it — interest, dividends and capital gains — is free of UK tax. You can pay in up to £20,000 across all your ISAs in a tax year, which runs from 6 April to 5 April.',
          quiz: { q: 'How much can you pay into ISAs across one tax year?', options: ['£10,000', '£20,000', '£40,000'], a: 1 }
        },
        {
          title: 'Cash, stocks & shares, or innovative finance',
          body: 'A cash ISA suits money you need within a few years; a stocks & shares ISA is for goals five or more years away. Innovative finance ISAs lend your money to borrowers and carry real default risk, so most people never need one.',
          quiz: { q: 'You are saving for a deposit in 18 months. Which wrapper fits best?', options: ['Stocks & shares ISA', 'Cash ISA', 'Innovative finance ISA'], a: 1 }
        },
        {
          title: 'Opening one and picking a fund',
          body: 'Open the ISA with a platform, choose one low-cost global index fund or a ready-made portfolio, then set a monthly direct debit so it runs itself. Check two costs before you commit: the platform fee and the fund OCF.',
          quiz: { q: 'Which pair of costs should you compare before opening an ISA?', options: ['Platform fee and fund OCF', 'Stamp duty and exit tax', 'Arrangement fee and broker commission'], a: 0 }
        }
      ]
    },
    {
      id: 'uk-pension',
      strand: 'More',
      title: 'Pensions: free money and compounding',
      blurb: 'Auto-enrolment, tax relief, the annual allowance, and when you can actually touch the pot.',
      lessons: [
        {
          title: 'Workplace pensions and auto-enrolment',
          body: 'Your employer must enrol you into a workplace pension and pay in at least 3% of your qualifying earnings if you contribute 5%. The money leaves your pay before income tax, so basic-rate relief arrives without you doing anything.',
          quiz: { q: 'What is the minimum total contribution under auto-enrolment?', options: ['3% of salary', '5% of salary', '8% of qualifying earnings'], a: 2 }
        },
        {
          title: 'Tax relief: the government tops it up',
          body: 'Paying £100 into a pension costs a basic-rate taxpayer £80 because the provider claims 20% relief and adds it to the pot. Higher and additional-rate taxpayers claim the rest through Self Assessment, making pensions one of the few places your marginal rate is refunded.',
          quiz: { q: 'A basic-rate taxpayer pays £80 into a relief-at-source pension. How much lands in the pot?', options: ['£80', '£100', '£120'], a: 1 }
        },
        {
          title: 'The annual allowance and carry-forward',
          body: 'The annual allowance is £60,000, though it tapers down to £10,000 for the highest earners. If you have unused allowance from the previous three tax years you can carry it forward, which helps when a bonus lands.',
          quiz: { q: 'How many previous tax years can you carry forward unused pension allowance from?', options: ['One year', 'Three years', 'Five years'], a: 1 }
        },
        {
          title: 'Choosing a fund and when you can retire',
          body: 'The default fund is diversified and cheap, and it is a legitimate choice. You can normally access a private pension from age 57, taking 25% tax-free and paying income tax on the rest — so plan withdrawals against your other income.',
          quiz: { q: 'How is a pension withdrawal beyond the 25% tax-free lump sum taxed?', options: ['As capital gains', 'As income', 'It is tax-free'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-tax',
      strand: 'More',
      title: 'Income tax and NI without the fog',
      blurb: 'Bands, the personal allowance, National Insurance, and the taxes that bite outside PAYE.',
      lessons: [
        {
          title: 'Personal allowance and bands',
          body: 'You pay no income tax on the first £12,570 of income; the basic rate is 20% up to £50,270, higher rate 40% up to £125,140, and additional rate 45% above that. Scotland sets its own rates and bands, so check which apply to you.',
          quiz: { q: 'At what taxable income does the 40% higher rate start in England?', options: ['£12,570', '£50,270', '£125,140'], a: 1 }
        },
        {
          title: 'National Insurance, the second tax',
          body: 'Employees pay 8% National Insurance on earnings between £12,570 and £50,270 and 2% above that. It is separate from income tax, which is why your marginal deduction can feel higher than the headline rate.',
          quiz: { q: 'What is the employee National Insurance rate on earnings above the upper limit?', options: ['2%', '8%', '12%'], a: 0 }
        },
        {
          title: 'Dividends, capital gains and the hidden taxes',
          body: 'Dividends get a £500 allowance and then 8.75%, 33.75% or 39.35% depending on your band; capital gains get a £3,000 allowance taxed at 18% or 24%. Anything held inside an ISA or pension escapes both.',
          quiz: { q: 'Where does a dividend avoid dividend tax entirely?', options: ['A general investment account', 'An ISA', 'A savings bond'], a: 1 }
        },
        {
          title: 'PAYE, Self Assessment and side income',
          body: 'PAYE deducts tax from most salaries automatically, so most people never file a return. Register for Self Assessment if you have untaxed side income above the £1,000 trading allowance — the deadline is 5 October after the tax year ends.',
          quiz: { q: 'By when must you register for Self Assessment after a tax year ends on 5 April?', options: ['31 January', '5 October', '31 July'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-budget',
      strand: 'More',
      title: 'Budgeting that sticks',
      blurb: 'A spending plan built on your worst month, three pots that survive real life, and a ten-minute monthly review.',
      lessons: [
        {
          title: 'Budget from what is left, not what is promised',
          body: 'Plan around your lowest expected monthly income, so a quiet month never breaks the plan. Put essentials — housing, bills, food, transport, minimum debt payments — first, and automate transfers the day after payday.',
          quiz: { q: 'Which income figure should a resilient budget be built on?', options: ['Your best month', 'Your average month', 'Your lowest expected month'], a: 2 }
        },
        {
          title: 'Three pots: bills, sinking funds, fun',
          body: 'Split income into bills (fixed and monthly), sinking funds (car service, insurance, Christmas) and fun. Separate accounts or saving pots keep the sinking fund out of reach until the bill arrives.',
          quiz: { q: 'What is a sinking fund for?', options: ['Irregular costs you can predict', 'Emergency borrowing', 'Paying off a mortgage early'], a: 0 }
        },
        {
          title: 'A ten-minute monthly review',
          body: 'Once a month, compare what you actually spent with the plan and adjust one number rather than rebuilding the whole system. A budget that is reviewed and tweaked beats a perfect one abandoned in February.',
          quiz: { q: 'What should you change after a monthly review shows a miss?', options: ['Rebuild the budget from scratch', 'Adjust one number', 'Ignore it until next year'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-index',
      strand: 'More',
      title: 'Index investing for UK investors',
      blurb: 'Why cheap index funds win, what global exposure really means, and how to match risk to your horizon.',
      lessons: [
        {
          title: 'Why index funds beat most pickers',
          body: 'An index fund holds the whole market at very low cost, typically 0.05–0.25% a year. Most active funds that try to beat the index charge far more and still trail it after fees over ten years.',
          quiz: { q: 'What is the main reason index funds tend to beat active funds for most people?', options: ['They pick the best shares', 'Low fees compound in your favour', 'They never fall in value'], a: 1 }
        },
        {
          title: 'Global exposure, not just the FTSE',
          body: 'A global index fund is mostly US and Japanese companies; the UK is only about 4% of the world market. Owning one global fund is a simple default — tilting to the UK is a deliberate choice, not a neutral one.',
          quiz: { q: 'Roughly what share of a global market index is the UK?', options: ['About 4%', 'About 20%', 'About 50%'], a: 0 }
        },
        {
          title: 'Fees, platforms and regular investing',
          body: 'Platform fees run from about 0.15% to 0.45% a year, with some charging a flat fee per account instead. A monthly direct debit buys more units when prices are low, so market wobbles work for regular investors.',
          quiz: { q: 'What does a monthly direct debit buy when prices fall?', options: ['Fewer units', 'More units', 'The same number of units'], a: 1 }
        },
        {
          title: 'Bonds and risk: matching your horizon',
          body: 'Money you will not spend for ten years can sit mostly in equities; money you need sooner belongs in cash, short-dated gilts or bonds. A 10–20% fall in shares is normal, so size your holdings to what you can ride out without selling.',
          quiz: { q: 'You need £10,000 for a house deposit in two years. Where should it sit?', options: ['Global index fund', 'Cash or short-dated gilts', 'Emerging markets'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-emergency',
      strand: 'More',
      title: 'Emergency funds',
      blurb: 'How much to hold, where to keep it, and why it comes before investing.',
      lessons: [
        {
          title: 'How much, and what counts',
          body: 'Aim for three to six months of essential spending: housing, bills, food, transport and minimum debt payments. Unnecessary spending does not count, so the target is usually smaller than it first looks.',
          quiz: { q: 'Which of these counts toward your emergency fund target?', options: ['Streaming subscriptions', 'Rent or mortgage', 'Holiday savings'], a: 1 }
        },
        {
          title: 'Build it before you invest',
          body: 'Start with a £1,000 buffer, then one month of essentials, then three. While you build, pay minimums on debt and keep irregular bills in a separate sinking fund so they never raid the buffer.',
          quiz: { q: 'What is a sensible first milestone for your emergency fund?', options: ['Six months of spending', '£1,000', 'A year of rent'], a: 1 }
        },
        {
          title: 'Where to keep it',
          body: 'Keep an emergency fund somewhere instant-access and easy to top up — an easy-access savings account, offset mortgage or a premium bond pot. Check that your bank is covered by the FSCS up to the current limit before you park a large balance.',
          quiz: { q: 'Which quality matters most for where you keep an emergency fund?', options: ['Highest possible growth', 'Instant access and safety', 'Long notice period'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-debt',
      strand: 'More',
      title: 'Debt and credit scores',
      blurb: 'Ranking debts by APR, what actually moves a UK credit score, and the free routes out of trouble.',
      lessons: [
        {
          title: 'Rank your debts: avalanche and snowball',
          body: 'List every debt with its balance, APR and minimum payment, then pay minimums everywhere and throw extra at the highest APR. The snowball method clears the smallest balance first for momentum — both work if you stick at it.',
          quiz: { q: 'In the avalanche method, which debt gets the extra payment?', options: ['Smallest balance', 'Highest APR', 'Newest account'], a: 1 }
        },
        {
          title: 'What actually moves a credit score',
          body: 'The big levers are being on the electoral roll, paying on time, and using less than about 30% of your limits. Account age and the number of hard searches matter too, and checking your own score is a soft search that costs nothing.',
          quiz: { q: 'Which of these usually helps your credit score most?', options: ['Closing old accounts', 'Joining the electoral roll', 'Applying for several cards at once'], a: 1 }
        },
        {
          title: 'When repayments get hard',
          body: 'Free advice from StepChange, National Debtline or Citizens Advice costs nothing and does not affect your score. Breathing Space can pause interest and enforcement for 60 days, and a debt management plan or IVA should only be a last resort.',
          quiz: { q: 'How long can a Breathing Space pause last?', options: ['30 days', '60 days', '12 months'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-insurance',
      strand: 'More',
      title: 'Insurance essentials',
      blurb: 'The cover that earns its premium, the cover you can skip, and how to read a policy before you claim.',
      lessons: [
        {
          title: 'The four that earn their premium',
          body: 'Home contents, car cover, income protection if your sick pay is thin, and term life cover if someone depends on your income. Buildings insurance is usually required if you have a mortgage.',
          quiz: { q: 'Which cover is usually required with a mortgage?', options: ['Life insurance', 'Buildings insurance', 'Phone insurance'], a: 1 }
        },
        {
          title: 'What you can skip, and what to self-insure',
          body: 'Extended warranties and gadget cover are often poor value; a small emergency fund does the same job. Travel insurance is cheap enough to be worth it, and paying annually avoids the interest on monthly instalments.',
          quiz: { q: 'Which of these is usually poor value?', options: ['Travel insurance', 'Extended warranty on a laptop', 'Buildings insurance'], a: 1 }
        },
        {
          title: 'Read the excess, exclusions and claim limits',
          body: 'Compare cover, not just price: check the excess, the exclusions and the single-item or valuables limits. Keep receipts and photos in one place so a claim takes minutes rather than weeks.',
          quiz: { q: 'What is the excess on an insurance policy?', options: ['The amount you pay towards a claim', 'A no-claims bonus', 'The monthly premium'], a: 0 }
        }
      ]
    },
    {
      id: 'uk-negotiate',
      strand: 'More',
      title: 'Pricing and negotiation',
      blurb: 'Know your alternative, anchor with evidence, and treat every renewal letter as an opening offer.',
      lessons: [
        {
          title: 'Know your BATNA and the market rate',
          body: 'Your BATNA is your best alternative to a deal — another job, another provider, walking away. Research the market rate first and set your walk-away number before the conversation starts.',
          quiz: { q: 'In negotiation, what does BATNA stand for?', options: ['Best alternative to a negotiated agreement', 'Basic asking target, net amount', 'Bargaining average total net arrangement'], a: 0 }
        },
        {
          title: 'Ask specifically, then be quiet',
          body: 'Make one concrete, justified ask — a number, a scope, a date — and let the silence do its work. If the salary is fixed, negotiate the package: bonus, holiday, training or flexibility.',
          quiz: { q: 'What should you do straight after making your ask?', options: ['Apologise for asking', 'Stay quiet and wait', 'Immediately offer a discount'], a: 1 }
        },
        {
          title: 'Renewals are a tax on loyalty',
          body: 'Broadband, mobile and insurance firms earn their margin from customers who never switch. At renewal, ask for the retention team, quote the best comparison-site price, and be ready to leave — the offer usually improves.',
          quiz: { q: 'Which team usually has the best retention offer?', options: ['Sales', 'Retention', 'Billing'], a: 1 }
        }
      ]
    },
    {
      id: 'uk-side',
      strand: 'More',
      title: 'Side-income maths',
      blurb: 'Count the real hourly rate, stay right with HMRC, and decide whether to reinvest or clear debt.',
      lessons: [
        {
          title: 'From gross to real hourly rate',
          body: 'Take what a side job pays, subtract platform fees, tax, National Insurance and the hours that do not bill — admin, travel, editing. Only that effective hourly rate can be compared with your day job or another idea.',
          quiz: { q: 'Which cost must come out before you compare a side income with your day job?', options: ['Your rent', 'Tax, fees and unpaid admin time', 'Your ISA allowance'], a: 1 }
        },
        {
          title: 'The trading allowance and HMRC',
          body: 'You can earn up to £1,000 a year of trading income before you need to tell HMRC. Above that, register for Self Assessment and keep records — receipts, mileage at 45p for the first 10,000 miles, and equipment costs.',
          quiz: { q: 'What is the trading allowance before you must declare side income?', options: ['£500', '£1,000', '£12,570'], a: 1 }
        },
        {
          title: 'Reinvest, or pay off debt first?',
          body: 'Compare the marginal tax you would pay on extra income with the APR on your debt and the return you expect from investing. Paying off a 20% credit card is a guaranteed 20% return, so it usually wins.',
          quiz: { q: 'Clearing a 20% APR credit card is equivalent to which guaranteed return?', options: ['2%', '20%', 'Tax-free, so it cannot be compared'], a: 1 }
        }
      ]
    }
  ];

  var target = root.CANON || (root.CANON = []);
  if (Array.isArray(target)) {
    for (var i = 0; i < courses.length; i++) target.push(courses[i]);
  } else {
    if (!Array.isArray(target.courses)) target.courses = [];
    for (var j = 0; j < courses.length; j++) target.courses.push(courses[j]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
