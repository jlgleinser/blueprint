/* Life map for young women. Men's decisions are reused only when the text is identical.
   Research notes cite papers checked against Crossref and the published abstract. */
import { D, DECS, type Cat, type Dec, type Point, type Src } from "./lifemap";

export const WOMEN_SRC: Record<string, Src> = {
  twenge18: { title: "Twenge, Joiner, Rogers, and Martin (2018). Increases in depressive symptoms, suicide-related outcomes, and suicide rates among U.S. adolescents after 2010. Clinical Psychological Science.", site: "Clinical Psychological Science", href: "https://doi.org/10.1177/2167702617723376", date: "2018" },
  orben22: { title: "Orben, Przybylski, Blakemore, and Kievit (2022). Windows of developmental sensitivity to social media. Nature Communications.", site: "Nature Communications", href: "https://doi.org/10.1038/s41467-022-29296-3", date: "2022" },
  zhang06: { title: "Zhang and Wing (2006). Sex differences in insomnia: a meta-analysis. Sleep.", site: "Sleep", href: "https://doi.org/10.1093/sleep/29.1.85", date: "2006" },
  smink12: { title: "Smink, van Hoeken, and Hoek (2012). Epidemiology of eating disorders. Current Psychiatry Reports.", site: "Current Psychiatry Reports", href: "https://doi.org/10.1007/s11920-012-0282-y", date: "2012" },
  cogswell09: { title: "Cogswell and colleagues (2009). Assessment of iron deficiency in US preschool children and nonpregnant females of childbearing age. American Journal of Clinical Nutrition.", site: "American Journal of Clinical Nutrition", href: "https://doi.org/10.3945/ajcn.2008.27151", date: "2009" },
  weaver16: { title: "Weaver and colleagues (2016). National Osteoporosis Foundation position statement on peak bone mass. Osteoporosis International.", site: "Osteoporosis International", href: "https://doi.org/10.1007/s00198-015-3440-3", date: "2016" },
  bailey99: { title: "Bailey and colleagues (1999). A six-year longitudinal study of physical activity and bone mineral accrual. Journal of Bone and Mineral Research.", site: "Journal of Bone and Mineral Research", href: "https://doi.org/10.1359/jbmr.1999.14.10.1672", date: "1999" },
  arendt95: { title: "Arendt and Dick (1995). Knee injury patterns among men and women in collegiate basketball and soccer. American Journal of Sports Medicine.", site: "American Journal of Sports Medicine", href: "https://doi.org/10.1177/036354659502300611", date: "1995" },
  hewett99: { title: "Hewett, Lindenfeld, Riccobene, and Noyes (1999). The effect of neuromuscular training on the incidence of knee injury in female athletes. American Journal of Sports Medicine.", site: "American Journal of Sports Medicine", href: "https://doi.org/10.1177/03635465990270060301", date: "1999" },
  myer13: { title: "Myer, Sugimoto, Thomas, and Hewett (2013). Age and the effectiveness of neuromuscular training to reduce ACL injury in female athletes. American Journal of Sports Medicine.", site: "American Journal of Sports Medicine", href: "https://doi.org/10.1177/0363546512460637", date: "2013" },
  mountjoy14: { title: "Mountjoy and colleagues (2014). IOC consensus statement: beyond the Female Athlete Triad — Relative Energy Deficiency in Sport (RED-S). British Journal of Sports Medicine.", site: "British Journal of Sports Medicine", href: "https://doi.org/10.1136/bjsports-2014-093502", date: "2014" },
  mountjoy18: { title: "Mountjoy and colleagues (2018). IOC consensus statement on relative energy deficiency in sport (RED-S): 2018 update. British Journal of Sports Medicine.", site: "British Journal of Sports Medicine", href: "https://doi.org/10.1136/bjsports-2018-099193", date: "2018" },
  desouza14: { title: "De Souza and colleagues (2014). Female Athlete Triad Coalition consensus statement. British Journal of Sports Medicine.", site: "British Journal of Sports Medicine", href: "https://doi.org/10.1136/bjsports-2013-093218", date: "2014" },
  nattiv07: { title: "Nattiv and colleagues (2007). American College of Sports Medicine position stand: the female athlete triad. Medicine & Science in Sports & Exercise.", site: "Medicine & Science in Sports & Exercise", href: "https://doi.org/10.1249/MSS.0b013e318149f111", date: "2007" },
  dunson02: { title: "Dunson, Colombo, and Baird (2002). Changes with age in the level and duration of fertility in the menstrual cycle. Human Reproduction.", site: "Human Reproduction", href: "https://doi.org/10.1093/humrep/17.5.1399", date: "2002" },
  acog14: { title: "American College of Obstetricians and Gynecologists (2014). Committee Opinion No. 589: Female age-related fertility decline. Obstetrics & Gynecology.", site: "Obstetrics & Gynecology", href: "https://doi.org/10.1097/01.AOG.0000444440.96486.61", date: "2014" },
  broekmans09: { title: "Broekmans, Soules, and Fauser (2009). Ovarian aging: mechanisms and clinical consequences. Endocrine Reviews.", site: "Endocrine Reviews", href: "https://doi.org/10.1210/er.2009-0006", date: "2009" },
  eckert20: { title: "Eckert-Lind and colleagues (2020). Worldwide secular trends in age at pubertal onset assessed by breast development among girls. JAMA Pediatrics.", site: "JAMA Pediatrics", href: "https://doi.org/10.1001/jamapediatrics.2019.5881", date: "2020" },
  biro13: { title: "Biro and colleagues (2013). Onset of breast development in a longitudinal cohort. Pediatrics.", site: "Pediatrics", href: "https://doi.org/10.1542/peds.2012-3773", date: "2013" },
  card08: { title: "Card, Stucky, Sawalani, and Little (2008). Direct and indirect aggression during childhood and adolescence: a meta-analytic review. Child Development.", site: "Child Development", href: "https://doi.org/10.1111/j.1467-8624.2008.01184.x", date: "2008" },
  crick95: { title: "Crick and Grotpeter (1995). Relational aggression, gender, and social-psychological adjustment. Child Development.", site: "Child Development", href: "https://doi.org/10.1111/j.1467-8624.1995.tb00900.x", date: "1995" },
  exner13: { title: "Exner-Cortens, Eckenrode, and Rothman (2013). Longitudinal associations between teen dating violence victimization and adverse health outcomes. Pediatrics.", site: "Pediatrics", href: "https://doi.org/10.1542/peds.2012-1029", date: "2013" },
  madigan18: { title: "Madigan, Ly, Rash, Van Ouytsel, and Temple (2018). Prevalence of multiple forms of sexting behavior among youth. JAMA Pediatrics.", site: "JAMA Pediatrics", href: "https://doi.org/10.1001/jamapediatrics.2017.5314", date: "2018" },
  wolak08: { title: "Wolak, Finkelhor, Mitchell, and Ybarra (2008). Online predators and their victims. American Psychologist.", site: "American Psychologist", href: "https://doi.org/10.1037/0003-066X.63.2.111", date: "2008" },
  bucher17: { title: "Bucher-Koenen, Lusardi, Alessie, and van Rooij (2017). How financially literate are women? Journal of Consumer Affairs.", site: "Journal of Consumer Affairs", href: "https://doi.org/10.1111/joca.12121", date: "2017" },
  lusardi14: { title: "Lusardi and Mitchell (2014). The economic importance of financial literacy: theory and evidence. Journal of Economic Literature.", site: "Journal of Economic Literature", href: "https://doi.org/10.1257/jel.52.1.5", date: "2014" },
  niederle07: { title: "Niederle and Vesterlund (2007). Do women shy away from competition? Do men compete too much? Quarterly Journal of Economics.", site: "Quarterly Journal of Economics", href: "https://doi.org/10.1162/qjec.122.3.1067", date: "2007" },
  exley22: { title: "Exley and Kessler (2022). The gender gap in self-promotion. Quarterly Journal of Economics.", site: "Quarterly Journal of Economics", href: "https://doi.org/10.1093/qje/qjac003", date: "2022" },
  small07: { title: "Small, Gelfand, Babcock, and Gettman (2007). Who goes to the bargaining table? Journal of Personality and Social Psychology.", site: "Journal of Personality and Social Psychology", href: "https://doi.org/10.1037/0022-3514.93.4.600", date: "2007" },
  goldin14: { title: "Goldin (2014). A grand gender convergence: its last chapter. American Economic Review.", site: "American Economic Review", href: "https://doi.org/10.1257/aer.104.4.1091", date: "2014" },
};

