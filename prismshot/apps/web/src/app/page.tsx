import { Badge, Button, Card, CardContent } from "@prismshot/ui";
import { ArrowRight, Palette, Sparkles, Zap } from "lucide-react";
import Link from "next/link";

import { BrandIcon, Logo } from "@/shared/ui/logo";

const highlights = [
  {
    icon: Zap,
    title: "Instant code cards",
    body: "Turn any snippet into a polished, share-ready graphic with window chrome, gradients, and glow.",
  },
  {
    icon: Sparkles,
    title: "Animated walkthroughs",
    body: "Typing, highlight, and camera animations on a keyframe timeline. Export MP4, GIF, or WebM.",
  },
  {
    icon: Palette,
    title: "Yours to extend",
    body: "MIT licensed, self-hostable, and plugin-driven — themes, exporters, and AI providers are all pluggable.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center justify-center gap-12 px-6 py-24">
      <div className="flex flex-col items-center gap-6 text-center">
        <Logo className="text-lg" />
        <Badge variant="secondary">Open source · MIT · Sprint 2</Badge>
        <h1 className="max-w-2xl text-balance text-5xl font-semibold tracking-tight">
          Beautiful code,{" "}
          <span className="bg-gradient-to-r from-prism-from via-prism-via to-prism-to bg-clip-text text-transparent">
            refracted
          </span>
        </h1>
        <p className="max-w-xl text-balance text-lg text-muted-foreground">
          Prismshot turns your snippets into stunning graphics, animated walkthroughs, and
          presentations — right in your browser, on your own infrastructure.
        </p>
        <div className="flex items-center gap-3">
          <Button variant="prism" size="lg" asChild>
            <Link href="/editor">
              Open the editor <ArrowRight />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="https://github.com/Sahaspuria/vibe-coding-final-boss" rel="noreferrer" target="_blank">
              <BrandIcon slug="github" variant="light" alt="GitHub" /> Star on GitHub
            </a>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Or browse the <Link href="/design" className="underline underline-offset-4">design system</Link>.
        </p>
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-3">
        {highlights.map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <CardContent className="flex flex-col gap-3 p-6">
              <Icon className="size-5 text-accent" />
              <h2 className="font-medium">{title}</h2>
              <p className="text-sm text-muted-foreground">{body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
