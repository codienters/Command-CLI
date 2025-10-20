#!/usr/bin/env node
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load compiled main.js
import(path.join(__dirname, "../main.js")).then((mod) => {
  if (mod && typeof mod.main === "function") {
    mod.main();
  } else {
    console.error("Failed to start command runtime.");
    process.exit(1);
  }
});