import type { Metadata } from "next";
import EditorLoader from "@/editor/EditorLoader";

export const metadata: Metadata = { title: "Editor · Thumbly" };

export default function EditorPage() {
  return <EditorLoader />;
}
