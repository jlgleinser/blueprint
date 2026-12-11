/* Life-decisions map ported from the roadmap canvas. Stats below are copied from that source, not added. */
export const STAGES = ["13–15", "16–18", "19–22", "23–29", "30–39", "40+"];

export interface Src { title: string; site: string; href: string; date?: string }
export const SRC: Record<string, Src> = {
  blsEd: { title: "Education pays, 2025", site: "BLS Career Outlook", href: "https://www.bls.gov/careeroutlook/2026/data-on-display/print/education-pays.htm", date: "Sep 2026" },
  blsTed: { title: "Median weekly earnings by educational attainment, Q3 2026", site: "BLS The Economics Daily", href: "https://www.bls.gov/opub/ted/2026/median-weekly-earnings-by-educational-attainment-third-quarter-2026.htm", date: "Oct 2026" },
  blsElec: { title: "Electricians, Occupational Outlook Handbook", site: "BLS", href: "https://www.bls.gov/ooh/Construction-and-Extraction/Electricians.htm" },
  nces: { title: "Undergraduate graduation rates", site: "NCES Fast Facts", href: "https://nces.ed.gov/fastfacts/display.asp?id=40" },
  census: { title: "New estimates on America's families and living arrangements", site: "U.S. Census Bureau", href: "https://www.census.gov/newsroom/press-releases/2025/families-and-living-arrangements.html", date: "Dec 2025" },
  ncfmr: { title: "30 years of change in men's entry into fatherhood", site: "NCFMR, Bowling Green State", href: "https://www.bgsu.edu/ncfmr/resources/data/family-profiles/schweizer-years-change-mens-entry-fatherhood-fp-19-28.html" },
  ifs: { title: "Want to avoid divorce? Wait to get married, but not too long", site: "Institute for Family Studies", href: "https://ifstudies.org/blog/want-to-avoid-divorce-wait-to-get-married-but-not-too-long", date: "2015" },
  harvard: { title: "Harvard Study of Adult Development: how to live a healthy and happy life", site: "Harvard Gazette", href: "https://news.harvard.edu/gazette/story/2017/04/over-nearly-80-years-harvard-study-has-been-showing-how-to-live-a-healthy-and-happy-life/", date: "2017" },
  hsph: { title: "Religious upbringing linked to better health and well-being in early adulthood", site: "Harvard T.H. Chan School of Public Health", href: "https://hsph.harvard.edu/news/religious-upbringing-adult-health/", date: "2018" },
  pewRel: { title: "Religion remains stable in the U.S., with mixed signals for young adults", site: "Pew Research Center", href: "https://www.pewresearch.org/religion/2026/10/28/religion-remains-stable-in-the-us-with-mixed-signals-for-young-adults/", date: "Oct 2026" },
  pewTeens: { title: "Teens, social media and AI chatbots 2025", site: "Pew Research Center", href: "https://www.pewresearch.org/internet/2025/12/09/teens-social-media-and-ai-chatbots-2025/", date: "Dec 2025" },
  yrbs: { title: "2023 Youth Risk Behavior Survey results", site: "CDC", href: "https://www.cdc.gov/yrbs/results/2023-yrbs-results.html" },
  cdcSleep: { title: "Sleep and health (Healthy Schools)", site: "CDC", href: "https://www.cdc.gov/healthy-schools/sleep/index.html" },
  cdcPA: { title: "Physical activity, Youth Health in Focus", site: "CDC YRBS", href: "https://www.cdc.gov/yrbs/youth-health-in-focus/physical-activity.html", date: "2026" },
  obesity: { title: "Obesity among persons aged 2–19, 1999–2023", site: "CDC MMWR", href: "https://www.cdc.gov/mmwr/volumes/73/wr/mm7341a5.htm" },
  aibm: { title: "Male suicide: patterns and recent trends", site: "American Institute for Boys and Men", href: "https://aibm.org/research/male-suicide/" },
  niaaa: { title: "Too soon = too dangerous", site: "NIAAA (NIH)", href: "https://www.niaaa.nih.gov/alcohols-effects-health/niaaa-middle-school/too-soon-too-dangerous" },
  nyts: { title: "Results from the 2025 National Youth Tobacco Survey", site: "FDA", href: "https://www.fda.gov/tobacco-products/youth-and-tobacco/results-annual-national-youth-tobacco-survey-nyts" },
  teenDrive: { title: "Risk factors for teen drivers", site: "CDC", href: "https://www.cdc.gov/teen-drivers/risk-factors/index.html" },
  txdps: { title: "Texas provisional license as a teen", site: "Texas DPS", href: "https://www.dps.texas.gov/section/driver-license/texas-provisional-license-teen" },
  mil: { title: "Pentagon study: 77% of young Americans ineligible without a waiver", site: "Military.com", href: "https://www.military.com/daily-news/2022/09/28/new-pentagon-study-shows-77-of-young-americans-are-ineligible-military-service.html", date: "2022" },
  sss: { title: "Who needs to register", site: "Selective Service System", href: "https://www.sss.gov/register/who-needs-to-register/" },
  vote: { title: "2024 presidential election voting and registration tables", site: "U.S. Census Bureau", href: "https://www.census.gov/newsroom/press-releases/2025/2024-presidential-election-voting-registration-tables.html" },
  shed: { title: "Economic Well-Being of U.S. Households in 2025", site: "Federal Reserve Board", href: "https://federalreserve.gov/newsevents/pressreleases/other20260513a.htm", date: "May 2026" },
  nar: { title: "First-time buyer share falls to 21%, median age rises to 40", site: "National Association of Realtors", href: "https://www.nar.realtor/press-releases/first-time-home-buyer-share-falls-to-historic-low-of-21-median-age-rises-to-40", date: "Nov 2025" },
  brookings: { title: "It's getting more expensive to raise children", site: "Brookings", href: "https://www.brookings.edu/articles/its-getting-more-expensive-to-raise-children-and-government-isnt-doing-much-to-help/", date: "2022" },
  dunedin: { title: "A gradient of childhood self-control predicts health, wealth, and public safety", site: "Moffitt & Caspi, PNAS fact sheet", href: "https://moffittcaspi.trinity.duke.edu/sites/moffittcaspi.trinity.duke.edu/files/Moffitt_PNAS_factsheet.pdf", date: "2011" },
  friends: { title: "The state of American friendship", site: "Survey Center on American Life", href: "https://www.americansurveycenter.org/research/the-state-of-american-friendship-change-challenges-and-loss/", date: "2021" },
  calc: { title: "Compound growth illustration", site: "Grok Bot calculation", href: "" },
};

