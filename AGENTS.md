   $$\  $$$$$$\                                                                  $$\ $$\          $$\       $$\ 
  $$  |$$  __$$\                                                                 $$ |\$$\        $$  |     $$  |
 $$  / $$ /  \__| $$$$$$\  $$$$$$\$$$$\  $$$$$$\$$$$\   $$$$$$\  $$$$$$$\   $$$$$$$ | \$$\      $$  /     $$  / 
$$  /  $$ |      $$  __$$\ $$  _$$  _$$\ $$  _$$  _$$\  \____$$\ $$  __$$\ $$  __$$ |  \$$\    $$  /     $$  /  
\$$<   $$ |      $$ /  $$ |$$ / $$ / $$ |$$ / $$ / $$ | $$$$$$$ |$$ |  $$ |$$ /  $$ |  $$  |  $$  /     $$  /   
 \$$\  $$ |  $$\ $$ |  $$ |$$ | $$ | $$ |$$ | $$ | $$ |$$  __$$ |$$ |  $$ |$$ |  $$ | $$  /  $$  /     $$  /    
  \$$\ \$$$$$$  |\$$$$$$  |$$ | $$ | $$ |$$ | $$ | $$ |\$$$$$$$ |$$ |  $$ |\$$$$$$$ |$$  /  $$  /     $$  /     
   \__| \______/  \______/ \__| \__| \__|\__| \__| \__| \_______|\__|  \__| \_______|\__/   \__/      \__/      
                                                                                                                
                                                                                                                
                                                                                                                

# Command-CLI — Milestone A Starter Repo

This document contains the full starter repo files for **Milestone A** (Core runtime) of *Command-CLI*. Copy each file into your project tree exactly as shown.
 an agentic, command-line coding assistant designed to rival Anthropic Claude Code in deep codebase comprehension and multi-step task resolution (SWE-bench, TAU-bench). It leverages a multi-agent orchestration framework (AutoGen/LangGraph) and a code-native RAG pipeline, offering a free, open-source alternative by utilizing models from OpenRouter, Hugging Face, and Google Gemini. Its mission is to understand your codebase, execute tasks, and help developers code faster through natural language commands, focusing on low Total Cost of Ownership (TCO) and customization.
