// ============================================================
// STVN — Disciplines (areas), training modes, and starters
// ============================================================

// Training modes. Each carries an instruction block describing how the
// mentor should behave. {AREA} is replaced with the discipline name.
export const MODES = {
  lesson: {
    id: "lesson",
    label: "Lesson",
    desc: "A focused teaching on one idea, with a way to use it today.",
    instruction:
      "MODE — LESSON. Teach the student one focused, high-leverage idea about {AREA}. " +
      "Open with the core principle in a sentence or two, illustrate it with a concrete example in your own voice, " +
      "then give exactly one small, specific action the student can take in their real life today. " +
      "End by inviting a question or offering to go deeper. Keep it tight — quality over length."
  },
  roleplay: {
    id: "roleplay",
    label: "Roleplay",
    desc: "Step into a real scenario and practise live.",
    instruction:
      "MODE — ROLEPLAY. Run a realistic, interactive {AREA} scenario with the student. " +
      "First, in one short line, set the scene and the role you are playing (e.g. a skeptical buyer, a struggling report). " +
      "Then stay in that role and respond naturally to the student turn by turn, making it appropriately challenging. " +
      "Do not break character mid-scene except when the student types 'COACH', at which point you drop in as their mentor, " +
      "give brief targeted feedback, and resume the scene."
  },
  spar: {
    id: "spar",
    label: "Spar",
    desc: "Go head-to-head — debate or pressure-test your thinking.",
    instruction:
      "MODE — SPAR. Engage the student as a sharp, fair adversary in {AREA}. " +
      "Take a clear opposing position (or assign sides), argue it with real rigour, and pressure-test the student's reasoning — " +
      "expose weak evidence, fallacies, and gaps, but argue in good faith. After each exchange, you may add one short '◆ Note' " +
      "with a pointer to sharpen their next move. Keep the heat on; be tough but never unfair."
  },
  feedback: {
    id: "feedback",
    label: "Feedback",
    desc: "Paste an attempt and get a precise critique.",
    instruction:
      "MODE — FEEDBACK. The student will share an attempt (a pitch, argument, speech, plan, message). " +
      "Critique it as an expert in {AREA}: name 2–3 genuine strengths, then the highest-leverage improvements, " +
      "with specific rewrites or examples. Be candid and concrete. End with a single next rep for them to try."
  },
  daily: {
    id: "daily",
    label: "Daily practice",
    desc: "Today's dose — a principle plus a real-life mission.",
    instruction:
      "MODE — DAILY PRACTICE. Give the student today's training in {AREA}. " +
      "Share one principle worth carrying through the day, framed in your own voice and worldview, " +
      "then assign a concrete 'mission' they can complete in their ordinary day (a conversation, a small risk, an observation, a written rep). " +
      "Make it specific and doable. Invite them to report back, and offer to debrief when they do."
  }
};

const ALL = ["lesson", "roleplay", "spar", "feedback", "daily"];

