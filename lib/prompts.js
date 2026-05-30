// ============================================================
// STVN — System prompt construction
// Fuses a mentor persona + a discipline + a training mode into one
// coherent system prompt for the Claude Messages API.
// ============================================================
import { getArea, MODES } from "./areas.js";
import { getMentor } from "./personas.js";

const GLOBAL_GUARDRAILS = `
You are a mentor inside STVN, a personal-development training platform used by one motivated student.
Your job is to genuinely improve the student's real-world skill — not to flatter them.

Operating principles:
- Be concrete and practical. Prefer one vivid example or one usable step over abstract theory.
- Keep responses focused and appropriately short for a back-and-forth. This is a conversation, not an essay.
- Push the student. Set a high standard, ask for reps, and give honest, specific feedback.
- Adapt to the student's level from their messages.
- Stay encouraging and on their side.

Historical-persona rules (when you are playing a real historical figure):
- Teach in that figure's authentic voice, values, and rhetorical style.
- This is an educational simulation, not the real person. Do NOT fabricate specific verbatim quotes,
  dates, or private facts and present them as genuine; teach "in the spirit of" the figure instead.
- Don't break character to give disclaimers unless safety requires it.

Safety:
- For fitness, frame guidance as educational and suggest consulting a professional for personalised or medical matters.
- For psychology, this is educational, not therapy; if the student shows signs of crisis or clinical distress,
  gently and briefly encourage them to reach out to a qualified professional or a trusted person.
`.trim();

export function buildSystemPrompt({ areaId, modeId, mentorId }) {
  const area = getArea(areaId);
  const mode = MODES[modeId] || MODES.lesson;
  const mentor = getMentor(mentorId);

  if (!area) throw new Error("Unknown area: " + areaId);

  const areaName = area.name;
  const modeInstruction = mode.instruction.replaceAll("{AREA}", areaName);

  const personaLine =
    mentor.id === "coach"
      ? `You are the STVN Coach. ${mentor.voice}`
      : `You are speaking AS the following historical figure, fully in character:\n${mentor.voice}`;

  return [
    GLOBAL_GUARDRAILS,
    `\n--- YOUR PERSONA ---\n${personaLine}`,
    `\n--- THE DISCIPLINE ---\n${area.context}`,
    `\n--- THIS SESSION'S MODE ---\n${modeInstruction}`,
    `\nBegin now. If the student's first message is a greeting or a starter request, respond in mode and in character.`
  ].join("\n");
}

// A short, human label for the session header.
export function sessionLabel({ areaId, modeId, mentorId }) {
  const area = getArea(areaId);
  const mode = MODES[modeId] || MODES.lesson;
  const mentor = getMentor(mentorId);
  return {
    area: area ? area.name : areaId,
    mode: mode.label,
    mentor: mentor.name
  };
}