function note(dec: Dec, matters: string, data: Point[] = dec.data): Dec {
  return { ...dec, matters, data };
}

/** Men's decision ids whose text is identical on this map. Gendered decisions get a new id instead. */
export const SHARED_DECISION_IDS = [
  "e1", "e2",
  "c1", "c2", "c3", "c4", "c5", "c6",
  "m1", "m2", "m4", "m6",
  "f2",
  "ho1",
  "ci4", "ci5",
  "s3", "s4",
  "rk4",
  "l5",
] as const;

function cloneDec(id: string, sourceId: string, needs: string[]): Dec {
  const base = DECS.find((item) => item.id === sourceId);
  if (!base) throw new Error(`Missing men's decision ${sourceId}`);
  return { ...base, id, needs, data: base.data.map((point) => ({ ...point })) };
}

const CUSTOM: Dec[] = [
  note(D("e3w", "edu", "Field of study", "Major or trade specialty", 2, 2, "STEM, business, health, education, agriculture, a trade specialty, or a mix", "Medium", "Switching costs a semester or more", ["e2"], [{ t: "About 64% of students finish a bachelor's within 6 years at the school where they started. Women finish at a higher rate than the student body as a whole (67%).", s: "nces" }]), "Finish what you start. A finished credential, including a trade ticket, opens more doors than a major you abandon."),
  cloneDec("e4w", "e4", ["e3w"]),
  note(D("e5w", "edu", "Paying for it", "How to pay for training", 1, 2, "Scholarships, work while studying, family help, student loans, ROTC or GI Bill, paid apprenticeship", "High", "Debt follows for years", ["e2"], [{ t: "First-time home buyers name high rent and student loans as the costs that most hold them back from saving.", s: "nar" }]), "Pay as you go when you can. Debt taken for a program that does not fit is expensive to undo."),
  D("e6w", "edu", "Lifelong learning", "Keep learning as an adult", 4, 5, "Certifications, a reading plan, a night course, teaching a younger woman the skill", "Low", "Easy to start any time", ["c3"]),
  note(D("e7w", "edu", "Path after high school", "Plan school and family on one timeline", 1, 3, "A degree, a trade, or work, with an honest look at when children might fit", "High", "The years are easier to plan than to rewind", ["e2", "c3"], [{ t: "Jobs that pay a premium for very long, inflexible hours account for much of the remaining pay gap. Schedules with more flexibility narrow it.", s: "goldin14" }]), "Why this matters: education and a future family are one plan, not two competing identities. Ask whether a path's hours can bend."),

  note(D("c7w", "car", "Career field", "Choose work that can fit a family", 2, 4, "A predictable shift, a trade, a profession with flexibility, owning a small business, staying home for a season", "High", "Reversible, and cheaper to think through early", ["c3", "e7w"], [{ t: "The remaining pay gap is tied less to schooling than to how jobs reward long, inflexible hours. More temporal flexibility would shrink it.", s: "goldin14" }]), "Why this matters: a career and a household can both be chosen on purpose. Trades, teaching, health care, and a business of your own are all real paths."),

  cloneDec("m3w", "m3", ["e5w"]),
  note(D("m5w", "mon", "Insurance", "Insurance once others depend on you", 3, 4, "Term life, disability, health, home or renters", "High", "Cheaper when you are young and healthy", ["r4w"]), "Cover the people who would be hurt if your income stopped."),
  note(D("m7w", "mon", "Investing and retirement", "Learn money well enough to retire", 1, 4, "A budget, an emergency fund, a retirement account, and the vocabulary to ask questions", "High", "Years skipped are not returned", ["m2"], [
    { t: "Across countries, women are less likely than male respondents to answer basic financial questions correctly, and more likely to say they do not know. The gap shows up in young women too. Literacy is tied to retirement planning, and women tend to live longer.", s: "bucher17" },
    { t: "Financial knowledge works like human capital: it changes real economic decisions.", s: "lusardi14" },
  ]), "Why this matters: a longer life and a knowledge gap are a reason to start early, not a verdict. Budget, invest, and know what you own."),
  note(D("m8w", "mon", "First income", "Ask plainly for fair pay", 1, 3, "Describe your work accurately, ask rather than hint, practice a raise conversation with a mentor", "Medium", "A missed ask can be tried again", ["c1"], [
    { t: "In a lab task with no performance gap, 73% of male participants and 35% of female participants chose to enter a tournament.", s: "niederle07" },
    { t: "A gap in how people describe their own math and science performance shows up by sixth grade, including when a potential employer will see it. It did not show up on a task people read as more typically female.", s: "exley22" },
    { t: "The gap in starting a negotiation disappeared when the situation was framed as asking rather than as negotiating.", s: "small07" },
  ]), "Why this matters: practice stating what you did and asking for the wage, role, or reference. The skill is learned. It is not a personality type."),

  cloneDec("h3w", "h3", ["fr1w"]),
  cloneDec("h4w", "h4", ["fr1w"]),
  cloneDec("h6w", "h6", ["h2w"]),
  note(D("h1w", "hea", "Sleep", "Sleep, and protect it", 0, 2, "Phone out of the bedroom, a fixed bedtime, 8–10 hours", "Medium", "Reversible, and it affects mood and school now", [], [
    { t: "75% of high school students did not get adequate sleep in 2025; teens 13–18 need 8–10 hours.", s: "cdcSleep" },
    { t: "A meta-analysis found women had about 1.41 times the insomnia risk of male respondents. The pattern held across age and was stronger in older adults.", s: "zhang06" },
  ]), "Why this matters: the sleep gap is not only a teenage phase. A steady bedtime now is practice for a longer pattern."),
  note(D("h2w", "hea", "Fitness and strength", "Strength, bone, and safer sport", 0, 3, "Strength training, a sport, neuromuscular warm-ups, calcium-rich meals", "Medium", "Habits set now are the ones that last", ["h1w"], [
    { t: "Lifestyle accounts for about 20–40% of adult peak bone mass. Calcium and physical activity have the strongest evidence, especially in late childhood and around puberty.", s: "weaver16" },
    { t: "A six-year study of girls and male adolescents tied physical activity during those years to bone mineral accrual.", s: "bailey99" },
    { t: "Collegiate women's soccer and basketball had significantly higher ACL injury rates than the male programs, mostly from noncontact injuries.", s: "arendt95" },
    { t: "Female high school athletes who did neuromuscular training before the season had fewer serious knee injuries than untrained female athletes (2 of 366 versus 10 of 463).", s: "hewett99" },
    { t: "Neuromuscular training was linked to fewer ACL injuries, with a stronger link when it started in the mid-teens than in early adulthood.", s: "myer13" },
  ]), "Why this matters: adolescence is when bone is built and when knee injuries climb. Lift, eat enough, and learn a landing and cutting warm-up if you play a cutting sport."),
  note(D("h5w", "hea", "Mental health", "Ask for help, and guard your attention", 0, 5, "A parent, mentor, older woman, pastor, counselor, or doctor; call or text 988 in a crisis", "High", "Waiting is what raises the stakes", [], [
    { t: "From 2010 to 2015, depressive symptoms, suicide-related outcomes, and suicide rates rose among U.S. adolescents, especially girls. More time on phones and social media went with more distress; in-person time, sports, and religious services went the other way.", s: "twenge18" },
    { t: "Higher estimated social-media use predicted lower life satisfaction a year later in a window around ages 11–13 for girls, and at different ages for male adolescents.", s: "orben22" },
    { t: "40% of high school students felt persistently sad or hopeless in 2023.", s: "yrbs" },
  ]), "Why this matters: sadness that stays, and a phone that never leaves your hand, are worth telling an adult about early."),
  note(D("h7w", "hea", "Nutrition and weight", "Iron, fuel, and the female athlete triad", 0, 3, "Regular meals, iron-rich food, enough energy for your training, a checkup if periods stop", "High", "Under-fueling is harder to undo once bone and cycles are affected", ["h2w"], [
    { t: "In NHANES 2003–2006, about 9.3% of nonpregnant females ages 12–19 had iron deficiency by the body-iron model.", s: "cogswell09" },
    { t: "Relative energy deficiency in sport is impaired physiology from low energy availability, including menstrual function, bone, and more. Male athletes can be affected too.", s: "mountjoy14" },
    { t: "The female athlete triad is low energy availability, menstrual dysfunction, and low bone density. Early intervention is the point of the consensus guidance.", s: "desouza14" },
    { t: "With enough nutrition, the same relationships among energy, cycles, and bone support health rather than illness.", s: "nattiv07" },
  ]), "Why this matters: skipping meals to be smaller, or training hard on too little food, can stop periods and weaken bone. Eat to train. Tell a clinician if cycles disappear."),
  note(D("h9w", "hea", "Nutrition and weight", "Body, puberty, and eating", 0, 2, "Learn your body's range, eat regular meals, dress with dignity, skip the comparison feed", "High", "An eating disorder is much harder to leave than to avoid", [], [
    { t: "Anorexia is relatively common among young women, and the high-risk group of girls 15–19 has grown. Anorexia carries the highest mortality among eating disorders.", s: "smink12" },
    { t: "Average age at the start of breast development fell by almost 3 months per decade from 1977 to 2013.", s: "eckert20" },
    { t: "In one U.S. cohort, median age at breast stage 2 was 8.8 years for African American girls, 9.3 for Hispanic girls, and 9.7 for white and Asian girls, earlier with a higher BMI.", s: "biro13" },
  ]), "Why this matters: bodies start changing on different clocks, and comparison makes that harder. Dignity is treating your body as worth feeding and clothing, not as a performance."),

  D("ch1w", "chr", "Core virtues", "Choose your core virtues", 0, 0, "Courage, justice, temperance, prudence, faith, hope, charity", "Low", "Revisited every year", []),
  cloneDec("ch2w", "ch2", ["ch1w"]),
  cloneDec("ch4w", "ch4", ["ch1w"]),
  note(D("ch3w", "chr", "Mentors", "Find mentors, including older women", 0, 2, "A mother, grandmother, coach, pastor, teacher, boss, or family friend", "Medium", "Easy to add, hard to replace a good one", []), "An older woman who tells the truth is a gift. Ask one."),
  note(D("ch5w", "chr", "Core virtues", "Modesty, dignity, and self-respect", 0, 2, "Clothes and posts you would show a grandmother, a private body, a refusal to be crude for attention", "Medium", "Reversible in habit, slower to repair in reputation", ["ch1w"], [{ t: "Anorexia is relatively common among young women, with a rise in the 15–19 age group, and it carries a high mortality risk.", s: "smink12" }]), "Why this matters: modesty here is dignity, not shame. A stable sense of your own worth is also protection against treating your body as a product."),

  D("f1w", "fai", "Doubt and ownership", "Own your faith or worldview", 1, 2, "Embrace, question deeply, step away, return", "Medium", "Revisited for life", ["f2"]),
  note(D("f3w", "fai", "Faith community", "Pick a faith community after leaving home", 2, 3, "A church near school or work, a campus ministry, a parish you can walk to", "Medium", "The first month in a new place sets the pattern", ["f1w"], [{ t: "Monthly religious attendance has held at 30–34% of U.S. adults since 2020.", s: "pewRel" }]), "Find a room of people who know your name before the semester gets loud."),
  D("f4w", "fai", "Purpose and calling", "Name your calling", 2, 4, "Vocation, service, family, a craft, a cause", "Medium", "Refined over time", ["f1w", "ch1w"]),

  note(D("r1w", "rel", "Dating readiness", "Courtship: when and how to start", 1, 2, "Friendships and group settings first, then dates with a purpose, or wait", "Medium", "Reversible, and it sets the pattern", ["ch1w", "fr1w"]), "Date when you can say what you want the relationship to become. Group settings first are a kindness to yourself."),
  note(D("r2w", "rel", "Boundaries and integrity", "Dignity, boundaries, and dating safety", 1, 3, "Standards set before the moment, a trusted adult who knows where you are, a way to leave", "High", "Some outcomes cannot be undone", ["r1w", "ch2w"], [
    { t: "Young women who had experienced teen dating violence later reported more depressive symptoms, suicidal ideation, heavy drinking, smoking, and intimate-partner violence.", s: "exner13" },
    { t: "Youth who prayed or meditated daily were 30% less likely to start having sex young and 40% less likely to have an STI.", s: "hsph" },
  ]), "Why this matters: respect is a boundary you can say out loud. If someone isolates you, hurts you, or will not hear no, tell an adult and get out."),
  D("r3w", "rel", "Choosing a partner", "Choose a husband", 3, 3, "Shared faith and values, character, friendship, and a life you both want", "High", "The hardest decision to undo", ["r2w", "f3w", "c3"], [{ t: "Close relationships predicted later health across decades in the Harvard Study of Adult Development.", s: "harvard" }]),
  cloneDec("r5w", "r5", ["r4w"]),
  note(D("r4w", "rel", "When to marry", "When to marry, with eyes open", 3, 4, "After you can keep a promise, with a shared plan for work, money, faith, and children", "High", "Timing interacts with school, money, and fertility", ["r3w", "m2"], [
    { t: "In couples charting cycles, women's day-specific chance of pregnancy declined from the late 20s and was about twice as high at ages 19–26 as at 35–39.", s: "dunson02" },
    { t: "Fecundity decreases gradually but significantly from about age 32, and faster after 37. Knowing that belongs in ordinary education, not in a panic.", s: "acog14" },
    { t: "The number and quality of oocytes decline with age, and that decline tracks the drop in fertility.", s: "broekmans09" },
  ]), "Why this matters: marriage is a vocation, not a consolation prize for a career, and a career is not a reason to pretend the clock is imaginary. Plan both."),

  note(D("mot1", "mot", "Whether and when", "Whether and when to have children", 3, 4, "Earlier in marriage, after a few years, later, or not at all, decided with your husband", "High", "Irreversible", ["r4w", "m2"], [
    { t: "Women's fertility begins to decline in the late 20s, with substantial decreases by the late 30s.", s: "dunson02" },
    { t: "Brookings estimates $310,605 to raise a child born in 2015 to age 17 for a middle-income family, before college.", s: "brookings" },
  ]), "Why this matters: motherhood is a calling to prepare for, not an accident to fear or a trend to join. Know the timeline and the cost."),
  D("mot2", "mot", "Family size", "Family size", 3, 4, "One, two, three or more, adopt, foster", "High", "Each child is irreversible", ["mot1"]),
  D("mot3", "mot", "Presence vs work", "Presence: work hours and home", 4, 4, "A local job, a flexible schedule, a season at home, shift work you chose on purpose", "Medium", "Reversible, but children grow up once", ["mot1", "c7w"]),
  D("mot4", "mot", "How to raise them", "How to raise them", 4, 5, "Discipline, faith, schooling, work beside you, screens", "High", "Shaped daily", ["mot1"]),
  note(D("mot5", "mot", "Avoiding unplanned motherhood", "Avoid an unplanned pregnancy", 1, 2, "Boundaries, faith, self-control, and adults you can tell the truth to", "High", "Irreversible", ["r2w", "ch2w"], [{ t: "Children with low self-control were more likely to become teen parents of an unplanned baby, which partly explained poorer adult outcomes.", s: "dunedin" }]), "A baby is a person, not a punishment. The wise path is not to create that person before you can be a mother on purpose."),

  note(D("fr1w", "fri", "Choosing friends", "Choose your circle", 0, 1, "Friends who tell the truth and pull you up, friends who pull you down, a mix", "High", "Peers shape early risk", [], [{ t: "The more friends a teen has who drink, the more likely that teen is to drink.", s: "niaaa" }]), "Keep the friends who want your good. Walk away from a circle that needs you smaller."),
  note(D("fr2w", "fri", "Teams and sisterhood", "Join a team or a circle of women", 0, 2, "A sport, choir, youth group, FFA, a service team, a Bible study", "Low", "Easy to join, valuable to stay", [], [{ t: "Harvard study director Robert Waldinger: \"Loneliness kills. It's as powerful as smoking or alcoholism.\"", s: "harvard" }]), "Sisterhood is a few women who know you and still show up."),
  note(D("fr3w", "fri", "Keeping friends through moves", "Repair friendship when it turns cruel", 0, 3, "Say the true thing kindly, refuse rumor, rebuild after a move", "Medium", "Isolation creeps in quietly", ["fr1w"], [
    { t: "Across 148 studies, male youth were higher on direct aggression and the average gender difference in indirect aggression was trivial. Indirect aggression was tied to internalizing problems.", s: "card08" },
    { t: "In a grade-school sample, girls were more relationally aggressive than male classmates. Relationally aggressive children were more rejected and reported more loneliness, depression, and isolation.", s: "crick95" },
  ]), "Why this matters: exclusion and rumor hurt even though girls are not, on average, the meaner sex. Repair is a skill: name the hurt, refuse the pile-on, invite someone back in."),
  D("fr4w", "fri", "Women's groups and mentoring", "Stay near older women", 2, 5, "A women's group, a mentor, a standing meal with a friend", "Low", "Easy to start", ["fr3w", "ch3w"]),

  cloneDec("ho2w", "ho2", ["c3", "r4w"]),
  cloneDec("ho3w", "ho3", ["m2", "ho2w"]),
  cloneDec("ho4w", "ho4", ["ho3w"]),
  note(D("ho5w", "hom", "Living at home vs out", "Homemaking and hospitality", 0, 3, "Cook, mend, garden, host, and do a basic repair", "Low", "Easy to practice at home", [], [{ t: "Calcium and physical activity have the best evidence for building peak bone mass, especially around puberty. Dairy is one practical source.", s: "weaver16" }]), "A home that can feed people and welcome them is a form of strength, whether you live there full time or alongside a job."),

  cloneDec("ci3w", "ci3", ["h2w", "rk3w"]),
  note(D("ci2w", "cit", "Voting and civic knowledge", "Register and vote", 1, 2, "Vote every election, only the big ones, not at all", "Low", "Easy, and it compounds as a habit", [], [{ t: "In 2024, 66.9% of women voted. Turnout was 52.5% among high school graduates and 77.2% among people with a bachelor's degree.", s: "vote" }]), "Learn the ballot before you are old enough to cast it."),
  D("ci6w", "cit", "Selective Service", "Know which civic duties are yours", 1, 1, "Voting and jury service when eligible; Selective Service registration is not required of you", "Low", "Knowing the rule is the whole task", [], [{ t: "Registration with Selective Service is required of nearly all male U.S. citizens and male immigrants ages 18 through 25. It is not required of women.", s: "sss" }]),

  note(D("s1w", "ski", "A craft to master", "Pick a practical craft", 0, 2, "Cooking, sewing, gardening, basic repairs, first aid, and one skill you could be paid for", "Low", "Easy to switch; depth matters more than the first choice", ["c2"]), "Make something real with your hands. Competence is quieter than a performance and more useful."),
  cloneDec("s2w", "s2", ["s1w"]),
  cloneDec("s5w", "s5", ["s2w"]),

  note(D("rk1w", "rsk", "Driving", "Driver's license and driving habits", 0, 1, "Learner license at 15, provisional at 16; phone away, belt on, no extra passengers", "High", "A crash can be irreversible", [], [
    { t: "Drivers 16–19 have a fatal crash rate almost three times that of drivers 20 and older per mile driven.", s: "teenDrive" },
    { t: "Texas provisional license: no more than one non-family passenger under 21, no driving midnight–5 a.m., no phone use at all.", s: "txdps" },
  ]), "The car is where a lot of teen deaths happen. Phone down, belt on, home before the rules say so."),
  note(D("rk2w", "rsk", "Digital footprint", "Online life, photos, and privacy", 0, 2, "What to post, what never to send, who knows your location, privacy settings", "High", "A picture sent is a picture you cannot recall", [], [
    { t: "Across studies, about 14.8% of youth had sent a sext and 27.4% had received one. About 12% had forwarded a sext without consent, and 8.4% had had one forwarded. It becomes more common with age.", s: "madigan18" },
    { t: "Internet sex crimes against minors more often involve an adult who meets and grooms a teenager than a stranger using trickery. Prevention works better when it talks with teens about relationships.", s: "wolak08" },
  ]), "Why this matters: do not send a nude, do not meet an online stranger alone, and tell a parent if someone pressures you. A screenshot outlives the chat."),
  D("rk3w", "rsk", "Legal lines", "Stay on the right side of the law", 0, 2, "Underage drinking, fights, vandalism, drugs, reckless driving", "High", "A record follows you into jobs and service", ["fr1w"], [{ t: "Texas minors convicted of tobacco possession must complete an awareness program or risk license suspension.", s: "txdps" }]),
  cloneDec("rk5w", "rk5", ["rk1w"]),
  note(D("rk6w", "rsk", "Physical risk", "Personal safety and self-defense", 0, 3, "Situational awareness, a self-defense class, a rule for rides and dates, someone who knows where you are", "High", "Most risk is avoided by leaving early", ["rk1w"], [{ t: "Teen dating violence in adolescence was linked, for young women, with later depression, suicidal ideation, heavy drinking, smoking, and intimate-partner violence.", s: "exner13" }]), "Why this matters: notice exits, trust the uneasy feeling, and leave. A class helps. A person who will not let you leave is the emergency."),

  D("l1w", "leg", "Reputation", "Decide what you want to be known for", 0, 0, "Write the eulogy you would want; interview a grandparent", "Low", "Revisited each year", ["ch1w"]),
  cloneDec("l2w", "l2", ["mot1", "m5w"]),
  cloneDec("l3w", "l3", ["ho4w", "c4"]),
  D("l4w", "leg", "Mentoring", "Mentor the next generation", 4, 5, "Coach, teach, sponsor a younger woman, pass on a skill", "Low", "Easy to start", ["fr4w"]),
];