export interface ResearchNote { note: string; sourceId: string }
export interface Cat { id: string; name: string; why: string; minors: string[]; research?: ResearchNote[] }
export const CATS: Cat[] = [
  { id: "edu", name: "Education", why: "Sets which doors are open at 18 and what they cost.", minors: ["High school track", "Grades and tests", "Path after high school", "Field of study", "Paying for it", "Grad school and credentials", "Lifelong learning"] },
  { id: "car", name: "Career & Work", why: "How he provides, what he builds, and where his hours go.", minors: ["Interests and aptitude", "First jobs", "Career field", "Employee, owner, or family business", "Pivots and promotion", "Retirement timing"] },
  { id: "mon", name: "Money & Wealth", why: "Time is the biggest lever; habits at 16 compound for 50 years.", minors: ["First income", "Budgeting and saving", "Banking and credit", "Debt", "Investing and retirement", "Insurance", "Giving"] },
  { id: "hea", name: "Health & Body", why: "Sleep, training, weight, mood and substances decide energy for everything else.", minors: ["Fitness and strength", "Nutrition and weight", "Sleep", "Mental health", "Alcohol", "Nicotine, vaping and drugs", "Screens and attention", "Preventive care"] },
  { id: "chr", name: "Character & Virtue", why: "Self-control and integrity are the root of almost every other branch.", minors: ["Core virtues", "Self-control", "Integrity under pressure", "Humility and teachability", "Mentors"] },
  { id: "fai", name: "Faith & Meaning", why: "Gives the why; owning it (not inheriting it) usually happens 16–22.", minors: ["Beliefs and worldview", "Daily practice", "Faith community", "Purpose and calling", "Doubt and ownership"] },
  { id: "rel", name: "Relationships, Dating & Marriage", why: "Who he marries shapes his health, money, faith and kids more than any other single choice.", minors: ["Dating readiness", "Boundaries and integrity", "Choosing a partner", "When to marry", "Building the marriage"] },
  { id: "fat", name: "Fatherhood & Children", why: "Irreversible and generational; readiness is built long before.", minors: ["Whether and when", "Family size", "Avoiding unplanned fatherhood", "Presence vs work", "How to raise them"] },
  { id: "fri", name: "Friendship & Brotherhood", why: "His crew sets his habits at 15 and his health at 80.", minors: ["Choosing friends", "Teams and brotherhood", "Keeping friends through moves", "Emotional honesty", "Men's groups and mentoring"] },
  { id: "hom", name: "Home & Place", why: "Where he lives decides his work, church, community and costs.", minors: ["Living at home vs out", "Rural, town or city", "Near family or not", "Rent vs buy", "Land and property", "Moving for work"] },
  { id: "cit", name: "Citizenship, Service & Military", why: "Duty to country and neighbors; some steps are legal requirements.", minors: ["Selective Service", "Voting and civic knowledge", "Military service", "Volunteer and emergency service", "Community leadership"] },
  { id: "ski", name: "Skills & Craft", why: "Competence builds confidence, income and usefulness.", minors: ["A craft to master", "Credentials and licenses", "Speaking and writing", "Outdoor and survival", "Turning skill into income"] },
  { id: "rsk", name: "Risk & Safety", why: "A few bad hours (a crash, a record, a post) can undo years.", minors: ["Driving", "Legal lines", "Digital footprint", "Firearms and hunting safety", "Physical risk"] },
  { id: "leg", name: "Legacy", why: "What outlasts him: name, family, land, faith, and the men he mentors.", minors: ["Reputation", "Will and guardianship", "Land or business succession", "Mentoring", "Traditions and giving"] },
];

