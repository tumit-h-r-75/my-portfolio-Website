const TAG = /\[\[(go|project):([\w-]+)\]\]/g;

/** Splits a reply into the text to show and the buttons it asked for. */
export const parseReply = (raw) => {
  const actions = [...raw.matchAll(TAG)].map((m) => ({ type: m[1], id: m[2] }));
  // also hides a tag that is still being streamed in ("[[go:por")
  const text = raw.replace(TAG, "").replace(/\[{1,2}[^\]\n]*\]?$/, "").trim();
  return { text, actions: actions.slice(0, 2) };
};
