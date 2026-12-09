// What the voice guide says. Every number comes from src/data/content.js; only the wording is written here.
// "¶" marks a breath between ideas.
import { profile, projects, publications } from "../data/content";

const proj = (frag) => projects.find((p) => p.title.toLowerCase().includes(frag));
const argus = publications.find((p) => /argus/i.test(p.title));

// Short stories, used when a visitor asks about one project out loud.
export const STORIES = {
  cosda: `Researchers wanted to study how people really live, for weeks, not an hour in a lab. ¶ COSDA does that. Two wearables record everything, hand the data to a phone over Bluetooth when they charge, and the cloud lines it all up automatically. ¶ It's already running medical trials at Northwestern.`,
  neuron: `Every neuron in a brain has an identity, and finding them by hand in a whole brain is painfully slow. ¶ Swetha built a pipeline that finds each neuron, stitches the slices into three dimensional cells, and names them. ¶ It detects at point eight one mean average precision, and identifies with eighty seven percent F one.`,
  airgap: `An AI assistant that knows your private details has to decide what's safe to share. ¶ Swetha trained a tiny gatekeeper with reinforcement learning to make that call. ¶ It's eleven to fourteen times faster than a language model, forty eight percent more useful, and ten percent more private.`,
  teamx: `TeamX is a fantasy sports app where your score moves live during the match. ¶ Kafka streams every play to a set of microservices, and a Flutter app shows the leaderboard in real time. ¶ Since real match data has strict limits, she built a mock match generator, so the scoring could be tested any time.`,
  snn: `This teaches a computer to recognise human movement, using spiking networks, an idea borrowed from the brain. ¶ It learned from phone and watch data without any labels, and tells eighteen activities apart with about seventy percent accuracy.`,
  pytrackx: `Tracking people and objects in video usually takes a lot of setup. ¶ PyTrackX makes it one function call: it tracks up to eighty things and returns their coordinates. It's on PyPI for anyone to use.`,
};

export const storyFor = (title) => {
  const t = (title || "").toLowerCase();
  const key = Object.keys(STORIES).find((k) => (k === "snn" ? /spiking/.test(t) : t.includes(k)));
  return key ? STORIES[key] : null;
};

