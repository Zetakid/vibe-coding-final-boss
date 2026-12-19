import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react/dist/ssr";
import { TEMPLATES } from "@/editor/templates";

export default function Home() {
  return (
    <main>
      <header className="hero">
        <span className="sticker st1"><Check weight="bold" size={14} /> Safe zones</span>
        <span className="sticker st2">Say it <ArrowRight weight="bold" size={14} /> done</span>
        <span className="sticker st3">Arabic ready</span>
        <h1>
          Make covers
          <br />
          people <mark>tap.</mark>
        </h1>
        <p>
          A cheerful Reels cover maker that knows where Instagram crops and covers your design. Drop a photo, type a hook, ship it. It all runs in your browser.
        </p>
        <div className="cta">
          <Link href="/editor" className="btn pri">Start a cover <ArrowRight weight="bold" size={18} /></Link>
          <a href="#templates" className="btn yel">See templates</a>
        </div>
      </header>

      <section className="gallery" id="templates">
        <h2>Start from a look</h2>
        <div className="tplrow">
          {TEMPLATES.map((t) => (
            <Link key={t.id} href={`/editor?t=${t.id}`} className="lp-card">
              <span className="thumb" style={{ background: t.thumb }} />
              <b>{t.name}</b>
              <small>{t.tag}</small>
            </Link>
          ))}
        </div>
      </section>
      <p className="foot">Thumbly · your photos never leave your device</p>
    </main>
  );
}