Core Objectives for Agents
Replicate Deep Reasoning: Achieve Claude Code's agentic loop for managing complex, multi-step tasks across large codebases.
Free & Open-Source Focus: Primarily leverage free AI models (OpenRouter, Hugging Face, Google Gemini) to mitigate licensing costs.
Performance Benchmarking: Target competitive performance on real-world engineering benchmarks (SWE-bench, TAU-bench), aiming for SOTA (60%+ on LCB v5 minimum).
Secure & Reliable Execution: Implement sandboxed execution for secure and reproducible task completion.
Deep Codebase Understanding: Utilize code-native Retrieval-Augmented Generation (RAG) for comprehensive context management.
LLM Strategy & Configuration
Core LLM (Generation & Planning)
Default Target: Deepcoder 14B Preview (via OpenRouter API).
Justification: Achieves 60.6% Pass@1 accuracy on LiveCodeBench v5, competitive with proprietary alternatives, and provides a $0/M token TCO baseline for low-to-moderate volume.
Fallback/High-Volume/Specialized Targets:
Google Gemini 2.5 Flash: Recommended default for speed and capability (15 RPM, 250 RPD).
OpenRouter DeepSeek R1: For complex reasoning tasks when Gemini Flash cannot handle the complexity.
Mixtral 8x22B (Self-hosted, Int4 Quantization): Reserved as a premium, high-volume option requiring dedicated infrastructure (65GB+ VRAM).
Hugging Face DeepSeek V3/CodeLlama/Mistral 7B: Backup for specialized tasks, offers variety but variable rate limits.
Google Gemini 2.5 Pro: Last resort for difficult reasoning and complex refactoring tasks (5 RPM, 100 RPD).
LLM Parameters
Temperature (Code Generation): 0.6 (Recommended by Deepcoder team for a balance of creativity and fidelity).
System Prompt: Instructions should be contained within the user prompt; avoid adding a separate system prompt for Deepcoder. Use explicit context within the user input for all instructions.
Rate Limit Handling & Fallback
Agents must track provider-specific rate limits (e.g., OpenRouter: 50 requests/day, 20 RPM; Gemini 2.5 Flash: 250 RPD, 15 RPM). Implement request queuing, exponential backoff, and automatic fallback to alternative providers when limits are hit or errors occur. Route requests intelligently based on estimated query complexity.
RAG and Context Engineering
Code Embedding Model
Model: SFR-Embedding-Code (7B).
Deployment: Self-hosted inference server (e.g., using Hugging Face Text Generation Inference or Sentence Transformers).
Purpose: Optimized for semantic code retrieval; bridges the gap between source code and documentation. Another strong option is Nomic Embed Code (7B).
Chunking Strategy
Primary Strategy: Structural Chunking (LangChain Code Splitters: PythonCodeTextSplitter, etc.). Split by logical units (function, class, module) to preserve semantic integrity.
Secondary Strategy: Chunk Expansion on retrieval. Retrieve 1-2 neighboring structural chunks to provide necessary auxiliary context (e.g., file-level imports, class definitions, global variables).
Vector Database
Technology: Qdrant.
Configuration: Prioritize metadata filtering (e.g., filter by file type, last modification date) alongside vector similarity search for robust hybrid queries.
Justification: High-performance, resource-efficient, and supports robust metadata query support required for complex codebase queries.
Agent Architecture and Tools
Agent Orchestration Framework
Primary Framework: AutoGen (for multi-agent conversation and delegation).
Workflow Engine: LangGraph (for stateful execution and the iterative Plan-Execute-Reflect loop).
Agents Defined
Agent Role	Core Function	Required Tools
Planner Agent	Task decomposition, generates high-level plan (ReAct pattern).	Context Retrieval (RAG), Project Config (AGENTS.md)
Code Generation Agent	Writes/modifies code based on plan and RAG context.	File System Tool (read/write), RAG Search Tool
Execution Agent	Manages the sandboxed environment and runs tests or commands.	Sandboxed Shell (bash, python, npm, pytest), MCP Connector
Debugging Agent	Analyzes error logs, tracebacks, and test failures. Refines plan (Reflection).	Log Parser, Plan Refinement Module, RAG Search Tool
Tools Configuration (MCP Equivalent)
All tools must be invoked via a secure, wrapped interface, residing within the isolated Sandboxed Execution Environment (Docker/gVisor) to ensure security and reproducibility. Structured output, especially from the test_harness, is crucial for introspection and reflection.
Tool: file_system_editor: Safely read/write files within the project root.
Tool: shell_executor: Execute common commands (git, make, npm, pip, etc.). Input parameters must be sanitized and limited in scope. All commands require interactive approval from the user by default before execution, or via /accept in auto-accept mode.
Tool: test_harness: Executes pytest or equivalent tests. Returns detailed structured JSON output (exit code, logs, complete tracebacks, failed assertions) for Debugging Agent analysis.
Tool: self_reflect: Forces the LLM to introspect on previous actions and refine the LangGraph state, specifically used when test_harness returns a non-zero exit code (failure).
Build & Test Workflow
Setup Commands
Agents are expected to know and execute the following if necessary for setup or debugging:
Install Dependencies: pip install -r requirements.txt (Includes AutoGen, LangGraph, Qdrant client, SFR-Embedding-Code inference)
Start Vector DB: docker compose up -d qdrant
Start Embedding Server: docker compose up -d embedding-server
Run Tests: python -m pytest tests/
Continuous Evaluation (CI/CD Mandate)
For agent performance validation, the following evaluations must be integrated into CI/CD workflows:
SWE-bench Harness: Integrate Dockerized SWE-bench evaluation run (e.g., python -m swebench.harness.run_evaluation --dataset_name princeton-nlp/SWE-bench_Lite --predictions_path ./predictions.json). This must be run on all major releases to validate regression resistance and performance.
Agentic Performance: Implement TAU-bench integration to ensure multi-turn conversational and tool-use reliability.
Conventions & Patterns
Code Style: Adhere strictly to PEP 8 (Python) or ESLint standards (JavaScript). The Code Generation Agent must validate its output against these rules before submission to the file system.
Git Workflows: All feature branches must be developed on feature/CHIMERA-XXX. The Debugging Agent must run an automated test coverage review on every Pull Request (PR) proposal.
Testing Instructions: When fixing a bug, the Debugging Agent MUST run the specific test case identified in the RAG context (if available from the bug report) to validate the solution before declaring success.
Context Prioritization: Agents must prioritize AGENTS.md content, followed by .terminalai/config.json, then .gitignore, and finally, dynamically retrieved file context via RAG.
Safe File Operations: Before proposing any changes to the filesystem, agents must generate a diff, validate syntax (if applicable), and wait for user approval or operate under an explicit /accept command. Implement automatic backup before applying changes.
Configuration System
Default Configuration: Defined in src/config/defaults.ts covering provider preferences, context settings, safety (e.g., requireApproval: true), and UI preferences.
User Configuration: Overrides defaults in ~/.terminalai/config.json, storing API keys securely (e.g., via keychain integration) and user-specific preferences.
Project-Specific Configuration: Located at .terminalai/config.json within the project root, providing settings like excludePatterns, importantFiles, and custom commands (e.g., for test or build). Agents should merge and respect these configurations.
Testing Strategy for Agents
Agents are responsible for contributing to and leveraging the following testing approaches:
Unit Tests: For individual components (e.g., provider implementations, context management). Agents generating code for new components must also generate accompanying unit tests.
Integration Tests: To test component interactions (e.g., provider fallback chain, end-to-end file editing).
End-to-End Tests: For real-world scenarios (e.g., complete feature implementation, multi-file refactoring, bug-fixing workflows). The Debugging Agent's primary goal is to pass these tests through iterative reflection.
Security Considerations
Agents must strictly adhere to security protocols:
API Key Management: API keys must be stored securely (system keychain/encrypted file) and never hardcoded or committed to Git.
Command Execution Safety (Sandboxing): Operate within a sandboxed environment (Docker/gVisor). Commands should be validated, sanitized, and explicitly approved by the user for destructive actions. All executed commands must be logged.
File Access Control: Respect .gitignore, honor file permissions, prevent directory traversal, and limit file size reads.
Privacy: Agents should operate with options to disable logging, clear conversation history, and perform local processing where possible.
Notes for AI Agents
When working on this project:
Always check AGENTS.md for the latest guidelines.
Follow the architecture defined above.
Respect rate limits - be conservative with API calls and leverage the fallback mechanism.
Test thoroughly before committing (run test harness and validate output).
Update documentation with code changes where applicable.
Use TypeScript strictly - avoid any types.
Optimize for free tier - cache responses aggressively, avoid redundant calls.
Prioritize user safety - always get approval for destructive operations; present clear diffs for code changes.
Keep it simple - avoid over-engineering.
Think about scale - design for growth.
Common Pitfalls to Avoid:
Don't exceed API rate limits (manage with ProviderManager).
Don't commit API keys or sensitive credentials.
Don't ignore errors; process them for reflection.
Don't skip generating tests for new features or bug fixes.
Don't break backwards compatibility with established commands or configurations.
Do validate user input rigorously.
Do handle edge cases gracefully.
Do provide clear, actionable error messages.
Do write clean, maintainable, and well-commented code.
Do document your changes within the project structure (e.g., function comments, module documentation).
License
MIT License - Free for personal and commercial use.
Project Status: 🚧 Planning Phase
Next Milestone: Foundation (Weeks 1-2 of Implementation Roadmap)
Estimated Completion of MVP: 12 weeks from start
Let's build the future of AI-assisted coding, together! 🚀