export interface Point { t: string; s: string }
export interface Dec { id: string; cat: string; minor: string; title: string; from: number; to: number; options: string; stakes: string; undo: string; needs: string[]; data: Point[]; matters?: string }

export const D = (id: string, cat: string, minor: string, title: string, from: number, to: number, options: string, stakes: string, undo: string, needs: string[], data: Point[] = []): Dec => ({ id, cat, minor, title, from, to, options, stakes, undo, needs, data });

export const DECS: Dec[] = [
  D("e1", "edu", "High school track", "High school course track", 0, 1, "College prep with AP or dual credit; career and technical (ag, welding, IT); a mix", "Medium", "Mostly reversible, but sets what is open at 18", [], [{ t: "Unemployment in 2025: 2.8% with a bachelor's degree vs 4.3% with only a high school diploma.", s: "blsEd" }]),
  D("e2", "edu", "Path after high school", "Path after high school", 1, 1, "4-year college; community college then transfer; apprenticeship or trade school; military; straight to work; gap year", "High", "Reversible, but each year off-course costs time and money", ["e1", "c2"], [{ t: "Median weekly pay in 2025: $1,578 with a bachelor's, $1,135 with an associate, $966 with high school only.", s: "blsEd" }, { t: "Electricians: high school plus apprenticeship, $63,190 median pay (May 2025), 9% projected growth 2025–35.", s: "blsElec" }]),
  D("e3", "edu", "Field of study", "Major or trade specialty", 2, 2, "STEM, business, agriculture, health, education, humanities; a trade specialty", "Medium", "Switching costs a semester or more", ["e2"], [{ t: "Only 64% of students finish a bachelor's within 6 years at the school where they started; 60% of men vs 67% of women.", s: "nces" }]),
  D("e4", "edu", "Grad school and credentials", "Grad school or professional credential", 3, 3, "Master's, MBA, law or medicine, professional license, none", "Medium", "Big time and debt cost if it does not fit the career", ["e3"], [{ t: "Median weekly pay in 2025: $1,876 with a master's, $2,294 with a professional degree.", s: "blsEd" }]),
  D("e5", "edu", "Paying for it", "How to pay for training", 1, 2, "Scholarships, work while studying, family help, student loans, ROTC or GI Bill, paid apprenticeship", "High", "Debt follows him for years", ["e2"], [{ t: "First-time home buyers name high rent and student loans as the costs that most hold them back from saving.", s: "nar" }]),
  D("e6", "edu", "Lifelong learning", "Keep learning as an adult", 4, 5, "Certifications, reading plan, night degree, apprenticing a younger man", "Low", "Easy to start any time", ["c3"]),

  D("c1", "car", "First jobs", "First paid work", 0, 1, "Ranch or family work, mowing, retail or food, coding or drone gigs, lifeguard", "Low", "Easy to change; builds work ethic and references", []),
  D("c2", "car", "Interests and aptitude", "Explore interests and strengths", 0, 1, "Job shadowing, clubs (robotics, FFA), competitions, a small business", "Low", "Cheap to try many things now", []),
  D("c3", "car", "Career field", "Choose a career field", 2, 3, "The 32 career clusters in Blueprint, from pilot to rancher to engineer", "High", "Reversible, but switching after 30 costs more", ["e2"]),
  D("c4", "car", "Employee, owner, or family business", "Employee, entrepreneur, or family operation", 3, 4, "Company job, start a business, take over the family ranch or business, public service", "High", "Owner risk is real; failure is survivable if planned", ["c3", "m2"]),
  D("c5", "car", "Pivots and promotion", "Pivot or step into leadership", 4, 5, "Promotion into management, change fields, go independent", "Medium", "Reversible with savings and skills", ["c4"]),
  D("c6", "car", "Retirement timing", "When and how to retire", 5, 5, "Full stop, phased, keep working the land, consulting", "High", "Hard to undo once savings are drawn down", ["m4"], [{ t: "Only 35% of non-retirees think their retirement savings are on track (2025).", s: "shed" }]),

  D("m1", "mon", "Banking and credit", "First bank account and tracking money", 0, 1, "Teen checking and savings with a parent, a simple budget app or notebook", "Low", "Easy", ["c1"]),
  D("m2", "mon", "Budgeting and saving", "Savings rate and emergency fund", 1, 3, "Save 10–50% of income, $1,000 starter fund, then 3–6 months of costs", "Medium", "Reversible, but missed years do not come back", ["m1"], [{ t: "63% of U.S. adults would cover a $400 emergency with cash or its equivalent (2025); the rest would borrow, sell something, or could not.", s: "shed" }]),
  D("m3", "mon", "Debt", "Take on debt (school, truck, credit card)", 1, 3, "None, small and planned, large student or auto loan, credit card balances", "High", "Costly to undo", ["e5"]),
  D("m4", "mon", "Investing and retirement", "Start investing for retirement", 1, 3, "Custodial Roth IRA with earned income, employer 401(k) match, index funds", "High", "Time lost is never recovered", ["m2"], [{ t: "$100 a month at an assumed 7% return grows to about $439,000 by 65 if started at 18, and about $180,000 if started at 30. An illustration, not a forecast.", s: "calc" }]),
  D("m5", "mon", "Insurance", "Insurance once others depend on him", 3, 4, "Term life, disability, health, home or renters", "High", "Cheap when young and healthy, hard to get later", ["r4"]),
  D("m6", "mon", "Giving", "A giving habit", 0, 5, "Tithe, a fixed percent, time instead of money", "Low", "Easy to start any time", ["m1"]),

  D("h1", "hea", "Sleep", "Sleep and screen habits", 0, 1, "Phone out of the bedroom, a fixed bedtime, screen limits", "Medium", "Reversible; affects mood, grades and growth now", [], [{ t: "75% of high school students did not get adequate sleep in 2025; teens 13–18 need 8–10 hours.", s: "cdcSleep" }, { t: "4 in 10 U.S. teens say they are online almost constantly.", s: "pewTeens" }]),
  D("h2", "hea", "Fitness and strength", "Training and body composition", 0, 3, "Team sport, strength training, endurance, ranch work; target weight range", "Medium", "Reversible, but habits set in the teens tend to stick", ["h1"], [{ t: "Only 25% of high school students were active 60 minutes every day in 2025 (boys 32%).", s: "cdcPA" }, { t: "Obesity among ages 2–19 rose from 13.9% to 21.1% between 1999–2000 and 2021–2023.", s: "obesity" }]),
  D("h3", "hea", "Alcohol", "Alcohol: when, if ever", 0, 2, "Abstain until 21, abstain for life, moderate as an adult", "High", "Early use raises lifelong risk", ["fr1"], [{ t: "Adults 26+ who began drinking before 15 are more likely to report alcohol use disorder than those who waited until 21 or later.", s: "niaaa" }, { t: "Texas has zero tolerance for drivers under 21: any detectable alcohol is a criminal offense.", s: "txdps" }]),
  D("h4", "hea", "Nicotine, vaping and drugs", "Nicotine, vaping, cannabis and drugs", 0, 2, "Never start, quit early, use", "High", "Addiction makes it hard to undo", ["fr1"], [{ t: "7.1% of high school students currently use e-cigarettes (2025); more than 1 in 4 of them use daily.", s: "nyts" }]),
  D("h5", "hea", "Mental health", "Ask for help when he is struggling", 0, 5, "Talk to a parent, mentor, pastor, coach, counselor or doctor; call or text 988 in a crisis", "High", "Waiting is what makes it high stakes", [], [{ t: "40% of high school students felt persistently sad or hopeless in 2023.", s: "yrbs" }, { t: "Men die by suicide at about four times the rate of women; rates are highest in rural areas.", s: "aibm" }]),
  D("h6", "hea", "Preventive care", "Checkups and long-term health", 3, 5, "Annual physical, blood pressure and cholesterol, dental, screenings", "Medium", "Catches problems while fixable", ["h2"], [{ t: "In the Harvard study, healthy aging was predicted by exercise, no smoking or alcohol abuse, mature coping, healthy weight and a stable marriage.", s: "harvard" }]),

  D("ch1", "chr", "Core virtues", "Choose his core virtues", 0, 0, "Courage, justice, temperance, prudence, faith, hope, charity; ranked", "Low", "Revisited every year; this is Blueprint's start", []),
  D("ch2", "chr", "Self-control", "Build self-control systems", 0, 1, "Routines, accountability partner, phone limits, keeping small promises", "High", "The root habit behind most other outcomes", ["ch1"], [{ t: "In the Dunedin study of 1,000 people followed to 32, childhood self-control predicted health, wealth and criminal record regardless of IQ or class; those whose self-control improved did better than predicted.", s: "dunedin" }]),
  D("ch3", "chr", "Mentors", "Find mentors outside the family", 0, 2, "Coach, pastor, scout leader, boss, SAR team member, grandfather", "Medium", "Easy to add, hard to replace a good one", []),
  D("ch4", "chr", "Integrity under pressure", "Integrity under pressure", 0, 2, "Cheating, lying to parents, covering for friends, owning mistakes", "High", "Reputation breaks fast and rebuilds slowly", ["ch1"]),

  D("f2", "fai", "Daily practice", "Daily spiritual practice", 0, 5, "Prayer, scripture or reflection, weekly worship, journaling", "Low", "Easy to start, easy to drop", [], [{ t: "Youth who attended services weekly were about 18% more likely to report higher happiness at 23–30, 29% more likely to volunteer and 33% less likely to use illicit drugs.", s: "hsph" }]),
  D("f1", "fai", "Doubt and ownership", "Own his faith or worldview", 1, 2, "Embrace, question deeply, step away, return", "Medium", "Revisited for life", ["f2"]),
  D("f3", "fai", "Faith community", "Pick a faith community after leaving home", 2, 3, "Church near school or work, campus ministry, none", "Medium", "The first month in a new place sets the pattern", ["f1"], [{ t: "Monthly religious attendance has held at 30–34% of U.S. adults since 2020; among 18–29s, more young men than young women attend regularly.", s: "pewRel" }]),
  D("f4", "fai", "Purpose and calling", "Name his calling", 2, 4, "Vocation, service, family, a cause", "Medium", "Refined over time", ["f1", "ch1"]),

  D("r1", "rel", "Dating readiness", "When and how to start dating", 1, 1, "Group settings first, date with a purpose, wait", "Medium", "Reversible; sets patterns", ["ch1", "fr1"]),
  D("r2", "rel", "Boundaries and integrity", "Physical boundaries and respect", 1, 3, "His standards, shared with his faith and family, set before he is in the moment", "High", "Some outcomes cannot be undone", ["r1", "ch2"], [{ t: "Youth who prayed or meditated daily were 30% less likely to start having sex young and 40% less likely to have an STI.", s: "hsph" }]),
  D("r3", "rel", "Choosing a partner", "Choose a wife or life partner", 3, 3, "Shared faith and values, character, friendship, life goals", "High", "Hardest decision to undo", ["r2", "f3", "c3"], [{ t: "Men most satisfied in their relationships at 50 were the healthiest at 80; relationship satisfaction predicted health better than cholesterol.", s: "harvard" }]),
  D("r4", "rel", "When to marry", "When to marry", 3, 4, "Mid-20s, late 20s, 30s, not at all", "High", "Timing interacts with career, money and kids", ["r3", "m2"], [{ t: "Median age at first marriage for men reached 30.8 in 2025, up from 23.5 in 1975.", s: "census" }, { t: "Someone who marries at 25 is over 50% less likely to divorce than someone who marries at 20; after about 32, divorce odds rise about 5% a year.", s: "ifs" }]),
  D("r5", "rel", "Building the marriage", "Build the marriage", 3, 5, "Weekly time together, premarital and ongoing counseling, fair conflict, shared money plan", "High", "Repairable with work", ["r4"]),

  D("fa5", "fat", "Avoiding unplanned fatherhood", "Avoid unplanned fatherhood", 1, 2, "Boundaries, faith commitments, self-control", "High", "Irreversible", ["r2", "ch2"], [{ t: "Children with low self-control were more likely to become teen parents of an unplanned baby, which partly explained poorer adult outcomes.", s: "dunedin" }]),
  D("fa1", "fat", "Whether and when", "Whether and when to have children", 3, 4, "Early in marriage, after a few years, later, not at all", "High", "Irreversible", ["r4", "m2"], [{ t: "Among men 40–44 in 2016, average age at first child was 27.5 (28.3 if married), up from 25.3 three decades earlier.", s: "ncfmr" }, { t: "Brookings estimates $310,605 to raise a child born in 2015 to age 17 for a middle-income family, before college.", s: "brookings" }]),
  D("fa2", "fat", "Family size", "Family size", 3, 4, "One, two, three or more, adopt, foster", "High", "Each child is irreversible", ["fa1"]),
  D("fa3", "fat", "Presence vs work", "Presence: work hours vs home", 4, 4, "Travel-heavy job, local job, own business, shift work", "Medium", "Reversible, but kids grow up once", ["fa1", "c4"]),
  D("fa4", "fat", "How to raise them", "How to raise them", 4, 5, "Discipline style, faith, schooling, work on the ranch, screens", "High", "Shaped daily", ["fa1"]),

  D("fr1", "fri", "Choosing friends", "Choose his crew", 0, 1, "Friends who push him up, friends who pull him down, a mix", "High", "Peers drive most early risk choices", [], [{ t: "The more friends a teen has who drink, the more likely he is to drink.", s: "niaaa" }]),
  D("fr2", "fri", "Teams and brotherhood", "Join a team or brotherhood", 0, 2, "Sports, Scouts, FFA, robotics, youth group, SAR or fire cadets", "Low", "Easy to join, valuable to stay", [], [{ t: "Harvard study director Robert Waldinger: \"Loneliness kills. It's as powerful as smoking or alcoholism.\"", s: "harvard" }]),
  D("fr3", "fri", "Keeping friends through moves", "Rebuild friendships after leaving home", 2, 3, "Clubs, church, work friends, staying close with old friends", "Medium", "Isolation creeps in quietly", ["ho1"], [{ t: "12% of Americans report no close friends; only 21% of men received emotional support from a friend in the past week vs 41% of women.", s: "friends" }]),
  D("fr4", "fri", "Men's groups and mentoring", "Join a men's group or forum", 4, 5, "Church men's group, peer forum, hunting or SAR team", "Low", "Easy to start", ["fr3"]),

  D("ho1", "hom", "Living at home vs out", "Live at home or move out", 2, 3, "Stay home and save, dorm, roommates, own place, barracks", "Medium", "Reversible", ["e2"], [{ t: "58% of adults 18–24 lived in their parents' home in 2025, vs 16% of those 25–34.", s: "census" }]),
  D("ho2", "hom", "Rural, town or city", "Where to put down roots", 3, 4, "The ranch or family land, a small town, a city, wherever work leads", "High", "Moving later is possible but uproots family", ["c3", "r4"]),
  D("ho3", "hom", "Rent vs buy", "Rent or buy", 3, 4, "Rent and invest, buy a starter home, build on family land", "High", "Costly to undo quickly", ["m2", "ho2"], [{ t: "The median first-time home buyer was 40 in NAR's 2025 profile, a record high; first-time buyers were only 21% of buyers.", s: "nar" }]),
  D("ho4", "hom", "Land and property", "Buy, keep or expand land", 4, 5, "Buy acreage, keep family land, sell, lease", "High", "Land is slow to buy back", ["ho3"]),

  D("ci1", "cit", "Selective Service", "Register with Selective Service", 1, 1, "Required by law, not a choice", "High", "Required for nearly all men 18 through 25", [], [{ t: "Almost all male U.S. citizens and male immigrants 18 through 25 are required to register.", s: "sss" }]),
  D("ci2", "cit", "Voting and civic knowledge", "Register and vote", 1, 2, "Vote every election, only big ones, not at all", "Low", "Easy, and it compounds as a habit", [], [{ t: "In 2024, 63.7% of men voted vs 66.9% of women; 52.5% of high school graduates vs 77.2% of bachelor's holders.", s: "vote" }]),
  D("ci3", "cit", "Military service", "Military service", 1, 2, "Enlist, ROTC, service academy, Guard or Reserve, none", "High", "A multi-year contract", ["h2", "rk3"], [{ t: "77% of Americans 17–24 would not qualify without a waiver; the top single reasons were overweight (11%), drug and alcohol abuse (8%) and medical issues (7%).", s: "mil" }]),
  D("ci4", "cit", "Volunteer and emergency service", "Volunteer and emergency service", 0, 5, "Search and rescue, volunteer fire, EMT, church, food bank, coaching", "Low", "Easy to start", ["s4"]),
  D("ci5", "cit", "Community leadership", "Lead in the community", 4, 5, "Nonprofit board, school board, church elder, local office", "Medium", "Reversible", ["ci4"]),

  D("s1", "ski", "A craft to master", "Pick a craft to master", 0, 1, "Programming, drones and RC, welding, woodworking, mechanics, cattle work", "Low", "Easy to switch; depth matters more than choice", ["c2"]),
  D("s2", "ski", "Credentials and licenses", "Earn a real credential", 1, 2, "FAA Part 107 drone license (16+), CPR and first aid, hunter education, a coding certification", "Low", "Easy", ["s1"]),
  D("s3", "ski", "Speaking and writing", "Learn to speak and write well", 0, 2, "Debate, FFA speaking, youth group teaching, writing a blog", "Low", "Easy", []),
  D("s4", "ski", "Outdoor and survival", "Outdoor and survival competence", 0, 2, "Navigation, first aid, fire, knots, weather, hunting and fishing", "Low", "Easy", []),
  D("s5", "ski", "Turning skill into income", "Turn a skill into income", 1, 3, "Freelance, drone services, a small shop, side business", "Medium", "Low cost to try", ["s2"]),

  D("rk1", "rsk", "Driving", "Driver's license and driving habits", 0, 1, "Learner license at 15, provisional at 16; phone away, belt on, no passengers", "High", "A crash can be irreversible", [], [{ t: "Drivers 16–19 have a fatal crash rate almost 3 times that of drivers 20+ per mile; male teen drivers die at 3 times the rate of females.", s: "teenDrive" }, { t: "Texas provisional license: no more than one non-family passenger under 21, no driving midnight–5 a.m., no phone use at all.", s: "txdps" }]),
  D("rk2", "rsk", "Digital footprint", "Digital footprint and online life", 0, 2, "What to post, privacy settings, AI chatbot use, gaming limits", "Medium", "Posts and screenshots are permanent", [], [{ t: "Frequent social media use was tied to more bullying, sadness and hopelessness among high school students.", s: "yrbs" }, { t: "64% of teens use AI chatbots, about 3 in 10 daily.", s: "pewTeens" }]),
  D("rk3", "rsk", "Legal lines", "Stay on the right side of the law", 0, 2, "Underage drinking, fights, vandalism, drugs, reckless driving", "High", "A record follows him into jobs and service", ["fr1"], [{ t: "Texas minors convicted of tobacco possession must complete an awareness program or risk license suspension.", s: "txdps" }]),
  D("rk4", "rsk", "Firearms and hunting safety", "Firearms and hunting safety", 0, 1, "Hunter education, safe storage, range time with an adult", "High", "Mistakes can be irreversible", []),
  D("rk5", "rsk", "Physical risk", "Physical risk appetite", 1, 3, "Extreme sports, motorcycles, risky work; protective gear and training", "Medium", "Most risk is managed, not avoided", ["rk1"]),

  D("l1", "leg", "Reputation", "Decide what he wants to be known for", 0, 0, "Write his own eulogy; interview a grandparent", "Low", "Revisited each year", ["ch1"]),
  D("l2", "leg", "Will and guardianship", "Will, guardians and life insurance", 3, 4, "Simple will, named guardians, beneficiaries, term life", "High", "Easy to do, devastating to skip", ["fa1", "m5"]),
  D("l3", "leg", "Land or business succession", "Land or business succession", 4, 5, "Pass to kids, sell, trust, partnership", "High", "Hard to undo once transferred", ["ho4", "c4"]),
  D("l4", "leg", "Mentoring", "Mentor the next generation", 4, 5, "Coach, teach, sponsor young volunteers, apprentice a young man", "Low", "Easy to start", ["fr4"]),
  D("l5", "leg", "Traditions and giving", "Traditions and lasting giving", 4, 5, "Family traditions, a fund or cause, recorded family history", "Low", "Easy to start", ["m6"]),
];