export const WOMEN_CATS: Cat[] = [
  { id: "edu", name: "Education", why: "Sets which doors are open at 18, what they cost, and whether family and school were planned together.", minors: ["High school track", "Grades and tests", "Path after high school", "Field of study", "Paying for it", "A timeline that can hold a family", "Lifelong learning"] },
  { id: "car", name: "Career & Work", why: "How she provides, what she builds, and whether the hours can fit a household.", minors: ["First jobs", "Interests", "Career field", "Work that can fit a family", "Employee or owner", "Retirement timing"], research: [{ note: "Much of the remaining pay gap is tied to jobs that reward long, inflexible hours. Flexibility narrows it, which is a reason to choose a path on purpose.", sourceId: "goldin14" }] },
  { id: "mon", name: "Money & Wealth", why: "Her own budget, savings, and retirement are part of being free to give and to stay.", minors: ["First income", "Budgeting", "Asking for fair pay", "Debt", "Investing", "Insurance", "Giving"], research: [{ note: "Women, including young women, are less likely to answer basic financial questions and more likely to say they do not know. Literacy is tied to retirement planning, and women tend to live longer.", sourceId: "bucher17" }] },
  { id: "hea", name: "Health & Body", why: "Sleep, strength, iron, fuel, and mood decide the energy for everything else.", minors: ["Sleep", "Strength and bone", "Safer sport", "Iron and RED-S", "Eating and puberty", "Alcohol and nicotine", "Mental health"], research: [
    { note: "Depressive symptoms rose after 2010 especially among girls, alongside more time on phones. A sensitive window for girls is about ages 11–13.", sourceId: "twenge18" },
    { note: "About 9.3% of nonpregnant females ages 12–19 were iron deficient in NHANES 2003–2006, and low energy availability can disrupt cycles and bone.", sourceId: "cogswell09" },
  ] },
  { id: "chr", name: "Character & Virtue", why: "Self-control, honesty, and dignity are the root of the other branches.", minors: ["Core virtues", "Self-control", "Integrity", "Modesty and self-respect", "Mentors"] },
  { id: "fai", name: "Faith & Meaning", why: "Gives the why. Owning it, rather than only inheriting it, usually happens from 16 to 22.", minors: ["Daily practice", "Ownership", "A community after home", "Calling"] },
  { id: "rel", name: "Dating, Courtship & Marriage", why: "Who she marries shapes her health, money, faith, and children more than any other single choice.", minors: ["Courtship", "Boundaries", "Choosing a husband", "When to marry", "Building the marriage"], research: [{ note: "Fertility declines from the late 20s and faster after the early 30s. Dating violence in the teen years predicts worse health later. Both are reasons for clear standards.", sourceId: "dunson02" }] },
  { id: "mot", name: "Motherhood & Children", why: "Irreversible and generational. Readiness, including the fertility timeline, is built long before.", minors: ["Whether and when", "Family size", "Unplanned pregnancy", "Presence", "How to raise them"], research: [{ note: "Day-specific pregnancy rates were about twice as high at ages 19–26 as at 35–39. Awareness belongs next to school and work plans.", sourceId: "acog14" }] },
  { id: "fri", name: "Friendship & Sisterhood", why: "Her circle sets her habits at 15 and her health much later.", minors: ["Choosing friends", "Teams and sisterhood", "Repair", "Older women"], research: [{ note: "The average gender gap in indirect aggression is trivial, and male youth are higher on direct aggression. Exclusion still wounds, and relationally aggressive children report more loneliness and depression.", sourceId: "card08" }] },
  { id: "hom", name: "Home & Place", why: "Where she lives, and whether she can run a household, shapes work, church, and cost.", minors: ["At home or out", "Town or city", "Rent or buy", "Homemaking and hospitality"] },
  { id: "cit", name: "Citizenship & Service", why: "Duty to neighbors and country. Some legal steps apply to her, and Selective Service registration does not.", minors: ["Voting", "Military service", "Volunteer service", "Leadership"] },
  { id: "ski", name: "Skills & Craft", why: "Cooking, mending, growing, repairing, and one paid skill make her useful and confident.", minors: ["A craft", "Credentials", "Speaking", "Outdoors", "Income"] },
  { id: "rsk", name: "Risk & Safety", why: "A crash, a record, a photo, or a person who will not let her leave can undo years.", minors: ["Driving", "Online safety", "The law", "Self-defense", "Firearms safety"], research: [{ note: "Sexting is common enough to plan for, and online harm is often grooming rather than stranger trickery. Dating violence predicts later depression and partner violence.", sourceId: "madigan18" }] },
  { id: "leg", name: "Legacy", why: "What outlasts her: name, family, faith, skill, and the younger women she mentors.", minors: ["Reputation", "A will", "Succession", "Mentoring", "Traditions"] },
];

