import { execaCommand } from "execa";
import ora from "ora";

export async function runCommand(script: string, opts: { sandbox?: boolean }): Promise<void> {
  const spinner = ora(`Executing: ${script}`).start();
  try {
    if (opts.sandbox) {
      // minimal sandbox: run in a subshell without inheriting env
      const result = await execaCommand(script, { shell: true, env: {} });
      spinner.succeed("Sandboxed run complete");
      if (result.stdout) console.log(result.stdout);
      return;
    }

    const cwd = process.cwd();
    const result = await execaCommand(script, { shell: true, cwd });
    spinner.succeed("Run complete");
    if (result.stdout) console.log(result.stdout);
  } catch (err: any) {
    spinner.fail("Execution failed");
    console.error(err.stderr ?? err.message);
    throw err;
  }
}