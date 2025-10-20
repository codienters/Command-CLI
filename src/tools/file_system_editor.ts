import fs from "fs-extra";
import path from "path";

export async function safeWriteFile(root: string, relPath: string, content: string): Promise<void> {
  const dst = path.resolve(root, relPath);
  const tmp = `${dst}.tmp-${Date.now()}`;
  await fs.ensureDir(path.dirname(dst));
  await fs.writeFile(tmp, content, "utf8");
  await fs.move(tmp, dst, { overwrite: true });
}

export async function safeReadFile(root: string, relPath: string): Promise<string> {
  const dst = path.resolve(root, relPath);
  return fs.readFile(dst, "utf8");
}

export function isIgnored(filePath: string, ignoreRules: string[]): boolean {
  return ignoreRules.some((r) => filePath === r || filePath.startsWith(r));
}