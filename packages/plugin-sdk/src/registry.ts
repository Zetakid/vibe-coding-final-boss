import type {
  PrismshotBackground,
  PrismshotExporter,
  PrismshotPlugin,
  PrismshotTemplate,
  PrismshotTheme,
} from "./types";

interface RegistryEntry<T> {
  item: T;
  pluginId: string;
}

/**
 * A typed collection keyed by item id. Registration is idempotent for the
 * plugin that owns an id (safe to call again on hot-reload) but throws if a
 * *different* plugin tries to claim an id already taken — collisions should
 * fail loudly, not silently overwrite someone else's theme/template/exporter.
 */
export class Registry<T extends { id: string }> {
  private entries = new Map<string, RegistryEntry<T>>();

  register(item: T, pluginId: string): void {
    const existing = this.entries.get(item.id);
    if (existing && existing.pluginId !== pluginId) {
      throw new Error(
        `Registry collision: "${item.id}" is already registered by plugin "${existing.pluginId}" ` +
          `(attempted re-registration by "${pluginId}").`,
      );
    }
    this.entries.set(item.id, { item, pluginId });
  }

  /** Removes every item owned by `pluginId` — used when a plugin unloads. */
  unregisterAll(pluginId: string): void {
    for (const [id, entry] of this.entries) {
      if (entry.pluginId === pluginId) this.entries.delete(id);
    }
  }

  get(id: string): T | undefined {
    return this.entries.get(id)?.item;
  }

  has(id: string): boolean {
    return this.entries.has(id);
  }

  /** All registered items, in registration order. */
  list(): T[] {
    return [...this.entries.values()].map((e) => e.item);
  }

  /** Test-only escape hatch — production code should prefer `unregisterAll`. */
  clear(): void {
    this.entries.clear();
  }
}

export const themeRegistry = new Registry<PrismshotTheme>();
export const backgroundRegistry = new Registry<PrismshotBackground>();
export const templateRegistry = new Registry<PrismshotTemplate>();
export const exporterRegistry = new Registry<PrismshotExporter>();

const loadedPlugins = new Set<string>();

/** Every registry a plugin's items might land in, in one place for iteration. */
function registerInto(plugin: PrismshotPlugin): void {
  plugin.themes?.forEach((t) => themeRegistry.register(t, plugin.id));
  plugin.backgrounds?.forEach((b) => backgroundRegistry.register(b, plugin.id));
  plugin.templates?.forEach((t) => templateRegistry.register(t, plugin.id));
  plugin.exporters?.forEach((e) => exporterRegistry.register(e, plugin.id));
}

/**
 * Loads a plugin's contributions into the shared registries. Idempotent per
 * plugin id — safe to call from a module that might be evaluated more than
 * once (React Strict Mode double-invoke, HMR, multiple entry points).
 */
export function registerPlugin(plugin: PrismshotPlugin): void {
  if (loadedPlugins.has(plugin.id)) return;
  loadedPlugins.add(plugin.id);
  registerInto(plugin);
}

/** Unloads a plugin, removing everything it contributed from every registry. */
export function unregisterPlugin(pluginId: string): void {
  loadedPlugins.delete(pluginId);
  themeRegistry.unregisterAll(pluginId);
  backgroundRegistry.unregisterAll(pluginId);
  templateRegistry.unregisterAll(pluginId);
  exporterRegistry.unregisterAll(pluginId);
}

export function isPluginLoaded(pluginId: string): boolean {
  return loadedPlugins.has(pluginId);
}