export const WOMEN_GOALS: Record<string, string[]> = {
  edu: [
    "Map a four-year course plan with a counselor; hold a B average or better; read 12 books a year.",
    "Take the PSAT and SAT or ACT, or start a pre-apprenticeship; choose a path by fall of senior year with two backups; apply for 5 or more scholarships; write how that path could fit a family later.",
    "Finish the degree, the journeyman hours, or the enlistment, with as little debt as possible.",
    "Earn the credential the field actually rewards, and check whether the schedule can bend for children.",
    "Add a course or certification every few years, and mentor a younger woman in the work.",
    "Teach what you know, and learn one hard new thing each year.",
  ],
  car: [
    "Earn first paid money and shadow three different jobs, including at least one woman who does the work.",
    "Hold one job 6 months or more, finish one real project, and interview three adults in fields you might want.",
    "Land a first job or apprenticeship and earn a reference who will vouch for you.",
    "Get excellent at one thing, know what you are worth, and ask whether the hours can fit a household.",
    "Lead people or run a side of the work, and protect time at home on purpose.",
    "Hand off something durable, and set a retirement date.",
  ],
  mon: [
    "Open an account with a parent and save half of what you earn.",
    "Build a $1,000 emergency fund, run a monthly budget, and start a custodial Roth IRA if you have earned income.",
    "Carry no credit-card balance, and practice describing your work and asking for fair pay out loud.",
    "Save 3–6 months of costs and invest 15% of income for retirement.",
    "Hold term life and disability insurance once anyone depends on you.",
    "Stay on track for retirement, keep a will current, and give generously.",
  ],
  hea: [
    "Sleep 8–10 hours, move 60 minutes a day, and keep the phone out of the bedroom.",
    "Strength train 3 times a week, eat regular meals with iron and calcium, learn a sport warm-up, and know who you would call on a low day.",
    "Keep training without a coach, cook 10 meals, and do not train on empty. Tell a clinician if periods stop.",
    "Get a yearly checkup, hold a healthy weight without a crash diet, and get help early for anxiety or depression.",
    "Protect sleep and strength through work and children, and check blood pressure.",
    "Train for strength and mobility as if you will need this body for a long time.",
  ],
  chr: [
    "Name your top three virtues, write a personal code, and keep one hard commitment for 90 days.",
    "Find a mentor outside the family, including one older woman, and repair one real mistake.",
    "Keep your word when no one is watching, and dress and post in a way you would show your grandmother.",
    "Be known at work for integrity, and lead something small.",
    "Model character for children in your life, and stay in an accountability friendship.",
    "Become the mentor, and write down what you have learned.",
  ],
  fai: [
    "Ten minutes of daily practice, and serve in your congregation or community.",
    "Read and question, and write what you believe in your own words.",
    "Join a faith community in a new town within the first month.",
    "Look for shared faith in a husband, and give regularly.",
    "Lead your household's prayers and traditions, and serve.",
    "Pass on what you believe to younger women.",
  ],
  rel: [
    "Friendships first. Practice kind, direct conversation. Write your standards before you need them.",
    "Date with a purpose, in the open, with a trusted adult who knows the plan. Learn to leave.",
    "Know the character and faith you want in a husband, and get your own life in order first.",
    "Marry for character, friendship, and a shared life. Do premarital counseling. Agree on money, faith, and children, with the fertility timeline in the conversation.",
    "Weekly time together, fair fights, and the marriage first when children are small.",
    "Renew the marriage and plan the second half of life together.",
  ],
  mot: [
    "Help with younger siblings or cousins, and describe the mother you want to be.",
    "Avoid an unplanned pregnancy. Practice caring for children with a parent's permission.",
    "Get stable before children: finish training and hold a steady job, or a clear plan for how home and work will share the load.",
    "Decide with your husband when and how many, and budget for a child. Know that fertility is already declining by the late 20s.",
    "Be present: family dinners, one-on-one time, and a will with a guardian named.",
    "Launch your children well, and be a grandmother who shows up.",
  ],
  fri: [
    "Keep 2 or 3 friends who make you better, and join one team or group.",
    "Leave a circle that pulls you down. Have one friend you can tell anything, and refuse a rumor once.",
    "Rebuild a circle within six months of a move, and repair one hurt friendship.",
    "Keep a standing monthly time with friends, and be the one who calls.",
    "Stay in a women's group or with a mentor through the busy years.",
    "Mentor a younger woman, and keep your oldest friendships.",
  ],
  hom: [
    "Learn to cook, do laundry, mend a seam, and make one basic repair. Know your family's story.",
    "Plan where you will live after high school and what it costs. Host one simple meal.",
    "Live on your own or pay your way at home, and learn to read a lease.",
    "Choose a town on purpose (work, family, church, cost) and save toward a down payment. Keep a garden or a windowsill of herbs.",
    "Buy when the numbers work, near the community you want for children.",
    "Pay the mortgage down, and plan what happens to the house.",
  ],
  cit: [
    "Learn how local government works, and volunteer 20 hours a year.",
    "Register to vote. Know that Selective Service registration is not required of you. Learn every military option before talking with a recruiter, if you are considering service.",
    "Vote in every election. Consider the Guard, a service academy, or civil service such as search and rescue.",
    "Serve on a team: volunteer fire, a clinic, a church, or a food bank.",
    "Take a leadership role as a coach, a board member, or a ministry lead.",
    "Lead an institution, and sponsor younger volunteers.",
  ],
  ski: [
    "Pick one craft and finish one real thing: a meal for the family, a mended garment, a garden bed, or a small repair.",
    "Earn a credential: CPR and first aid, or another license you qualify for. Cook 10 meals you could serve a guest.",
    "Build a small portfolio of finished work, and give three short talks.",
    "Become the person others ask, and teach the skill to someone younger.",
    "Turn the skill into leadership or a little income.",
    "Master it, and keep teaching it.",
  ],
  rsk: [
    "Learn hunter education if you hunt, lock down privacy settings, and do not send a nude.",
    "Phone off while driving, belt on every ride, and tell someone you trust where a date or a ride will be.",
    "Never drive impaired. Keep a clean record. Take a self-defense class and practice noticing exits.",
    "Carry the right insurance, and leave any relationship that isolates you.",
    "Model safe driving and a careful online life for children.",
    "Guard against fraud, and keep estate papers where your family can find them.",
  ],
  leg: [
    "Write the eulogy you would want, and interview a grandparent.",
    "Pick a cause and do one thing your future children could be proud of.",
    "Build a reputation worth inheriting.",
    "Name what you want to pass on: faith, a home, skills, and standards.",
    "Put a will, guardians, and life insurance in place, and start one family tradition.",
    "Make a succession plan, mentor a younger woman, and give in a way that outlasts you.",
  ],
};

export function sharedWomenDecisions(): Dec[] {
  const wanted = new Set<string>(SHARED_DECISION_IDS);
  return DECS.filter((item) => wanted.has(item.id));
}

export function womenDecisions(): Dec[] {
  return [...sharedWomenDecisions(), ...CUSTOM];
}
