import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowRight, FaArrowUp, FaCommentDots, FaDownload, FaRedo, FaStop, FaTimes } from "react-icons/fa";
import portrait from "../../assets/myImg.webp";
import { API_BASE_URL } from "../../lib/publicApi";
import { RESUME_FILENAME, RESUME_URL } from "../../lib/resume";
import { scrollToId } from "../../lib/scrollToId";
import ChatText from "./ChatText";
import { localAnswer } from "./localAnswers";
import { parseReply } from "./parseReply";
import "./ChatBot.css";

const STORE_KEY = "tumit-chat";
const MAX_CHARS = 500;
const FIRST_WORD_TIMEOUT = 15000;

const starters = [
  "What is his strongest project?",
  "Is he available for work?",
  "What is his tech stack?",
  "Tumit ki ki kaj pare?",
];

const sections = {
  about: "About Tumit",
  skills: "See skills",
  portfolio: "See projects",
  education: "See education",
  journey: "See his journey",
  contact: "Contact Tumit",
};

const loadChat = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const Avatar = () => (
  <span className="cb-avatar" aria-hidden="true"><img src={portrait} alt="" width="592" height="742" /></span>
);

const ChatBot = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [messages, setMessages] = useState(loadChat); // { role, content, notice? }
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const abortRef = useRef(null);
  const stickRef = useRef(true); // follow new text unless the visitor scrolled up

  // on phones the button would sit on the hero buttons, so it waits until those are scrolled away
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < window.innerHeight * 0.35);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // storage is blocked: the chat still works, it is just not remembered
    }
  }, [messages, busy]);

  useEffect(() => {
    const log = logRef.current;
    if (log && stickRef.current) log.scrollTop = log.scrollHeight;
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return undefined;
    stickRef.current = true;
    // no automatic keyboard on phones: it would cover the conversation
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      launcherRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const setReply = (reply) => setMessages((list) => [...list.slice(0, -1), { role: "assistant", ...reply }]);

  const ask = async (question) => {
    const text = question.trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    const history = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    stickRef.current = true;

    const abort = new AbortController();
    abortRef.current = abort;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      abort.abort();
    }, FIRST_WORD_TIMEOUT);

    let reply = "";
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.filter((m) => m.content).slice(-8).map(({ role, content }) => ({ role, content })),
        }),
        signal: abort.signal,
      });
      if (!response.ok || !response.body) throw new Error(`chat ${response.status}`);
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        clearTimeout(timer);
        reply += value;
        setReply({ content: reply });
      }
      if (!reply.trim()) throw new Error("empty reply");
    } catch {
      if (abort.signal.reason === "restart") return; // the chat was cleared
      const stopped = abort.signal.aborted && !timedOut;
      if (stopped) setReply({ content: reply, notice: "Stopped." });
      else if (reply) setReply({ content: reply, notice: "The connection dropped before I finished." });
      else setReply({ content: localAnswer(text), notice: "Live chat is unavailable right now, so this is a saved answer." });
    } finally {
      clearTimeout(timer);
      if (abortRef.current === abort) abortRef.current = null;
      setBusy(false);
    }
  };

  const restart = () => {
    abortRef.current?.abort("restart");
    setMessages([]);
    inputRef.current?.focus();
  };

  const go = (path, id) => {
    if (window.innerWidth < 640) setOpen(false);
    if (path !== pathname) navigate(path);
    if (id) setTimeout(() => scrollToId(id), path === pathname ? 50 : 450);
  };

  const renderAction = ({ type, id }) => {
    if (type === "project")
      return (
        <button key={id} type="button" onClick={() => go(`/projects/${id}`)}>
          Open this project <FaArrowRight />
        </button>
      );
    if (id === "resume")
      return (
        <a key={id} href={RESUME_URL} download={RESUME_FILENAME}>
          Download resume <FaDownload />
        </a>
      );
    if (!sections[id]) return null;
    return (
      <button key={id} type="button" onClick={() => go("/", id)}>
        {sections[id]} <FaArrowRight />
      </button>
    );
  };

  const hidden = atTop && !open && pathname === "/";

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Chat about Tumit"}
        aria-expanded={open}
        className={`cb-launch${open ? " is-open" : ""}${hidden ? " is-hidden" : ""}`}
      >
        {open ? <FaTimes /> : <FaCommentDots />}
      </button>

      {open && (
        <section className="cb" role="dialog" aria-label="Chat with Tumit's AI assistant">
          <header className="cb-head">
            <Avatar />
            <div>
              <h2>Tumit&apos;s assistant</h2>
              <p>AI assistant. It can make mistakes.</p>
            </div>
            {messages.length > 0 && (
              <button type="button" onClick={restart} aria-label="Start a new chat" title="New chat"><FaRedo /></button>
            )}
            <button type="button" className="cb-close" onClick={() => setOpen(false)} aria-label="Close chat"><FaTimes /></button>
          </header>

          <div
            ref={logRef}
            className="cb-log"
            role="log"
            aria-live="polite"
            aria-busy={busy}
            onScroll={(e) => {
              const el = e.currentTarget;
              stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            }}
          >
            <div className="cb-row">
              <Avatar />
              <div className="cb-bubble">
                <p>Hi! Ask me anything about Tumit: his projects, skills, or whether he fits what you need.</p>
                <p>You can write in English or Bangla.</p>
              </div>
            </div>

            {messages.length === 0 && (
              <div className="cb-starters">
                {starters.map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)}>{q}</button>
                ))}
              </div>
            )}

            {messages.map((m, i) => {
              if (m.role === "user")
                return (
                  <div key={i} className="cb-row cb-row--me">
                    <div className="cb-bubble"><p>{m.content}</p></div>
                  </div>
                );
              const live = busy && i === messages.length - 1;
              const { text, actions } = parseReply(m.content);
              return (
                <div key={i} className="cb-row">
                  <Avatar />
                  <div className="cb-reply">
                    {(text || live) && (
                      <div className={`cb-bubble${live && text ? " is-live" : ""}`}>
                        {text ? <ChatText text={text} /> : <span className="cb-dots" aria-label="Typing"><i /><i /><i /></span>}
                      </div>
                    )}
                    {!live && actions.length > 0 && <div className="cb-actions">{actions.map(renderAction)}</div>}
                    {m.notice && <p className="cb-notice">{m.notice}</p>}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            className="cb-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_CHARS}
              aria-label="Your question"
              placeholder="Ask about Tumit"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  ask(input);
                }
              }}
            />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()} aria-label="Stop the reply"><FaStop /></button>
            ) : (
              <button type="submit" disabled={!input.trim()} aria-label="Send"><FaArrowUp /></button>
            )}
          </form>
        </section>
      )}
    </>
  );
};

export default ChatBot;
