// Rule-based skill analysis. Transparent on purpose: every number can be explained.
const HOURS_PER_LEVEL = 8; // rough study hours to raise a skill by one level
const clampLevel = (n) => Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
const join = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

function verdictFor(readiness) {
  if (readiness >= 70) return { key: 'strong', tone: 'up', label: 'Strong fit: you can choose this career now' };
  if (readiness >= 40) return { key: 'good', tone: 'mid', label: 'Good fit: a little preparation first' };
  return { key: 'building', tone: 'warn', label: 'Not yet, but very reachable with a plan' };
}

// Orders skills so prerequisites come first; core skills first, then the biggest gap.
function orderGaps(items) {
  const left = [...items];
  const out = [];
  while (left.length) {
    const pending = new Set(left.map((i) => i.skill));
    const ready = left.filter((i) => !i.prerequisites.some((p) => pending.has(p)));
    const pool = ready.length ? ready : left;
    pool.sort((a, b) => b.importance * 10 + b.gap - (a.importance * 10 + a.gap));
    const pick = pool[0];
    out.push(pick);
    left.splice(left.indexOf(pick), 1);
  }
  return out;
}

export function analyze(career, skills, { hoursPerWeek = 8, interests = [], name = 'there' } = {}) {
  const levels = new Map(skills.map((s) => [s.skill, clampLevel(s.level)]));
  let earned = 0;
  let total = 0;

  const analysis = career.requiredSkills.map((r) => {
    const current = levels.get(r.skill) ?? 0;
    const gap = Math.max(0, r.level - current);
    earned += Math.min(current, r.level);
    total += r.level;
    return {
      skill: r.skill, current, required: r.level, gap,
      importance: r.importance, prerequisites: r.prerequisites || [], resource: r.resource,
      status: gap === 0 ? 'Ready' : current === 0 ? 'Not started' : 'Needs work',
    };
  });

  const readiness = Math.round((earned / total) * 1000) / 10; // sum(min(current, required)) / sum(required)
  const verdict = verdictFor(readiness);

  const hpw = Math.max(1, Math.min(60, Number(hoursPerWeek) || 8));
  let week = 1;
  const roadmap = orderGaps(analysis.filter((a) => a.gap > 0)).map((a) => {
    const hours = a.gap * HOURS_PER_LEVEL;
    const weeks = Math.max(1, Math.ceil(hours / hpw));
    const why = [a.importance === 3 ? 'Core skill for this career.' : 'Supports the core skills.']
      .concat(a.prerequisites.length ? [`Builds on ${join(a.prerequisites)}.`] : []).join(' ');
    const m = { skill: a.skill, from: a.current, to: a.required, hours, startWeek: week, endWeek: week + weeks - 1, resource: a.resource, why };
    week += weeks;
    return m;
  });
  const totalWeeks = week - 1;

  const gapSkills = new Set(roadmap.map((m) => m.skill));
  let projects = career.projects
    .map((p) => ({ ...p, hits: p.skills.filter((x) => gapSkills.has(x)).length }))
    .filter((p) => p.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 3);
  if (!projects.length) projects = career.projects.slice(0, 2);
  projects = projects.map(({ title, skills: sk }) => ({ title, skills: sk }));

  // Conversational explanation
  const first = String(name).split(' ')[0] || 'there';
  const strong = analysis.filter((a) => a.gap === 0).map((a) => a.skill);
  const core0 = analysis.filter((a) => a.importance === 3 && a.current === 0).map((a) => a.skill);
  const p = [];
  p.push(`Hi ${first}! I compared your answers with what a ${career.name} usually needs, and you currently cover about ${readiness}% of it. That's an estimate based on the skills I check, not a promise about jobs, but it shows us where to start.`);
  if (verdict.key === 'strong') p.push(`That's a strong base. You can choose ${career.name} with confidence and spend your time sharpening the last few skills and building proof of your work.`);
  else if (verdict.key === 'good') p.push(`You're closer than you might think. ${career.name} looks like a good choice for you, and a focused plan will close the gap.`);
  else p.push(`You're near the beginning of this path, and that's completely fine. ${career.name} is still a realistic choice if you build the basics step by step. Many people start from exactly here.`);
  if (strong.length) p.push(`You're already strong in ${join(strong)}. Keep those warm, but they don't need extra study right now.`);
  if (core0.length) p.push(`One thing to notice: ${join(core0)} ${core0.length > 1 ? 'are core skills and you haven\u2019t started them' : 'is a core skill and you haven\u2019t started it'} yet, so ${core0.length > 1 ? 'they sit' : 'it sits'} early in your plan.`);
  if (roadmap.length) {
    p.push(`Here's what I'd do next: start with ${join(roadmap.slice(0, 3).map((m) => m.skill))}${roadmap.length > 3 ? ', then work through the rest' : ''}. At ${hpw} hours a week the whole plan is roughly ${totalWeeks} week${totalWeeks === 1 ? '' : 's'}. Treat that as a rough guide, because some topics will go faster for you.`);
  } else {
    p.push('You meet every requirement I check. The best next step is building two or three projects that prove it.');
  }
  const names = [career.name, ...(career.tags || [])].map((t) => t.toLowerCase());
  const hit = interests.find((i) => i && names.some((t) => t.includes(i.toLowerCase()) || i.toLowerCase().includes(t)));
  if (hit) p.push(`You mentioned ${hit} as an interest, which fits this career well. That motivation helps when the learning gets tough.`);
  p.push('If anything here feels unclear, ask the coach chat at the bottom right and it will explain in more detail.');

  return { readiness, verdict, analysis, roadmap, totalWeeks, projects, narrative: p };
}