export const GOALS: Record<string, string[]> = {
  edu: ["Map a four-year course plan with a counselor; hold a B+ average; read 12 books a year.", "Take the PSAT and SAT or ACT, or start a pre-apprenticeship; choose a path by fall of senior year with two backups; apply for 5+ scholarships.", "Finish what he starts (degree, journeyman hours or enlistment) with little or no debt.", "Earn the one extra credential his field rewards.", "Retool every five years with a course or certification.", "Teach what he knows; learn one hard new thing each year."],
  car: ["Earn his first paid money; shadow three different jobs.", "Hold one job 6+ months; do one real internship or project; interview three adults in careers he is considering.", "Land a first job or apprenticeship in his field and earn a reference who will vouch for him.", "Get excellent at one thing; get promoted or start a side business; know his market value.", "Lead people; decide employee vs owner; protect family time.", "Build or hand off something durable; set a retirement plan and date."],
  mon: ["Open a teen account with a parent; save half of what he earns.", "Build a $1,000 emergency fund; run a monthly budget; start a custodial Roth IRA if he has earned income.", "Carry no credit card balance; build credit with one card paid in full; minimal student debt.", "3–6 months of costs saved; invest 15% of income for retirement; avoid long car loans.", "Term life and disability insurance once anyone depends on him; net worth growing every year.", "On track for retirement; will and estate plan current; give generously."],
  hea: ["8–10 hours of sleep; 60 minutes of activity a day; phone out of the bedroom.", "Strength train 3 times a week; healthy weight range; no alcohol, nicotine or drugs; know who he would call when he is low.", "Keep training without a coach; cook 10 basic meals; avoid binge drinking.", "Annual checkup; hold a body-composition target; get help early for anxiety or depression.", "Protect sleep and training through kids and career; check blood pressure and cholesterol.", "Train for strength and mobility as if he will need his body for 100 years."],
  chr: ["Name his top three virtues; write a personal code; keep one hard commitment for 90 days.", "Find a mentor outside the family; own one real mistake and repair it.", "Keep his word away from home when no one is watching.", "Be known at work for integrity; lead something.", "Model character for his kids; join an accountability group.", "Be the mentor; write down what he has learned."],
  fai: ["10 minutes of daily practice; serve in his congregation or community.", "Read and question deeply; write what he believes in his own words; one service trip.", "Join a faith community in his new town within the first month.", "Seek shared faith and values in a spouse; give regularly.", "Lead his family's faith and traditions; serve in leadership.", "Pass on what he believes; mentor younger men."],
  rel: ["Friendships first; learn to talk respectfully with girls; set his own standards for dating.", "Date with purpose and boundaries; no relationship he would have to hide; learn respect and consent.", "Know what he is looking for in a wife; get his own life in order first.", "Marry for character, shared values and friendship; premarital counseling; agree on money, faith and kids.", "Weekly time together; fight fair; keep the marriage first through young kids.", "Renew the marriage; plan the second half of life together."],
  fat: ["Help with younger siblings or cousins; describe the father he wants to be.", "Avoid unplanned fatherhood; coach or babysit younger kids.", "Get stable before kids: finish training, hold a steady job.", "Decide with his wife when and how many; budget for a child.", "Be present: family dinners, one-on-one time with each child; will and guardian named.", "Launch his kids well; be a grandfather who shows up."],
  fri: ["2–3 friends who push him to be better; join one team or group.", "Walk away from a crew that pulls him down; have one friend he can tell anything.", "Rebuild his crew within six months of moving.", "Keep a standing monthly time with friends; be the one who calls.", "Join a men's group or peer forum; keep friendships alive through busy years.", "Mentor young men; keep his oldest friendships."],
  hom: ["Learn household skills: cook, laundry, basic repairs; know his family's land and story.", "Plan where he will live after high school and what it costs.", "Live on his own or pay his way at home; learn to read a lease.", "Choose a town on purpose (work, family, church, cost); save a down payment.", "Buy when the numbers work, near the community he wants for his kids.", "Pay down the mortgage; plan for land and succession."],
  cit: ["Learn how local government works; volunteer 20 hours a year.", "Register with Selective Service at 18; register to vote; learn every military option before talking to a recruiter.", "Vote in every election; consider Guard, Reserve, ROTC or civil service like search and rescue.", "Serve on a team: volunteer fire, search and rescue, church or a nonprofit.", "Take a leadership role on a board, council or as a coach.", "Lead institutions; sponsor young volunteers."],
  ski: ["Pick one craft and ship one real project (an app, a drone build, a welded piece).", "Earn a credential: FAA Part 107 at 16, CPR and first aid, hunter education; sell a skill once.", "Build a portfolio; give three public talks.", "Become the go-to person in his craft; teach it to someone.", "Combine skills into leadership or a business.", "Master and teach."],
  rsk: ["Hunter education and firearms safety; learner license at 15 with real practice hours; lock down privacy settings.", "Phone off while driving; belt on every ride; follow Texas provisional rules; post nothing he would hide from a future employer.", "Never drive impaired; keep a clean record; learn to spot scams.", "Carry the right insurance; build safe work habits.", "Model safe driving and online habits for his kids.", "Guard against fraud; keep estate papers secure."],
  leg: ["Write the eulogy he would want; interview a grandparent.", "Pick a cause that matters to him; do one thing his future kids would be proud of.", "Build a reputation worth inheriting.", "Name what he wants to pass on: faith, land, skills, values.", "Will, guardians and life insurance in place; family traditions started.", "Succession plan; mentoring; giving that outlives him."],
};


export const STAGE_AGES = ["13–15", "16–18", "19–22", "23–29", "30–39", "40+"];

export function categoryName(id: string, cats: Cat[] = CATS): string {
  return cats.find((cat) => cat.id === id)?.name ?? id;
}
export function decisionById(id: string, decisions: Dec[] = DECS): Dec | undefined {
  return decisions.find((item) => item.id === id);
}
export function decisionAges(decision: Dec): string {
  return decision.from === decision.to ? STAGES[decision.from] : STAGES[decision.from] + " to " + STAGES[decision.to];
}
export function decisionScope(decision: Dec): "Act now" | "Prepare" | "Preview" {
  if (decision.from <= 1) return "Act now";
  if (decision.from === 2) return "Prepare";
  return "Preview";
}
export function unlocksOf(id: string, decisions: Dec[] = DECS): Dec[] {
  return decisions.filter((item) => item.needs.includes(id));
}
export function stageForAge(age: number): number {
  if (age < 16) return 0;
  if (age < 19) return 1;
  if (age < 23) return 2;
  if (age < 30) return 3;
  if (age < 40) return 4;
  return 5;
}
