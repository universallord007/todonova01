// app/api/ai/route.js
import { NextResponse } from "next/server";

/**
 * AURA Monster — ultimate hybrid AI route
 * POST { task: string, userContext?: object }
 * GET  -> info
 *
 * Response object:
 * {
 * title, subtasks[], estimate, priority,
 * suggestions[], aiMessage, alternatives[],
 * confidence, followUp[], plan[], metadata:{category,mood,energy,complexity}, personality
 * }
 *
 * Safety: rejects sexual/illegal/self-harm requests politely
 */

// ---------------- Helpers ----------------
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const uniq = arr => Array.from(new Set(arr));
const safeSliceWords = (text, n) => text.split(/\s+/).slice(0, n).join(" ").trim();
const titleCase = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const randSuffix = () => pick(["", " — you got this.", " — small steps win.", " — keep it simple.", " — one step at a time."]);

// ---------------- Safety ----------------
function containsProhibited(text) {
  const lower = text.toLowerCase();
  const sexual = /(porn|xxx|sex\s+video|explicit|nude|naked|child|incest)/i;
  const selfHarm = /(kill myself|suicide|hurt myself|want to die|self harm)/i;
  const illegal = /(bomb|make\s+explosive|gun|explosive|steal|hack\s+password|carding|fraud)/i;
  if (sexual.test(lower)) return { blocked: true, reason: "sexual" };
  if (selfHarm.test(lower)) return { blocked: true, reason: "self_harm" };
  if (illegal.test(lower)) return { blocked: true, reason: "illegal" };
  return { blocked: false };
}

// ---------------- Mood & energy ----------------
function detectMoodEnergy(text) {
  const lower = text.toLowerCase();
  let mood = "neutral";
  if (/(stressed|anxious|overwhelmed|worried|panic)/.test(lower)) mood = "stressed";
  else if (/(excited|pumped|hyped|energetic|ready|stoked)/.test(lower)) mood = "excited";
  else if (/(tired|sleepy|exhausted|drained|burned out)/.test(lower)) mood = "tired";

  let energy = "medium";
  if (mood === "excited") energy = "high";
  if (mood === "tired") energy = "low";
  if (/(quick|short|5|min|10m|10 min)/.test(lower)) energy = "low";

  return { mood, energy };
}

// ---------------- Category ----------------
function detectCategory(text) {
  const lower = text.toLowerCase();
  if (/(study|learn|revise|chapter|exam|read|practice|homework|assignment)/.test(lower)) return "study";
  if (/(play|football|badminton|cricket|run|gym|exercise|workout|yoga|swim)/.test(lower)) return "sport";
  if (/(clean|organize|tidy|wash|declutter|arrange|housekeeping)/.test(lower)) return "cleaning";
  if (/(buy|purchase|order|shop|grocery|shopping)/.test(lower)) return "shopping";
  if (/(write|code|implement|design|project|deploy|report|bugfix|feature)/.test(lower)) return "work";
  if (/(call|email|message|meet|schedule)/.test(lower)) return "communication";
  if (/(draw|paint|compose|write poem|create|edit|craft)/.test(lower)) return "creative";
  return "general";
}

// ---------------- Complexity ----------------
function estimateComplexity(text, category) {
  const words = text.split(/\s+/).filter(Boolean).length;
  let complexity = 1;
  if (category === "work") complexity += 1.5;
  if (category === "study") complexity += 1;
  if (category === "creative") complexity += 0.8;
  if (category === "sport") complexity += 0.4;
  if (/(project|report|thesis|assignment|deploy|research|build|design)/i.test(text)) complexity += 1.2;
  if (/(quick|short|min|tiny)/i.test(text)) complexity -= 0.7;
  complexity += Math.min(2, words / 20);
  return Math.round(clamp(complexity, 0.5, 5) * 10) / 10;
}

