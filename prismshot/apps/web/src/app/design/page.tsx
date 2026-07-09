"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ColorSwatchPicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Input,
  Kbd,
  Label,
  Separator,
  Skeleton,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  PASTEL_GENZ_PALETTE,
} from "@prismshot/ui";
import { ChevronDown, Download, Image as ImageIcon, Settings2 } from "lucide-react";
import { useState } from "react";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

export default function DesignSystemPage() {
  const [padding, setPadding] = useState([32]);
  const [swatchColor, setSwatchColor] = useState(PASTEL_GENZ_PALETTE[12]!.value);

  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-16">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Design system</h1>
          <p className="text-muted-foreground">
            Prismshot component library — dark-first, accessible, token-driven.
          </p>
        </header>

        <Section title="Buttons">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button variant="prism">
            <Download /> Export
          </Button>
          <Button size="icon" aria-label="Settings">
            <Settings2 />
          </Button>
        </Section>

        <Section title="Badges">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Exported</Badge>
          <Badge variant="warning">Rendering</Badge>
          <Badge variant="destructive">Failed</Badge>
        </Section>

        <Section title="Form controls">
          <div className="flex w-full max-w-sm flex-col gap-2">
            <Label htmlFor="title">Snippet title</Label>
            <Input id="title" placeholder="fibonacci.ts" />
          </div>
          <div className="flex w-full max-w-sm flex-col gap-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea id="caption" placeholder="A memoized fibonacci in 4 lines…" />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="ligatures" defaultChecked />
            <Label htmlFor="ligatures">Font ligatures</Label>
          </div>
          <div className="flex w-full max-w-sm flex-col gap-2">
            <Label>Padding — {padding[0]}px</Label>
            <Slider value={padding} onValueChange={setPadding} min={0} max={128} step={4} />
          </div>
          <div className="flex w-full max-w-sm flex-col gap-2">
            <Label>Color — {swatchColor}</Label>
            <ColorSwatchPicker aria-label="Demo color" value={swatchColor} onChange={setSwatchColor} />
          </div>
        </Section>

        <Section title="Overlays">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Export settings…</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export settings</DialogTitle>
                <DialogDescription>Choose format and resolution for your export.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-2">
                <Label htmlFor="scale">Scale</Label>
                <Input id="scale" defaultValue="2x (Retina)" />
              </div>
              <DialogFooter>
                <Button variant="ghost">Cancel</Button>
                <Button variant="prism">
                  <ImageIcon /> Export PNG
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Format <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Export as</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                PNG <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>SVG</DropdownMenuItem>
              <DropdownMenuItem>MP4</DropdownMenuItem>
              <DropdownMenuItem>GIF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost">Hover me</Button>
            </TooltipTrigger>
            <TooltipContent>Copy to clipboard</TooltipContent>
          </Tooltip>
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="card" className="w-full">
            <TabsList>
              <TabsTrigger value="card">Code card</TabsTrigger>
              <TabsTrigger value="animation">Animation</TabsTrigger>
              <TabsTrigger value="slides">Slides</TabsTrigger>
            </TabsList>
            <TabsContent value="card">
              <Card>
                <CardHeader>
                  <CardTitle>Code card</CardTitle>
                  <CardDescription>Static snippet graphics — Phase 2.</CardDescription>
                </CardHeader>
              </Card>
            </TabsContent>
            <TabsContent value="animation">
              <Card>
                <CardHeader>
                  <CardTitle>Animation</CardTitle>
                  <CardDescription>Timeline and keyframes — Phase 4.</CardDescription>
                </CardHeader>
              </Card>
            </TabsContent>
            <TabsContent value="slides">
              <Card>
                <CardHeader>
                  <CardTitle>Slides</CardTitle>
                  <CardDescription>Presentation mode — Phase 4.</CardDescription>
                </CardHeader>
              </Card>
            </TabsContent>
          </Tabs>
        </Section>

        <Section title="Misc">
          <Kbd>⌘K</Kbd>
          <Kbd>⇧⌘E</Kbd>
          <Separator orientation="vertical" className="h-6" />
          <Skeleton className="h-9 w-40" />
        </Section>

        <Separator />

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">
              Every component lives in <code className="font-mono">@prismshot/ui</code> and is
              independently testable. See <code className="font-mono">docs/design-system.md</code>.
            </p>
          </CardContent>
        </Card>
      </main>
    </TooltipProvider>
  );
}
