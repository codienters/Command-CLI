import { main as cliMain } from "./cli/index.js";

export async function main() {
  await cliMain();
}

if (process.argv[1] && process.argv[1].endsWith("main.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}