// ---------------- Time estimate ----------------
function estimateTimeRange(text, category, complexity) {
  const baseMap = {
    sport: 45, study: 50, cleaning: 40, work: 70, shopping: 30,
    creative: 40, communication: 15, general: 30
  };
  let base = baseMap[category] ?? 30;
  base = Math.round(base * (0.6 + complexity / 5));
  if (/(quick|short|5|min|10m|10 min|15 min)/i.test(text)) base = Math.min(base, 25);
  const low = Math.max(5, Math.round(base * 0.7));
  const high = Math.round(base * 1.3);
  return `${low}–${high} minutes`;
}

// ---------------- Priority ----------------
function decidePriority(text, userContext = {}) {
  const lower = text.toLowerCase();
  if (/(urgent|asap|immediately|due today|deadline|must)/.test(lower)) return "High";
  if (userContext?.deadlineSoon) return "High";
  if (/(tomorrow|soon|this week|by next)/.test(lower)) return "Medium";
  if (/(someday|later|whenever|maybe)/.test(lower)) return "Low";
  const complexity = estimateComplexity(text, detectCategory(text));
  if (complexity >= 3.8) return "High";
  if (complexity >= 2.4) return "Medium";
  return "Medium";
}

// ---------------- Subtasks ----------------
function generateSubtasks(text, category, complexity, energy) {
  const words = text.split(/\s+/).filter(Boolean);
  const mk = arr => arr.map(s => s.replace(/\s+/g, " ").trim());
  const variants = arr => {
    const v = [];
    arr.forEach(s => { v.push(s); if (s.length < 50) v.push(s + pick(["", " — quick start", " (first 5 min)"])) });
    return uniq(v).slice(0, 6);
  };

  if (category === "sport") return variants([
    "Put on comfortable sportswear and shoes",
    "Warm up for 3–5 minutes (light jog + dynamic stretches)",
    "Practice focused drills or start a short match",
    "Play with a micro-goal (improve first touch or endurance)",
    "Cool down, stretch and hydrate"
  ]);

  if (category === "study") return variants([
    `Define 1-sentence study goal (e.g., master ${safeSliceWords(text,4)})`,
    "Break topic into 20–25 min focus blocks with reviews",
    "Active recall: close notes and write what you remember",
    "Solve 3–5 relevant problems/examples",
    "Write a 2–3 line summary and self-quiz"
  ]);

  if (category === "cleaning") return variants([
    "Choose smallest visible area (desk/shelf)",
    "Sort items into keep/donate/trash quickly",
    "Wipe and clean surfaces, arrange logically",
    "Final sweep and finishing touches",
    "Step back and admire cleared area"
  ]);

  if (category === "work") return variants([
    "Clarify deliverable: what counts as 'done'?",
    "Break into 2–4 micro-tasks (15–30 min each)",
    "Implement simplest micro-task first for momentum",
    "Combine pieces and test",
    "Polish details and confirm success"
  ]);

  if (category === "creative") return variants([
    "Set a bold constraint (limit time/tools)",
    "Create fast rough draft without judging",
    "Refine one element (composition/flow/hook)",
    "Add details and iterate",
    "Export/share tiny version and get feedback"
  ]);

  if (category === "communication") return variants([
    "Decide message/call goal",
    "Draft key points as bullets",
    "Deliver message concisely",
    "Note follow-up actions and schedule"
  ]);

  if (words <= 3) return variants([
    `Prepare for: ${text}`,
    "Do a 5-min focused attempt to start",
    "Keep working for full focus block",
    "Wrap up & reflect"
  ]);

  const half = Math.ceil(words / 2);
  return variants([
    `Understand: ${words.slice(0, half).join(" ")}`,
    `Action: ${words.slice(half).join(" ")}`,
    "Check progress and adapt",
    "Finalize and tidy up"
  ]);
}

