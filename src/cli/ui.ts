import chalk from "chalk";

export function banner(): void {
  console.log(chalk.greenBright("╔════════════════════════════════╗"));
  console.log(chalk.greenBright("║        Command-CLI v1.0.0      ║"));
  console.log(chalk.greenBright("╚════════════════════════════════╝"));
  console.log("");
}