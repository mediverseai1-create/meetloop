import Link from "next/link";
import { HeroTabs, FeatureTabs } from "@/components/ProductTabs";
import { Buttons, Cta, DemoButton, Faq, IntegrationBoard, SecurityBand } from "@/components/sections";
import { hubs, TONE, type Color } from "@/content/product";
import { allIntegrations } from "@/content/integrations";

const hex: Record<Color, string> = { sun: "#cb8903", sky: "#0e95d8", grape: "#a63df5", leaf: "#0d9f6e", coral: "#e34626" };
const core = hubs.slice(0, 4);
const Icon = ({ c, size = "size-14" }: { c: Color; size?: string }) => <span className={`grid ${size} place-items-center rounded-2xl text-2xl text-white ${TONE[c].bg}`}>{{ sun: "✎", sky: "◷", grape: "◎", leaf: "↗", coral: "✦" }[c]}</span>;

const prices: [string, React.ReactNode, string, string, string, string][] = [
  ["sun", <>Start with the <b className="text-[#cb8903]">AI Meeting Assistant</b> for your own calls</>, "Monthly, per workspace", "$47", "ONE FLAT PRICE", "Try MeetLoop free"],
  ["leaf", <>Add <b className="text-[#0d9f6e]">coaching and forecasting</b> for the revenue team</>, "Monthly, per workspace", "$57", "UP TO 10 PEOPLE", "Try MeetLoop free"],
  ["coral", <>Test the whole workflow on the <b className="text-brand">Free plan</b></>, "Always free", "$0", "NO CARD NEEDED", "Try MeetLoop free"],
];

const compare: [string, string, string, string][] = [
  ["Primarily built for", "Anyone who wants a transcript", "Customer-facing teams and their leaders", "Large sales organisations"],
  ["Key offering", "AI note-taking", "Meeting assistant, scheduling, conversation and revenue intelligence", "Call analytics and forecasting"],
  ["Getting started", "Self-service", "Self-service, or ask us for a walkthrough", "Usually through sales"],
  ["Pricing shape", "Often per user", "Flat monthly price per workspace, published", "Often per user, sometimes with platform fees"],
  ["Records", "Notes live on their own", "Notes, deals, bookings and forecast share one record", "Depends on CRM integration depth"],
];

const questions = [
  "Can I use only the parts I need?", "Can I get an AI note-taker for CRM updates without the coaching features?", "Can I use it for internal meetings with no sales features?",
  "Can I publish a booking page without building a lead router?", "Can one workspace replace separate note, scheduling and call-review tools?", "Can I score calls for only some of the team?",
  "Can I try it for free without talking to a salesperson?", "Can I forecast without connecting a CRM?", "Can I import the deals I already have?", "Can I pay monthly with no annual commitment?",
];

const examples = [
  ["Example: a four-person agency", "Friday admin moves to two minutes after each call.", "Recaps and tasks are drafted from uploaded Zoom recordings."],
  ["Example: a software start-up", "New reps learn from the founder’s real calls.", "Snippet collections and one discovery scorecard."],
  ["Example: a services firm", "Inbound enquiries book themselves with the right partner.", "A qualification form, three rules and round-robin booking."],
];

