// Each investigation changes one variable. Units and modelling assumptions
// are part of the lesson so a student can reproduce the readings by hand.
export type Investigation = {
  title: string;
  idea: string;
  challenge: string;
  variable: string;
  unit: string;
  min: number;
  max: number;
  target: number;
  result: string;
  outputUnit: string;
  calculate: (x: number) => number;
  questions: [string, string, string, string, string][];
};
export const physics: Investigation[] = [
  {
    title: "Pendulum clocks",
    idea: "A period is the time for one complete swing out and back. At small angles on Earth the period in seconds is about 2π × √(length in metres ÷ 9.81). A clockmaker can adjust the length to keep time.",
    challenge:
      "Compare lengths of 25 cm and 100 cm. Predict the time for ten swings at each length. How would you slow a fast clock?",
    variable: "Length",
    unit: "cm",
    min: 10,
    max: 150,
    target: 64,
    result: "Period",
    outputUnit: "s",
    calculate: (x) => 2 * Math.PI * Math.sqrt(x / 981),
    questions: [
      [
        "Which pendulum swings more slowly?",
        "100 cm",
        "25 cm",
        "Both are identical",
        "Longer pendulums take more time per swing.",
      ],
      [
        "What happens to the period if length quadruples?",
        "It doubles",
        "It quadruples",
        "It halves",
        "The square root of four is two.",
      ],
      [
        "Ten cycles take 15 seconds. One period is…",
        "1.5 s",
        "15 s",
        "150 s",
        "Divide the measured time by the number of cycles.",
      ],
    ],
  },
  {
    title: "Friction detectives",
    idea: "Friction between surfaces resists sliding. Imagine a puck starting at 6 m/s. If it loses speed at a constant rate a, its stopping distance is 6² ÷ (2 × a). This model ignores air resistance.",
    challenge:
      "Try braking rates of 2 and 6 m/s². Sketch the stopping distances. Would ice or carpet give a longer slide?",
    variable: "Braking rate",
    unit: "m/s²",
    min: 1,
    max: 10,
    target: 4,
    result: "Stopping distance",
    outputUnit: "m",
    calculate: (x) => 18 / x,
    questions: [
      [
        "Which surface usually stops a sliding puck sooner?",
        "Carpet",
        "Smooth ice",
        "They are identical",
        "More friction produces stronger braking.",
      ],
      [
        "If the braking rate doubles, stopping distance…",
        "Halves",
        "Doubles",
        "Stays fixed",
        "The rate is in the denominator.",
      ],
      [
        "Where does much of the motion energy go?",
        "Thermal energy",
        "New mass",
        "It disappears",
        "Rubbing warms the surfaces.",
      ],
    ],
  },
  {
    title: "Speed traps",
    idea: "Average speed is total distance divided by elapsed time. A robot travelling 60 m in 12 seconds averages 5 m/s even if it pauses along the way.",
    challenge:
      "Keep the route at 60 m. Find two times that give speeds in a ratio of 2 to 1. Explain why a pause matters.",
    variable: "Time",
    unit: "s",
    min: 3,
    max: 30,
    target: 15,
    result: "Average speed",
    outputUnit: "m/s",
    calculate: (x) => 60 / x,
    questions: [
      [
        "A robot travels 40 m in 8 s. Average speed?",
        "5 m/s",
        "32 m/s",
        "320 m/s",
        "40 ÷ 8 = 5.",
      ],
      [
        "Double the time over the same distance. Speed…",
        "Halves",
        "Doubles",
        "Quadruples",
        "The distance is shared across twice as many seconds.",
      ],
      [
        "At 3 m/s for 9 s, how far?",
        "27 m",
        "12 m",
        "3 m",
        "Distance is speed times time.",
      ],
    ],
  },
  {
    title: "Mass and weight",
    idea: "Mass measures how much matter you carry. Weight is the pull of gravity. Multiply mass in kg by gravitational field strength in N/kg. A 5 kg rover weighs about 49 N on Earth and 8 N on the Moon.",
    challenge:
      "The rover stays the same. Try fields close to 4 (Mars), 10 (Earth) and 25 (Jupiter). Which quantity does the rover keep?",
    variable: "Field strength",
    unit: "N/kg",
    min: 1,
    max: 25,
    target: 12,
    result: "Weight",
    outputUnit: "N",
    calculate: (x) => 5 * x,
    questions: [
      ["Weight is a…", "Force", "Volume", "Length", "Gravity pulls on a mass."],
      [
        "A 3 kg rock moves to the Moon. Its mass is…",
        "3 kg",
        "0 kg",
        "18 kg",
        "Changing location changes weight, not the matter in the rock.",
      ],
      [
        "A 2 kg probe in a field of 4 N/kg weighs…",
        "8 N",
        "2 N",
        "6 N",
        "Multiply mass by field strength.",
      ],
    ],
  },
  {
    title: "Lever engineers",
    idea: "A seesaw turns about a pivot. The turning effect, or moment, equals force times perpendicular distance. A 12 N load 20 cm from the pivot balances a 6 N push 40 cm on the other side.",
    challenge:
      "Try effort distances of 10, 20 and 40 cm. Find a position where a small effort balances the large load.",
    variable: "Effort distance",
    unit: "cm",
    min: 5,
    max: 60,
    target: 30,
    result: "Balancing effort",
    outputUnit: "N",
    calculate: (x) => 240 / x,
    questions: [
      [
        "What does a lever turn around?",
        "Pivot",
        "Load",
        "Spring",
        "The pivot is the fixed turning point.",
      ],
      [
        "What moment comes from 5 N at 10 cm?",
        "50 N cm",
        "15 N cm",
        "2 N cm",
        "Multiply the force by the distance.",
      ],
      [
        "Move your effort twice as far from the pivot. Required force…",
        "Halves",
        "Doubles",
        "Stays fixed",
        "The same moment needs less force at a longer distance.",
      ],
    ],
  },
  {
    title: "Gears in motion",
    idea: "Interlocking gear teeth pass at the same rate. A 12-tooth driver turns at 60 revolutions per minute (rpm). Each minute, 720 teeth pass the contact point. Divide by the second gear’s tooth count to get its speed.",
    challenge:
      "Try 12, 24 and 36 driven teeth. Find a pair of speeds in a 3 to 1 ratio. Which way does the second gear turn?",
    variable: "Driven teeth",
    unit: "teeth",
    min: 8,
    max: 48,
    target: 30,
    result: "Driven speed",
    outputUnit: "rpm",
    calculate: (x) => 720 / x,
    questions: [
      [
        "Two meshed external gears turn…",
        "In opposite directions",
        "In the same direction",
        "Only clockwise",
        "Their touching teeth move together.",
      ],
      [
        "A gear has 24 teeth and 720 pass each minute. Speed?",
        "30 rpm",
        "60 rpm",
        "12 rpm",
        "720 ÷ 24 = 30.",
      ],
      [
        "More driven teeth at a fixed input speed make the output…",
        "Slower",
        "Faster",
        "Stop",
        "More teeth must pass for each revolution.",
      ],
    ],
  },
  {
    title: "Floating cargo",
    idea: "A floating boat pushes aside its own mass of water. Each millilitre of fresh water has a mass close to 1 gram. Our model hull weighs 30 g and can displace up to 200 mL. Above that limit it floods.",
    challenge:
      "Find the heaviest cargo the boat can just support. Sketch a wide hull and a narrow one. Explain why displaced volume matters.",
    variable: "Cargo",
    unit: "g",
    min: 0,
    max: 170,
    target: 95,
    result: "Water displaced",
    outputUnit: "mL",
    calculate: (x) => 30 + x,
    questions: [
      [
        "What balances weight when a boat floats?",
        "Upthrust",
        "Friction",
        "Magnetism",
        "Water pushes upwards on the hull.",
      ],
      [
        "A 120 g floating boat displaces roughly…",
        "120 mL",
        "12 mL",
        "240 mL",
        "One mL of fresh water has about one gram of mass.",
      ],
      [
        "How much cargo can our model just carry?",
        "170 g",
        "200 g",
        "230 g",
        "Subtract the 30 g hull from 200 g.",
      ],
    ],
  },
  {
    title: "Roller coaster energy",
    idea: "A raised cart stores gravitational potential energy. As it rolls down, that store becomes kinetic energy. Starting from rest without friction, bottom speed is √(2 × 9.81 × drop height in metres).",
    challenge:
      "Compare drops of 4 m and 16 m. Does four times the drop mean four times the speed? What would change with friction?",
    variable: "Drop",
    unit: "m",
    min: 1,
    max: 36,
    target: 9,
    result: "Bottom speed",
    outputUnit: "m/s",
    calculate: (x) => Math.sqrt(19.62 * x),
    questions: [
      [
        "Where is speed highest on the first drop?",
        "At the bottom",
        "At the top",
        "Halfway",
        "The greatest loss of height gives the greatest gain in motion.",
      ],
      [
        "Which energy store grows on the descent?",
        "Kinetic",
        "Gravitational",
        "Chemical",
        "Kinetic energy is associated with movement.",
      ],
      [
        "What would friction do to the final speed?",
        "Reduce it",
        "Increase it",
        "Have no effect",
        "Energy transferred to the surroundings leaves less for motion.",
      ],
    ],
  },
  {
    title: "Insulation challenge",
    idea: "Heat transfers from warmer places to cooler ones. In a room at 20 °C, a warm sample starts at 60 °C. Our idealised insulation halves the temperature difference every 10 minutes. After 10 minutes it is 40 °C.",
    challenge:
      "Record a reading every ten minutes. Use a line graph to decide whether the sample loses equal amounts of heat each minute.",
    variable: "Elapsed time",
    unit: "min",
    min: 0,
    max: 60,
    target: 30,
    result: "Temperature",
    outputUnit: "°C",
    calculate: (x) => 20 + 40 * 2 ** (-x / 10),
    questions: [
      [
        "What halves every ten minutes here?",
        "Difference from room temperature",
        "Room temperature",
        "Total temperature",
        "Cooling depends on the temperature difference.",
      ],
      [
        "What temperature do you predict after 20 min?",
        "30 °C",
        "20 °C",
        "15 °C",
        "The difference has fallen from 40 to 20 to 10 degrees.",
      ],
      [
        "A better insulator makes cooling…",
        "Slower",
        "Faster",
        "Instant",
        "Less energy transfers per second.",
      ],
    ],
  },
];
