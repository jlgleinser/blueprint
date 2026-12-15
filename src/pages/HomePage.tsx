import { SiteNav } from "./SiteNav";

const STEPS = [
  {
    title: "You open the account",
    text: "A parent or guardian who is 18 or older signs up, then invites a son who is 13 or older. He chooses his own username and password from that invite.",
  },
  {
    title: "You enroll him, privately",
    text: "You enter what you already know: name, age, school, where you live, interests, and anything about health or learning that should stay with you. Then you rank what you most want for him this year. He confirms or corrects the facts. He never sees your notes.",
  },
  {
    title: "He ranks, then gets a year",
    text: "Twenty-one questions ask him to put four real choices in order, the same stack rank from the first question to the last. Those rankings build a one-year plan he can check off: goals, quarterly benchmarks, and monthly, weekly, and daily routines.",
  },
  {
    title: "You keep adjusting it",
    text: "Each time he logs back in, a short check-in can refine the plan. You can rewrite his map in plain English, preview the change, and undo it. Reminder emails are optional.",
  },
];

const FEATURES = [
  {
    title: "Parent account, then his invite",
    text: "Only an adult creates the first account. You can invite more than one child, and a second parent or guardian. Each adult only sees the children linked to them.",
  },
  {
    title: "Enrollment and a private survey",
    text: "The invite form covers his name, birth date or age, school stage, school type, state, time zone, email, interests, and abilities. The guidance survey is a stack rank of your priorities, the concerns you tick, how urgent it feels, and a few open questions. That writing stays on your dashboard.",
  },
  {
    title: "A year plan he can track",
    text: "The plan draws on categories such as body, character, mind, faith and family, school and career, money, leadership, service, friendships, craft, the outdoors, and habits. He keeps a handful in view, can edit a saved plan, and can copy it or download a PDF.",
  },
  {
    title: "A life map of the long decisions",
    text: "Beside the year plan is a map of major decisions by stage of life: education, work, money, health, character, faith, relationships, family, friendship, home, citizenship, skills, safety, and legacy. There are two public maps, young men and young women, with the same stages. A signed-in child's plan is highlighted on their own map.",
  },
  {
    title: "Check-ins when he returns",
    text: "After onboarding, a later login can ask about five new questions written for him. Answers may shift trait weights, career ideas, and plan suggestions. If a check-in cannot be written, he still has the plan. A crisis-sounding answer is not sent on, and the screen points him to a parent or to 988.",
  },
  {
    title: "Reminders, and edits you can undo",
    text: "You can turn on a daily email, a weekly email, or both, at a time in his time zone, after he confirms his address. Each note lists what is due, a link that opens the plan, and a link to pause. You can request a summary to your own verified email. You can also describe a map change in a sentence, preview it, confirm it, and undo it.",
  },
];

const FAQ = [
  {
    q: "Who can create an account?",
    a: "A parent or guardian who is 18 or older. A son who is 13 or older joins with the invite you send. He does not create the first account. Anyone under 13 is refused, and nothing about that attempt is saved.",
  },
  {
    q: "Why do you ask for a birthday?",
    a: "Only when a parent signs up, so the server can check that the new account is 18 or older. Log in asks for email and password. It does not ask for a birthday, and a login that includes one is refused.",
  },
  {
    q: "Will he read what I wrote?",
    a: "No. Health notes and the guidance survey stay on your side. He sees his own answers, his plan, and goals you confirm. Check-in questions are not supposed to quote your private notes. If a draft does, it is dropped.",
  },
  {
    q: "What do the emails do?",
    a: "They are off until you turn them on. Daily, weekly, or both, in his time zone, and only after he confirms his email. He can pause them from the message. If he does, you are told. Password reset uses the same mail path.",
  },
  {
    q: "Can I change the plan after it is saved?",
    a: "Yes. He can edit the saved year plan. You can propose a change to his life map in ordinary language, read the preview, confirm it, or undo it. The history of those edits stays on his page.",
  },
];

export function HomePage() {
  return (
    <div className="app home">
      <SiteNav />
      <section className="home-hero">
        <div>
          <p className="kicker">Parents guiding sons, 13 and up</p>
          <h2>A deliberate plan for the man he is becoming.</h2>
          <p className="home-lead">Blueprint for a Life helps you walk a son toward a life he chose on purpose. You sign up, invite him, and keep a private picture of what you hope for. He ranks what matters and leaves with a year he can practice. The longer map of decisions stays beside that year, from school and work through the commitments that come later.</p>
          <div className="row hero-actions">
            <a className="btn primary" href="/signup">Sign up</a>
            <a className="btn" href="/login">Log in</a>
          </div>
          <p className="faint">Sign up is for a parent or guardian, 18 or older. It asks for your name, email, password, and birthday. Log in asks only for email and password.</p>
        </div>
        <figure className="hero-art">
          <img src="/art/balanced-athletic.jpg" alt="Illustrated portrait of a young man, the kind of character the blueprint builder draws as answers come in." />
        </figure>
      </section>

      <section className="section-block">
        <p className="kicker">How it works</p>
        <h2>Four steps, then a plan you can both see</h2>
        <div className="home-steps">
          {STEPS.map((step, index) => (
            <article className="panel" key={step.title}>
              <p className="step-index">{index + 1}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="kicker">What is in the app</p>
        <h2>The pieces you actually get</h2>
        <div className="home-features">
          {FEATURES.map((feature) => (
            <article className="panel" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block panel">
        <p className="kicker">Look around before you sign up</p>
        <h2>The map is public. The docs explain the rest.</h2>
        <p>You can read either life map without an account: <a href="/map">young men</a> or <a href="/map?for=young-women">young women</a>. The docs cover how to read them, each area of life, how check-ins are guarded, and what stays private.</p>
        <div className="row">
          <a className="btn primary" href="/map">Open the life map</a>
          <a className="btn" href="/docs/index">Read the docs</a>
        </div>
      </section>

      <section className="section-block">
        <p className="kicker">Questions</p>
        <h2>Before you create an account</h2>
        <div className="faq">
          {FAQ.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <p className="faint">Longer answers live in the <a href="/docs/faq">FAQ</a>, the <a href="/docs/parent-guide">parent guide</a>, and <a href="/docs/privacy">privacy</a>.</p>
      </section>
    </div>
  );
}
