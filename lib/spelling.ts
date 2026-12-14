// Each pack is a stable assessment. Append new packs, never reorder old ones.
export const packs: [string, [string, string][]][] = [
  [
    "Double trouble",
    [
      ["accommodate", "Can this tent accommodate six campers?"],
      ["embarrass", "A simple mistake need not embarrass you."],
      ["necessary", "Is a passport necessary for this trip?"],
      ["occurrence", "A rainbow at midnight is a rare occurrence."],
      ["recommend", "Which novel would you recommend?"],
      ["committee", "The committee voted to build a skate park."],
    ],
  ],
  [
    "Hidden letters",
    [
      ["conscience", "My conscience told me to return the wallet."],
      ["rhythm", "The drummer kept a steady rhythm."],
      ["subtle", "The two shades have a subtle difference."],
      ["debt", "The last payment cleared the debt."],
      ["knowledge", "Use your knowledge of magnets."],
      ["parliament", "A new law was debated in parliament."],
    ],
  ],
  [
    "Science lab",
    [
      ["temperature", "The temperature fell overnight."],
      ["photosynthesis", "Plants use light during photosynthesis."],
      ["environment", "Our local environment includes a marsh."],
      ["hypothesis", "We wrote a hypothesis before testing."],
      ["fluorescent", "The fluorescent ink glowed."],
      ["atmosphere", "A thin atmosphere surrounds Mars."],
    ],
  ],
  [
    "People and places",
    [
      ["neighbour", "Our neighbour has a telescope."],
      ["community", "The whole community joined in."],
      ["privilege", "It was a privilege to meet her."],
      ["foreign", "Can you speak a foreign language?"],
      ["cemetery", "The old cemetery is beside the church."],
      ["ancient", "We studied ancient Egypt."],
    ],
  ],
  [
    "Tricky endings",
    [
      ["independent", "Design an independent investigation."],
      ["explanation", "We need an explanation for the result."],
      ["definitely", "I will definitely be there."],
      ["government", "The government proposed a new rule."],
      ["restaurant", "We booked a table at the restaurant."],
      ["convenience", "The map folds for convenience."],
    ],
  ],
  [
    "Code breakers",
    [
      ["algorithm", "Our algorithm sorts numbers."],
      ["variable", "Store the score in a variable."],
      ["sequence", "Repeat the sequence of moves."],
      ["coordinate", "Plot the first coordinate on the grid."],
      ["peripheral", "A keyboard is a computer peripheral."],
      ["programming", "Programming a game takes patience."],
    ],
  ],
  [
    "World explorers",
    [
      ["equator", "The equator circles Earth."],
      ["peninsula", "Water surrounds most of the peninsula."],
      ["archipelago", "An archipelago is a group of islands."],
      ["hemisphere", "Australia is in the southern hemisphere."],
      ["Mediterranean", "We sailed across the Mediterranean."],
      ["precipitation", "Rain is a form of precipitation."],
    ],
  ],
  [
    "Writer’s workshop",
    [
      ["metaphor", "The poet used a metaphor."],
      ["onomatopoeia", "The word buzz is an example of onomatopoeia."],
      ["exaggerate", "Do not exaggerate the size of the fish."],
      ["persuade", "Can you persuade me to change my mind?"],
      ["pronunciation", "We checked the pronunciation in a dictionary."],
      ["vocabulary", "Reading builds your vocabulary."],
    ],
  ],
  [
    "Engineering",
    [
      ["measurement", "Check the measurement twice."],
      ["parallel", "A square has two pairs of parallel sides."],
      ["perpendicular", "The two roads are perpendicular."],
      ["symmetry", "Find the line of symmetry."],
      ["mechanism", "A clock contains a delicate mechanism."],
      ["architecture", "The city is famous for its architecture."],
    ],
  ],
  [
    "Challenge round",
    [
      ["mischievous", "The mischievous kitten stole my sock."],
      ["extraordinary", "What an extraordinary discovery!"],
      ["immediately", "She recognised the tune immediately."],
      ["individual", "Each individual chose a different design."],
      ["guarantee", "Can you guarantee it will work?"],
      ["perseverance", "It took perseverance to finish the race."],
    ],
  ],
  [
    "Time travellers",
    [
      ["civilisation", "We studied the rise of a civilisation."],
      ["hieroglyphics", "The museum has a display about hieroglyphics."],
      ["pharaoh", "The pharaoh ruled Egypt."],
      ["revolution", "The revolution changed the country."],
      ["sovereign", "The sovereign wore a crown."],
      ["emancipation", "We discussed the meaning of emancipation."],
    ],
  ],
  [
    "Final ascent",
    [
      ["questionnaire", "Everyone completed a questionnaire."],
      ["maintenance", "The bicycle needs regular maintenance."],
      ["miscellaneous", "A drawer held miscellaneous objects."],
      ["entrepreneur", "The entrepreneur started a company."],
      ["bureaucracy", "The new system aims to reduce bureaucracy."],
      ["pneumonia", "The story described a recovery from pneumonia."],
    ],
  ],
];

export function markSpelling(pack: number, answers: string[]) {
  const words = packs[pack]?.[1];
  if (
    !Number.isInteger(pack) ||
    !words ||
    answers.length !== words.length ||
    answers.some((a) => !a.trim() || a.length > 48)
  )
    throw new Error("Complete all six words.");
  const results = words.map(([word], i) => ({
    word,
    answer: answers[i].trim(),
    correct: word.toLowerCase() === answers[i].trim().toLowerCase(),
  }));
  return { results, score: results.filter((r) => r.correct).length };
}
