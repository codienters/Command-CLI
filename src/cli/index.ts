import { Command } from "commander";
import { banner } from "./ui.js";
import { runCommand } from "./commands.js";

export async function main(): Promise<void> {
  banner();

  const program = new Command();
  program.name("command").description("Command-CLI: modular command framework").version("1.0.0");

  program
    .command("run <script>")
    .description("Execute a shell script or registered command")
    .option("-s, --sandbox", "Run inside sandbox")
    .action(async (script: string, opts: any) => {
      try {
        await runCommand(script, opts);
      } catch (err) {
        console.error("run failed:", err);
        process.exitCode = 2;
      }
    });

  program
    .command("list")
    .description("List available commands and plugins")
    .action(() => {
      console.log("Built-in commands:");
      console.log("- run");
      console.log("- list");
      console.log("- init");
    });

  await program.parseAsync(process.argv);
}