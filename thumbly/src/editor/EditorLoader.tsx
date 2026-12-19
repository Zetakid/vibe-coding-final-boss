"use client";

import dynamic from "next/dynamic";

// Konva needs a browser canvas, so the editor never renders on the server.
const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => <div className="boot">Loading the editor…</div>,
});

export default function EditorLoader() {
  return <Editor />;
}