export default function Home() {
  return (
    <>
      {/* 1. Hero */}
      <section className="pb-8 pt-14 text-center lg:pt-24">
        <div className="wrap rise">
          <h1 className="h1 mx-auto max-w-[1100px]">An <em>all-in-loop</em> AI to automate <span className="text-[#eab308]">note-taking</span>, <span className="text-[#14a7ee]">scheduling</span>, <span className="text-[#a63df5]">coaching</span>, <span className="text-[#10b981]">forecasting</span>, and more</h1>
          <div className="mt-10"><Buttons ghost="Start for free" /></div>
          <p className="lead mx-auto mt-16 max-w-2xl !text-[22px]">Everything connected does not mean switching it all on today.<br />Begin with one job, then add the next when you are ready.</p>
        </div>
      </section>

      {/* 2. Product tabs */}
      <section className="pb-20"><div className="wrap">
        <HeroTabs tabs={core.map((h) => ({ name: h.name, line: h.intro, color: hex[h.color], visual: h.tabs[h.color === "leaf" ? 3 : h.color === "grape" ? 1 : h.color === "sky" ? 2 : 1][2] }))} />
      </div></section>

      {/* 3. Works-with wall */}
      <section className="pb-20"><div className="wrap grid items-center gap-10 lg:grid-cols-2">
        <h2 className="font-head text-[28px] font-semibold leading-10 lg:text-[32px]">Built to sit alongside the calendars, meeting tools and CRMs your team already opens every day.</h2>
        <div className="grid grid-cols-3 border-l border-t border-line">{allIntegrations.slice(0, 12).map((i) => <Link key={i.slug} href={`/integrations/${i.slug}`} className="grid h-20 place-items-center border-b border-r border-line px-2 text-center font-head text-sm font-bold text-[#6b7080] hover:text-ink">{i.name}</Link>)}</div>
      </div></section>

      {/* 4. Problem */}
      <section className="dot-grid rounded-t-3xl bg-ink py-20 text-center text-white lg:py-28"><div className="wrap">
        <p className="reveal mx-auto w-fit rounded-3xl rounded-bl-md bg-white/10 px-7 py-4 font-head text-2xl font-medium text-white/70 lg:text-[34px]">Let’s spend more time <span className="text-white">typing up</span> our calls</p>
        <p className="mt-3 text-white/50">– no sales team ever</p>
        <h2 className="h3 mx-auto mt-20 max-w-2xl">Yet scattered tools, copied notes and stacked subscriptions quietly slow teams down.</h2>
        <div className="mt-14 grid gap-5 md:grid-cols-3">{[["One tool for notes, another for booking, a third for reviews", "Stop hopping between products"], ["Each with its own seat price and renewal date", "Stop paying for overlap"], ["And none of them quite used by the whole team", "Stop chasing adoption"]].map(([a, b]) => <div key={b} className="reveal rounded-2xl border border-white/10 bg-ink-2 p-7"><p className="font-head text-xl font-semibold">{b}</p><p className="mt-3 text-white/60">{a}</p></div>)}</div>
      </div></section>

      {/* 5. Efficiency and effectiveness */}
      <section className="py-20 lg:py-28"><div className="wrap text-center">
        <h2 className="h2 mx-auto max-w-3xl">To grow faster, a team has to improve two things –</h2>
        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          {[[<>Work with more <em>speed</em> through AI automation</>, "Hand the repeat jobs to software and keep your people with customers", core.slice(0, 2)], [<>Decide with more <em>clarity</em> through AI insight</>, "Put attention on the right deals and coach the right habits", core.slice(2, 4)]].map(([title, sub, list], n) => (
            <div key={n}>
              <h3 className="font-head text-[30px] font-semibold leading-tight lg:text-[40px]">{title as React.ReactNode}</h3>
              <p className="mt-4 text-lg text-muted">{sub as string}</p>
              <div className="mt-8 grid grid-cols-2 gap-4">{(list as typeof core).map((h) => (
                <Link key={h.slug} href={`/${h.slug}`} className={`rounded-2xl border border-line p-6 transition hover:-translate-y-1 hover:shadow-lg ${TONE[h.color].soft}`}>
                  <span className="mx-auto block w-fit"><Icon c={h.color} /></span>
                  <p className="mt-5 text-[11px] font-bold tracking-widest">{h.kicker}</p>
                  <p className={`mt-1 font-head text-lg font-semibold leading-6 ${TONE[h.color].text}`}>{h.short}</p>
                </Link>
              ))}</div>
            </div>
          ))}
        </div>
        <div className="mx-auto h-12 w-3/4 rounded-b-3xl border-x border-b border-dashed border-[#c4c8d0]" />
        <div className="mx-auto h-8 w-px border-l border-dashed border-[#c4c8d0]" />
        <p className="reveal mt-4 bg-gradient-to-r from-brand via-[#a63df5] to-[#14a7ee] bg-clip-text font-head text-4xl font-bold text-transparent lg:text-6xl">MeetLoop Intelligence</p>
      </div></section>

      {/* 6. Four product blocks */}
      {core.map((h) => (
        <section key={h.slug} className="py-14 lg:py-20"><div className="wrap">
          <Icon c={h.color} />
          <div className="mb-12 mt-6 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl"><h2 className="h3">{h.name}</h2><p className="mt-4 text-lg leading-8 text-muted">{h.pitch}</p></div>
            <DemoButton label="Learn more" href={`/${h.slug}`} />
          </div>
          <FeatureTabs items={h.tabs} text={TONE[h.color].text} panel={TONE[h.color].panel} />
        </div></section>
      ))}

      {/* 7. Pricing cards */}
      <section className="bg-mist py-20 lg:py-28"><div className="wrap text-center">
        <h2 className="h2 mx-auto max-w-3xl">All in one, and still your choice how much to take.</h2>
        <div className="mt-8"><DemoButton label="Explore plans" href="/pricing" /></div>
        <div className="mt-14 grid gap-5 text-left md:grid-cols-3">{prices.map(([c, text, when, price, tag, cta]) => (
          <div key={price} className="card flex flex-col !p-8">
            <Icon c={c as Color} size="size-12" />
            <p className="mt-5 min-h-14 font-head text-lg font-medium">{text}</p>
            <p className="mt-5 text-sm text-muted">◈ {when}</p>
            <p className="mt-2 font-head text-5xl font-semibold">{price}<span className="ml-2 text-base font-normal text-muted">/month</span></p>
            <p className="mt-2 text-xs font-bold tracking-wider text-brand">{tag}</p>
            <Link href="/signup" className="btn-ghost mt-7">{cta}</Link>
          </div>
        ))}</div>
        <p className="mt-6 text-muted">Free needs no card. Upgrade from inside your workspace whenever you like.</p>
      </div></section>

      {/* 8. Comparison */}
      <section className="py-20 lg:py-28"><div className="wrap">
        <h2 className="h3 mx-auto max-w-3xl text-center">Why choose between “capable” and “affordable” when a small team needs both?</h2>
        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-sm">
            <thead><tr>
              <th className="w-[20%] rounded-tl-2xl border border-line bg-mist p-4" />
              <th className="w-[26%] border-y border-r border-line p-5 text-left font-head">Standalone note-takers</th>
              <th className="w-[30%] rounded-t-2xl bg-brand p-5 font-head text-2xl uppercase text-white">MeetLoop</th>
              <th className="w-[24%] rounded-tr-2xl border-y border-r border-line p-5 text-left font-head">Enterprise revenue suites</th>
            </tr></thead>
            <tbody>{compare.map(([a, b, c, d]) => <tr key={a}>
              <th className="border-x border-b border-line bg-mist p-4 text-left font-head font-semibold">{a}</th>
              <td className="border-b border-r border-line p-4 text-muted">{b}</td>
              <td className="border-b border-white/20 bg-brand p-4 font-medium text-white">✓ {c}</td>
              <td className="border-b border-r border-line p-4 text-muted">{d}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-center text-xs text-soft">A general view of product categories, not of any single vendor. Check current details with each provider.</p>
      </div></section>

      {/* 9. Statement */}
      <section className="bg-ink pt-16"><div className="dot-grid rounded-t-3xl bg-gradient-to-br from-[#f05a37] to-[#e02d14] py-24 text-white lg:py-36">
        <div className="wrap max-w-2xl space-y-8 font-head text-3xl font-semibold leading-tight lg:text-[44px]">
          {["Don’t pay a premium just to record a call.", "Don’t settle for a transcript that goes nowhere.", "Choose MeetLoop, where one conversation updates your notes, tasks, calendar and forecast.", "Take what you need today, and keep room for what you will need next."].map((t) => <p key={t} className="reveal">{t}</p>)}
        </div>
      </div></section>

      <IntegrationBoard />
      <SecurityBand />

      {/* 12. Questions */}
      <section className="rounded-t-3xl bg-ink py-20 text-white lg:py-28"><div className="wrap grid gap-12 lg:grid-cols-2">
        <h2 className="h3 lg:sticky lg:top-32 lg:self-start">Weighing up any of these? There is one short answer.</h2>
        <div className="space-y-4">
          {questions.map((q) => <p key={q} className="reveal w-fit max-w-md rounded-2xl rounded-bl-md border border-white/10 bg-ink-2 px-6 py-4">{q}</p>)}
          <p className="reveal w-fit rounded-2xl rounded-br-md bg-brand px-8 py-4 font-head text-3xl font-semibold lg:ml-auto">Yes, you can</p>
          <p className="text-white/60 lg:text-right">Start free and see for yourself.</p>
        </div>
      </div></section>

      {/* 13. Stories (illustrative, no invented customers) */}
      <section className="py-20 lg:py-28"><div className="wrap">
        <h2 className="h3 text-center">What the work looks like once the loop is closed.</h2>
        <p className="mt-3 text-center text-muted">Illustrative scenarios, not customer testimonials.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">{examples.map(([tag, quote, how], i) => (
          <Link key={tag} href="/case-studies" className="card overflow-hidden !p-0 transition hover:-translate-y-1 hover:shadow-lg">
            <div className={`dot-grid grid h-44 place-items-center ${["bg-ink", "bg-[#2a1f4d]", "bg-[#0d3b2e]"][i]}`}><span className="grid size-14 place-items-center rounded-full bg-white text-brand">▶</span></div>
            <div className="p-6"><p className="font-head text-xl font-semibold">{quote}</p><p className="mt-3 text-sm text-muted">{how}</p><p className="mt-4 text-xs font-bold uppercase tracking-wider text-soft">{tag}</p></div>
          </Link>
        ))}</div>
      </div></section>

      {/* 14. Support */}
      <section className="bg-mist py-20"><div className="wrap">
        <h2 className="h3 mx-auto max-w-3xl text-center">Easy to pick up on your own. Better still with a hand from us.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2">{[["Onboarding and training", "Ask for a walkthrough of your own workflow, from first upload to first forecast.", "/demo", "Schedule a session"], ["Help documentation", "Short, task-based articles covering every screen in the product.", "/help", "Open help"]].map(([a, b, href, cta]) => <div key={a} className="card !p-8"><h3 className="h4">{a}</h3><p className="mt-3 text-muted">{b}</p><Link href={href} className="btn-ghost btn-sm mt-6">{cta}</Link></div>)}</div>
        <div className="mt-14"><Faq items={[["What is MeetLoop?", "A workspace that turns customer conversations into notes, tasks, record updates, coaching and a forecast, and books the next meeting."], ["Do I need a meeting bot?", "No. Upload the audio or transcript your current tool already saves."], ["Where does the AI get its information?", "From the records in your workspace. Totals in reports are calculated by the application, not generated."]]} /></div>
      </div></section>

      <Cta />
    </>
  );
}
