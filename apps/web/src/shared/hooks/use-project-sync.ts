"use client";

import * as React from "react";

import { useEditorStore } from "@/shared/stores/editor-store";
import { useWorkspaceStore } from "@/shared/stores/workspace-store";

/**
 * Boots the editor against the local workspace:
 * 1. rehydrates both stores,
 * 2. resolves the active project (?p=<id> → last active → migrate legacy autosave),
 * 3. mirrors every editor change into the workspace record.
 */
export function useProjectSync(): boolean {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      await useWorkspaceStore.persist.rehydrate();
      await useEditorStore.persist.rehydrate();

      const ws = useWorkspaceStore.getState();
      const param = new URL(window.location.href).searchParams.get("p");
      let id =
        param && ws.projects[param] && ws.projects[param].trashedAt === null
          ? param
          : ws.activeId && ws.projects[ws.activeId]?.trashedAt === null
            ? ws.activeId
            : null;

      if (id) {
        ws.setActive(id);
        useEditorStore.getState().loadScene(ws.projects[id]!.doc);
        useEditorStore.temporal.getState().clear();
      } else {
        // First run (or all projects trashed): adopt the current editor doc.
        id = ws.createProject(useEditorStore.getState().doc);
      }
      setReady(true);
    })();
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    return useEditorStore.subscribe((state, prev) => {
      if (state.doc === prev.doc) return;
      const id = useWorkspaceStore.getState().activeId;
      if (id) useWorkspaceStore.getState().saveDoc(id, state.doc);
    });
  }, [ready]);

  return ready;
}
