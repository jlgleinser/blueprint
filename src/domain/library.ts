/* Domain data and pure helpers ported from the character-builder prototype. */
export type StatId =
  | "prudence" | "justice" | "fortitude" | "temperance"
  | "faith" | "hope" | "love"
  | "honesty" | "humility" | "diligence"
  | "strength" | "endurance" | "agility" | "health"
  | "craft" | "mind" | "outdoors" | "leadership";
export type Levels = Record<StatId, number>;
export type Mods = Partial<Record<StatId, number>>;
export type Build = "lean" | "athletic" | "heavy";
export type Arche = "balanced" | "builder" | "protector" | "tech" | "rancher" | "family" | "pilot";
export type Pole = "justice" | "mercy" | "ambition" | "contentment" | "boldness" | "caution" | "discipline" | "freedom";
export type Emblem = "hammer" | "laptop" | "compass" | "star" | "flame" | "wings" | "shield" | "book" | "rings" | "gear" | "cross" | "horseshoe";

export interface StatDef { id: StatId; name: string; virtue: boolean; why: string; quest: string }
export const STATS: StatDef[] = [
  { id: "prudence", name: "Prudence", virtue: true, why: "Seeing ahead and choosing well is what keeps big dreams from crashing.", quest: "Before one decision this week, write two options and where each leads. Then pick." },
  { id: "justice", name: "Justice", virtue: true, why: "People follow and trust a man who is fair even when it costs him.", quest: "Settle one argument at home fairly: hear both sides before you decide." },
  { id: "fortitude", name: "Courage", virtue: true, why: "Every good thing you want will get hard at some point. Courage keeps you in it.", quest: "Do the one hard thing you've been dodging, first thing in the morning." },
  { id: "temperance", name: "Self-Control", virtue: true, why: "A man who rules his appetites is free to spend himself on what matters.", quest: "One screen-free evening, and no soda for the rest of the week." },
  { id: "faith", name: "Faith", virtue: true, why: "A foundation that holds when feelings and plans don't.", quest: "Ten minutes of prayer or Scripture every morning this week." },
  { id: "hope", name: "Hope", virtue: true, why: "Hope is the fuel for long, slow goals.", quest: "Write one big goal and its very first step. Take that step by Friday." },
  { id: "love", name: "Love", virtue: true, why: "Wanting the good of others is what makes strength and skill worth having.", quest: "Do one kindness for each sibling that nobody asked for." },
  { id: "honesty", name: "Honesty", virtue: true, why: "Your word is only worth what you've kept.", quest: "Own up to one mistake before anyone asks." },
  { id: "humility", name: "Humility", virtue: true, why: "Humble men keep learning. Proud men stop.", quest: "Ask someone to teach you a skill, and just listen." },
  { id: "diligence", name: "Diligence", virtue: true, why: "Talent starts things. Diligence finishes them.", quest: "Chores done before screens, every day this week." },
  { id: "strength", name: "Strength", virtue: false, why: "Strong men can carry what others can't, literally and otherwise.", quest: "Push-ups, pull-ups, squats: three sets every other day." },
  { id: "endurance", name: "Endurance", virtue: false, why: "Most good things take longer than you expect.", quest: "Run, bike, or swim 20 minutes, three times this week." },
  { id: "agility", name: "Agility", virtue: false, why: "Quick hands and feet keep you safe and ready.", quest: "Five minutes of jump rope a day, or play a fast sport." },
  { id: "health", name: "Health", virtue: false, why: "Good fuel and sleep are the battery everything else runs on.", quest: "Lights out by 10 and water instead of soda all week." },
  { id: "craft", name: "Craftsmanship", virtue: false, why: "Making real things with your hands builds patience and pride.", quest: "Fix one broken thing in the house, barn, or shop." },
  { id: "mind", name: "Mind & Tech", virtue: false, why: "A trained mind turns ideas into things that work.", quest: "Read 20 pages a day, or ship one tiny program." },
  { id: "outdoors", name: "Outdoorsmanship", virtue: false, why: "Knowing the land makes you useful and calm in a pinch.", quest: "Build a safe fire, tie three knots, or learn five local plants." },
  { id: "leadership", name: "Leadership", virtue: false, why: "Leading well means serving the people behind you.", quest: "Plan and run one family outing, start to finish." },
];
export const ALL_IDS: StatId[] = STATS.map((s: StatDef) => s.id);
export const VIRTUE_IDS: StatId[] = STATS.filter((s: StatDef) => s.virtue).map((s: StatDef) => s.id);
export const statOf = (id: StatId): StatDef | undefined => STATS.find((s: StatDef) => s.id === id);
export const nameOf = (id: StatId): string => statOf(id)?.name ?? id;

export const RW: number[] = [3, 2, 1, 0];

export type CTag =
  | "hands" | "tech" | "lead" | "help"
  | "college" | "trade" | "military" | "business" | "community" | "gap" | "familybiz" | "ojt"
  | "field" | "shop" | "office" | "travel"
  | "money" | "mastery" | "impact" | "independence"
  | "bigfam" | "smallfam" | "laterfam" | "freefam";
export const CTAGS: CTag[] = ["hands", "tech", "lead", "help", "college", "trade", "military", "business", "community", "gap", "familybiz", "ojt", "field", "shop", "office", "travel", "money", "mastery", "impact", "independence", "bigfam", "smallfam", "laterfam", "freefam"];
export type Route = "college" | "trade" | "military" | "business" | "ojt";
export interface Opt { text: string; w: Mods; note: string; build?: Partial<Record<Build, number>>; arche?: Partial<Record<Arche, number>>; ten?: Partial<Record<Pole, number>>; grow?: StatId; car?: Partial<Record<CTag, number>> }
export interface Question { id: string; section: number; prompt: string; kind: string; options: Opt[] }

export const SECTIONS = ["Start", "Body", "Heart", "Mind", "Mission", "Future", "Your Man", "Your Year"];
export const S_REVEAL = 6;
export const S_PLAN = 7;

