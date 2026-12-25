export interface ReflectionTool {
  id: string;
  title: string;
  description: string;
  minutes: number;
}

export const reflectionToolsData: ReflectionTool[] = [
  { id: 'emotion-wheel', title: 'Emotion wheel', description: 'Name subtle emotions with more precision.', minutes: 3 },
  { id: 'values-sorter', title: 'Values sorter', description: 'Pick the values that matter most, then rank them.', minutes: 6 },
  { id: 'decision-helper', title: 'Decision helper', description: 'Compare options against weighted criteria.', minutes: 8 },
  { id: 'overthinking-unpacker', title: 'Overthinking unpacker', description: 'Separate useful thinking from mental noise.', minutes: 5 },
  { id: 'why-feel-this', title: 'Why do I feel this?', description: 'Map trigger, emotion, need, and next tiny step.', minutes: 4 },
  { id: 'conflict-reflection', title: 'Conflict reflection', description: 'Prepare for, or debrief, a difficult conversation.', minutes: 6 },
  { id: 'habit-loop-analyzer', title: 'Habit loop analyzer', description: 'Spot cue, routine and reward, then redesign the loop.', minutes: 5 },
  { id: 'energy-drain-finder', title: 'Energy drain finder', description: 'Map what drains you and what charges you back up.', minutes: 6 },
  { id: 'inkblot-reflection', title: 'Inkblot reflection', description: "Say what you see in Rorschach's ten original inkblots, then see how you went through them.", minutes: 10 },
  { id: 'breathing-pacer', title: 'Breathing pacer', description: 'Follow a paced breath to settle your body.', minutes: 3 },
  { id: 'grounding', title: 'Grounding 5-4-3-2-1', description: 'Come back to the present through your five senses.', minutes: 3 },
  { id: 'three-good-things', title: 'Three good things', description: 'Note what went well today and why.', minutes: 4 },
];

export interface EmotionFamily {
  id: string;
  label: string;
  color: string;
  feelings: Array<{ label: string; nuances: string[] }>;
}

export const emotionFamilies: EmotionFamily[] = [
  {
    id: 'joy',
    label: 'Joy',
    color: '#d9a53f',
    feelings: [
      { label: 'Content', nuances: ['Satisfied', 'At ease', 'Grateful'] },
      { label: 'Proud', nuances: ['Accomplished', 'Confident', 'Worthy'] },
      { label: 'Excited', nuances: ['Eager', 'Energised', 'Curious'] },
      { label: 'Playful', nuances: ['Silly', 'Light', 'Cheeky'] },
    ],
  },
  {
    id: 'calm',
    label: 'Calm',
    color: '#5c9e8a',
    feelings: [
      { label: 'Peaceful', nuances: ['Still', 'Quiet', 'Settled'] },
      { label: 'Safe', nuances: ['Protected', 'Held', 'Secure'] },
      { label: 'Hopeful', nuances: ['Optimistic', 'Open', 'Encouraged'] },
      { label: 'Connected', nuances: ['Close', 'Seen', 'Belonging'] },
    ],
  },
  {
    id: 'sadness',
    label: 'Sadness',
    color: '#5b7fb3',
    feelings: [
      { label: 'Lonely', nuances: ['Isolated', 'Left out', 'Unseen'] },
      { label: 'Hurt', nuances: ['Disappointed', 'Let down', 'Rejected'] },
      { label: 'Grieving', nuances: ['Heartbroken', 'Empty', 'Missing someone'] },
      { label: 'Low', nuances: ['Flat', 'Tired', 'Hopeless'] },
    ],
  },
  {
    id: 'anger',
    label: 'Anger',
    color: '#c45a48',
    feelings: [
      { label: 'Frustrated', nuances: ['Blocked', 'Impatient', 'Stuck'] },
      { label: 'Resentful', nuances: ['Bitter', 'Used', 'Unappreciated'] },
      { label: 'Irritated', nuances: ['Annoyed', 'On edge', 'Touchy'] },
      { label: 'Betrayed', nuances: ['Deceived', 'Disrespected', 'Violated'] },
    ],
  },
  {
    id: 'fear',
    label: 'Fear',
    color: '#8b6bb3',
    feelings: [
      { label: 'Anxious', nuances: ['Worried', 'Restless', 'Dreading'] },
      { label: 'Insecure', nuances: ['Inadequate', 'Exposed', 'Self-conscious'] },
      { label: 'Overwhelmed', nuances: ['Swamped', 'Pressured', 'Frozen'] },
      { label: 'Scared', nuances: ['Panicky', 'Threatened', 'Helpless'] },
    ],
  },
  {
    id: 'shame',
    label: 'Shame',
    color: '#a2708a',
    feelings: [
      { label: 'Embarrassed', nuances: ['Awkward', 'Humiliated', 'Flustered'] },
      { label: 'Guilty', nuances: ['Regretful', 'Remorseful', 'Responsible'] },
      { label: 'Worthless', nuances: ['Small', 'Defective', 'Not enough'] },
      { label: 'Judged', nuances: ['Criticised', 'Ridiculed', 'Watched'] },
    ],
  },
];

export const valueOptions = [
  'Adventure', 'Autonomy', 'Balance', 'Belonging', 'Compassion', 'Courage', 'Creativity', 'Curiosity', 'Faith',
  'Family', 'Freedom', 'Friendship', 'Growth', 'Health', 'Honesty', 'Humility', 'Independence', 'Justice',
  'Kindness', 'Knowledge', 'Leadership', 'Learning', 'Loyalty', 'Mastery', 'Peace', 'Purpose', 'Recognition',
  'Responsibility', 'Security', 'Service', 'Simplicity', 'Stability', 'Wealth', 'Wisdom',
];