// "Introduce Swetha": about two minutes, told as stories, with the most impressive parts of her work.
export const INTRO = [
  { id: "intro-hi", go: { route: "/" },
    say: `Hi! My name is Dusty, and I'm Swetha's voice guide. Welcome in! For the next two minutes I'll tell you what she's built. ¶
Here's her path. Swetha spent almost three years as a full stack engineer, building the backend platforms that banks run on. Then she went deep into AI and infrastructure for two more years, and she's finishing her master's at UMass Amherst. ¶
What she loves is the whole chain: the data, the cloud, the model and the interface people actually touch. So she doesn't just build AI demos. She deploys it hands on, as a forward deployed engineer, working directly with stakeholders to understand what they need and get it running in their world: more than ten forward deployments, and over a hundred thousand users served. Three quick stories.` },

  { id: "intro-fidelity", go: { route: "/work", anchor: "job-job1" },
    say: `Story one: Fidelity. Teams there wanted coding agents they could rely on, so Swetha built the foundation from scratch, an agent harness that streams live, remembers sessions and resumes where it stopped, backed by a hundred and two tests. ¶
On top of it, a testing agent that writes tests, runs them, reads its own failures and fixes itself. Ninety five percent coverage, and more than eight hours saved every cycle. ¶
And my favourite number: she mapped over six hundred jobs, database objects and workflows, so an investigation that took two hours now takes three minutes. That's forty times faster.` },

  { id: "intro-keymaker", go: { route: "/work", anchor: "job-job2" },
    say: `Story two: the UMass Center for Data Science. Picture a whole campus where every student and professor wants to use AI. Someone has to route each request, keep the budget safe and count who used what. That's KeyMaker, and she built it, on the cloud with Terraform, for students and faculty at UMass and other institutions.` },

  { id: "intro-shimmer", go: { route: "/projects", project: proj("cosda").title },
    say: `Same lab, and one of her most meaningful projects: Shimmer. It's an open-source system of wearables, an Android app and a cloud backend that collects high quality sensor data from people in their everyday lives, with no one having to babysit it. Participants wear it around fourteen hours a day, and her app syncs ninety nine percent of the data on its own. It's now in clinical trials.` },

  { id: "intro-neuron", go: { route: "/projects", project: proj("neuron").title },
    say: `And this one finds individual neurons in a whole brain, and works out which neuron is which, with eighty seven percent F one.` },

  { id: "intro-bloomberg", go: { route: "/work", anchor: "job-job3" },
    say: `Story three: Bloomberg. Can an AI read a legal complaint and understand who did what to whom? ¶
Her system read over three hundred court opinions and built knowledge graphs, ten point eight percent better than a BERT baseline. Search on top improved by twenty six percent, answering a hundred and fifty lookups a day in under two seconds.` },

  { id: "intro-paper", go: { route: "/research", project: null, closeProject: true },
    say: `And it didn't stay inside a company. It was published at E M N L P, and you can find it in her research book.` },

  { id: "intro-likes", go: { route: "/", anchor: "home-about" },
    say: `So what does she like? Building things end to end, and then watching people use them. ¶
She's fascinated by brains, and by machines that borrow ideas from them. Spiking neural networks are a favourite, because they work a bit like real neurons. She loves problems where AI meets the physical world, like wearables, neuroscience and sports tracking.` },

  { id: "intro-blog", go: { route: "/blog" },
    say: `She likes explaining things too, which is why she writes a blog on how language models really work.` },

  { id: "intro-end", go: { route: "/" },
    say: `And she's a Stranger Things fan, and a Dungeons and Dragons one. This whole site is her tribute, down to the character card on the home page, and a few secrets hidden around it. ¶
That's Swetha. She builds it, ships it, and measures what changed. Press Tour and I'll show you around properly, or just ask me anything.` },
];

export const TOUR = [
  { id: "hi", go: { route: "/" },
    say: `Hi! My name is Dusty, and I'm Swetha's voice guide. Welcome in! Swetha is an AI engineer and software developer who is finishing her master's in computer science at UMass Amherst. Let me show you around. You can interrupt me any time with the microphone, or tap stop.` },
  { id: "about", go: { route: "/", anchor: "home-about" },
    say: `${profile.about.split(". ").slice(0, 2).join(". ")}.` },
  { id: "experience", go: { route: "/", anchor: "home-experience" },
    say: `Here's where she has worked. Most recently she was an AI engineering intern at Fidelity, where she built an agent harness, a unit testing agent that reached ninety five percent coverage, and data lineage views that cut an investigation from two hours to three minutes. At UMass's Center for Data Science she built KeyMaker, a platform that routes and meters large language model use for students and faculty. At Bloomberg she built legal knowledge graphs and a graph retrieval system. Before that she worked at Citi, building backend services used across more than two hundred APIs.` },
  { id: "projects", go: { route: "/projects" },
    say: `Now her projects. I'll open a few of my favourites.` },
  ...["cosda", "neuron", "airgap", "teamx"].map((f) => {
    const p = proj(f);
    return { id: `p-${f}`, go: { route: "/projects", project: p.title }, say: `${p.title.split(/[:(]/)[0].trim()}. ${p.description}` };
  }),
  { id: "research", go: { route: "/research", project: null, closeProject: true },
    say: `She also does research, kept in a book on this page where every page turn is a new paper. Her newest paper is called ${argus.title}. ${argus.abstract.split(". ")[0]}. She has two more papers from twenty twenty three, on football player tracking and on image compression, and one on hate speech detection.` },
  { id: "contact", go: { route: "/", anchor: "home-contact" },
    say: `That's the tour! If you'd like to work with Swetha or chat about a project, you can email her from here, or find her on LinkedIn and GitHub. You can also ask me anything out loud, like "tell me about the neuron project", or type in the chat. Thanks for visiting!` },
];