export const QUESTIONS: Question[] = [
  {
    id: "body", section: 1, kind: "Future you", prompt: "At 25, what do you most want your body to be able to do? Rank first to last.",
    options: [
      { text: "Run far and fast, climb anything", w: { endurance: 3, agility: 2 }, build: { lean: 3 }, arche: { pilot: 1 }, note: "You want to go far and move fast. That's built mile by mile." },
      { text: "Play any sport well", w: { strength: 2, agility: 1, endurance: 1 }, build: { athletic: 3 }, arche: { protector: 1 }, note: "An all-around body comes from training everything, not just one thing." },
      { text: "Move heavy things and out-work anyone", w: { strength: 3, endurance: 1 }, build: { heavy: 3 }, arche: { rancher: 1 }, note: "Power comes from heavy work and plenty of food, eaten on purpose." },
      { text: "Stay healthy without thinking about it", w: { health: 2, temperance: 1 }, build: { athletic: 1 }, note: "Steady daily habits beat short bursts of effort." },
    ],
  },
  {
    id: "cost", section: 1, kind: "The cost", prompt: "To be strong at 30, something has to go. Rank what you'd give up: 1 = easiest to give up, 4 = hardest.",
    options: [
      { text: "Video game time", w: { temperance: 2, diligence: 1 }, ten: { discipline: 1 }, note: "Trading screen time for training is how many strong men started." },
      { text: "Sleeping in", w: { diligence: 2, fortitude: 1, endurance: 1 }, ten: { discipline: 1 }, note: "Early mornings are where discipline gets forged." },
      { text: "Junk food and soda", w: { temperance: 2, health: 2 }, build: { athletic: 1 }, note: "What you eat today is what you're made of next year." },
      { text: "Late nights with friends", w: { health: 2, diligence: 1, humility: 1 }, ten: { discipline: 1 }, note: "Friends matter. Giving up some late nights buys energy for everything else." },
    ],
  },
  {
    id: "saturday", section: 1, kind: "Be honest", prompt: "It's Saturday with no plans. Rank what you'd actually end up doing, first to last.",
    options: [
      { text: "Outside biking, building, or exploring", w: { outdoors: 2, endurance: 1, health: 1 }, build: { lean: 1 }, arche: { rancher: 1 }, note: "Moving outside is the easiest training there is." },
      { text: "Gaming or on a screen", w: { mind: 1 }, build: { heavy: 1 }, grow: "temperance", ten: { freedom: 1 }, note: "Screens aren't evil, but they eat whole days. Self-control means choosing the dose." },
      { text: "Working on a project I care about", w: { craft: 2, diligence: 2, mind: 1 }, arche: { builder: 1, tech: 1 }, note: "Choosing to build when nobody's making you is rare. Guard it." },
      { text: "Hanging out with friends or family", w: { love: 2, leadership: 1 }, arche: { family: 1 }, note: "People first is a great instinct. It's the root of love." },
    ],
  },
  {
    id: "cheat", section: 2, kind: "Dilemma", prompt: "Your friend cheated on a test and the teacher asks what you saw. Rank what you'd do, first to last.",
    options: [
      { text: "Tell the teacher the truth", w: { honesty: 3, justice: 2, fortitude: 1 }, ten: { justice: 2 }, note: "Telling the truth when it costs you takes honesty and courage." },
      { text: "Say I didn't see anything", w: { love: 1 }, ten: { mercy: 2 }, grow: "honesty", note: "Loyalty matters. Just know that covering a lie makes you part of it." },
      { text: "Talk to my friend first and push him to confess", w: { prudence: 2, love: 2, leadership: 1, honesty: 1 }, ten: { mercy: 1 }, note: "Giving a friend the chance to make it right takes wisdom and nerve." },
      { text: "Tell the truth, then stand by my friend after", w: { honesty: 2, justice: 1, love: 2, prudence: 1 }, ten: { justice: 1, mercy: 1 }, note: "Truth and loyalty together is the hardest road, and the best one." },
    ],
  },
  {
    id: "values", section: 2, kind: "What matters", prompt: "Rank what matters most to you, first to last.",
    options: [
      { text: "Being respected", w: { justice: 1, fortitude: 1, leadership: 2 }, ten: { ambition: 1 }, arche: { protector: 1 }, note: "Respect is earned by doing right when it isn't popular." },
      { text: "Being liked", w: { love: 2, humility: 1 }, ten: { mercy: 1 }, arche: { family: 1 }, note: "Being liked grows from kindness. Just don't trade the truth for it." },
      { text: "Being free", w: { hope: 2, agility: 1 }, ten: { freedom: 2 }, arche: { pilot: 1 }, note: "Freedom is worth wanting. It's kept by the discipline that earns it." },
      { text: "Being secure", w: { prudence: 2, temperance: 1 }, ten: { caution: 1, contentment: 1 }, arche: { rancher: 1 }, note: "Wanting security makes you a planner, and planners protect the people around them." },
    ],
  },
  {
    id: "bully", section: 2, kind: "Dilemma", prompt: "Bigger kids are picking on a younger kid at school. Rank what you'd do, first to last.",
    options: [
      { text: "Step in right away", w: { fortitude: 3, justice: 2 }, ten: { boldness: 2 }, arche: { protector: 2 }, note: "Standing between the weak and the strong is what protectors are made of." },
      { text: "Go get an adult", w: { prudence: 2, justice: 1 }, ten: { caution: 2 }, note: "Getting the right help fast is wise. Courage doesn't always mean fists." },
      { text: "Befriend the kid afterward", w: { love: 3, humility: 1 }, ten: { mercy: 1 }, arche: { family: 1 }, note: "Being the one who sits with him later can change his whole year." },
      { text: "Stay out of it", w: { prudence: 1 }, ten: { caution: 1 }, grow: "fortitude", note: "Staying safe is natural. Courage is a muscle, and it starts small." },
    ],
  },
  {
    id: "hard", section: 2, kind: "Be honest", prompt: "When things get really hard, what do you usually do? Rank from most to least like you.",
    options: [
      { text: "Push through, even if it's ugly", w: { fortitude: 2, endurance: 1, diligence: 2 }, ten: { discipline: 1 }, note: "Grit like that is rare. Pair it with wisdom so you push on the right things." },
      { text: "Find a smarter way around it", w: { prudence: 2, mind: 2 }, arche: { tech: 1 }, note: "Clever beats stubborn, as long as you still finish." },
      { text: "Ask for help", w: { humility: 3, love: 1 }, note: "Asking for help takes more strength than most people think." },
      { text: "Quit and try something else", w: { hope: 1 }, ten: { freedom: 1 }, grow: "diligence", note: "Honest. Finishing is learned one small hard thing at a time." },
    ],
  },
  {
    id: "forgive", section: 2, kind: "Dilemma", prompt: "Someone wrongs you badly, then says sorry. Rank what you'd do, first to last.",
    options: [
      { text: "Forgive him and move on", w: { love: 2, faith: 1, humility: 1 }, ten: { mercy: 2 }, note: "Forgiving fast frees you more than it frees him." },
      { text: "Forgive, but he has to earn back my trust", w: { justice: 2, prudence: 2 }, ten: { justice: 1, mercy: 1 }, note: "Forgiveness is free. Trust is earned. That's wisdom." },
      { text: "Tell him straight how much it hurt", w: { honesty: 2, fortitude: 1, love: 1 }, ten: { justice: 1 }, note: "Saying the hard thing plainly is how friendships get repaired." },
      { text: "Make sure he faces consequences", w: { justice: 3, fortitude: 1 }, ten: { justice: 2 }, note: "A sense of justice is a gift. Aim it at fixing things, not at revenge." },
    ],
  },
  {
    id: "shop", section: 3, kind: "Your gift", prompt: "A free afternoon in a shop full of tools and tech. Rank what you'd do, first to last.",
    options: [
      { text: "Build something solid from wood or metal", w: { craft: 3, diligence: 1 }, arche: { builder: 2 }, note: "Hands that can build are always needed." },
      { text: "Code a game or program a drone", w: { mind: 3 }, arche: { tech: 2, pilot: 1 }, note: "Making machines do what you imagine is a modern superpower." },
      { text: "Take an engine apart to see how it works", w: { mind: 2, craft: 1 }, arche: { pilot: 1, tech: 1 }, note: "Curiosity about how things work is where engineers come from." },
      { text: "Go outside and build a shelter", w: { outdoors: 3, craft: 1 }, arche: { rancher: 2 }, note: "Making a home from what the land gives you is an old, real skill." },
    ],
  },
  {
    id: "lead", section: 3, kind: "Two good things", prompt: "On a big build, which role would you want? Rank first to last.",
    options: [
      { text: "Build it with my own hands", w: { craft: 2, diligence: 1, humility: 1 }, arche: { builder: 1 }, note: "Mastering a craft takes years of quiet work. That's a noble path." },
      { text: "Lead the team", w: { leadership: 3, prudence: 1 }, ten: { ambition: 1 }, arche: { builder: 1 }, note: "Leading means carrying the blame and passing on the credit." },
      { text: "Design the plan", w: { mind: 2, prudence: 2 }, arche: { tech: 1 }, note: "Good plans save everyone's time. Invent, then hand it off well." },
      { text: "Teach others how to do it", w: { humility: 2, love: 1, leadership: 1, honesty: 1 }, arche: { family: 1 }, note: "Teaching is leadership in its kindest form." },
    ],
  },
  {
    id: "learn", section: 3, kind: "Be honest", prompt: "When you don't understand something, what do you do? Rank from most to least like you.",
    options: [
      { text: "Dig in until I get it", w: { mind: 2, diligence: 2 }, arche: { tech: 1 }, note: "Stubborn curiosity is how real experts are made." },
      { text: "Ask someone who knows", w: { humility: 2, mind: 1 }, note: "Learning from others is the fastest shortcut there is." },
      { text: "Try things until something works", w: { craft: 1, fortitude: 1 }, ten: { boldness: 1 }, note: "Hands-on trial and error builds real skill. Add patience and it's powerful." },
      { text: "Set it aside and come back later", w: { prudence: 1, temperance: 1 }, grow: "diligence", note: "Stepping away can help. Just make sure you do come back." },
    ],
  },
  {
    id: "legacy", section: 4, kind: "Future you", prompt: "At 35, what do you want people to say when you leave a room? Rank first to last.",
    options: [
      { text: "He'd do anything for his family", w: { love: 3, faith: 1, temperance: 1 }, arche: { family: 3 }, note: "A man who puts his family first is building the most important thing there is." },
      { text: "He built something great", w: { diligence: 2, leadership: 1, hope: 1 }, arche: { builder: 3 }, ten: { ambition: 1 }, note: "Builders need vision and the grit to finish." },
      { text: "He's the one you call in an emergency", w: { fortitude: 2, prudence: 1, endurance: 1 }, arche: { protector: 3 }, car: { help: 0.5 }, note: "Staying calm when others panic is trained long before the emergency." },
      { text: "He's free and has seen the world", w: { hope: 2, outdoors: 1, agility: 1 }, arche: { pilot: 3 }, ten: { freedom: 2 }, note: "Adventure is great. The best adventurers also come home to someone." },
    ],
  },
  {
    id: "life", section: 4, kind: "What pulls you", prompt: "Which lives pull at you? Rank first to last.",
    options: [
      { text: "Flying planes or drones", w: { mind: 1, agility: 1, prudence: 1 }, arche: { pilot: 2 }, car: { travel: 0.5, tech: 0.5 }, note: "Pilots are calm, careful, and quick." },
      { text: "Running a ranch", w: { outdoors: 2, endurance: 1 }, arche: { rancher: 2 }, ten: { contentment: 1 }, car: { field: 0.5, familybiz: 0.5 }, note: "Ranching is early mornings and a long view." },
      { text: "Inventing new technology", w: { mind: 2, craft: 1 }, arche: { tech: 2 }, car: { tech: 0.5 }, note: "Inventors fail a hundred times to get one breakthrough." },
      { text: "Starting a company", w: { leadership: 2, hope: 1 }, arche: { builder: 2 }, ten: { ambition: 1 }, car: { business: 0.5, independence: 0.5 }, note: "Founders take risks other people won't." },
    ],
  },
  {
    id: "money", section: 4, kind: "Two good things", prompt: "What do you most want from your work? Rank first to last.",
    options: [
      { text: "Big money and a big title", w: { leadership: 1, diligence: 2 }, ten: { ambition: 2 }, arche: { builder: 1 }, car: { money: 0.5 }, note: "Big goals are good. Decide now what you won't sacrifice for them." },
      { text: "Lots of time with the people I love", w: { love: 2, temperance: 1 }, ten: { contentment: 2 }, arche: { family: 1 }, note: "Knowing when 'enough' is enough makes a man free." },
      { text: "Freedom to go anywhere and try anything", w: { hope: 2, outdoors: 1 }, ten: { freedom: 1, boldness: 1 }, arche: { pilot: 1 }, car: { travel: 0.5, independence: 0.5 }, note: "A free life takes skill and savings. Build both." },
      { text: "Doing work that really matters, even if it pays little", w: { justice: 1, fortitude: 1, love: 1, faith: 1 }, arche: { protector: 1 }, car: { impact: 0.5 }, note: "Meaningful work carries men through hard seasons." },
    ],
  },
  {
    id: "strength", section: 4, kind: "Go deeper", prompt: "When you're scared, where does your strength come from? Rank first to last.",
    options: [
      { text: "God", w: { faith: 3, hope: 1 }, note: "Faith gives a man ground to stand on when everything shakes." },
      { text: "My family", w: { love: 2, faith: 1 }, note: "Knowing who's behind you makes you brave." },
      { text: "Myself", w: { fortitude: 2, hope: 1 }, note: "Self-reliance is strong. Even strong men need others sometimes." },
      { text: "I'm still figuring that out", w: { humility: 1, hope: 1 }, note: "That's a great question to keep asking." },
    ],
  },
  {
    id: "work", section: 5, kind: "Your work", prompt: "What kind of work gives you energy? Rank first to last.",
    options: [
      { text: "Building and fixing real things with my hands", w: { craft: 2, diligence: 1 }, arche: { builder: 1 }, car: { hands: 1 }, note: "Skilled hands are in short supply. That makes them valuable." },
      { text: "Solving problems with tech or science", w: { mind: 2, prudence: 1 }, arche: { tech: 1 }, car: { tech: 1 }, note: "Problem-solvers turn 'it can't be done' into 'done.'" },
      { text: "Leading a team, selling, making deals", w: { leadership: 2, hope: 1 }, arche: { builder: 1 }, car: { lead: 1 }, note: "People who can lead and sell can build almost anything." },
      { text: "Helping or protecting people", w: { love: 2, fortitude: 1 }, arche: { protector: 1 }, car: { help: 1 }, note: "Serving others is work that never runs out of meaning." },
    ],
  },
  {
    id: "path", section: 5, kind: "After high school", prompt: "After high school, which path pulls you most? Rank first to last.",
    options: [
      { text: "A 4-year college degree", w: { mind: 1, diligence: 1 }, car: { college: 1 }, note: "College rewards steady study habits. They start in middle school." },
      { text: "Trade school or an apprenticeship", w: { craft: 2, humility: 1 }, arche: { builder: 1 }, car: { trade: 1 }, note: "Skilled trades pay you to learn and are always needed." },
      { text: "The military or a service academy", w: { fortitude: 1, justice: 1, leadership: 1 }, arche: { protector: 1 }, ten: { discipline: 1 }, car: { military: 1 }, note: "Serving your country builds discipline, leadership, and brotherhood." },
      { text: "Start a business right away", w: { leadership: 1, hope: 1 }, ten: { boldness: 1, ambition: 1 }, car: { business: 1 }, note: "Founders learn fastest, and they also make the most mistakes. That's how it works." },
    ],
  },
  {
    id: "path2", section: 5, kind: "Other roads", prompt: "Which of these would you seriously consider? Rank first to last.",
    options: [
      { text: "Community college first, then decide", w: { prudence: 2 }, ten: { caution: 1 }, car: { community: 1 }, note: "Taking time to choose well and saving money is smart, not slow." },
      { text: "A gap or mission year serving somewhere", w: { faith: 1, love: 1, hope: 1 }, car: { gap: 1 }, note: "A year spent serving others can set your direction for life." },
      { text: "Working on the ranch or in a family business", w: { diligence: 1, humility: 1, outdoors: 1 }, arche: { rancher: 1, family: 1 }, car: { familybiz: 1 }, note: "Carrying on what your family built takes humility and grit." },
      { text: "Getting a job right away and learning by doing", w: { diligence: 1, fortitude: 1 }, ten: { freedom: 1 }, car: { ojt: 1 }, note: "Plenty of great careers start at the bottom with a good boss." },
    ],
  },
  {
    id: "place", section: 5, kind: "Where you'd work", prompt: "Where would you want to work most days? Rank first to last.",
    options: [
      { text: "Outdoors, out in the field", w: { outdoors: 2, endurance: 1 }, arche: { rancher: 1 }, build: { lean: 1 }, car: { field: 1 }, note: "Outdoor work keeps you strong and clear-headed." },
      { text: "In a workshop or on a shop floor", w: { craft: 2, strength: 1 }, arche: { builder: 1 }, build: { heavy: 1 }, car: { shop: 1 }, note: "A good shop is a place where skill shows." },
      { text: "In an office or a lab", w: { mind: 2, prudence: 1 }, arche: { tech: 1 }, car: { office: 1 }, note: "Office work is brain work. Guard your body with daily exercise." },
      { text: "On the move: new places every week", w: { hope: 1, agility: 1 }, arche: { pilot: 1 }, ten: { freedom: 1 }, car: { travel: 1 }, note: "Travel is exciting. Work out now how you'd stay close to the people you love." },
    ],
  },
  {
    id: "reward", section: 5, kind: "The payoff", prompt: "Picture yourself at 30 and good at your job. Which reward would make it worth it? Rank first to last.",
    options: [
      { text: "A strong income to provide well", w: { diligence: 1, prudence: 1 }, ten: { ambition: 1 }, car: { money: 1 }, note: "Providing well is honorable. Decide early what you'd never trade for money." },
      { text: "Mastery: being the best at my craft", w: { diligence: 2, humility: 1 }, car: { mastery: 1 }, note: "Mastery takes about 10 years of practice. Start the clock now." },
      { text: "Impact: making a real difference for people", w: { love: 1, justice: 1 }, car: { impact: 1 }, note: "Impact usually comes quietly, one person at a time." },
      { text: "Independence: being my own boss", w: { hope: 1, fortitude: 1 }, ten: { freedom: 1 }, car: { independence: 1 }, note: "Being your own boss means being your own discipline too." },
    ],
  },
  {
    id: "family", section: 5, kind: "Someday", prompt: "Looking way ahead (no pressure, this can change): what family life do you picture? Rank first to last.",
    options: [
      { text: "A big family, 4 or more kids", w: { love: 2, diligence: 1 }, arche: { family: 2 }, car: { bigfam: 1 }, note: "A big family is a big mission. It takes patience, work, and a home-friendly career." },
      { text: "A small family, 1 to 3 kids", w: { love: 1, temperance: 1 }, arche: { family: 1 }, car: { smallfam: 1 }, note: "A close family needs a dad who's around. Your career choice affects that." },
      { text: "Married, with kids maybe later", w: { prudence: 1, hope: 1 }, car: { laterfam: 1 }, note: "Getting ready first is wise. The habits you build now still count." },
      { text: "Single and free for now, or not sure yet", w: { hope: 1, humility: 1 }, ten: { freedom: 1 }, car: { freefam: 1 }, note: "Not sure is a fine answer at 13. Keep asking the question." },
    ],
  },
];
export const N = QUESTIONS.length;

export interface TensionDef { a: Pole; b: Pole; label: string; balance: string }
export const TENSIONS: TensionDef[] = [
  { a: "justice", b: "mercy", label: "Justice vs Mercy", balance: "Be fair, and give second chances. Hold the line, then offer a hand." },
  { a: "ambition", b: "contentment", label: "Ambition vs Contentment", balance: "Chase big things, but decide now what's enough and what you'll never trade." },
  { a: "boldness", b: "caution", label: "Boldness vs Caution", balance: "Think fast, then act. The best men are brave and careful at the same time." },
  { a: "discipline", b: "freedom", label: "Discipline vs Freedom", balance: "Discipline now buys real freedom later. Keep room for adventure inside the plan." },
];