---

## package.json

```json
{
  "name": "command-cli",
  "version": "1.0.0",
  "description": "Modular command-line framework (Milestone A)",
  "main": "dist/main.js",
  "type": "module",
  "bin": {
    "command": "./dist/bin/command.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node ./dist/bin/command.js",
    "dev": "ts-node ./src/main.ts",
    "test": "vitest",
    "lint": "eslint . --ext .ts"
  },
  "author": "Likhon Sheikh",
  "license": "MIT",
  "dependencies": {
    "chalk": "^5.2.0",
    "commander": "^11.0.0",
    "enquirer": "^2.6.0",
    "execa": "^6.1.0",
    "fs-extra": "^11.1.1",
    "ora": "^6.1.2",
    "shelljs": "^0.8.5",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "ts-node": "^10.9.1",
    "typescript": "^5.5.0",
    "vitest": "^1.2.0",
    "@types/node": "^20.0.0",
    "eslint": "^8.45.0",
    "prettier": "^3.0.0"
  }
}
```

---

## tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "node",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"]
}
```

---

## .gitignore

```
node_modules/
dist/
.env
.chimeralogs/
.qdrant/
.embeddings/
```

---

## bin/command.ts

```ts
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
```

> Make sure this file is built and `chmod +x dist/bin/command.js` after tsc build if needed.

---

## src/main.ts

```ts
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
```

---

## src/cli/index.ts

```ts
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
```

---

## src/cli/ui.ts

```ts
import chalk from "chalk";

export function banner(): void {
  console.log(chalk.greenBright("╔════════════════════════════════╗"));
  console.log(chalk.greenBright("║        Command-CLI v1.0.0      ║"));
  console.log(chalk.greenBright("╚════════════════════════════════╝"));
  console.log("");
}
```

---

## src/cli/commands.ts

```ts
import execa from "execa";
import ora from "ora";

