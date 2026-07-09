import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_SCENE, sceneTitle } from "@/entities/scene";
import { DEFAULT_DOC } from "@/entities/snippet";
import { listProjects, useWorkspaceStore } from "./workspace-store";

describe("workspace store", () => {
  beforeEach(() => {
    useWorkspaceStore.setState({ projects: {}, activeId: null });
  });

  it("creates a project and makes it active", () => {
    const id = useWorkspaceStore.getState().createProject();
    const s = useWorkspaceStore.getState();
    expect(s.projects[id]?.doc).toEqual(DEFAULT_SCENE);
    expect(s.activeId).toBe(id);
  });

  it("saves documents and bumps updatedAt", () => {
    const id = useWorkspaceStore.getState().createProject();
    const before = useWorkspaceStore.getState().projects[id]!.updatedAt;
    const renamed = structuredClone(DEFAULT_SCENE);
    const code = renamed.slides[0]!.elements.find((e) => e.type === "code")!;
    if (code.type === "code") code.snippet.title = "renamed.ts";
    useWorkspaceStore.getState().saveDoc(id, renamed);
    const p = useWorkspaceStore.getState().projects[id]!;
    expect(sceneTitle(p.doc)).toBe("renamed.ts");
    expect(p.updatedAt).toBeGreaterThanOrEqual(before);
  });

  it("duplicates a project deeply", () => {
    const id = useWorkspaceStore.getState().createProject();
    const copyId = useWorkspaceStore.getState().duplicateProject(id)!;
    const src = useWorkspaceStore.getState().projects[id]!;
    const copy = useWorkspaceStore.getState().projects[copyId]!;
    expect(copy.doc).toEqual(src.doc);
    expect(copy.doc).not.toBe(src.doc); // deep clone, not shared reference
  });

  it("trash → restore round-trips; trash clears active", () => {
    const id = useWorkspaceStore.getState().createProject();
    useWorkspaceStore.getState().trashProject(id);
    expect(useWorkspaceStore.getState().projects[id]?.trashedAt).not.toBeNull();
    expect(useWorkspaceStore.getState().activeId).toBeNull();
    useWorkspaceStore.getState().restoreProject(id);
    expect(useWorkspaceStore.getState().projects[id]?.trashedAt).toBeNull();
  });

  it("deleteForever removes the record", () => {
    const id = useWorkspaceStore.getState().createProject();
    useWorkspaceStore.getState().deleteForever(id);
    expect(useWorkspaceStore.getState().projects[id]).toBeUndefined();
  });

  it("importProject accepts v3 scenes AND legacy v1 docs (auto-migrates)", () => {
    expect(useWorkspaceStore.getState().importProject({ nonsense: true })).toBeNull();
    expect(useWorkspaceStore.getState().importProject(DEFAULT_SCENE)).not.toBeNull();
    const legacyId = useWorkspaceStore.getState().importProject(DEFAULT_DOC);
    expect(legacyId).not.toBeNull();
    expect(useWorkspaceStore.getState().projects[legacyId!]?.doc.schemaVersion).toBe(3);
  });

  it("listProjects filters trash and sorts by recency", () => {
    const a = useWorkspaceStore.getState().createProject();
    const b = useWorkspaceStore.getState().createProject();
    useWorkspaceStore.getState().saveDoc(a, structuredClone(DEFAULT_SCENE));
    // force strict ordering
    useWorkspaceStore.setState((s) => ({
      projects: {
        ...s.projects,
        [a]: { ...s.projects[a]!, updatedAt: 2000 },
        [b]: { ...s.projects[b]!, updatedAt: 1000 },
      },
    }));
    useWorkspaceStore.getState().trashProject(b);
    const live = listProjects(useWorkspaceStore.getState());
    const trash = listProjects(useWorkspaceStore.getState(), true);
    expect(live.map((p) => p.id)).toEqual([a]);
    expect(trash.map((p) => p.id)).toEqual([b]);
  });
});