export type Ranks = Record<string, number[]>;
export interface Tally {
  scores: Levels; first: Levels; last: Levels;
  build: Record<Build, number>; arche: Record<Arche, number>; ten: Record<Pole, number>; grow: Mods; answered: number; car: Record<CTag, number>;
}
export function zeroLevels(): Levels {
  const o = {} as Levels;
  ALL_IDS.forEach((id: StatId) => { o[id] = 0; });
  return o;
}
export function topStat(w: Mods): StatId | undefined {
  const ks = (Object.keys(w) as StatId[]).sort((a: StatId, b: StatId) => (w[b] ?? 0) - (w[a] ?? 0));
  return ks[0];
}
export function tally(ans: Ranks): Tally {
  const scores = zeroLevels();
  const first = zeroLevels();
  const last = zeroLevels();
  const build: Record<Build, number> = { lean: 0, athletic: 0, heavy: 0 };
  const arche: Record<Arche, number> = { balanced: 0, builder: 0, protector: 0, tech: 0, rancher: 0, family: 0, pilot: 0 };
  const ten: Record<Pole, number> = { justice: 0, mercy: 0, ambition: 0, contentment: 0, boldness: 0, caution: 0, discipline: 0, freedom: 0 };
  const grow: Mods = {};
  const car = {} as Record<CTag, number>;
  CTAGS.forEach((k: CTag) => { car[k] = 0; });
  let answered = 0;
  QUESTIONS.forEach((q: Question) => {
    const order = ans[q.id] ?? [];
    const done = order.length === q.options.length;
    if (done) answered += 1;
    order.forEach((oi: number, r: number) => {
      const o = q.options[oi];
      const m = RW[r] ?? 0;
      if (!o) return;
      (Object.keys(o.w) as StatId[]).forEach((k: StatId) => { scores[k] += (o.w[k] ?? 0) * m; });
      if (o.build) (Object.keys(o.build) as Build[]).forEach((k: Build) => { build[k] += (o.build?.[k] ?? 0) * m; });
      if (o.arche) (Object.keys(o.arche) as Arche[]).forEach((k: Arche) => { arche[k] += (o.arche?.[k] ?? 0) * m; });
      if (o.ten) (Object.keys(o.ten) as Pole[]).forEach((k: Pole) => { ten[k] += (o.ten?.[k] ?? 0) * m; });
      if (o.car) (Object.keys(o.car) as CTag[]).forEach((k: CTag) => { car[k] += (o.car?.[k] ?? 0) * m; });
    });
    const f = order.length > 0 ? q.options[order[0] as number] : undefined;
    if (f) {
      (Object.keys(f.w) as StatId[]).forEach((k: StatId) => { first[k] += f.w[k] ?? 0; });
      if (f.grow) grow[f.grow] = (grow[f.grow] ?? 0) + 1;
    }
    const l = done ? q.options[order[order.length - 1] as number] : undefined;
    if (l) {
      (Object.keys(l.w) as StatId[]).forEach((k: StatId) => { last[k] += l.w[k] ?? 0; });
      const ts = topStat(l.w);
      if (ts) grow[ts] = (grow[ts] ?? 0) + 1;
    }
  });
  return { scores, first, last, build, arche, ten, grow, answered, car };
}
export function toLevels(s: Levels): Levels {
  const max = Math.max(1, ...ALL_IDS.map((id: StatId) => s[id]));
  const o = {} as Levels;
  ALL_IDS.forEach((id: StatId) => { o[id] = 1 + (4 * s[id]) / max; });
  return o;
}
export function buildOf(b: Record<Build, number>): Build {
  if (b.lean > b.athletic && b.lean >= b.heavy) return "lean";
  if (b.heavy > b.athletic && b.heavy > b.lean) return "heavy";
  return "athletic";
}
export function archeOf(a: Record<Arche, number>): Arche {
  const keys: Arche[] = ["family", "builder", "protector", "tech", "rancher", "pilot"];
  let best: Arche = "balanced";
  let bv = 3;
  keys.forEach((k: Arche) => { if (a[k] > bv) { best = k; bv = a[k]; } });
  return best;
}

export const avg = (e: Levels, ids: StatId[]): number => ids.reduce((x: number, id: StatId) => x + e[id], 0) / ids.length;
export const AXES: { label: string; ids: StatId[] }[] = [
  { label: "Wisdom", ids: ["prudence", "mind"] },
  { label: "Justice", ids: ["justice", "honesty"] },
  { label: "Courage", ids: ["fortitude"] },
  { label: "Self-control", ids: ["temperance", "diligence"] },
  { label: "Heart", ids: ["love", "faith", "hope", "humility"] },
  { label: "Body", ids: ["strength", "endurance", "agility", "health"] },
  { label: "Skills", ids: ["craft", "outdoors", "leadership"] },
];
export const CLASSES: { ids: StatId[]; noun: string; adj: string }[] = [
  { ids: ["fortitude", "strength", "endurance", "justice"], noun: "Guardian", adj: "Iron-Willed" },
  { ids: ["prudence", "mind", "humility"], noun: "Sage", adj: "Clear-Eyed" },
  { ids: ["craft", "mind", "diligence"], noun: "Maker", adj: "Inventive" },
  { ids: ["love", "faith", "hope"], noun: "Shepherd", adj: "Big-Hearted" },
  { ids: ["outdoors", "temperance", "diligence", "endurance"], noun: "Ranger", adj: "Steady" },
  { ids: ["leadership", "honesty", "hope", "fortitude"], noun: "Captain", adj: "Bold" },
];
export function classOf(e: Levels): string {
  const scored = CLASSES.map((c) => ({ c, s: avg(e, c.ids) })).sort((a, b) => b.s - a.s);
  const top = scored[0];
  const second = scored[1];
  const last = scored[scored.length - 1];
  if (!top || !second || !last) return "Young Squire";
  if (top.s - last.s < 0.4) return "Renaissance Man";
  return `${second.c.adj} ${top.c.noun}`;
}

// Static artwork. Frames f00–f11 live in /frames; archetype renders live in /art.
export const ART_SRC: Record<string, string> = {
  "stage0-vitruvian.jpg": "/art/stage0-vitruvian.jpg",
  "stage1-sketch.jpg": "/art/stage1-sketch.jpg",
  "stage2-color.jpg": "/art/stage2-color.jpg",
  "balanced-athletic.jpg": "/art/balanced-athletic.jpg",
  "builder-athletic.jpg": "/art/builder-athletic.jpg",
  "protector-athletic.jpg": "/art/protector-athletic.jpg",
  "tech-athletic.jpg": "/art/tech-athletic.jpg",
  "rancher-athletic.jpg": "/art/rancher-athletic.jpg",
  "family-athletic.jpg": "/art/family-athletic.jpg",
  "pilot-athletic.jpg": "/art/pilot-athletic.jpg",
  "balanced-lean.jpg": "/art/balanced-lean.jpg",
  "balanced-heavy.jpg": "/art/balanced-heavy.jpg",
  "tech-lean.jpg": "/art/tech-lean.jpg",
  "tech-heavy.jpg": "/art/tech-heavy.jpg",
  "rancher-lean.jpg": "/art/rancher-lean.jpg",
  "rancher-heavy.jpg": "/art/rancher-heavy.jpg",
};
export const ART_FILES: string[] = Object.keys(ART_SRC);
export const ARCHE_LABEL: Record<Arche, string> = {
  balanced: "All-Rounder", builder: "Builder", protector: "Rescuer", tech: "Inventor", rancher: "Rancher", family: "Family Man", pilot: "Pilot",
};
export const ARCHE_EMBLEM: Record<Arche, Emblem | null> = { balanced: null, builder: "gear", protector: "shield", tech: "book", rancher: "horseshoe", family: "rings", pilot: "wings" };
export const ARCHE_NEEDS: Record<Arche, StatId[]> = {
  balanced: VIRTUE_IDS,
  builder: ["diligence", "prudence", "honesty", "humility"],
  protector: ["fortitude", "justice", "temperance", "prudence"],
  tech: ["diligence", "humility", "prudence", "honesty"],
  rancher: ["diligence", "temperance", "fortitude", "hope"],
  family: ["love", "temperance", "honesty", "faith"],
  pilot: ["prudence", "temperance", "fortitude", "humility"],
};
export const ARCHE_SKILL: Record<Arche, StatId> = { balanced: "craft", builder: "craft", protector: "outdoors", tech: "mind", rancher: "outdoors", family: "leadership", pilot: "mind" };
// Twelve individual sketch-to-render frames, then the final archetype render.
export const PROG_FRAMES = 12;
export const LAST_FRAME = PROG_FRAMES;
export const FRAME_LABEL: string[] = ["Blueprint", "Blueprint", "First stance", "Sketch lines", "Rough sketch", "Sketch", "Shading", "First color", "Taking shape", "Color spreading", "Painted", "Lighting", "Rendered"];
export const HAS_BODY_ART: Arche[] = ["balanced", "tech", "rancher"];
export const FINAL_FILES: string[] = ART_FILES.filter((f: string) => !f.startsWith("stage"));
export function finalArt(arche: Arche, build: Build): string {
  return `${arche}-${HAS_BODY_ART.includes(arche) ? build : "athletic"}.jpg`;
}
export const ARCHES: Arche[] = ["balanced", "builder", "protector", "tech", "rancher", "family", "pilot"];
export const ARCHE_TINT: Record<Arche, string> = { balanced: "#8f9aa6", builder: "#d98b2b", protector: "#c4503a", tech: "#3b8ad9", rancher: "#b8742f", family: "#e3b04a", pilot: "#4fa3e3" };
export const EMBLEM_ORDER: Emblem[] = ["hammer", "laptop", "compass", "star", "flame", "gear", "shield", "book", "horseshoe", "rings", "wings", "cross"];
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export function frameSrc(index: number): string {
  return `/frames/f${String(index).padStart(2, "0")}.jpg`;
}