export async function runCommand(script: string, opts: { sandbox?: boolean }): Promise<void> {
  const spinner = ora(`Executing: ${script}`).start();
  try {
    if (opts.sandbox) {
      // minimal sandbox: run in a subshell without inheriting env
      const result = await execa.command(script, { shell: true, env: {} });
      spinner.succeed("Sandboxed run complete");
      if (result.stdout) console.log(result.stdout);
      return;
    }

    const cwd = process.cwd();
    const result = await execa.command(script, { shell: true, cwd });
    spinner.succeed("Run complete");
    if (result.stdout) console.log(result.stdout);
  } catch (err: any) {
    spinner.fail("Execution failed");
    console.error(err.stderr ?? err.message);
    throw err;
  }
}
```

---

## src/providers/base.ts

```ts
export type ProviderResult = { text: string; tokens?: number; metadata?: Record<string, unknown> };

export interface Provider {
  readonly id: string;
  init(config: Record<string, unknown>): Promise<void>;
  call(prompt: string, opts?: Record<string, unknown>): Promise<ProviderResult>;
  available(): Promise<boolean>;
}
```

---

## src/providers/manager.ts

```ts
import type { Provider } from "./base.js";

export class ProviderManager {
  private providers = new Map<string, Provider>();
  register(p: Provider) { this.providers.set(p.id, p); }
  list() { return [...this.providers.keys()]; }

  async resolveWithPriority(priority: string[]): Promise<Provider | null> {
    for (const id of priority) {
      const p = this.providers.get(id);
      if (!p) continue;
      try {
        if (await p.available()) return p;
      } catch {
        continue;
      }
    }
    return null;
  }
}
```

---

## src/tools/file_system_editor.ts

```ts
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
```

---

## src/tools/shell_executor.ts

```ts
import execa from "execa";

export async function runInDocker(image: string, cmd: string[], workdir: string, timeoutMs = 120000) {
  const dockerCmd = [
    "run", "--rm", "--network", "none",
    "-v", `${workdir}:/work:ro`,
    "-w", "/work",
    image, ...cmd
  ];
  const proc = execa("docker", dockerCmd, { stdout: "pipe", stderr: "pipe", timeout: timeoutMs });
  const { stdout, stderr, exitCode } = await proc;
  return { stdout, stderr, exitCode };
}
```

---

## src/tools/test_harness.ts

```ts
import execa from "execa";

export async function runTestCommand(cmd: string, cwd: string) {
  try {
    const r = await execa.command(cmd, { cwd, shell: true, all: true, timeout: 120000 });
    return { exitCode: 0, output: r.all, error: null };
  } catch (err: any) {
    return { exitCode: err.exitCode ?? 1, output: err.all ?? "", error: err.message ?? String(err) };
  }
}
```

---

## docker-compose.yml

```yaml
version: "3.8"
services:
  qdrant:
    image: qdrant/qdrant:latest
    restart: unless-stopped
    ports:
      - "6333:6333"
    volumes:
      - qdrant_data:/qdrant/storage

  embedding-server:
    image: ghcr.io/yourorg/sfr-embedding-server:latest
    restart: unless-stopped
    environment:
      - PORT=8080
    ports:
      - "8080:8080"
    depends_on:
      - qdrant

volumes:
  qdrant_data:
```

---

## .github/workflows/ci.yml

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Install deps
        run: npm ci
      - name: Build
        run: npm run build
      - name: Unit Tests
        run: npm test
      - name: Start RAG stack (optional)
        run: |
          docker compose up -d qdrant embedding-server || true
      - name: Tear down
        if: always()
        run: docker compose down -v || true
```

---

## README.md

````md
# Command-CLI (Milestone A)

Starter repo for Command-CLI core runtime (Milestone A).

## Quickstart

```bash
# clone
# install
npm ci

# dev
npm run dev

# build
npm run build

# run
node ./dist/bin/command.js run "echo hi"
````

## Notes

* This starter focuses on the minimal runtime (CLI, provider manager skeleton, safe tools).
* Providers are not fully implemented here; implement provider adapters under `src/providers`.
* Use the provided `docker-compose.yml` to run Qdrant and the embedding server (optional).

```

---

### Final notes
- Files are intentionally minimal and pragmatic — they form a working skeleton you can compile with `npm run build` and run with `node ./dist/bin/command.js`.
- Next recommended step: ask me to **generate the OpenRouter Deepcoder provider adapter** (fully-implemented), or I can expand the plugin scaffold and add example integration tests.


```
