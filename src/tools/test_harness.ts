import { execaCommand } from "execa";

export async function runTestCommand(cmd: string, cwd: string) {
  try {
    const r = await execaCommand(cmd, { cwd, shell: true, all: true, timeout: 120000 });
    return { exitCode: 0, output: r.all, error: null };
  } catch (err: any) {
    return { exitCode: err.exitCode ?? 1, output: err.all ?? "", error: err.message ?? String(err) };
  }
}