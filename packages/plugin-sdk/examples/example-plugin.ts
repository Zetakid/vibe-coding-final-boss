import type { PrismshotPlugin } from "../src/types";

/**
 * A minimal, fully working plugin — contributes one background and one
 * template that reference each other and an existing built-in theme. Load it
 * the same way any plugin loads:
 *
 * ```ts
 * import { registerPlugin } from "@prismshot/plugin-sdk";
 * import { examplePlugin } from "@prismshot/plugin-sdk/examples/example-plugin";
 *
 * registerPlugin(examplePlugin);
 * ```
 */
export const examplePlugin: PrismshotPlugin = {
  id: "example-sunset-pack",
  name: "Sunset Pack (example)",
  version: "1.0.0",
  backgrounds: [
    {
      id: "sunset-blaze",
      label: "Sunset Blaze",
      type: "gradient",
      color: "#1c1917",
      from: "#f97316",
      to: "#7c2d12",
      angle: 145,
    },
  ],
  templates: [
    {
      id: "sunset-post",
      name: "Sunset post (example plugin)",
      description: "Demonstrates a plugin contributing a template that points at its own background.",
      category: "social",
      themeId: "dracula",
      backgroundId: "sunset-blaze",
    },
  ],
};
