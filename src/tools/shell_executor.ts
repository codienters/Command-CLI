import { execa } from "execa";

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