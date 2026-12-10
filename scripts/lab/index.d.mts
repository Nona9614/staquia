// Types of the lab scripts used by vite.config.ts (the scripts are plain JavaScript: the project has no Node types).
export interface StoredTheme {
  name: string;
  theme: unknown;
  builtin: boolean;
}
export declare const LAB_FILE: string;
export declare function seedThemes(presets: { name: string; theme: unknown }[]): void;
export declare function buildTheme(): StoredTheme | undefined;
export declare function labMiddleware(request: unknown, response: unknown): Promise<void>;
export declare function writeBuildFile(outDir: string, name: string, text: string): void;
