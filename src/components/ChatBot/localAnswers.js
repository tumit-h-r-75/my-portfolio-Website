/* Answers the chat gives by itself when the AI service cannot be reached. */
const answers = [
  {
    words: ["project", "projects", "built", "made", "apps", "portfolio", "kaj", "case"],
    text: "He has shipped a range of work: **Kaimana** (an AI-powered coding practice platform), **El Royale Hotel**, the **South East Flyer** booking site and more. Live demos and code are linked on each project.",
    tags: ["go:portfolio"],
  },
  {
    words: ["skill", "skills", "tech", "stack", "technology", "technologies", "tools", "react", "node", "mongodb", "next", "wordpress", "jane", "pare"],
    text: "Mainly React, Next.js and TypeScript on the frontend, with Node.js, Express, NestJS, MongoDB and PostgreSQL behind it. He also builds WordPress sites and plugins.",
    tags: ["go:skills"],
  },
  {
    words: ["education", "study", "studied", "college", "diploma", "degree", "school", "porashona"],
    text: "He graduated with a Diploma in Computer Science & Technology from Satkhira Govt Polytechnic Institute (2022 to 2025).",
    tags: ["go:education"],
  },
  {
    words: ["resume", "cv"],
    text: "Here is his resume as a PDF.",
    tags: ["go:resume"],
  },
  {
    words: ["experience", "job", "company", "exprovia", "career", "years", "chakri"],
    text: "He has been a Web Developer at **Exprovia** since August 2025, building web applications and client websites. His resume has the details.",
    tags: ["go:resume"],
  },
  {
    words: ["contact", "hire", "email", "mail", "reach", "available", "freelance", "phone", "whatsapp", "call", "price", "cost", "rate", "budget", "jogajog", "number"],
    text: "He is open to jobs, freelance and client projects. Write to tumithasan1@gmail.com, message +880 1611-960330 on WhatsApp, or use the contact form.",
    tags: ["go:contact"],
  },
  {
    words: ["who", "about", "tumit", "introduce", "ke"],
    text: "Tumit Hasan is a full-stack developer from Jashore, Bangladesh. He builds web apps with React, Next.js and Node.js.",
    tags: ["go:about"],
  },
];

export const localAnswer = (question) => {
  const words = question.toLowerCase().match(/[a-z]+/g) || [];
  let best = null;
  let bestScore = 0;
  for (const entry of answers) {
    const score = words.filter((w) => entry.words.includes(w)).length;
    if (score > bestScore) [best, bestScore] = [entry, score];
  }
  const { text, tags } = best || {
    text: "I can't look that up right now. Tumit answers messages himself, so the contact form is the best way to ask.",
    tags: ["go:contact"],
  };
  return `${text}\n${tags.map((t) => `[[${t}]]`).join(" ")}`;
};