export function listJoin(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

export interface Career { id: string; name: string; blurb: string; routes: Route[]; route: string; stats: StatId[]; arche: Arche[]; tags: Partial<Record<CTag, number>>; home: number }
export const ROUTE_LABEL: Record<Route, string> = { college: "College", trade: "Trade school / certification", military: "Military", business: "Business / family operation", ojt: "On-the-job training" };
export const CAREERS: Career[] = [
  { id: "mecheng", name: "Mechanical or aerospace engineer", blurb: "Designs machines, vehicles, and aircraft.", routes: ["college", "military"], route: "4-year engineering degree", stats: ["mind", "craft", "diligence"], arche: ["tech", "builder", "pilot"], tags: { tech: 2, hands: 1, office: 1, shop: 0.5, mastery: 1 }, home: 0.5 },
  { id: "civeng", name: "Civil engineer", blurb: "Plans roads, bridges, water, and buildings.", routes: ["college"], route: "4-year engineering degree", stats: ["mind", "prudence", "craft"], arche: ["builder", "tech"], tags: { tech: 1, field: 1, office: 1, impact: 1 }, home: 0.7 },
  { id: "software", name: "Software developer", blurb: "Builds apps, websites, and systems.", routes: ["college", "ojt"], route: "Computer science degree, or a portfolio and bootcamp", stats: ["mind", "diligence", "humility"], arche: ["tech"], tags: { tech: 2, office: 1.5, independence: 1, money: 1 }, home: 0.8 },
  { id: "gamedev", name: "Game developer", blurb: "Designs and codes video games.", routes: ["college", "ojt"], route: "CS or game design degree, or a portfolio", stats: ["mind", "craft", "hope"], arche: ["tech"], tags: { tech: 2, office: 1, mastery: 1, independence: 1 }, home: 0.6 },
  { id: "cyber", name: "Cybersecurity specialist", blurb: "Defends networks from hackers.", routes: ["college", "military"], route: "Degree or military cyber training, plus certifications", stats: ["mind", "prudence", "honesty"], arche: ["tech", "protector"], tags: { tech: 2, help: 1, office: 1, money: 1 }, home: 0.7 },
  { id: "robotics", name: "Robotics and automation technician", blurb: "Installs and fixes robots and automated lines.", routes: ["trade", "college"], route: "2-year technical degree", stats: ["craft", "mind", "diligence"], arche: ["tech", "builder"], tags: { tech: 1.5, hands: 1.5, shop: 1.5, mastery: 1 }, home: 0.7 },
  { id: "pilot", name: "Airline or commercial pilot", blurb: "Flies passengers or cargo.", routes: ["college", "military", "trade"], route: "Flight school and ratings (a degree helps)", stats: ["mind", "agility", "prudence"], arche: ["pilot"], tags: { travel: 2, mastery: 1, money: 1, tech: 0.5 }, home: -1 },
  { id: "drone", name: "Drone (UAS) operator", blurb: "Flies drones for mapping, inspection, ag, and film.", routes: ["trade", "ojt", "military"], route: "FAA Part 107 license and training", stats: ["mind", "agility", "outdoors"], arche: ["pilot", "tech"], tags: { tech: 1, field: 1, travel: 1, hands: 0.5, independence: 1 }, home: 0.2 },
  { id: "amp", name: "Aircraft mechanic (A&P)", blurb: "Keeps airplanes safe to fly.", routes: ["trade", "military"], route: "FAA A&P school (about 2 years)", stats: ["craft", "mind", "prudence"], arche: ["pilot", "builder"], tags: { hands: 2, shop: 2, mastery: 1, tech: 0.5 }, home: 0.6 },
  { id: "officer", name: "Military officer", blurb: "Leads soldiers, sailors, airmen, or Marines.", routes: ["military", "college"], route: "Service academy or ROTC, then a commission", stats: ["leadership", "fortitude", "justice"], arche: ["protector", "pilot"], tags: { lead: 1.5, impact: 1, travel: 1, help: 1 }, home: -0.8 },
  { id: "enlisted", name: "Military technical specialist", blurb: "Enlisted aviation, mechanics, or electronics.", routes: ["military"], route: "Enlist and train in a technical specialty", stats: ["fortitude", "craft", "diligence"], arche: ["protector", "pilot"], tags: { hands: 1, tech: 1, travel: 1, help: 0.5 }, home: -0.6 },
  { id: "electrician", name: "Electrician", blurb: "Wires homes, businesses, and job sites.", routes: ["trade"], route: "4-5 year paid apprenticeship", stats: ["craft", "mind", "diligence"], arche: ["builder"], tags: { hands: 2, shop: 0.5, field: 1, money: 1, mastery: 1 }, home: 0.8 },
  { id: "welder", name: "Welder or fabricator", blurb: "Joins and shapes metal for anything from trailers to pipelines.", routes: ["trade"], route: "Welding school and certifications", stats: ["craft", "strength", "diligence"], arche: ["builder", "rancher"], tags: { hands: 2, shop: 2, mastery: 1, independence: 0.5 }, home: 0.5 },
  { id: "lineman", name: "Power lineman", blurb: "Builds and repairs power lines, often after storms.", routes: ["trade"], route: "Lineman school and apprenticeship", stats: ["strength", "fortitude", "endurance"], arche: ["protector", "builder"], tags: { hands: 1, field: 2, money: 2, help: 0.5 }, home: -0.5 },
  { id: "hvac", name: "HVAC technician", blurb: "Keeps homes and buildings heated and cooled.", routes: ["trade"], route: "Trade school or apprenticeship", stats: ["craft", "mind", "honesty"], arche: ["builder"], tags: { hands: 2, help: 1, independence: 1, money: 0.5 }, home: 0.9 },
  { id: "diesel", name: "Diesel and heavy-equipment mechanic", blurb: "Fixes trucks, tractors, and dozers.", routes: ["trade", "ojt"], route: "Diesel tech program or on-the-job", stats: ["craft", "strength", "mind"], arche: ["builder", "rancher"], tags: { hands: 2, shop: 2, mastery: 1 }, home: 0.8 },
  { id: "contractor", name: "General contractor / home builder", blurb: "Runs crews that build homes and buildings.", routes: ["trade", "business", "ojt"], route: "Trade experience, then a contractor's license", stats: ["craft", "leadership", "diligence"], arche: ["builder"], tags: { hands: 1.5, lead: 1, field: 1, independence: 1, money: 0.5 }, home: 0.6 },
  { id: "architect", name: "Architect", blurb: "Designs buildings people live and work in.", routes: ["college"], route: "5-year architecture degree and license", stats: ["craft", "mind", "prudence"], arche: ["builder", "tech"], tags: { office: 1, mastery: 1.5, tech: 1, hands: 0.5 }, home: 0.6 },
  { id: "rancher", name: "Rancher / ag business owner", blurb: "Runs cattle, land, and an ag operation.", routes: ["business", "ojt", "college"], route: "Work the family operation, plus an ag degree or on-the-job", stats: ["outdoors", "diligence", "endurance"], arche: ["rancher", "family"], tags: { field: 2, independence: 1.5, hands: 1, familybiz: 1.5 }, home: 1 },
  { id: "landmgr", name: "Land or wildlife manager", blurb: "Cares for ranches, parks, and wildlife.", routes: ["college"], route: "Wildlife or range science degree", stats: ["outdoors", "prudence", "temperance"], arche: ["rancher"], tags: { field: 2, impact: 1, mastery: 0.5 }, home: 0.6 },
  { id: "vet", name: "Large-animal veterinarian", blurb: "Treats cattle, horses, and livestock.", routes: ["college"], route: "College and 4 years of vet school", stats: ["mind", "love", "outdoors"], arche: ["rancher", "protector"], tags: { help: 1.5, field: 1, mastery: 1 }, home: 0.1 },
  { id: "entrepreneur", name: "Entrepreneur / business owner", blurb: "Starts and grows a company.", routes: ["business", "college"], route: "Start small now; a business degree is optional", stats: ["leadership", "hope", "diligence"], arche: ["builder"], tags: { lead: 2, independence: 2, money: 1 }, home: 0 },
  { id: "realestate", name: "Real estate developer or investor", blurb: "Buys, builds, and manages property.", routes: ["business", "ojt"], route: "License and on-the-job; a finance degree helps", stats: ["leadership", "prudence", "hope"], arche: ["builder"], tags: { lead: 1, money: 2, independence: 1.5, field: 0.5 }, home: 0.4 },
  { id: "sales", name: "Sales or finance professional", blurb: "Sells products or manages money and deals.", routes: ["college", "ojt"], route: "Business or finance degree", stats: ["leadership", "hope", "prudence"], arche: ["builder"], tags: { lead: 2, money: 2, office: 1, travel: 0.5 }, home: 0.3 },
  { id: "attorney", name: "Attorney", blurb: "Argues cases and protects people's rights.", routes: ["college"], route: "College plus 3 years of law school", stats: ["justice", "prudence", "mind"], arche: ["protector", "builder"], tags: { lead: 1, office: 2, money: 1.5, impact: 0.5 }, home: 0.2 },
  { id: "physician", name: "Physician or physician assistant", blurb: "Diagnoses and treats patients.", routes: ["college"], route: "College plus medical or PA school", stats: ["mind", "love", "diligence"], arche: ["protector", "family"], tags: { help: 2, impact: 1, money: 1, office: 0.5 }, home: 0 },
  { id: "nurse", name: "Nurse or paramedic", blurb: "Cares for patients in hospitals or on the ambulance.", routes: ["college", "trade"], route: "Nursing degree, or EMT and paramedic certification", stats: ["love", "fortitude", "endurance"], arche: ["protector"], tags: { help: 2, impact: 1.5, field: 0.5 }, home: 0.2 },
  { id: "firefighter", name: "Firefighter", blurb: "Fights fires and answers emergencies.", routes: ["trade"], route: "Fire academy plus EMT certification", stats: ["fortitude", "strength", "love"], arche: ["protector"], tags: { help: 2, impact: 1, field: 1, hands: 0.5 }, home: 0.3 },
  { id: "police", name: "Law enforcement officer", blurb: "Keeps communities safe.", routes: ["trade", "military", "college"], route: "Police academy (a degree or military service helps)", stats: ["justice", "fortitude", "prudence"], arche: ["protector"], tags: { help: 1.5, impact: 1, field: 1 }, home: 0.2 },
  { id: "sar", name: "Search and rescue / emergency manager", blurb: "Plans and leads rescues and disaster response.", routes: ["college", "ojt", "military"], route: "Emergency management degree or field experience", stats: ["fortitude", "prudence", "outdoors"], arche: ["protector"], tags: { help: 2, field: 1, lead: 1, impact: 1 }, home: 0 },
  { id: "teacher", name: "Teacher or coach", blurb: "Trains the next generation.", routes: ["college"], route: "Education degree and certification", stats: ["love", "leadership", "humility"], arche: ["family"], tags: { help: 2, impact: 2 }, home: 1 },
  { id: "pastor", name: "Pastor or minister", blurb: "Shepherds a church and community.", routes: ["college"], route: "College and seminary", stats: ["faith", "love", "leadership"], arche: ["family"], tags: { impact: 2.5, help: 1.5, lead: 0.5 }, home: 0.8 },
];
export const TAG_REASON: Partial<Record<CTag, string>> = {
  hands: "love of hands-on work", tech: "pull toward tech and science", lead: "drive to lead", help: "heart for helping people",
  field: "wish to work outdoors", shop: "feel for the shop floor", office: "liking for brain work", travel: "itch to travel",
  money: "goal of providing well", mastery: "hunger for mastery", impact: "desire to make a difference", independence: "wish to be your own boss", familybiz: "roots in the family operation",
};
export type Pillar = "body" | "heart" | "mind" | "mission" | "career" | "money" | "leader" | "service" | "friends" | "craft" | "outdoors" | "habits" | "faith";
export interface PlanGoal { id: string; pillar: Pillar; title: string; why: string; stats: StatId[]; arche?: Arche[]; build?: Build[]; grows?: StatId[]; route?: Route[]; bench: string[][]; months: string[][]; weekly: string[]; daily: string[] }
export const PILLARS: { id: Pillar; label: string }[] = [
  { id: "body", label: "Body" }, { id: "heart", label: "Heart & Character" }, { id: "mind", label: "Mind & Skills" }, { id: "mission", label: "Mission, Faith & Family" }, { id: "career", label: "School & Career" },
  { id: "money", label: "Money & Work Ethic" }, { id: "leader", label: "Leadership" }, { id: "service", label: "Service & Community" }, { id: "friends", label: "Friendships & Brotherhood" },
  { id: "craft", label: "Craft & Building" }, { id: "outdoors", label: "Outdoors & Survival" }, { id: "habits", label: "Discipline & Habits" }, { id: "faith", label: "Faith" },
];
export const DEFAULT_SLOTS: Pillar[] = ["body", "heart", "mind", "mission", "career"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const QLABEL = ["Q1 · Jan–Mar", "Q2 · Apr–Jun", "Q3 · Jul–Sep", "Q4 · Oct–Dec"];
export const PLAN_GOALS: PlanGoal[] = [
  { id: "run5k", pillar: "body", title: "Run a 5K in under 30 minutes", why: "Endurance is built one run at a time.", stats: ["endurance", "agility"], build: ["lean"], arche: ["pilot", "protector"],
    bench: [["Run 1 mile without stopping", "Jog 15 minutes nonstop", "Finish weeks 1–4 of a couch-to-5K plan"], ["Run 2 miles in under 22 minutes", "Run 3 times a week for 8 straight weeks", "Jog 25 minutes nonstop"], ["Run a full 5K at any pace", "Run 3 miles in under 35 minutes", "Finish a 5K trail run"], ["Race a 5K in under 30 minutes", "Run a Turkey Trot 5K under 30", "Beat your Q3 5K time by 3 minutes"]],
    months: [["Run-walk intervals 3 times a week", "Get good running shoes", "Map a 1-mile loop near home"], ["Add one longer run each week", "Log every run", "Add a hill run once a week"], ["Run with a friend or parent weekly", "Practice race pace for 1 mile", "Sign up for a fall 5K"], ["Shorter, faster runs before race day", "Race day: run your 5K", "Pick next year's race"]],
    weekly: ["3 runs: easy, intervals, long", "One long run on Saturday", "Stretch 15 minutes after each run", "One bike ride or swim to cross-train"], daily: ["10 minutes of walking or jogging", "Stretch calves and hamstrings 5 minutes", "Drink 6 glasses of water"] },
  { id: "strong", pillar: "body", title: "Do 10 pull-ups and 50 push-ups in a row", why: "Real strength lets you carry what others can't.", stats: ["strength", "fortitude"], build: ["heavy", "athletic"], arche: ["protector", "rancher", "builder"],
    bench: [["3 pull-ups and 20 push-ups", "Hold a 30-second dead hang", "15 push-ups with perfect form"], ["5 pull-ups and 30 push-ups", "Carry two 25-lb buckets 100 yards", "3 sets of 20 bodyweight squats"], ["8 pull-ups and 40 push-ups", "Hold a 2-minute plank", "Help stack a load of hay or firewood"], ["10 pull-ups and 50 push-ups", "Pass your own homemade fitness test", "Double your January numbers"]],
    months: [["Learn perfect push-up and pull-up form", "Put up a pull-up bar at home", "Test and record your starting numbers"], ["Add one set every two weeks", "Try slow negative pull-ups", "Do chores that build grip"], ["Add loaded carries", "Train with a buddy once a week", "Retest and record your numbers"], ["Go for a new personal record", "Teach a sibling your routine", "Final test day"]],
    weekly: ["3 strength sessions: push, pull, legs", "One heavy-work day: yard, barn, or wood", "Retest one exercise on Sunday", "Rest day with a long walk"], daily: ["20 push-ups", "Hang from a bar 3 times", "10 squats while you brush your teeth"] },
  { id: "cook", pillar: "body", title: "Learn to cook 10 real, healthy meals", why: "A man who can feed himself well can feed others too.", stats: ["health", "temperance"], build: ["heavy", "athletic"], grows: ["temperance"], arche: ["family", "rancher"],
    bench: [["Cook 2 breakfasts on your own", "Learn knife safety and 3 basic cuts", "Make eggs three ways"], ["Cook 5 meals total", "Grill a meal for the family", "Plan and shop for one dinner"], ["Cook 8 meals total", "Cook with something you grew or picked", "Pack your own healthy lunch for 2 weeks"], ["Cook 10 meals and host a family dinner", "Write your own 10-recipe cookbook", "Cook the sides for Thanksgiving"]],
    months: [["Eggs and pancakes", "Shadow a parent cooking dinner", "Swap soda for water all month"], ["Learn one grilled meat", "Rice, pasta, and potatoes", "Read the labels on 10 foods"], ["Cook with fresh produce", "Make a soup or chili", "Try one new vegetable a week"], ["Plan a 3-course dinner", "Cook for someone who needs a meal", "Host the family dinner"]],
    weekly: ["Cook one family meal", "Help plan the grocery list", "Make your own breakfast 3 days", "Try one new healthy food"], daily: ["A fruit or vegetable at every meal", "Water instead of soda", "Lights out by 10"] },
  { id: "sport", pillar: "body", title: "Earn a real role on a team or in a sport", why: "Teams teach you to train hard for something bigger than you.", stats: ["agility", "strength", "endurance"], build: ["athletic"], arche: ["protector", "pilot"],
    bench: [["Pick your sport and talk to the coach", "Practice skills 3 days a week", "Join a winter league or club"], ["Make the team or roster", "Master 2 core skills of your sport", "Go to a sports camp"], ["Earn regular playing time", "Cut your sprint time by 10%", "Play in every game you can"], ["Start or play a key role", "Earn a coach's award or shout-out", "Set next season's goals with your coach"]],
    months: [["Watch film of great players", "Daily footwork drills", "Ask a coach what to work on"], ["Tryouts and practice", "Agility ladder twice a week", "Learn the rules cold"], ["Summer camp or clinic", "Practice with older players", "Sprint training"], ["Season play", "Be the hardest worker at practice", "End-of-season review"]],
    weekly: ["2 skill practices on your own", "One agility session", "Play pickup with friends", "Watch one game and take notes"], daily: ["5 minutes of jump rope", "15 minutes of skill practice", "Stretch 5 minutes"] },
  { id: "word", pillar: "heart", title: "Be a man of his word: keep 9 of every 10 promises", why: "Trust is built one kept promise at a time.", stats: ["honesty", "justice"], grows: ["honesty", "justice"], arche: ["builder", "family"],
    bench: [["Track every promise for a month", "Go 30 days without a lie, even small ones", "Write your own code of honor"], ["Keep 8 of every 10 promises", "Own up to every mistake for 60 days", "Return everything you borrow on time"], ["Keep 9 of every 10 promises", "Settle 3 arguments fairly at home", "Be trusted with a big responsibility"], ["Finish the year at 9 of 10 or better", "Ask your parents to rate how trustworthy you are", "Help a sibling with honesty"]],
    months: [["Start a promise tracker", "Read a story of an honest leader", "Practice saying 'I was wrong'"], ["Say no instead of over-promising", "Fix one broken promise from the past", "Keep a 'fair calls' log"], ["Take on a job that needs real trust", "Speak up when something's unfair", "Practice one hard conversation"], ["Review your tracker with Dad", "Write what you learned", "Update your code of honor"]],
    weekly: ["Review your promise tracker on Sunday", "Admit one mistake out loud", "Ask: did I treat everyone fairly?", "Return or finish one thing you owe"], daily: ["Write down any promise you make", "Tell the truth, even the small stuff", "Do what you said you'd do today"] },
  { id: "courage", pillar: "heart", title: "Do 12 hard things: one brave challenge a month", why: "Courage is a muscle, and it grows with use.", stats: ["fortitude", "endurance"], grows: ["fortitude", "diligence"], arche: ["protector", "pilot"],
    bench: [["3 brave challenges done", "Speak up in class every week", "Take a cold shower 7 days in a row"], ["6 challenges done", "Introduce yourself to 5 new people", "Try out for something scary"], ["9 challenges done", "Do a task alone you've been avoiding", "Give a short talk to a group"], ["12 challenges done", "Lead something in front of others", "Tell the story of your brave year"]],
    months: [["Challenge: speak first in a group", "Challenge: order for yourself and talk to adults", "Challenge: finish a hard book"], ["Challenge: try out for a team or play", "Challenge: camp out overnight", "Challenge: stand up for someone"], ["Challenge: jump off the high dive", "Challenge: lead a family hike", "Challenge: apologize first after a fight"], ["Challenge: give a talk or a toast", "Challenge: finish a solo project", "Challenge: share what you believe"]],
    weekly: ["Do one thing that scares you a little", "Finish one task you'd rather skip", "Write how you handled fear this week", "Read a story of a brave man"], daily: ["Do the hardest task first", "Push once past 'I want to quit'", "Say yes to one small hard thing"] },
  { id: "control", pillar: "heart", title: "Master your screens: under 1 hour of games a day", why: "A man who rules his time can spend it on what matters.", stats: ["temperance", "diligence"], grows: ["temperance"], arche: ["tech"],
    bench: [["Track your screen time for a month", "Cut gaming to 2 hours a day", "No screens in your bedroom"], ["Under 90 minutes a day", "One screen-free day each week", "Swap 1 hour a day for a project"], ["Under 1 hour a day", "Do a 7-day screen fast", "Pick a hobby that replaces gaming"], ["Stay under 1 hour all quarter", "Help a sibling cut back too", "Write your own screen rules"]],
    months: [["Turn on screen-time tracking", "Delete one time-wasting app", "Charge devices outside your room"], ["Screen-free Sundays", "Earn screen time with chores", "Try a no-sugar week too"], ["Outside before screens all summer", "Read instead of scroll at night", "One week fully unplugged"], ["Hold the line over the holidays", "Review your numbers", "Celebrate with a big outing"]],
    weekly: ["One full screen-free day", "Check your screen-time report", "Swap 3 hours of games for a project", "No screens at meals all week"], daily: ["Chores and homework before screens", "Screens off an hour before bed", "Set a timer when you game"] },
  { id: "brother", pillar: "heart", title: "Be the big brother everyone counts on", why: "Love is shown in small, daily service.", stats: ["love", "humility", "leadership"], grows: ["love", "humility"], arche: ["family"],
    bench: [["One-on-one time with each sibling", "One unasked chore every day for a month", "Learn what each sibling loves most"], ["Teach a sibling a skill you have", "Plan a sibling adventure day", "Go a month without a big fight"], ["Lead a family project", "Help a sibling reach a goal", "Serve a neighbor together"], ["Ask your siblings how you've grown", "Plan a Christmas surprise for each", "Write each sibling a letter"]],
    months: [["Sibling time on Saturdays", "Notice and praise one thing a day", "Help with homework"], ["Teach RC flying or coding to a sibling", "Plan an adventure day", "Practice patience: no yelling"], ["Lead a sibling campout", "Help Mom without being asked", "Serve a neighbor together"], ["Christmas surprises", "Write thank-you letters", "Look back on the year with Dad"]],
    weekly: ["One-on-one time with a sibling", "Do a chore for someone else", "Be first to say sorry once", "Ask Mom how you can help"], daily: ["One kindness nobody asked for", "Thank someone in your family", "Listen fully before you answer"] },
  { id: "rcplane", pillar: "mind", title: "Design, build, and fly your own scratch-built RC plane", why: "Building something that flies takes brains, hands, and patience.", stats: ["craft", "mind"], arche: ["pilot", "builder", "tech"],
    bench: [["Pick a design and gather foam board and parts", "Learn lift, center of gravity, and control surfaces", "Fly 10 hours on a simulator"], ["Build the airframe", "Install motor, servos, and electronics", "Do a first test glide"], ["First powered flight", "Log 10 successful flights", "Repair and improve it after a crash"], ["Fly a loop, a roll, and a clean landing", "Design version 2", "Show it at a club fly-in"]],
    months: [["Study foam-board plane builds", "Simulator practice 3 times a week", "Budget and order parts"], ["Cut and assemble the wings", "Wire and balance the plane", "Glide tests in a field"], ["Maiden flight with a mentor", "Log every flight", "Repair and tune"], ["Practice aerobatics", "Sketch version 2", "Visit an RC club"]],
    weekly: ["2 one-hour build sessions", "30 minutes of simulator flying", "Watch one build or flying video", "Fly when the weather is good"], daily: ["15 minutes on the build or simulator", "Sketch or note one idea", "Check your batteries and gear"] },
  { id: "code", pillar: "mind", title: "Build and publish your own game or app", why: "Shipping something real is how makers are made.", stats: ["mind", "diligence"], arche: ["tech", "builder"],
    bench: [["Finish a beginner coding course", "Build 3 tiny programs", "Pick your game or app idea"], ["Get a working prototype", "Learn Git and GitHub", "Show it to 3 testers"], ["Add the main features", "Fix the top 10 bugs", "Make it look good"], ["Publish it online", "Get 25 people to try it", "Write up what you learned"]],
    months: [["Python or JavaScript basics", "Code something every school day", "Choose your project"], ["Build the core of it", "Learn Git", "Get feedback"], ["Features and polish", "Learn one new library", "Code with a friend"], ["Launch it", "Share it", "Plan version 2"]],
    weekly: ["3 coding sessions", "Work through one tutorial", "Commit code at least once", "Show your progress to Dad"], daily: ["20 minutes of code", "One line in a dev journal", "Fix one small bug"] },
  { id: "books", pillar: "mind", title: "Read 12 great books", why: "Books let you learn from the best men who ever lived.", stats: ["mind", "prudence", "humility"], arche: ["tech", "family"],
    bench: [["3 books finished", "Make your list of 12", "Read 20 minutes a day for a month"], ["6 books finished", "Read a biography of a great man", "Talk through a book with Dad"], ["9 books finished", "Read a classic adventure", "Write a short review of each book"], ["12 books finished", "Pick your top 3 and say why", "Give a favorite book to a friend"]],
    months: [["Book 1: an adventure", "Book 2: a biography", "Book 3: faith or character"], ["Book 4: a how-to or skills book", "Book 5: history", "Book 6: a classic"], ["Book 7: a survival story", "Book 8: science or tech", "Book 9: your pick"], ["Book 10: leadership", "Book 11: a classic", "Book 12: re-read a favorite"]],
    weekly: ["Finish a quarter of your book", "Talk about your book at dinner", "Visit the library or bookstore", "Write 3 sentences on a chapter"], daily: ["Read 20 minutes", "Read before bed instead of a screen", "Look up one new word"] },
  { id: "outdoor", pillar: "mind", title: "Master 12 outdoor skills and finish a solo campout", why: "Knowing the land makes a man calm and useful.", stats: ["outdoors", "endurance", "prudence"], arche: ["rancher", "protector"],
    bench: [["Learn 5 knots and fire safety", "Build a fire with one match", "Identify 10 local plants and trees"], ["Navigate with map and compass", "Plan and lead a day hike", "Learn basic first aid"], ["Overnight campout with Dad", "Build a shelter and sleep in it", "Purify water three ways"], ["Solo campout on family land", "Teach a sibling 3 skills", "Pack a full survival kit"]],
    months: [["Knots and fire", "Plants and trees", "Reading the weather"], ["Map and compass", "First aid course", "Day hike"], ["Campout", "Shelter building", "Water and cooking outside"], ["Tracking animals", "Solo campout", "Teach what you learned"]],
    weekly: ["Practice one skill outside", "One hike or long walk", "Read one survival chapter", "Help with outdoor work"], daily: ["30 minutes outside", "Check the sky and guess the weather", "Tie one knot from memory"] },
  { id: "faith", pillar: "mission", title: "Read the four Gospels and build a daily prayer habit", why: "Faith grows the way muscles do: a little, every day.", stats: ["faith", "hope"], grows: ["faith", "hope"], arche: ["family"],
    bench: [["Read Mark", "Pray every morning for 30 days", "Memorize 3 verses"], ["Read Matthew", "Join a youth group or Bible study", "Memorize 6 verses"], ["Read Luke", "Serve at church once a month", "Write down 10 answered prayers"], ["Read John", "Share what you learned with your family", "Memorize 12 verses"]],
    months: [["Build a morning prayer habit", "Read Mark slowly", "Ask Dad about his faith"], ["Read Matthew", "Go to youth group", "Journal one prayer a week"], ["Read Luke", "Serve at church", "Keep a gratitude list"], ["Read John", "Advent readings", "Look back and give thanks"]],
    weekly: ["Worship with your family", "One faith talk with Dad", "Journal one prayer", "Memorize a verse"], daily: ["5 minutes of prayer", "Read one chapter", "Write one thing you're grateful for"] },
  { id: "service", pillar: "mission", title: "Lead a service project start to finish", why: "Leaders serve first.", stats: ["leadership", "love", "justice"], arche: ["protector", "family", "builder"],
    bench: [["Pick a cause you care about", "Volunteer 3 times somewhere", "Shadow a leader who serves"], ["Plan it and recruit 3 helpers", "Gather what you need", "Find an adult sponsor"], ["Run the project", "Reach 20 hours of service", "Thank everyone who helped"], ["Report the results to your family or group", "Reach 30 hours of service", "Plan next year's project"]],
    months: [["Explore causes: food bank, rescue team, church", "Volunteer once", "Ask how you can help"], ["Write a simple plan", "Recruit friends", "Gather supplies"], ["Project day", "Follow-up visit", "Thank-you notes"], ["Share the story", "Serve over the holidays", "Reflect and plan"]],
    weekly: ["One hour of service", "Check in with your helpers", "One kind act for a stranger", "Work on your project plan"], daily: ["Look for one way to help", "Pray for the people you serve", "Notice who's left out"] },
  { id: "business", pillar: "mission", title: "Start a small business and earn $500", why: "Earning, saving, and giving builds a steward.", stats: ["leadership", "diligence", "prudence"], arche: ["builder", "tech"],
    bench: [["Pick a business: mowing, drone photos, repairs", "Make a simple budget", "Earn your first $50"], ["Get 5 repeat customers", "Earn $200 total", "Open a savings account"], ["Earn $350 total", "Hire a sibling or friend for a job", "Save half of what you earn"], ["Earn $500 total", "Give 10% away", "Write a plan for year two"]],
    months: [["Choose your business", "Make flyers", "Land your first customer"], ["Ask for referrals", "Track income and costs", "Open savings"], ["Summer push", "Raise your price a little", "Save half"], ["Holiday jobs", "Give and save", "Review the year with Dad"]],
    weekly: ["2–4 hours of work in your business", "Update your money tracker", "Reach out to one new customer", "Learn one money lesson"], daily: ["Write down what you earned or spent", "Do one thing to grow the business", "Save something, even a dollar"] },
  { id: "homelead", pillar: "mission", title: "Learn 12 skills a man should know at home", why: "Future husbands and dads start practicing now.", stats: ["love", "leadership", "temperance"], arche: ["family"],
    bench: [["Learn 3 skills from Dad: tire, budget, tool care", "Lead family prayer once a week", "Plan one family night"], ["6 skills learned", "Lead a family day trip", "Take on a new household job"], ["9 skills learned", "Run the house for a day", "Help an older relative"], ["12 skills learned", "Start a family tradition", "Write the kind of husband and dad you'll be"]],
    months: [["Change a tire", "Make a budget", "Care for tools"], ["Fix a leaky faucet", "Grill a meal", "Plan a day trip"], ["Jump-start a car", "Mow and edge a yard", "Visit grandparents"], ["Lead a holiday tradition", "Write a letter to your future family", "Look back with Dad"]],
    weekly: ["Learn or practice one home skill", "Lead one family moment", "Help Dad with a project", "Do one job without being asked"], daily: ["One unasked chore", "Ask a parent about their day", "Leave a room better than you found it"] },
  { id: "land", pillar: "mission", title: "Raise something living: a garden or an animal", why: "Stewardship is daily, quiet, and lasting.", stats: ["outdoors", "diligence", "temperance"], arche: ["rancher"],
    bench: [["Choose: garden bed, chickens, or a goat or calf", "Learn its care from someone who knows", "Build or prepare its space"], ["Plant it or bring it home", "Care for it daily for 60 days", "Keep a care log"], ["First harvest or healthy growth", "Handle a problem: pests, sickness, weather", "Sell or share what you raised"], ["Finish the full season", "Show it at a fair or share with family", "Plan next year bigger"]],
    months: [["Choose your project", "Learn from a rancher or farmer", "Build the bed or pen"], ["Plant or bring home", "Daily care", "Weekly log"], ["Summer care", "Solve a problem", "Harvest or show"], ["Share the results", "Clean up and store", "Plan next year"]],
    weekly: ["Deep care day: clean, repair, weed", "Update the care log", "Ask an expert one question", "Work outside with Dad"], daily: ["Feed, water, or check on it", "Note one thing you observed", "Fix one small thing in its space"] },
  { id: "honor", pillar: "career", title: "Make the honor roll every term and earn a spot on the college-prep track", why: "Good grades now open every door later, including scholarships.", stats: ["mind", "diligence"], route: ["college"],
    bench: [["Set a GPA target with Mom and Dad (aim for 3.5+)", "No missing assignments for 9 weeks", "Make the honor roll for the first term"], ["Raise your lowest grade by one letter", "Meet each teacher once to ask how to improve", "Keep a 3.5+ through spring"], ["Read 4 books over the summer", "Pick next year's advanced or pre-AP classes", "Finish a summer study plan"], ["Honor roll all year", "Earn an A in your hardest class", "Get a teacher to say you're ready for advanced classes"]],
    months: [["Set up a planner and homework spot", "Check grades online every Sunday", "Study for every test 3 days ahead"], ["Find a study buddy", "Ask for help the day you're confused", "Practice test-taking strategies"], ["Summer reading list", "One week of review before school starts", "Talk with a counselor about your class plan"], ["Track every grade", "Make flashcards for every unit", "Celebrate your report card"]],
    weekly: ["Sunday grade check and planning", "Two study sessions for the hardest class", "Read 2 hours for fun", "Ask one question in class"], daily: ["Homework before screens", "20 minutes of review or reading", "Pack your bag and check the planner"] },
  { id: "math", pillar: "career", title: "Master pre-algebra and finish the year ready for Algebra I or ahead", why: "Math is the gate to engineering, flying, medicine, and the skilled trades.", stats: ["mind", "diligence"], route: ["college", "military", "trade"], arche: ["tech", "pilot", "builder"],
    bench: [["Know multiplication facts and fractions cold", "Score 85%+ on the first unit test", "Finish a Khan Academy pre-algebra unit"], ["Solve one-step and two-step equations easily", "Score 90%+ on a unit test", "Complete half of Khan pre-algebra"], ["Finish Khan pre-algebra over the summer", "Start the Algebra I course", "Work 30 summer practice sets"], ["Place into Algebra I (or higher)", "Ace the final exam", "Teach a sibling one math idea"]],
    months: [["Diagnostic test to find gaps", "Fractions and decimals review", "Times-table speed drills"], ["Negative numbers and ratios", "Equations practice", "Word problems every week"], ["Summer Khan Academy streak", "Math in real life: measure and build something", "Start Algebra I videos"], ["Review for the placement test", "Practice tests", "Pick next year's math class"]],
    weekly: ["3 Khan Academy sessions", "Redo every missed test problem", "One real-world math project (budget, build, recipe)", "Ask the teacher one question"], daily: ["15 minutes of math practice", "5 minutes of mental math", "Check homework answers yourself"] },
  { id: "stem", pillar: "career", title: "Finish a real coding or STEM course and go to a summer STEM camp", why: "Hands-on science and code show you what engineers and developers really do.", stats: ["mind", "craft"], route: ["college", "trade"], arche: ["tech", "pilot", "builder"],
    bench: [["Pick a course: Python, Arduino, or robotics", "Finish the first 4 lessons", "Sign up for a summer STEM camp"], ["Finish half the course", "Build a small project from it", "Enter a science fair or robotics event"], ["Attend the summer camp", "Finish the course", "Build a project that combines code and hardware"], ["Show your project to a real engineer", "Start an advanced course", "Teach a friend what you learned"]],
    months: [["Choose a course", "Set up your computer or kit", "First lessons"], ["Steady lessons", "Mini project", "Science fair or robotics prep"], ["Summer camp", "Finish the course", "Big project build"], ["Demo day", "Write about what you built", "Plan the next course"]],
    weekly: ["3 lessons a week", "1 hour of project build time", "Watch one engineering video", "Share progress with Dad"], daily: ["20 minutes of code or building", "Write down one bug or idea", "Read one page of docs or a tutorial"] },
  { id: "trades", pillar: "career", title: "Learn the basics of three trades: woodworking, electrical, and welding", why: "Trying the trades with your own hands shows you which one fits.", stats: ["craft", "diligence"], route: ["trade", "ojt"], arche: ["builder", "rancher"],
    bench: [["Sign up for shop class or a maker space", "Learn tool safety and get your own basic tool set", "Build a simple wood project"], ["Wire a lamp or outlet with a licensed adult", "Learn basic electrical safety and circuits", "Fix one electrical thing at home"], ["Take an intro welding class", "Run your first clean bead", "Weld a small project (stand, hook, or rack)"], ["Pick your favorite trade", "Build one project that uses two trades", "Talk with a tradesman about apprenticeships"]],
    months: [["Shop class or maker space", "Tool safety and care", "Build a box or shelf"], ["Basic circuits kit", "Wire a lamp with supervision", "Learn to use a multimeter"], ["Intro welding class", "Practice beads", "Weld a simple project"], ["Combine skills in one build", "Visit a trade school", "Plan next year's project"]],
    weekly: ["One shop session", "Watch one trade skills video", "Help with one repair at home", "Clean and organize your tools"], daily: ["Sketch or plan your project 10 minutes", "Fix or tighten one small thing", "Read one page about your trade"] },
  { id: "shadow", pillar: "career", title: "Shadow 4 men at work in jobs you might want", why: "Seeing real jobs up close beats guessing.", stats: ["humility", "prudence"], route: ["trade", "ojt", "college", "business", "military"],
    bench: [["List 4 jobs from your top career matches", "Ask Dad to help find someone in each", "Shadow job #1 for a day"], ["Shadow job #2", "Write down 3 things you liked and didn't", "Ask each man how he got started"], ["Shadow job #3", "Try a hands-on task if they let you", "Ask what classes to take now"], ["Shadow job #4", "Rank the 4 jobs", "Write a thank-you note to each man"]],
    months: [["Make your list", "Write your questions", "First shadow day"], ["Second shadow day", "Journal what you learned", "Thank-you note"], ["Third shadow day", "Try one task", "Research the education route"], ["Fourth shadow day", "Rank and reflect", "Pick next year's focus"]],
    weekly: ["Read or watch one day-in-the-life of a career", "Ask one adult about their job", "Update your career notes", "Practice a firm handshake and good questions"], daily: ["Notice the jobs around you", "Write one question you'd ask", "Learn one new work word"] },
  { id: "builddad", pillar: "career", title: "Build one big real project with Dad: a shed, workbench, or trailer", why: "A big build teaches planning, budgeting, and finishing.", stats: ["craft", "diligence", "prudence"], route: ["trade", "business", "ojt"], arche: ["builder", "rancher"],
    bench: [["Pick the project and draw the plan", "Make a materials list and budget", "Buy materials"], ["Build the base and frame", "Learn to measure and cut accurately", "Keep a build log with photos"], ["Finish the structure", "Add the details: doors, wiring, or paint", "Fix what went wrong"], ["Finish and use it", "Show it to family", "Pick a bigger project for next year"]],
    months: [["Choose and design", "Budget", "Order materials"], ["Foundation and framing", "Measure twice, cut once", "Weekly build day"], ["Walls, roof, or deck", "Details and finish", "Fix mistakes"], ["Final touches", "Use it", "Plan next year"]],
    weekly: ["Saturday build session with Dad", "Update the build log", "Learn one new tool", "Clean the work area"], daily: ["10 minutes planning or sketching", "Check the plan for the next step", "Put tools back where they go"] },
  { id: "cadet", pillar: "career", title: "Join Civil Air Patrol or Scouts and earn a leadership rank", why: "Cadet programs train the discipline and leadership the military looks for.", stats: ["leadership", "fortitude", "justice"], route: ["military"], arche: ["protector", "pilot"],
    bench: [["Join a Civil Air Patrol squadron or Scout troop", "Learn the uniform, customs, and oath", "Earn your first promotion or rank"], ["Earn a second rank", "Attend every meeting for 3 months", "Volunteer for a small leadership job"], ["Attend a summer encampment or camp", "Earn a third rank", "Lead a team activity"], ["Hold a leadership role", "Earn an award or badge", "Ask a leader for a recommendation letter"]],
    months: [["Visit and join", "Get your uniform", "Learn the basics"], ["Study for promotion", "Physical fitness training", "Aerospace or Scout skills"], ["Encampment or summer camp", "Lead an activity", "Promotion test"], ["Leadership role", "Help a new cadet", "Plan next year's goals"]],
    weekly: ["Attend the weekly meeting", "Study promotion material 1 hour", "Fitness training 3 times", "Polish your uniform and gear"], daily: ["Push-ups, sit-ups, and a run", "Make your bed and keep your room inspection-ready", "Read 10 minutes of your cadet handbook"] },
  { id: "pt", pillar: "career", title: "Pass a military-style fitness test", why: "Military paths start with a fitness standard. Train for it early.", stats: ["strength", "endurance", "fortitude"], route: ["military"], arche: ["protector"],
    bench: [["Take a baseline test: push-ups, sit-ups, mile run", "Learn perfect form", "Train 3 times a week for a month"], ["Add 10 push-ups to your baseline", "Cut 1 minute off your mile", "Do 5 pull-ups"], ["Hit the Civil Air Patrol cadet fitness standard", "Run 2 miles without stopping", "Train with a buddy weekly"], ["Pass a full test above standard", "Beat every baseline number", "Set next year's targets"]],
    months: [["Baseline test", "Form practice", "Training plan"], ["Push-up and pull-up progressions", "Interval runs", "Retest"], ["Distance runs", "Buddy workouts", "Mid-year test"], ["Taper and peak", "Final test", "Record your results"]],
    weekly: ["3 strength sessions", "2 runs (one fast, one long)", "One full practice test every 4 weeks", "Rest day with stretching"], daily: ["25 push-ups and 25 sit-ups", "10 minutes of mobility", "Lights out on time"] },
  { id: "hustle", pillar: "career", title: "Run a real side hustle with 20 paying customers", why: "Customers teach you more about business than any class.", stats: ["leadership", "diligence", "honesty"], route: ["business", "ojt"], arche: ["builder"],
    bench: [["Pick a service or product (mowing, repairs, drone photos, 3D prints)", "Set prices and make a simple flyer", "Land your first 3 customers"], ["Reach 10 customers", "Track money in a simple spreadsheet", "Ask every customer for feedback"], ["Reach 20 customers", "Save half of what you earn", "Raise your price or add a service"], ["Review the year's profit", "Give 10% away", "Plan how to grow next year"]],
    months: [["Choose your hustle", "Price it", "First customers"], ["Flyers and word of mouth", "Track money", "Improve your service"], ["Busy season", "Save and reinvest", "Add a service"], ["Year-end review", "Thank-you notes to customers", "Next year's plan"]],
    weekly: ["Work 2 jobs or sales", "Update your money tracker", "Ask for one referral", "Plan next week's work"], daily: ["Check messages from customers", "Write down one idea to improve", "Put money in savings, not your pocket"] },
  { id: "money", pillar: "career", title: "Learn money basics and save $500", why: "Men who manage money well have freedom to choose their path.", stats: ["prudence", "temperance", "diligence"], route: ["business", "ojt", "trade"],
    bench: [["Open a savings account with a parent", "Make your first budget", "Save your first $100"], ["Save $250", "Learn how interest and compounding work", "Track every dollar for a month"], ["Save $400", "Compare prices before every purchase", "Read a money book for teens"], ["Hit $500 saved", "Give some away", "Set next year's savings goal"]],
    months: [["Open the account", "Make a budget", "Set up save, spend, and give jars"], ["Learn about interest", "Track spending", "Find ways to earn"], ["Summer jobs", "Money book", "Compare before buying"], ["Final push", "Give", "Review and plan"]],
    weekly: ["Deposit savings every week", "Review your budget", "Do one paid job", "Learn one money idea"], daily: ["Write down anything you spend", "Skip one impulse buy", "Check your goal progress"] },
  { id: "ranchwork", pillar: "career", title: "Work a full season on the ranch or in the family business and learn the operation", why: "Learning the operation from the ground up is how owners are made.", stats: ["diligence", "outdoors", "humility"], route: ["business", "ojt"], arche: ["rancher", "family"],
    bench: [["Meet with Dad or Granddad to learn how the operation runs", "Take on one daily job you own", "Learn the safety rules for equipment and animals"], ["Learn to run one piece of equipment safely", "Keep a work log", "Learn what things cost and what they earn"], ["Work full days through the summer season", "Handle one problem on your own", "Help with a big event: working cattle, harvest, or a sale"], ["Explain the whole operation to someone", "Suggest one improvement", "Plan your role for next year"]],
    months: [["Learn the operation", "Your daily job", "Safety training"], ["Equipment training", "Work log", "Costs and income"], ["Summer season", "Solve a problem", "Big event"], ["Teach it back", "Suggest an improvement", "Next year's role"]],
    weekly: ["One full work day", "Update your work log", "Ask one question about the business side", "Maintain one piece of equipment"], daily: ["Do your owned chore without reminders", "Check animals, fences, or equipment", "Write one thing you learned"] },
  { id: "workethic", pillar: "money", title: "Show up for 40 weeks: a real job, on time, every time", why: "Work ethic is the one skill every employer and every wife notices first.", stats: ["diligence", "honesty", "temperance"], arche: ["builder", "rancher"],
    bench: [["Choose a weekly paid job or responsibility", "Write down your hours and what you earn", "Be on time for 12 weeks straight"], ["Never miss a week without telling someone ahead of time", "Ask your boss one way to do better", "Take on one extra task without being asked"], ["Keep the streak through summer", "Learn one skill from a coworker", "Earn a good reference from your boss"], ["Hit 40 weeks of showing up", "Get a written or spoken recommendation", "Set a bigger goal for next year"]],
    months: [["Pick the job and set a schedule", "Make a checklist for each shift", "Set an alarm 15 minutes early"], ["Keep a weekly log of hours and pay", "Ask for feedback", "Fix your biggest weak spot"], ["Work through the summer", "Learn a new task", "Train a newer worker if asked"], ["Look back at the year", "Thank your boss", "Plan a step up"]],
    weekly: ["Work your scheduled shift without reminders", "Update your hours and pay log", "Ask one person how they do their job well", "Do one chore at home before anyone asks"], daily: ["Be ready 10 minutes early", "Finish the first task on your list before anything fun", "Say thanks to someone you work with"] },
  { id: "budget", pillar: "money", title: "Run your own budget: save, give, and invest your first $100", why: "Money is a tool. The sooner you learn to command it, the freer you'll be.", stats: ["prudence", "temperance", "love"], arche: ["builder", "family"],
    bench: [["Make a save-spend-give plan with a parent", "Track every dollar for 4 weeks", "Open an account in your own name with a parent"], ["Give your first 10% and keep giving it", "Save $150 toward one goal", "Learn what a stock, a bond, and interest are"], ["Compare prices on one big purchase and wait 30 days before buying", "Buy it with your own money", "Read one book on money for teens"], ["Invest your first $100 with a parent in a simple index fund", "Review the year's budget", "Set next year's money goals"]],
    months: [["Draft your budget", "Open the account", "Start the tracker"], ["Give the first 10%", "Save toward your goal", "Study how interest works"], ["Research the big purchase", "Wait 30 days", "Buy smart"], ["Learn about investing", "Make the first investment", "Plan next year"]],
    weekly: ["Update your budget tracker", "Set aside giving and savings first", "Learn one money idea (podcast, book, or Dad)", "Compare prices on one thing you want"], daily: ["Write down what you spend", "Skip one impulse buy", "Check your savings goal"] },
  { id: "teamlead", pillar: "leader", title: "Lead a team project from idea to finish", why: "Real leaders learn by doing: planning, assigning, encouraging, and owning the result.", stats: ["leadership", "prudence", "humility"], arche: ["builder", "protector", "family"],
    bench: [["Pick a project and a team of at least 3 people", "Write the goal, steps, and deadline", "Hold your first team meeting"], ["Give every person a clear job", "Finish the first third of the project", "Ask each person how you can lead better"], ["Solve one big problem without panicking", "Finish two-thirds of the project", "Give credit in front of the team"], ["Finish the project", "Hold a team debrief: what went well, what to fix", "Write down 3 leadership lessons"]],
    months: [["Choose the project and team", "Write the plan", "First meeting"], ["Assign jobs", "Weekly check-ins", "Collect feedback"], ["Handle a setback", "Encourage the team", "Push to the finish"], ["Finish and celebrate", "Debrief", "Pick your next team"]],
    weekly: ["One team check-in", "Encourage one teammate by name", "Update the plan and deadlines", "Do the hardest job yourself once"], daily: ["Read one page about leadership or a great leader", "Speak up first and listen second", "Keep one promise you made to the team"] },
  { id: "speak", pillar: "leader", title: "Learn to speak well: give 6 talks and win over the room", why: "A man who can explain his ideas and speak calmly can lead almost anything.", stats: ["leadership", "honesty", "fortitude"], arche: ["builder", "family", "protector"],
    bench: [["Learn the basics: eye contact, voice, and 3-point talks", "Give a 1-minute talk to family", "Watch 3 great speeches"], ["Give a 3-minute talk at school, church, or club", "Record yourself and improve one thing", "Answer questions from the audience"], ["Give a 5-minute talk to a group of 10 or more", "Join a speech club or class", "Tell one good story from memory"], ["Give 6 talks in total", "Give a talk to adults you do not know", "Teach a skill to a younger group"]],
    months: [["Learn the three-point talk", "Practice with family", "Pick a topic you love"], ["Record and review", "School or club talk", "Learn to use pauses"], ["Longer talk", "Join a club", "Tell a story"], ["Talk to strangers", "Teach a class", "Pick your next topic"]],
    weekly: ["One 2-minute practice talk to the mirror or family", "Watch one great speaker", "Ask one adult for feedback", "Read aloud for 10 minutes"], daily: ["Look people in the eye and greet them first", "Say one clear sentence about what you think", "Slow down when you talk"] },
  { id: "serve50", pillar: "service", title: "Serve 50 hours in your community", why: "Service turns your strength and skill into something that helps other people.", stats: ["love", "justice", "diligence"], arche: ["protector", "family"],
    bench: [["Choose 2 places to serve (church, food bank, rescue group, animal shelter)", "Sign up with a parent", "Serve your first 8 hours"], ["Reach 20 hours", "Take one regular job at your place", "Learn one person's story"], ["Reach 35 hours", "Bring a friend or sibling along", "Take on a bigger task"], ["Reach 50 hours", "Write down what you learned", "Thank the people you served with"]],
    months: [["Pick where to serve", "Sign up", "First shift"], ["Regular monthly shift", "Take a role", "Invite a friend"], ["Take on a bigger task", "Serve at a special event", "Keep your log"], ["Final push to 50 hours", "Reflect", "Plan next year"]],
    weekly: ["One serving shift of 1 to 2 hours", "Update your service log", "Do one quiet kindness at home", "Ask how you can help more"], daily: ["Notice who needs help", "Hold a door, carry a load, say thanks", "Pray for someone in need"] },
  { id: "neighbors", pillar: "service", title: "Serve 12 neighbors: one quiet act of help each month", why: "Strong communities are built by boys who learn to notice and help.", stats: ["love", "humility", "craft"], arche: ["family", "builder", "protector"],
    bench: [["Make a list of 12 neighbors or older people who could use help", "Introduce yourself to 3 of them", "Complete your first 3 acts of help"], ["Complete 6 acts", "Learn what each one needs", "Fix or build something for one of them"], ["Complete 9 acts", "Team up with a sibling or friend", "Help someone through a hard season"], ["Complete all 12 acts", "Write a short note to each", "Keep helping the ones who need it most"]],
    months: [["Make your list", "Introduce yourself", "First act of help"], ["Yard or repair help", "Deliver a meal with family", "Carry groceries"], ["Help with a bigger job", "Visit someone lonely", "Team up"], ["Holiday help", "Write notes", "Plan next year"]],
    weekly: ["Check on one neighbor", "Do one job at home beyond your chores", "Plan next month's act of help", "Say a prayer for your neighborhood"], daily: ["Wave and greet the people you see", "Pick up one piece of trash", "Offer to help someone near you"] },
  { id: "brothers", pillar: "friends", title: "Build a band of brothers: three good friends who make you better", why: "You become like the men you spend time with. Choose them on purpose.", stats: ["love", "honesty", "justice"], arche: ["protector", "family"],
    bench: [["Name 3 friends who push you toward good", "Plan a weekly or biweekly hangout", "Start a shared goal (fitness, a build, or a trip)"], ["Meet at least twice a month", "Work on your shared goal together", "Have one honest talk about a real struggle"], ["Take one trip or adventure together", "Stand up for a friend when it costs you", "Pray or encourage each other"], ["Finish the shared goal", "Write each friend a note of thanks", "Plan next year together"]],
    months: [["Choose your 3 friends", "First meet-up", "Choose a shared goal"], ["Regular meet-ups", "Work on the goal", "Honest talk"], ["Adventure trip or campout", "Stand up for a friend", "Encourage each other"], ["Finish the goal", "Thank your friends", "Plan next year"]],
    weekly: ["One meet-up or call with a close friend", "Encourage one friend by text or in person", "Invite someone new to join", "Do one thing together that builds you up"], daily: ["Say something kind to a friend", "Keep your promises, even the small ones", "Skip gossip and talk about people as if they were there"] },
  { id: "includes", pillar: "friends", title: "Be the friend who includes: make one new friend each month and mend one hurt", why: "Real brotherhood starts with noticing who is left out.", stats: ["love", "justice", "humility", "fortitude"], arche: ["family", "protector"],
    bench: [["Pick a group where someone is often left out", "Sit with or invite one person", "Mend one small hurt with a friend or sibling"], ["Make 3 new friends", "Plan an activity with someone new", "Say sorry first once"], ["Make 6 new friends", "Stand up for someone being teased", "Host a game night or campfire"], ["Make 9 new friends", "Mend one bigger broken friendship", "Keep up with your friends all year"]],
    months: [["Notice who is alone", "Start a conversation", "Say sorry or forgive"], ["Invite someone", "Plan a shared activity", "Follow up"], ["Host an event", "Be the one to speak up", "Include a younger kid"], ["Mend an old hurt", "Reach out to a friend you have lost touch with", "Plan for next year"]],
    weekly: ["Invite one person to join you", "Send one encouraging message", "Ask one question about someone else's life", "Spend time with a sibling one-on-one"], daily: ["Learn one name and use it", "Smile and greet first", "Say one honest compliment"] },
  { id: "fpv", pillar: "craft", title: "Build a drone from parts and fly it safely and legally", why: "Building and flying your own aircraft combines electronics, coding, and careful judgment.", stats: ["craft", "mind", "prudence"], arche: ["pilot", "tech", "builder"],
    bench: [["Study the FAA rules and pass the free TRUST test", "Choose a frame, motor, flight controller, and battery list", "Fly a simulator 10 hours"], ["Order parts and build the frame", "Solder and wire the electronics", "Configure the flight controller and do a safe hover test"], ["Make 10 clean flights and log them", "Fly a simple course", "Add a camera and record a flight"], ["Fly a smooth, planned route", "Teach someone else to fly safely", "Plan version 2 or a new build"]],
    months: [["Learn the rules", "Choose parts", "Simulator practice"], ["Build the frame", "Solder the electronics", "Set up the controller"], ["First flights", "Log every flight", "Fix and improve"], ["Planned routes", "Camera work", "Version 2 plan"]],
    weekly: ["Two 1-hour build or repair sessions", "30 minutes of simulator or flying", "Watch one build or flying video", "Check and charge batteries safely"], daily: ["Sketch or note one idea", "10 minutes of reading about electronics or flight", "Check your tools and put them away"] },
  { id: "print3d", pillar: "craft", title: "Learn 3D design and make 10 useful things", why: "Turning an idea into a real object teaches design, patience, and problem-solving.", stats: ["craft", "mind", "diligence"], arche: ["tech", "builder"],
    bench: [["Learn a beginner design tool (Tinkercad or Fusion)", "Design and print a first simple object", "List 10 things you could make"], ["Print 3 useful objects", "Learn to fix a failed print", "Design something that fits a real part"], ["Print 7 objects", "Make something for someone else", "Design something with moving parts"], ["Finish all 10 objects", "Sell, gift, or show your best one", "Teach a friend 3D design"]],
    months: [["Learn the software", "First print", "Idea list"], ["Practice prints", "Fix a failed print", "Measure and fit"], ["Make gifts", "Moving parts", "Better settings"], ["Finish the list", "Show your work", "Teach a friend"]],
    weekly: ["Two design sessions", "One print job and review", "Watch one design tutorial", "Look for something at home you could improve"], daily: ["15 minutes of design practice", "Sketch an idea on paper", "Measure one thing with calipers or a ruler"] },
  { id: "engine", pillar: "craft", title: "Take apart and rebuild a small engine", why: "Understanding how machines work makes you useful anywhere there's a motor.", stats: ["craft", "mind", "diligence"], arche: ["builder", "rancher", "pilot"],
    bench: [["Find a small engine to work on (mower, pressure washer, or go-kart)", "Learn shop safety and tool names", "Take pictures and notes while disassembling"], ["Clean and inspect every part", "Learn the four-stroke cycle and explain it to Dad", "Order the parts you need"], ["Reassemble the engine", "Fix any leaks or mistakes", "Start it for the first time"], ["Run it reliably", "Use the engine for a real job", "Teach someone else what you learned"]],
    months: [["Choose the engine", "Safety lessons", "Take it apart"], ["Clean and inspect", "Learn how it works", "Order parts"], ["Reassemble", "First start", "Troubleshoot"], ["Put it to work", "Teach it back", "Pick the next machine"]],
    weekly: ["One 2-hour shop session with Dad", "Keep your notes and photos up to date", "Watch one repair video", "Clean the tools and workbench"], daily: ["Read one page of the repair manual", "Name one part of an engine", "Keep tools in their place"] },
  { id: "huntered", pillar: "outdoors", title: "Complete hunter education and safe-handling training", why: "A man who respects the land and handles firearms safely is trusted with both.", stats: ["outdoors", "prudence", "temperance"], arche: ["rancher", "protector"],
    bench: [["Study the four rules of firearm safety until you know them cold", "Sign up for a hunter education course with a parent", "Learn the parts of a rifle (unloaded and with an adult)"], ["Complete the hunter education course", "Pass the test", "Practice safe handling with an adult every week"], ["Shoot at a range with an adult and learn trigger control", "Learn field dressing and meat care from an expert", "Study wildlife and land rules in your state"], ["Take part in a supervised hunt or range day", "Teach a younger sibling the four safety rules", "Write down what respect for the animal and the land means to you"]],
    months: [["Learn the rules", "Sign up for class", "Study every week"], ["Take the course", "Pass the test", "Range visit with an adult"], ["Practice marksmanship", "Field dressing lesson", "Study wildlife"], ["Supervised hunt or range day", "Teach safety", "Plan next year"]],
    weekly: ["Dry-fire or safety practice with an adult", "Study one hunter ed chapter", "Clean and care for gear under supervision", "Spend time outside observing wildlife"], daily: ["Recite the four rules of firearm safety", "Observe one animal or track outside", "Keep gear in its place and locked up"] },
  { id: "sar", pillar: "outdoors", title: "Learn navigation and wilderness first aid like a search-and-rescue volunteer", why: "Knowing how to find your way and help an injured person makes you useful when it matters most.", stats: ["outdoors", "prudence", "fortitude"], arche: ["protector", "rancher", "pilot"],
    bench: [["Learn to read a topographic map and use a compass", "Take a basic first aid and CPR class", "Build a personal 10-essentials pack"], ["Navigate a short hike using only map and compass", "Learn to treat cuts, sprains, and burns", "Learn how to stay warm and dry in bad weather"], ["Plan and lead a day hike with a parent", "Practice a first-aid scenario with a friend", "Learn to use a GPS or phone map as backup"], ["Complete an overnight trip with a trusted adult", "Learn what to do if you are lost", "Meet a search-and-rescue volunteer and ask how they train"]],
    months: [["Map and compass basics", "First aid and CPR class", "Build your pack"], ["Short navigation hike", "Treat practice injuries", "Weather and shelter"], ["Lead a day hike", "Scenario practice", "GPS backup skills"], ["Overnight trip", "Lost-person plan", "Meet a SAR volunteer"]],
    weekly: ["One outdoor skills practice", "Study maps or first aid for 30 minutes", "Hike or walk with a pack", "Check and restock your pack"], daily: ["Say the direction you are facing", "Notice landmarks wherever you go", "Review one first aid step"] },
  { id: "mornings", pillar: "habits", title: "Own your mornings: 90 days of the same strong routine", why: "A good morning sets up a good day, and good days become a good life.", stats: ["temperance", "diligence", "fortitude"], arche: ["protector", "builder"],
    bench: [["Choose a simple 5-step morning routine", "Wake at the same time for 14 days", "Complete the routine 21 days in a row"], ["Hit 45 days with no more than 3 misses", "Move your phone out of the bedroom", "Add one new step"], ["Hit 70 days", "Keep the routine on vacation or weekends", "Help a sibling start their own"], ["Complete 90 days", "Write what changed in your days", "Pick your next 90-day challenge"]],
    months: [["Design the routine", "Set the alarm and lay out clothes", "Start tracking"], ["Add exercise or reading", "No phone first thing", "Adjust what is hard"], ["Keep it going while traveling", "Teach a sibling", "Review your tracker"], ["Finish 90 days", "Celebrate", "Plan the next challenge"]],
    weekly: ["Review your tracker on Sunday", "Go to bed on time 5 nights", "Plan tomorrow's top 3 tasks", "Reset your room and bag for the week"], daily: ["Wake up on time, make your bed", "Pray or read for 5 minutes", "Cold water, stretch, and a real breakfast"] },
  { id: "thirty", pillar: "habits", title: "Do a 30-day challenge every quarter and keep the best habit", why: "Short challenges prove you can change, and the best ones stick for life.", stats: ["temperance", "fortitude", "hope"], arche: ["protector", "pilot", "builder"],
    bench: [["Choose Q1's challenge (no sugary drinks, daily push-ups, or read 20 pages)", "Finish 30 days", "Write what was hardest"], ["Choose Q2's challenge and finish it", "Keep one habit from Q1", "Share your results with Dad"], ["Choose Q3's challenge and finish it", "Try something harder than before", "Keep your tracker every day"], ["Finish Q4's challenge", "Decide which 2 habits become permanent", "Set next year's challenges"]],
    months: [["Pick the challenge", "Start strong", "Finish and review"], ["Pick the next one", "Mid-challenge check-in", "Finish and review"], ["Go harder", "Do it with a buddy", "Finish and review"], ["Final challenge", "Choose permanent habits", "Plan next year"]],
    weekly: ["Check your tracker with a parent or friend", "Plan how to handle your hardest moment", "Reward yourself small, not with junk", "Write one line about how it is going"], daily: ["Do the challenge before noon", "Mark your tracker", "Skip the excuse and do it anyway"] },
  { id: "verses", pillar: "faith", title: "Memorize 12 key passages of Scripture, one a month", why: "Words you carry in your heart are there for you in the hardest moments.", stats: ["faith", "hope", "diligence"], arche: ["family", "protector"],
    bench: [["Choose 12 passages with your parent or pastor", "Memorize 3 passages", "Explain what each one means in your own words"], ["Memorize 6 total", "Recite them to a family member", "Use one verse in a real situation"], ["Memorize 9 total", "Write one passage out by hand", "Teach one passage to a sibling"], ["Memorize all 12", "Recite them from memory in one sitting", "Pick the one that will guide you next year"]],
    months: [["Choose your list", "Learn the first passage", "Review often"], ["Learn passages 4 to 6", "Review old ones", "Recite for family"], ["Learn passages 7 to 9", "Teach a sibling", "Write one out"], ["Learn passages 10 to 12", "Full recitation", "Choose your guiding verse"]],
    weekly: ["Review last week's verses", "Recite to a family member", "Talk through one passage at dinner", "Write one passage on a card and carry it"], daily: ["Say today's verse three times", "Read a few lines of Scripture", "Thank God for one thing"] },
  { id: "church", pillar: "faith", title: "Serve at church and lead your family in prayer", why: "Faith grows when it is lived out loud in service and at home.", stats: ["faith", "love", "leadership"], arche: ["family", "protector"],
    bench: [["Attend church or youth group every week for 12 weeks", "Ask a pastor or leader how you could help", "Lead a short family prayer at one dinner a week"], ["Take on a regular serving role", "Lead family prayer 3 times a week", "Talk with a mentor about one hard question"], ["Serve at a big church event", "Invite a friend to come with you", "Read a book about the faith with your dad"], ["Keep serving all year", "Lead family prayer at a holiday", "Write down how your faith has changed this year"]],
    months: [["Show up every week", "Ask how to serve", "Start dinner prayers"], ["Regular serving role", "Mentor conversation", "Prayer journal"], ["Big event help", "Invite a friend", "Father-son reading"], ["Holiday service", "Lead prayer", "Look back on the year"]],
    weekly: ["Attend worship and youth group", "Serve in your role", "Lead one family prayer", "Pray for 3 people by name"], daily: ["A short morning prayer", "Thank God before meals", "Pray for someone who is hard to love"] },
];
// PDF-BEGIN (hand-written PDF writer: Helvetica base-14 fonts, no libraries, no network)
export const W_R: number[] = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
export const W_B: number[] = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
export const PW = 612;
export const PH = 792;
export const PM = 54;
export const PCW = PW - 2 * PM;
export function pdfWin(s: string): string {
  const map: Record<number, number> = { 0x2013: 0x96, 0x2014: 0x97, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2026: 0x85, 0x2039: 0x8b, 0x203a: 0x9b, 0xb7: 0xb7, 0xa0: 0x20 };
  let o = "";
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x2192) { o += "->"; continue; }
    if (c >= 32 && c < 127) o += s[i];
    else if (map[c] !== undefined) o += String.fromCharCode(map[c] as number);
    else if (c === 10 || c === 9) o += " ";
    else o += "?";
  }
  return o;
}
export function pdfCharW(code: number, bold: boolean): number {
  if (code >= 32 && code <= 126) return (bold ? W_B : W_R)[code - 32] ?? 556;
  if (code === 0x96) return 556;
  if (code === 0x97 || code === 0x85) return 1000;
  if (code === 0x95) return 350;
  if (code === 0x91 || code === 0x92) return bold ? 278 : 222;
  if (code === 0x93 || code === 0x94) return bold ? 500 : 333;
  if (code === 0xb7 || code === 0x8b || code === 0x9b) return 333;
  return 556;
}
export function pdfWidth(s: string, size: number, bold: boolean): number {
  let w = 0;
  for (let i = 0; i < s.length; i++) w += pdfCharW(s.charCodeAt(i), bold);
  return (w * size) / 1000;
}
export function pdfEsc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
export function pdfWrap(raw: string, size: number, bold: boolean, maxW: number): string[] {
  const words = pdfWin(raw).split(" ").filter((w: string) => w.length > 0);
  const lines: string[] = [];
  let cur = "";
  const push = (): void => { if (cur.length > 0) lines.push(cur); cur = ""; };
  words.forEach((w0: string) => {
    let w = w0;
    while (pdfWidth(w, size, bold) > maxW) {
      let k = w.length - 1;
      while (k > 1 && pdfWidth(w.slice(0, k), size, bold) > maxW) k -= 1;
      push();
      lines.push(w.slice(0, k));
      w = w.slice(k);
    }
    const tryS = cur.length > 0 ? `${cur} ${w}` : w;
    if (pdfWidth(tryS, size, bold) <= maxW) cur = tryS;
    else { push(); cur = w; }
  });
  push();
  return lines.length > 0 ? lines : [""];
}