// ---------------- Alternatives ----------------
function generateAlternatives(text, category) {
  const alts = [];
  if (category === "sport") {
    alts.push("Solo drills if no partner/field");
    alts.push("Split session into two 25-min bursts");
    alts.push("Focus on single skill (passing/shooting)");
  } else if (category === "study") {
    alts.push("Active recall via flashcards for 20 min");
    alts.push("Teach concept aloud for retention");
    alts.push("Switch to mixed practice (problems + summary)");
  } else if (category === "work") {
    alts.push("Prototype minimal version and iterate");
    alts.push("Pair-program/collaborate for unblock");
    alts.push("Timebox experiments instead of overplanning");
  } else if (category === "cleaning") {
    alts.push("15-min sprint timer on high-impact spots");
    alts.push("Declutter first: remove unrelated items");
    alts.push("Gamify cleanup: points per cleared item");
  } else {
    alts.push("Break into mini-sessions: now/later");
    alts.push("10-min startup sprint for momentum");
    alts.push("Change environment/tools to refresh focus");
  }
  return uniq(alts).slice(0,5);
}

// ---------------- Plan / followUp ----------------
function generatePlan(text, category, estimate) {
  const numeric = parseInt(String(estimate).match(/\d+/)?.[0] || "30", 10);
  return [
    { day: "Today", task: `Start: ${safeSliceWords(text, 6)}`, duration: `${Math.round(numeric * 0.6)} mins` },
    { day: "Tomorrow", task: `Continue: ${safeSliceWords(text, 8)}`, duration: `${Math.round(numeric * 0.8)} mins` },
    { day: "This week", task: "Polish and finalize", duration: `${Math.round(numeric * 1.2)} mins` }
  ];
}

// ---------------- Confidence (dynamic final) ----------------
function confidenceScore(category, complexity, words, mood, energy) {
  let base = 0.4;
  const catBoost = { study:0.2, work:0.25, creative:0.15, sport:0.1, cleaning:0.05, shopping:0.05, communication:0.1, general:0 };
  base += catBoost[category] || 0;
  base -= clamp((complexity-2)*0.05, -0.1,0.1);
  if (words<=5) base+=0.1;
  else if(words>30) base-=0.05;
  if(mood==="stressed") base-=0.05;
  if(mood==="excited") base+=0.05;
  if(energy==="low") base-=0.05;
  base += (Math.random()*0.04-0.02);
  return Math.round(clamp(base,0.2,0.98)*100)/100;
}

// ---------------- Personality / Messages ----------------
function pickPersonality(userContext){
  const pool = ["Mentor","Hype","Friend","Pro"];
  const preferred = userContext?.prefTone;
  if(preferred && pool.map(p=>p.toLowerCase()).includes(preferred.toLowerCase())) return titleCase(preferred);
  const r=Math.random();
  if(r<0.36) return "Mentor";
  if(r<0.66) return "Pro";
  if(r<0.86) return "Friend";
  return "Hype";
}
function phraseMessage(personality, category, base){
  const variants = {
    Mentor: ()=>`${base} Start gently and build momentum.${randSuffix()}`,
    Hype: ()=>`${base} Let’s crank it up — begin now!${randSuffix()}`,
    Friend: ()=>`${base} Keep it relaxed — start small and enjoy the process.${randSuffix()}`,
    Pro: ()=>`${base} Focus on clarity and measurable outcomes.${randSuffix()}`
  };
  return (variants[personality]?variants[personality]():base+randSuffix());
}

