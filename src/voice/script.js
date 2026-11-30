// The spoken tour. Every fact comes from src/data/content.js; only the wording is written here.
import { profile, projects, publications } from "../data/content";

const proj = (frag) => projects.find((p) => p.title.toLowerCase().includes(frag));
const spoken = (p) => p.description.replace(/\s*[-:–].*$/, (m) => (m.length > 60 ? "" : m)) ;
const argus = publications.find((p) => /argus/i.test(p.title));

export const TOUR = [
  { id: "hi", go: { route: "/" },
    say: `Hi, and welcome! I'm Swetha's voice guide. Swetha is an AI engineer and software developer who is finishing her master's in computer science at UMass Amherst. Let me show you around. You can interrupt me any time with the microphone, or tap stop.` },
  { id: "about", go: { route: "/", anchor: "home-about" },
    say: `${profile.about.split(". ").slice(0, 2).join(". ")}.` },
  { id: "experience", go: { route: "/", anchor: "home-experience" },
    say: `Here's where she has worked. Right now she's an A I engineering intern at Fidelity, where she built an agent harness, a unit testing agent that reached ninety five percent coverage, and data lineage views that cut an investigation from two hours to three minutes. At UMass's Center for Data Science she built KeyMaker, a platform that routes and meters large language model use for students and faculty. At Bloomberg she built legal knowledge graphs and a graph retrieval system. Before that she worked at Citi, building backend services used across more than two hundred A P Is.` },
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
export const spokenProject = spoken;