export interface PdfRow { cat: string; goal: string; why: string; bench: (string | null)[]; months: (string | null)[]; weekly: string[]; daily: string[] }
export interface PdfInput {
  title: string; subtitle: string; traits: string[]; careers: { name: string; pct: number; route: string }[]; pathLine: string;
  rows: PdfRow[]; months: string[]; qlabels: string[]; dateLine: string; brand?: string;
}
export const PDF_INK = "0.10 0.10 0.12";
export const PDF_GRAY = "0.38 0.38 0.42";
export const PDF_ACCENT = "0.10 0.24 0.42";

export function makePlanPdf(inp: PdfInput): Uint8Array {
  const pages: string[] = [];
  let cur = "";
  let y = PH - PM;
  const newPage = (): void => { if (cur.length > 0) pages.push(cur); cur = ""; y = PH - PM; };
  const ensure = (h: number): void => { if (y - h < PM + 12) newPage(); };
  const text = (x: number, yy: number, s: string, size: number, bold: boolean, color: string): void => {
    cur += `BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td (${pdfEsc(s)}) Tj ET\n`;
  };
  const para = (s: string, size: number, bold: boolean, color: string, indent: number, gap: number): void => {
    const lines = pdfWrap(s, size, bold, PCW - indent);
    const lh = size * 1.3;
    ensure(lines.length * lh);
    lines.forEach((ln: string) => { y -= lh; text(PM + indent, y, ln, size, bold, color); });
    y -= gap;
  };
  const item = (label: string, labelW: number, s: string, boxed: boolean): void => {
    const size = 10;
    const lh = 13;
    const xText = PM + 14 + labelW;
    const lines = pdfWrap(s, size, false, PW - PM - xText);
    ensure(lines.length * lh + 3);
    lines.forEach((ln: string, k: number) => {
      y -= lh;
      if (k === 0) {
        if (boxed) cur += `0.5 w ${PDF_GRAY} RG ${(PM + 2).toFixed(2)} ${(y - 0.5).toFixed(2)} 7.5 7.5 re S\n`;
        else if (label.length > 0) text(PM + 2, y, label, size, true, PDF_ACCENT);
        else text(PM + 3, y, pdfWin("\u2022"), size, false, PDF_GRAY);
      }
      text(xText, y, ln, size, false, PDF_INK);
    });
    y -= 3;
  };
  const labelItem = (label: string, s: string, lw0?: number): void => {
    const size = 10;
    const lh = 13;
    const lw = lw0 ?? 78;
    const xText = PM + 14 + lw;
    const lines = pdfWrap(s, size, false, PW - PM - xText);
    ensure(lines.length * lh + 3);
    lines.forEach((ln: string, k: number) => {
      y -= lh;
      if (k === 0) text(PM + 2, y, pdfWin(label), size, true, PDF_ACCENT);
      text(xText, y, ln, size, false, PDF_INK);
    });
    y -= 3;
  };
  const h3 = (s: string): void => {
    ensure(40);
    y -= 8;
    para(s, 11, true, PDF_ACCENT, 0, 1);
    cur += `0.6 w ${PDF_ACCENT} RG ${PM} ${(y - 2).toFixed(2)} m ${PW - PM} ${(y - 2).toFixed(2)} l S\n`;
    y -= 6;
  };

  // Header
  const brand = inp.brand ?? "Blueprint for a Life";
  text(PM, y - 10, brand.toUpperCase(), 10, true, PDF_ACCENT);
  y -= 14;
  para("My 2027 Plan", 26, true, PDF_INK, 0, 2);
  para(inp.subtitle, 13, false, PDF_INK, 0, 2);
  para(inp.dateLine, 9, false, PDF_GRAY, 0, 6);
  if (inp.traits.length > 0) {
    h3("Top traits I'll need");
    inp.traits.forEach((s: string, i: number) => labelItem(`${i + 1}.`, s, 16));
  }
  if (inp.careers.length > 0) {
    h3("Careers that fit me");
    inp.careers.forEach((c: { name: string; pct: number; route: string }, i: number) => labelItem(`${i + 1}.`, `${c.name} (${c.pct}% fit). ${c.route}`, 16));
    if (inp.pathLine.length > 0) para(inp.pathLine, 9, false, PDF_GRAY, 0, 4);
  }

  if (inp.rows.length === 0) {
    para("No goals are selected. Choose some in the plan and download again.", 11, false, PDF_INK, 0, 4);
  }
  inp.rows.forEach((r: PdfRow) => {
    if (cur.length > 0) newPage();
    y -= 14;
    cur += `${PDF_ACCENT} rg ${PM} ${(y - 6).toFixed(2)} ${PCW} 22 re f\n`;
    text(PM + 8, y, pdfWin(r.cat.toUpperCase()), 11, true, "1 1 1");
    y -= 14;
    para(`Annual goal: ${r.goal}`, 13, true, PDF_INK, 0, 2);
    para(r.why, 10, false, PDF_GRAY, 0, 4);
    const benches = r.bench.map((b: string | null, q: number) => ({ b, q })).filter((x: { b: string | null; q: number }) => x.b !== null);
    if (benches.length > 0) {
      h3("Quarterly benchmarks");
      benches.forEach((x: { b: string | null; q: number }) => labelItem(inp.qlabels[x.q] ?? `Q${x.q + 1}`, x.b ?? ""));
    }
    const ms = r.months.map((b: string | null, m: number) => ({ b, m })).filter((x: { b: string | null; m: number }) => x.b !== null);
    if (ms.length > 0) {
      h3("Monthly focus, January to December 2027");
      ms.forEach((x: { b: string | null; m: number }) => labelItem(inp.months[x.m] ?? "", x.b ?? ""));
    }
    if (r.weekly.length > 0) {
      h3("Every week");
      r.weekly.forEach((s: string) => item("", 0, s, true));
    }
    if (r.daily.length > 0) {
      h3("Every day");
      r.daily.forEach((s: string) => item("", 0, s, true));
    }
    y -= 6;
  });
  if (cur.length > 0) pages.push(cur);

  // Footers
  const total = pages.length;
  const finished = pages.map((c: string, i: number) => `${c}BT /F1 8 Tf ${PDF_GRAY} rg ${PM} 30 Td (${pdfEsc(pdfWin(`${brand}  \u00b7  ${inp.title}`))}) Tj ET\nBT /F1 8 Tf ${PDF_GRAY} rg ${PW - PM - 50} 30 Td (Page ${i + 1} of ${total}) Tj ET\n`);

  // Objects
  const objs: string[] = [];
  const kids: string[] = [];
  finished.forEach((_c: string, i: number) => { kids.push(`${5 + 2 * i} 0 R`); });
  objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${total} >>`;
  objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  finished.forEach((c: string, i: number) => {
    objs[5 + 2 * i] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`;
    objs[6 + 2 * i] = `<< /Length ${c.length} >>\nstream\n${c}endstream`;
  });
  const infoId = 5 + 2 * total;
  const d = new Date();
  const p2 = (n: number): string => (n < 10 ? `0${n}` : `${n}`);
  const stamp = `D:${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
  objs[infoId] = `<< /Title (${pdfEsc(pdfWin(`My 2027 Plan - ${inp.title}`))}) /Author (${pdfEsc(brand)}) /Producer (${pdfEsc(brand)}) /CreationDate (${stamp}) >>`;
  let out = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n";
  const offs: number[] = [];
  for (let k = 1; k <= infoId; k++) {
    offs[k] = out.length;
    out += `${k} 0 obj\n${objs[k] ?? ""}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${infoId + 1}\n0000000000 65535 f \n`;
  for (let k = 1; k <= infoId; k++) out += `${String(offs[k] ?? 0).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${infoId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return bytes;
}
