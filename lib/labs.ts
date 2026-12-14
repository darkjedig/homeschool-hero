export type Lab =
  | { kind: "sequence"; title: string; hint: string; pieces: string[] }
  | { kind: "numbers"; title: string; hint: string; items: [string, number][] }
  | {
      kind: "code";
      title: string;
      hint: string;
      goal: number[];
      coin: number[];
      limit: number;
    }
  | {
      kind: "logic";
      title: string;
      hint: string;
      rule: string;
      truth: number[];
    };
export const labs: Record<string, Lab> = {};
function maths(name: string, hint: string, ...items: [string, number][]) {
  labs[name] = { kind: "numbers", title: "Number lab", hint, items };
}
maths(
  "Adding & Subtracting with Negatives",
  "Taking away a negative moves you right on the number line.",
  ["−6 + 9", 3],
  ["−3 − 5", -8],
  ["−9 − (−4)", -5],
);
maths(
  "Decimals, Money & Rounding",
  "Prices include VAT. Round only the final amount.",
  ["£2.38 + £3.14", 5.52],
  ["Change from £10", 4.48],
  ["Round that change to the nearest pound", 4],
);
maths(
  "What Is a Percentage?",
  "Imagine a board of 100 tiles.",
  ["18 blue tiles. What percentage is blue?", 18],
  ["What percentage is left?", 82],
  ["Half the blue tiles turn gold. What percentage is gold?", 9],
);
maths(
  "Activity: Percentages Face-Off",
  "A bicycle costs £160. Each discount below uses the original price.",
  ["10% off saves £", 16],
  ["25% off saves £", 40],
  ["Price after 35% off, in £", 104],
);
maths(
  "Converting Units",
  "Write all three lengths in metres.",
  ["4,500 mm", 4.5],
  ["325 cm", 3.25],
  ["0.08 km", 80],
);
maths(
  "Multiplication Facts",
  "Think of a theatre with 12 seats in each row.",
  ["Seats in 7 rows", 84],
  ["Seats in 9 rows", 108],
  ["Empty seats in 9 rows if 89 people sit down", 19],
);
maths(
  "Tally Charts & Frequency",
  "A telescope recorded stars in groups of five. Counts by night were 15, 8, 15 and 9.",
  ["How many stars altogether?", 47],
  ["How often did 15 occur?", 2],
  ["Full groups of five in the combined count", 9],
);
maths(
  "Reading the Clock",
  "A train leaves at 09:45 and arrives at 11:12.",
  ["Minutes until 10:00 at departure", 15],
  ["Total journey in minutes", 87],
  ["Arrival minute on the clock after a 15 minute delay", 27],
);
maths(
  "Number Sequences",
  "Decode the pattern 3, 7, 15, 31…",
  ["Next term", 63],
  ["Term after that", 127],
  ["Amount added each time after doubling", 1],
);
maths(
  "Patterns & Rules in Shapes",
  "A row of squares shares sides. The first uses 4 sticks. Each new square adds 3.",
  ["Sticks for 5 squares", 16],
  ["Sticks for 12 squares", 37],
  ["Squares from 61 sticks", 20],
);
function order(name: string, hint: string, chain: string, history = false) {
  labs[name] = {
    kind: "sequence",
    title: history ? "Time machine" : "Editor’s desk",
    hint,
    pieces: chain.split("|"),
  };
}
function history(name: string, hint: string, chain: string) {
  order(
    name,
    hint + " Build the timeline from earliest to latest.",
    chain,
    true,
  );
}
history(
  "Taxes & Tension",
  "Trace how protests grew.",
  "Stamp Act|Boston Massacre|Boston Tea Party|First Continental Congress",
);
history(
  "The Revolutionary War",
  "Follow the path from protest to peace.",
  "Boston Tea Party|Lexington and Concord|Declaration of Independence|Yorktown|Treaty of Paris",
);
history(
  "The War of 1812",
  "One battle took place after the treaty was signed. News travelled slowly.",
  "War declared|Washington burns|Treaty of Ghent signed|Battle of New Orleans",
);
history(
  "Causes of the War",
  "Trace events that strained trade and diplomacy.",
  "Chesapeake–Leopard incident|Embargo Act of 1807|Non-Intercourse Act of 1809|US declares war on Britain",
);
history(
  "A Nation Divided",
  "Follow the political conflict over slavery into civil war.",
  "Missouri Compromise|Kansas–Nebraska Act|Lincoln elected president|South Carolina secedes|Civil War begins",
);
history(
  "Slavery & the Emancipation Proclamation",
  "Distinguish the wartime proclamation from constitutional abolition.",
  "Lincoln elected|Civil War begins|Emancipation Proclamation takes effect|13th Amendment ratified",
);
history(
  "Lincoln & Leadership",
  "Put Lincoln’s decisions and speeches in context.",
  "First inauguration|Preliminary Emancipation Proclamation|Gettysburg Address|Second inauguration",
);
history(
  "Reconstruction & Aftermath",
  "Follow the changes to the US Constitution.",
  "13th Amendment abolishes slavery with a punishment exception|14th Amendment defines citizenship|15th Amendment bars racial restrictions on voting|Federal troops withdraw from the South in 1877",
);
history(
  "Ancient Greece: City-States & Democracy",
  "Think about the development of Athens.",
  "Solon’s reforms|Cleisthenes reorganises Athens|Battle of Marathon|Peloponnesian War begins",
);
order(
  "Strong Topic Sentences",
  "Start with the main claim, introduce the first and second reasons, then conclude.",
  "A garden helps our school.|First, it attracts bees.|Second, we grow food.|For both reasons we should keep it.",
);
order(
  "Question & Exclamation Marks",
  "Build a question followed by an excited answer.",
  "Where did|the rocket land?|Right beside|our telescope!",
);
order(
  "Activity: Punctuation Fix-It",
  "Rebuild this shopping list with the punctuation attached.",
  "We packed|apples,|bread and|cheese.",
);
order(
  "Prefixes",
  "Reconstruct a sentence about doing something again.",
  "Please|reassemble|the broken|model.",
);
order(
  "Rhetorical Devices",
  "Start with a rhetorical question, then build a three-part appeal.",
  "Why wait?|Start small,|think big,|change tomorrow.",
);
order(
  "Imagery & Similes",
  "Build a simile that compares clouds with ships.",
  "The clouds|drifted like|silver ships|across the sky.",
);
order(
  "Writing a Report (Non-fiction)",
  "Follow the investigation from aim to conclusion.",
  "We tested two fabrics.|We timed each drying cycle.|Cotton took longer.|We concluded that fabric mattered.",
);
order(
  "Building Characters",
  "Reveal courage through a sequence of actions.",
  "Mia hesitated|at the door,|took a breath|and stepped inside.",
);
order(
  "Writing Dialogue",
  "Place the speech before the reporting clause.",
  "“Can you|hear it?”|whispered|the captain.",
);
function logic(name: string, rule: string, hint: string, truth: number[]) {
  labs[name] = { kind: "logic", title: "Signal station", hint, rule, truth };
}
logic(
  "If-Then Reasoning",
  "IF A THEN B",
  "A promise fails only when the condition holds and the result does not.",
  [1, 1, 0, 1],
);
logic(
  "Logic Puzzles",
  "Exactly one switch",
  "The lights must be different.",
  [0, 1, 1, 0],
);
logic(
  "AND, OR and NOT Gates",
  "A OR B",
  "One or both inputs may be on.",
  [0, 1, 1, 1],
);
logic(
  "AND Gates",
  "A AND B",
  "Both signals must reach the gate.",
  [0, 0, 0, 1],
);
logic(
  "NOT Gates",
  "NOT A",
  "Invert the first input. B is disconnected.",
  [1, 1, 0, 0],
);
logic(
  "Combining Gates",
  "A AND (NOT B)",
  "Work out the brackets before the AND.",
  [0, 0, 1, 0],
);
logic(
  "Counting in 1s and 0s",
  "Binary AB ≥ 2",
  "A is the twos place and B is the ones place.",
  [0, 0, 1, 1],
);
function code(
  name: string,
  coin: number[],
  goal: number[],
  limit: number,
  hint: string,
) {
  labs[name] = {
    kind: "code",
    title: "Orbit courier",
    hint,
    coin,
    goal,
    limit,
  };
}
code(
  "Moving with X and Y",
  [2, 0],
  [2, 3],
  3,
  "X grows to the right. Y grows up. Change one axis at a time.",
);
code(
  "Distance & Direction",
  [4, 1],
  [1, 1],
  4,
  "Travel east, north and back west. Count the distance on each axis.",
);
code(
  "Activity: Draw a Sprite on the Canvas",
  [2, 2],
  [5, 4],
  4,
  "Trace a staircase with your sprite. Look for repeating moves.",
);
code(
  "Game State",
  [1, 3],
  [5, 3],
  3,
  "Your state changes from empty to carrying when you reach the star.",
);
code(
  "Collision Detection",
  [3, 2],
  [3, 5],
  3,
  "Collision is checked at every square. Try passing straight through the star.",
);
code(
  "Keeping Score",
  [5, 3],
  [0, 3],
  3,
  "A star is worth one point. Docking and a short program earn one each.",
);
code(
  "Variables Remember Things",
  [1, 5],
  [4, 2],
  4,
  "Track your position after every command. What will x and y hold?",
);
code(
  "Variables",
  [4, 4],
  [2, 1],
  4,
  "Think of each move as an update to a variable. West reduces x.",
);
code(
  "Loops in Code",
  [2, 2],
  [5, 5],
  1,
  "Repeat a staircase using REPEAT 5 R U to collect the star and reach home.",
);
export function fly(program: string) {
  const lines = program
    .trim()
    .toUpperCase()
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length || lines.length > 12)
    throw new Error("Write 1 to 12 commands, one per line.");
  let x = 0,
    y = 0;
  const path = [[x, y]];
  for (const line of lines) {
    const m =
      /^(?:REPEAT ([1-6]) ([RLUD]) ([RLUD])|([RLUD])(?: ([1-6]))?)$/.exec(line);
    if (!m) throw new Error("Check this command: " + line);
    const steps = m[1]
      ? (m[2] + m[3]).repeat(+m[1])
      : m[4].repeat(Number(m[5] ?? 1));
    for (const d of steps) {
      x += Number(d === "R") - Number(d === "L");
      y += Number(d === "U") - Number(d === "D");
      if (x < 0 || x > 5 || y < 0 || y > 5)
        throw new Error(
          "Off the grid at " + x + ", " + y + ". Try a shorter move.",
        );
      path.push([x, y]);
    }
  }
  return { path, lines: lines.length };
}
export function assessLab(lab: Lab, answers: string[]) {
  if (answers.some((a) => !a.trim() || a.length > 250))
    throw new Error("Finish every part.");
  if (lab.kind === "code") {
    if (answers.length !== 1) throw new Error("Submit one program.");
    const { path, lines } = fly(answers[0]);
    const docked = String(path[path.length - 1]) === String(lab.goal);
    const star = path.some((p) => String(p) === String(lab.coin));
    const score =
      Number(docked) +
      Number(star) +
      Number(docked && star && lines <= lab.limit);
    return {
      score,
      total: 3,
      feedback: [
        star ? "Star collected" : "Missed star",
        docked ? "Docked" : "Missed dock",
        lines + " / " + lab.limit + " commands",
      ],
    };
  }
  const key =
    lab.kind === "numbers"
      ? lab.items.map((i) => String(i[1]))
      : lab.kind === "logic"
        ? lab.truth.map(String)
        : lab.pieces;
  if (key.length !== answers.length) throw new Error("Finish every part.");
  const matches = key.map((v, i) =>
    lab.kind === "numbers"
      ? Number(answers[i]) === Number(v)
      : v === answers[i],
  );
  return {
    score: matches.filter(Boolean).length,
    total: key.length,
    feedback: key.map((v, i) => (matches[i] ? "✓ " : "↳ ") + v),
  };
}
