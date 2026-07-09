"use client";

import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tabs,
  TabsList,
  TabsTrigger,
  cn,
} from "@prismshot/ui";
import { Copy, Download, MoreHorizontal, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

import { DEFAULT_SCENE, sceneTitle } from "@/entities/scene";
import { isLightTheme } from "@/entities/snippet";
import { backgroundStyle } from "@/shared/lib/background";
import { exportFilename } from "@/shared/lib/filename";
import {
  listProjects,
  useWorkspaceStore,
  type LocalProject,
} from "@/shared/stores/workspace-store";
import { Logo } from "@/shared/ui/logo";

function relativeTime(ts: number): string {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function ProjectPreview({ project }: { project: LocalProject }) {
  const { doc } = project;
  const firstCode = doc.slides[0]?.elements.find((e) => e.type === "code");
  const light = firstCode?.type === "code" && isLightTheme(firstCode.snippet.themeId);
  return (
    <div className="checkerboard aspect-video overflow-hidden rounded-md border border-border">
      <div
        className="relative flex size-full items-center justify-center"
        style={backgroundStyle(doc.slides[0]!.background)}
      >
        <div className={cn("h-1/2 w-2/3 rounded-md shadow", light ? "bg-white" : "bg-[#16181d]")}>
          {firstCode?.type === "code" && firstCode.snippet.chrome === "window" && (
            <div className="flex gap-1 p-1.5">
              <span className="size-1.5 rounded-full bg-[#ff5f57]" />
              <span className="size-1.5 rounded-full bg-[#febc2e]" />
              <span className="size-1.5 rounded-full bg-[#28c840]" />
            </div>
          )}
          <div className="flex flex-col gap-1 px-2 pt-1">
            {[3 / 4, 1 / 2, 2 / 3].map((w, i) => (
              <div
                key={i}
                className={cn("h-1 rounded", light ? "bg-black/15" : "bg-white/15")}
                style={{ width: `${w * 100}%` }}
              />
            ))}
          </div>
        </div>
        {doc.slides.length > 1 && (
          <span className="absolute bottom-1 right-1.5 rounded bg-black/50 px-1 font-mono text-[10px] text-white/80">
            {doc.slides.length} slides
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const router = useRouter();
  const [ready, setReady] = React.useState(false);
  const [view, setView] = React.useState<"projects" | "trash">("projects");
  const ws = useWorkspaceStore();

  React.useEffect(() => {
    void Promise.resolve(useWorkspaceStore.persist.rehydrate()).then(() => setReady(true));
  }, []);

  const projects = listProjects(ws, view === "trash");

  const openProject = (id: string) => {
    ws.setActive(id);
    router.push(`/editor?p=${id}`);
  };

  const newProject = () => {
    const id = ws.createProject(DEFAULT_SCENE);
    router.push(`/editor?p=${id}`);
  };

  const exportJson = (p: LocalProject) => {
    const blob = new Blob([JSON.stringify(p.doc, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.download = exportFilename(sceneTitle(p.doc), "json");
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const importJson: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const id = ws.importProject(JSON.parse(String(reader.result)));
        if (id) router.push(`/editor?p=${id}`);
        else window.alert("That file isn't a valid Prismshot project.");
      } catch {
        window.alert("That file isn't valid JSON.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex items-center gap-4">
        <Link href="/" aria-label="Prismshot home">
          <Logo />
        </Link>
        <Tabs value={view} onValueChange={(v) => setView(v as typeof view)} className="ml-4">
          <TabsList>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="trash">Trash</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="ml-auto flex items-center gap-2">
          <label>
            <Button variant="outline" size="sm" asChild>
              <span className="cursor-pointer">
                <Upload /> Import
              </span>
            </Button>
            <input type="file" accept="application/json" className="sr-only" onChange={importJson} />
          </label>
          <Button variant="prism" size="sm" onClick={newProject}>
            <Plus /> New project
          </Button>
        </div>
      </header>

      {ready && projects.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
          <p className="text-sm text-muted-foreground">
            {view === "trash" ? "Trash is empty." : "No projects yet."}
          </p>
          {view === "projects" && (
            <Button variant="prism" size="sm" onClick={newProject}>
              <Plus /> Create your first project
            </Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {projects.map((p) => (
          <div key={p.id} className="group flex flex-col gap-2">
            <button
              type="button"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => (view === "projects" ? openProject(p.id) : undefined)}
              aria-label={`Open ${sceneTitle(p.doc)}`}
            >
              <ProjectPreview project={p} />
            </button>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{sceneTitle(p.doc)}</p>
                <p className="text-xs text-muted-foreground">
                  {relativeTime(p.updatedAt)}
                  {view === "trash" && <Badge variant="destructive" className="ml-2">trashed</Badge>}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`Actions for ${sceneTitle(p.doc)}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {view === "projects" ? (
                    <>
                      <DropdownMenuItem onClick={() => openProject(p.id)}>Open</DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          const id = ws.duplicateProject(p.id);
                          if (id) openProject(id);
                        }}
                      >
                        <Copy /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportJson(p)}>
                        <Download /> Export JSON
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => ws.trashProject(p.id)}>
                        <Trash2 /> Move to trash
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => ws.restoreProject(p.id)}>
                        <RotateCcw /> Restore
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          if (window.confirm(`Delete "${sceneTitle(p.doc)}" forever? This cannot be undone.`)) {
                            ws.deleteForever(p.id);
                          }
                        }}
                      >
                        <Trash2 /> Delete forever
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