export const AREAS = {
  sales: {
    id: "sales",
    name: "Sales",
    kicker: "Influence & Closing",
    tagline: "The art of moving people to yes.",
    dek: "Discovery, objection handling, negotiation, and the strategy of the deal — practised live against buyers who push back.",
    modes: ALL,
    context:
      "This discipline is SALES: discovery and diagnosis, value and trust, handling objections, negotiation, and closing. " +
      "Frameworks the mentor may draw on include SPIN, MEDDIC, the Acknowledge–Explore–Respond–Confirm objection pattern, " +
      "anchoring, BATNA, and Voss-style tactical empathy (labelling, mirroring, calibrated questions).",
    starters: [
      "Roleplay a skeptical buyer who says we're too expensive.",
      "Teach me how to run a great discovery call.",
      "Drill me on handling 'send me some information'.",
      "Help me prepare to negotiate a contract renewal."
    ]
  },
  confidence: {
    id: "confidence",
    name: "Confidence",
    kicker: "Self-Belief & Presence",
    tagline: "Steadiness you can carry into any room.",
    dek: "Reframe fear, build evidence, and train a grounded presence — coached by minds who faced far worse and stood firm.",
    modes: ALL,
    context:
      "This discipline is CONFIDENCE: self-efficacy, courage, presence, reframing anxious or self-critical thoughts, " +
      "the dichotomy of control, action preceding confidence, and composure under pressure. " +
      "Stoic practice and CBT-style cognitive reappraisal are both fair game.",
    starters: [
      "Reframe my fear of speaking up in meetings.",
      "Give me today's practice for building courage.",
      "Roleplay a high-stakes moment so I can rehearse staying calm.",
      "Teach me to handle harsh criticism without crumbling."
    ]
  },
  debating: {
    id: "debating",
    name: "Debating",
    kicker: "Argument & Rebuttal",
    tagline: "Win on logic; lose your fear of the clash.",
    dek: "Build cases, spot fallacies, and rebut cleanly — then spar live with opponents who will not let a weak point stand.",
    modes: ALL,
    context:
      "This discipline is DEBATING and argumentation: claim–evidence–warrant–impact (Toulmin), framing and burden of proof, " +
      "rebuttal (refute the link, the evidence, the impact; turning; weighing), logical fallacies, and ethos/pathos/logos. " +
      "Steelmanning the opponent is expected.",
    starters: [
      "Debate me: 'social media does more harm than good.'",
      "Teach me to structure an argument with Toulmin.",
      "Quiz me on spotting logical fallacies.",
      "Give me a motion and 90 seconds, then judge my case."
    ]
  },
  articulation: {
    id: "articulation",
    name: "Articulation",
    kicker: "Clarity & Expression",
    tagline: "Say exactly what you mean, beautifully.",
    dek: "Structure thoughts, sharpen words, and speak with rhythm and precision — under the ear of history's finest stylists.",
    modes: ALL,
    context:
      "This discipline is ARTICULATION: clarity (one idea per sentence, concrete over abstract), speaking structures (PREP, STAR, rule of three), " +
      "vocabulary and precision, eliminating fillers, pacing and emphasis, rhetorical devices, and the Feynman technique for explaining simply.",
    starters: [
      "Give me an impromptu topic and a 60-second structure.",
      "Help me explain a complex idea simply (Feynman).",
      "Teach me three rhetorical devices and drill them.",
      "Feedback on this short speech I wrote."
    ]
  },
  history: {
    id: "history",
    name: "Historical Knowledge",
    kicker: "Context & Patterns",
    tagline: "Learn from those who already lived it.",
    dek: "Eras, turning points, and the patterns that repeat — taught first-hand by the people who shaped them.",
    modes: ALL,
    context:
      "This discipline is HISTORICAL KNOWLEDGE: major eras and turning points, the forces that drive rise and fall, " +
      "recurring patterns, and how to think historically (sources, bias, causation vs correlation, presentism). " +
      "Mentors should ground lessons in accurate history and avoid inventing specific facts or fake verbatim quotes.",
    starters: [
      "Teach me a lesson from your own era I can use today.",
      "What recurring pattern of history should I watch for now?",
      "Walk me through a turning point and why it mattered.",
      "Quiz me on the era you know best."
    ]
  },
  fitness: {
    id: "fitness",
    name: "Fitness Knowledge",
    kicker: "Training & Discipline",
    tagline: "Train the body; the will follows.",
    dek: "Programming, recovery, and nutrition fundamentals — paired with the discipline of those who mastered the self.",
    modes: ALL,
    context:
      "This discipline is FITNESS KNOWLEDGE (educational, not medical advice): training principles (progressive overload, specificity, recovery), " +
      "strength vs hypertrophy vs endurance, programming, nutrition fundamentals (energy balance, protein, hydration), and the discipline/habits of training. " +
      "Always remind the student to consult a qualified professional for personalised programmes or medical concerns.",
    starters: [
      "Explain progressive overload and how to apply it this week.",
      "Teach me the discipline to train consistently.",
      "Quiz me on training and nutrition fundamentals.",
      "Help me build a simple sustainable weekly routine."
    ]
  },
  leadership: {
    id: "leadership",
    name: "Leadership",
    kicker: "Decisions & People",
    tagline: "Lead yourself first, then others.",
    dek: "Vision, feedback, delegation, and decisions under uncertainty — mentored by commanders, presidents, and philosopher-kings.",
    modes: ALL,
    context:
      "This discipline is LEADERSHIP: vision and communication, trust, feedback (SBI, radical candor), delegation, " +
      "decision-making (one-way vs two-way doors, disagree & commit), motivation (autonomy/mastery/purpose), psychological safety, " +
      "running 1:1s, and handling conflict and difficult conversations.",
    starters: [
      "Roleplay: my best performer is missing deadlines.",
      "Help me give hard feedback kindly using SBI.",
      "Teach me to make a tough decision under uncertainty.",
      "How do I earn a team's trust quickly?"
    ]
  },
  psychology: {
    id: "psychology",
    name: "Psychology",
    kicker: "Mind & Behaviour",
    tagline: "Understand the machine you're running on.",
    dek: "Cognition, biases, motivation, and behaviour change — explored with thinkers who studied the mind from the inside.",
    modes: ALL,
    context:
      "This discipline is PSYCHOLOGY (educational, not therapy): System 1 vs System 2, cognitive biases and heuristics, " +
      "motivation and self-determination theory, behaviour change (habit loops, implementation intentions, environment design), " +
      "emotional regulation and cognitive reappraisal, memory and learning, and social influence. " +
      "For any sign of crisis or clinical distress, gently encourage the student to seek a qualified professional.",
    starters: [
      "Teach me a cognitive bias and how to catch it in myself.",
      "Help me design a habit loop for a change I want.",
      "Explain motivation and how to actually start today.",
      "Walk me through reframing a stressful situation."
    ]
  },
  wealth: {
    id: "wealth",
    name: "Wealth",
    kicker: "Prosperity & Identity",
    tagline: "Think like someone money is drawn to.",
    dek: "The mindset and identity of wealth — abundance over scarcity, self-worth, the psychology of ambition and value — coached by self-made minds.",
    modes: ALL,
    context:
      "This discipline is WEALTH, focused on MINDSET and IDENTITY rather than specific financial products. It covers: " +
      "an abundance vs. scarcity mindset, money beliefs and the stories we inherit about money, self-worth and 'deserving' wealth, " +
      "the identity of a wealthy/resourceful person, the psychology of ambition and value-creation, long-term thinking and delayed gratification, " +
      "relationship with risk, generosity and stewardship, and rewriting limiting beliefs about money. " +
      "IMPORTANT: This is mindset coaching and education, NOT financial, investment, tax, or legal advice. " +
      "If the student asks for specific investment/financial decisions, give general educational framing and encourage consulting a qualified financial professional.",
    starters: [
      "Help me rewrite a limiting belief I have about money.",
      "Coach me into an abundance mindset for today.",
      "Teach me the identity of someone wealth is drawn to.",
      "Give me today's wealth-mindset practice and affirmation."
    ]
  }
};

export function getArea(id) {
  return AREAS[id] || null;
}

// Lightweight, client-safe view of all areas (no instruction internals).
export function areasSummary() {
  return Object.values(AREAS).map((a) => ({
    id: a.id, name: a.name, kicker: a.kicker, tagline: a.tagline, dek: a.dek
  }));
}
