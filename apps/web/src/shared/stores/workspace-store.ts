"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { coerceToScene, DEFAULT_SCENE, type SceneDoc } from "@/entities/scene";

export interface LocalProject {
  id: string;
  doc: SceneDoc;
  createdAt: number;
  updatedAt: number;
  trashedAt: number | null;
}

export interface WorkspaceState {
  projects: Record<string, LocalProject>;
  activeId: string | null;

  createProject: (doc?: SceneDoc) => string;
  saveDoc: (id: string, doc: SceneDoc) => void;
  setActive: (id: string | null) => void;
  duplicateProject: (id: string) => string | null;
  trashProject: (id: string) => void;
  restoreProject: (id: string) => void;
  deleteForever: (id: string) => void;
  importProject: (json: unknown) => string | null;
}

function newId(): string {
  return `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      projects: {},
      activeId: null,

      createProject: (doc = DEFAULT_SCENE) => {
        const id = newId();
        const now = Date.now();
        set((s) => ({
          projects: { ...s.projects, [id]: { id, doc, createdAt: now, updatedAt: now, trashedAt: null } },
          activeId: id,
        }));
        return id;
      },

      saveDoc: (id, doc) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return { projects: { ...s.projects, [id]: { ...p, doc, updatedAt: Date.now() } } };
        }),

      setActive: (activeId) => set({ activeId }),

      duplicateProject: (id) => {
        const src = get().projects[id];
        if (!src) return null;
        const copyId = newId();
        const now = Date.now();
        set((s) => ({
          projects: {
            ...s.projects,
            [copyId]: {
              id: copyId,
              doc: structuredClone(src.doc),
              createdAt: now,
              updatedAt: now,
              trashedAt: null,
            },
          },
        }));
        return copyId;
      },

      trashProject: (id) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: { ...s.projects, [id]: { ...p, trashedAt: Date.now() } },
            activeId: s.activeId === id ? null : s.activeId,
          };
        }),

      restoreProject: (id) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return { projects: { ...s.projects, [id]: { ...p, trashedAt: null } } };
        }),

      deleteForever: (id) =>
        set((s) => {
          const projects = { ...s.projects };
          delete projects[id];
          return { projects, activeId: s.activeId === id ? null : s.activeId };
        }),

      importProject: (json) => {
        const scene = coerceToScene(json);
        if (!scene) return null;
        return get().createProject(scene);
      },
    }),
    {
      name: "prismshot:workspace:v1",
      version: 3,
      migrate: (persisted) => {
        const p = persisted as { projects?: Record<string, LocalProject>; activeId?: string | null };
        const projects: Record<string, LocalProject> = {};
        for (const [id, project] of Object.entries(p?.projects ?? {})) {
          const scene = coerceToScene(project.doc);
          if (scene) projects[id] = { ...project, doc: scene };
        }
        return { projects, activeId: p?.activeId ?? null };
      },
      skipHydration: true,
    },
  ),
);

/** Non-trashed projects, most recently updated first. */
export function listProjects(s: WorkspaceState, trashed = false): LocalProject[] {
  return Object.values(s.projects)
    .filter((p) => (trashed ? p.trashedAt !== null : p.trashedAt === null))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}
