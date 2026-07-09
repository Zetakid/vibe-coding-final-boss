import { examplePlugin } from "@prismshot/plugin-sdk/examples/example-plugin";
import { registerPlugin, type PrismshotBackground, type PrismshotPlugin } from "@prismshot/plugin-sdk";

import { BACKGROUND_PRESETS, THEMES } from "@/entities/snippet";

/**
 * Prismshot's own built-ins, loaded through the exact same `registerPlugin`
 * mechanism any third-party plugin uses — the defaults are the first plugin,
 * not a special case. Two intentional scope limits (see plugin-sdk README):
 * - Every theme round-trips losslessly (the shapes are already identical).
 * - Only the solid/gradient background presets round-trip; mesh and image
 *   backgrounds stay a Prismshot-native concept the SDK doesn't model yet.
 * Templates are deliberately NOT re-registered here: the app's built-in
 * TEMPLATES carry full styling (chrome, padding, shadow, ...) that the SDK's
 * minimal PrismshotTemplate can't represent without losing fidelity. Plugin
 * *contributed* templates still flow through the registry and are adapted
 * with sensible defaults where the gallery renders them — see
 * `features/templates/template-gallery.tsx`.
 */
const builtInPlugin: PrismshotPlugin = {
  id: "prismshot-builtin",
  name: "Prismshot built-ins",
  version: "1.0.0",
  themes: THEMES,
  backgrounds: BACKGROUND_PRESETS.flatMap((p): PrismshotBackground[] => {
    if (p.value.type !== "solid" && p.value.type !== "gradient") return [];
    return [
      {
        id: p.id,
        label: p.label,
        type: p.value.type,
        color: p.value.color,
        from: p.value.from,
        to: p.value.to,
        angle: p.value.angle,
      },
    ];
  }),
};

/**
 * Runs once per module load (ES modules are cached singletons) — import this
 * file for its side effect, e.g. `import "@/shared/lib/plugin-bootstrap";`
 * once near the app root, before anything reads the registries.
 * `registerPlugin` is itself idempotent per plugin id, so this is also safe
 * to import from more than one place if that's ever convenient.
 */
registerPlugin(builtInPlugin);
registerPlugin(examplePlugin);
