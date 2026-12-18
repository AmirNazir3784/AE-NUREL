// Dev launcher: on Windows, point .next at a fast local folder (C: drive)
// via a directory junction, so a slow D:/network drive does not trigger
// Next.js "Slow filesystem detected" and slow dev compiles.
// Next.js requires distDir inside the project, so a junction is the
// supported way to keep .next physically on another drive.
// Non-Windows: plain `next dev`, unchanged.
import { spawn } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const nextDir = join(root, ".next");

if (process.platform === "win32" && process.env.AENURAL_DEV_NO_JUNCTION !== "1") {
  const target = process.env.AENURAL_DEV_DIST_TARGET
    || join(process.env.LOCALAPPDATA || "C:\\Temp", "aenural-next-dev");
  try {
    const st = existsSync(nextDir) ? lstatSync(nextDir) : null;
    if (!st) {
      mkdirSync(target, { recursive: true });
      symlinkSync(target, nextDir, "junction");
      console.log(`[dev] .next -> ${target} (fast local drive)`);
    } else if (!st.isSymbolicLink()) {
      console.warn("[dev] .next is a real folder on this drive. For the fast-drive fix, stop dev, delete the .next folder once, then run npm run dev again.");
    }
  } catch (err) {
    console.warn("[dev] Could not set up .next junction, continuing normally:", err.message);
  }
}

const nextBin = join(root, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextBin, "dev", ...process.argv.slice(2)], { stdio: "inherit" });
child.on("exit", (code) => process.exit(code ?? 0));
