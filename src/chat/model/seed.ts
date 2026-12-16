import type { ChatSeed } from "./store";
import type { Author, Conversation, Job, Message } from "./types";

const MINUTE = 60 * 1000;
const HOUR = 60;
const DAY = 24 * HOUR;

type SeedMessage = [author: Author, minutesAgo: number, text: string];

type SeedConversation = {
  id: string;
  name: string;
  online?: boolean;
  unread?: number;
  draft?: string;
  job: Job;
  messages: SeedMessage[];
};

const inbox: SeedConversation[] = [
  {
    id: "marta",
    name: "Marta Lindqvist",
    online: true,
    unread: 2,
    job: {
      number: "R-2041",
      bike: "Kona Rove, steel, 54 cm",
      work: ["Hydraulic brake bleed", "New rear rotor", "Gear indexing"],
      stage: "In repair",
      due: "Thursday, after 15:00",
      price: "€96",
    },
    messages: [
      ["them", DAY + 190, "Hi! Dropped the Kona off this morning. The rear brake lever goes all the way to the bar."],
      ["me", DAY + 171, "Got it on the stand now. There's air in the line, and the rotor is worn below the limit."],
      ["me", DAY + 170, "I'd bleed the brake and replace the rotor. €96 in total, including the gear indexing you asked for."],
      ["them", DAY + 148, "Sounds fair, please go ahead."],
      ["me", 130, "Rotor is fitted. Next I'll bleed the line and take it for a test ride."],
      ["them", 14, "Great, thank you! Could you look at the front light mount too? It rattles on cobbles."],
      ["them", 13, "And is Thursday still realistic? I have a ride on Friday morning."],
    ],
  },
  {
    id: "tomas",
    name: "Tomás Herrera",
    online: true,
    job: {
      number: "R-2038",
      bike: "Brompton C Line",
      work: ["Hinge clamp replacement", "Chain and sprocket"],
      stage: "Ready",
      due: "Ready now",
      price: "€74",
    },
    messages: [
      ["me", 5 * HOUR, "Your Brompton is ready. It folds properly again, the hinge clamp was bent."],
      ["them", 4 * HOUR + 22, "Brilliant. What time do you close today?"],
      ["me", 4 * HOUR + 18, "At 18:30. If you're running late, send me a message and I'll wait a bit."],
      ["them", 52, "On my way, about 20 minutes."],
    ],
  },
  {
    id: "ines",
    name: "Inês Carvalho",
    unread: 1,
    job: {
      number: "R-2044",
      bike: "Cargo bike, Urban Arrow",
      work: ["Motor error diagnosis"],
      stage: "Waiting",
      due: "Bring in Monday",
      price: "€45 diagnosis",
    },
    messages: [
      ["them", 3 * HOUR + 5, "The display shows error 504 and the motor cuts out on hills. Can I still ride it without assist?"],
    ],
  },
  {
    id: "daniel",
    name: "Daniel Okafor",
    draft: "The wheel is true again, but two spokes",
    job: {
      number: "R-2036",
      bike: "Trek Domane AL 2",
      work: ["Rear wheel truing", "Two spokes"],
      stage: "In repair",
      due: "Tomorrow",
      price: "€38",
    },
    messages: [
      ["them", DAY + 320, "Hit a pothole and the back wheel wobbles now. Is it worth saving?"],
      ["me", DAY + 300, "Most likely, yes. Bring it in and I'll check the rim for cracks first."],
      ["them", 6 * HOUR, "Dropped it off with your colleague. Let me know what you find!"],
    ],
  },
  {
    id: "yuki",
    name: "Yuki Tanabe",
    job: {
      number: "R-2029",
      bike: "Surly Cross-Check",
      work: ["Full service", "Bar tape", "Mudguards"],
      stage: "Collected",
      due: "Collected",
      price: "€160",
    },
    messages: [
      ["me", 2 * DAY + 90, "All done: full service, new tape, mudguards fitted."],
      ["them", 2 * DAY + 40, "Picked it up, rides like new. Thank you for finding the old-style mudguard stays!"],
    ],
  },
  {
    id: "petra",
    name: "Petra Novak",
    job: {
      number: "R-2025",
      bike: "Kids bike, 20 inch",
      work: ["Training wheels off", "Saddle height", "Brake reach"],
      stage: "Collected",
      due: "Collected",
      price: "€15",
    },
    messages: [
      ["them", 4 * DAY + 200, "She rode without training wheels for the first time today. Thank you for setting it up!"],
      ["me", 4 * DAY + 180, "That made our day. Come by in spring and we'll raise the saddle again."],
    ],
  },
];

const toConversation = ({
  id,
  name,
  job,
  online = false,
  unread = 0,
  draft = "",
}: SeedConversation): Conversation => ({
  id,
  name,
  job,
  online,
  unread,
  draft,
  typing: false,
});

const toMessages = (
  { id, messages }: SeedConversation,
  now: number,
): Message[] =>
  messages.map(([author, minutesAgo, text], index) => ({
    id: `${id}-${index}`,
    conversationId: id,
    author,
    text,
    sentAt: now - minutesAgo * MINUTE,
    status: "read",
  }));

export const createSeed = (now: number): ChatSeed => ({
  conversations: Object.fromEntries(
    inbox.map((item) => [item.id, toConversation(item)]),
  ),
  messages: Object.fromEntries(
    inbox.map((item) => [item.id, toMessages(item, now)]),
  ),
});

export const script = {
  replies: {
    marta: [
      "Perfect, that works for me.",
      "I'll come by on Thursday around four. See you then!",
    ],
    tomas: ["Thanks! Just locking up outside."],
    ines: [
      "OK, I'll leave it at home until then. Monday at ten?",
      "Great, see you on Monday.",
    ],
    daniel: ["Good news! Please replace them, and I'll pick it up tomorrow."],
    yuki: ["Will do. Have a good week!"],
    petra: ["We will! She's already asking for a bigger one."],
  },
  ambient: [
    {
      conversationId: "ines",
      text: "It's quite heavy to pedal, so I'd rather not if there's a risk.",
      delay: 12000,
    },
  ],
};
