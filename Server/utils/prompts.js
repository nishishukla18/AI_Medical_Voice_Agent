export const PROMPT_CATEGORIES = [
  {
    id: 'gratitude',
    label: 'Gratitude',
    prompts: [
      { id: 'gr1', text: 'What is one small thing that went okay today?' },
      { id: 'gr2', text: 'Who made your day a little easier lately, and how?' },
      { id: 'gr3', text: 'What is something ordinary you are glad to have right now?' },
    ],
  },
  {
    id: 'anxiety',
    label: 'Anxious or overwhelmed',
    prompts: [
      { id: 'an1', text: 'What is worrying you most right now? Write it out as plainly as you can.' },
      { id: 'an2', text: 'Which part of this worry is in your control, and which part is not?' },
      { id: 'an3', text: 'What would you say to a friend who felt exactly like this?' },
    ],
  },
  {
    id: 'low',
    label: 'Feeling low',
    prompts: [
      { id: 'lo1', text: 'How are you feeling right now, in your own words? There is no wrong answer.' },
      { id: 'lo2', text: 'What is one thing that would make the next hour a little gentler?' },
      { id: 'lo3', text: 'When did you last feel even slightly better, and what was happening then?' },
    ],
  },
  {
    id: 'selfcompassion',
    label: 'Self-compassion',
    prompts: [
      { id: 'sc1', text: 'What are you being hard on yourself about? What would a kind voice say instead?' },
      { id: 'sc2', text: 'Name one thing you handled better than you give yourself credit for.' },
    ],
  },
  {
    id: 'reflection',
    label: 'Daily reflection',
    prompts: [
      { id: 'rf1', text: 'What took most of your energy today?' },
      { id: 'rf2', text: 'What do you want to let go of before tomorrow?' },
      { id: 'rf3', text: 'What is one thing you want to remember about today?' },
    ],
  },
];

export const findPrompt = (id) =>
  PROMPT_CATEGORIES.flatMap((c) => c.prompts).find((p) => p.id === id);