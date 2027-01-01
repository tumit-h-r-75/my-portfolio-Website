import { Fragment } from "react";

// **bold**, web addresses, emails and phone numbers. Everything else stays plain text.
const INLINE = /(\*\*[^*\n]+\*\*|https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]*\w|\+880[\d\s-]{9,13}\d)/g;

const inline = (line) =>
  line.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("http"))
      return <a key={i} href={part} target="_blank" rel="noreferrer">{part.replace(/^https?:\/\/(www\.)?/, "")}</a>;
    if (part.startsWith("+")) return <a key={i} href={`tel:${part.replace(/[\s-]/g, "")}`}>{part}</a>;
    return <a key={i} href={`mailto:${part}`}>{part}</a>;
  });

const ChatText = ({ text }) => {
  const blocks = [];
  for (const line of text.split("\n")) {
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    const last = blocks[blocks.length - 1];
    if (item) {
      if (last?.list) last.list.push(item[1]);
      else blocks.push({ list: [item[1]] });
    } else if (line.trim()) blocks.push({ line });
  }
  return blocks.map((block, i) => (
    <Fragment key={i}>
      {block.list ? (
        <ul>{block.list.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>
      ) : (
        <p>{inline(block.line)}</p>
      )}
    </Fragment>
  ));
};

export default ChatText;