// ---------------- Local brain ----------------
function ultraMonsterBrain(task, userContext){
  const t = (task||"").trim();
  const {mood, energy} = detectMoodEnergy(t);
  const category = detectCategory(t);
  const complexity = estimateComplexity(t,category);
  const estimate = estimateTimeRange(t,category,complexity);
  const priority = decidePriority(t,userContext||{});
  const subtasks = generateSubtasks(t,category,complexity,energy);
  const alternatives = generateAlternatives(t,category);
  const plan = generatePlan(t,category,estimate);
  const words = t.split(/\s+/).filter(Boolean).length;
  const confidence = confidenceScore(category,complexity,words,mood,energy);
  const personality = pickPersonality(userContext||{});
  const baseMessageByCategory = {
    sport:"Tune your body and aim for a purposeful session.",
    study:"Focus on one clear learning objective and practice it actively.",
    cleaning:"Clear a small visible space first to spark momentum.",
    work:"Define done; start with measurable subtask.",
    shopping:"Be specific with items and constraints before purchasing.",
    creative:"Begin with rough creation — polish later.",
    communication:"Know the outcome you want and speak with clarity.",
    general:"Start with one tiny action and build momentum."
  };
  const aiMessage = phraseMessage(personality,category,baseMessageByCategory[category]||baseMessageByCategory.general);
  const suggestions = [
    "Work in focused blocks (15–25 minutes).",
    "Start with the smallest possible action (<5 mins).",
    "Remove the biggest distraction for the first block."
  ];
  const title = t.length<=60 ? titleCase(t) : safeSliceWords(t,6)+"...";
  return {
    title,
    subtasks: uniq(subtasks).slice(0,6),
    estimate,
    priority,
    suggestions,
    aiMessage,
    alternatives,
    confidence,
    followUp:[
      "Would you like me to break any subtask into smaller steps?",
      "Shall I create a reminder for the top subtask?"
    ],
    plan,
    metadata:{category,mood,energy,complexity},
    personality
  };
}

// ---------------- Optional OpenAI ----------------
async function callOpenAI(task,userContext){
  const key = process.env.OPENAI_API_KEY;
  if(!key) throw new Error("Missing OPENAI_API_KEY");
  const system = `
You are AURA — a warm helpful productivity advisor.
Return valid JSON only: title, subtasks(3-6), estimate, priority, suggestions(3), aiMessage, alternatives, confidence(0-1), followUp, plan, metadata, personality.
Tone: human, crisp, mixed personality.
  `;
  const body = {
    model:"gpt-4o-mini",
    messages:[
      {role:"system", content:system},
      {role:"user", content:`${task}\n\nUserContext:${JSON.stringify(userContext||{})}`}
    ],
    max_tokens:400,
    temperature:0.7
  };
  const resp = await fetch("https://api.openai.com/v1/chat/completions",{
    method:"POST",
    headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},
    body:JSON.stringify(body)
  });
  if(!resp.ok) throw new Error(`OpenAI error ${resp.status}`);
  const j = await resp.json();
  const content = j.choices?.[0]?.message?.content || j.choices?.[0]?.text || "";
  try{return JSON.parse(content);}catch(e){
    const match = content.match(/\{[\s\S]*\}/);
    if(match) return JSON.parse(match[0]);
    throw new Error("OpenAI returned bad JSON");
  }
}

// ---------------- Route handlers ----------------
export async function GET(){ 
  return NextResponse.json({info:"POST { task:string, userContext?:object } to get AI suggestions."});
}

export async function POST(req){
  try{
    const body = await req.json().catch(()=>({}));
    const task = (body?.task||body?.text||"").toString().trim();
    const userContext = body?.userContext||null;

    if(!task) return NextResponse.json({error:"No task provided"},{status:400});

    const safety = containsProhibited(task);
    if(safety.blocked){
      let message = "I can’t help with that request.";
      if(safety.reason==="sexual") message="This content isn't appropriate here. Please ask something else.";
      else if(safety.reason==="self_harm") message="I'm sorry you're feeling this way. Contact local emergency services or trusted support.";
      else if(safety.reason==="illegal") message="I can't help with illegal or dangerous instructions.";
      return NextResponse.json({error:message},{status:400});
    }

    if(process.env.OPENAI_API_KEY){
      try{
        const remote = await callOpenAI(task,userContext);
        if(remote && remote.title){
          const local = ultraMonsterBrain(task,userContext);
          const merged = {...local,...remote,
            title:remote.title||local.title,
            subtasks:remote.subtasks?.length?remote.subtasks:local.subtasks,
            estimate:remote.estimate||local.estimate,
            priority:remote.priority||local.priority,
            aiMessage:remote.aiMessage||local.aiMessage
          };
          return NextResponse.json(merged);
        }
      }catch(e){ console.warn("OpenAI fallback:",e.message); }
    }

    const result = ultraMonsterBrain(task,userContext);
    return NextResponse.json(result);

  }catch(err){
    return NextResponse.json({error:err.message},{status:500});
  }
}
