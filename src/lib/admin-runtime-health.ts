import {
  cpus,
  freemem,
  loadavg,
  platform,
  totalmem,
  arch,
} from "node:os";
import { cpuUsage, memoryUsage, version } from "node:process";

export interface CpuTicks {
  user: number;
  nice: number;
  sys: number;
  idle: number;
  irq: number;
}

export interface ServerRuntimeHealth {
  cpuModel: string;
  logicalCores: number;
  cpuLoadPercent: number;
  cpuLoadSource: "windows-sample" | "loadavg";
  loadAverages: [number, number, number];
  processRssBytes: number;
  heapUsedBytes: number;
  heapTotalBytes: number;
  hostTotalMemoryBytes: number;
  hostFreeMemoryBytes: number;
  uptimeSeconds: number;
  nodeVersion: string;
  platform: string;
  architecture: string;
}

export function computeNormalizedLoadPercent(
  oneMinuteLoad: number,
  logicalCores: number
): number {
  if (!Number.isFinite(oneMinuteLoad) || logicalCores <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (oneMinuteLoad / logicalCores) * 100)));
}

export function computeHostCpuPercent(
  before: readonly CpuTicks[],
  after: readonly CpuTicks[]
): number | null {
  const count = Math.min(before.length, after.length);
  let totalDelta = 0;
  let idleDelta = 0;

  for (let index = 0; index < count; index += 1) {
    const previous = before[index];
    const current = after[index];
    if (!previous || !current) continue;
    const totalBefore = previous.user + previous.nice + previous.sys + previous.idle + previous.irq;
    const totalAfter = current.user + current.nice + current.sys + current.idle + current.irq;
    totalDelta += Math.max(0, totalAfter - totalBefore);
    idleDelta += Math.max(0, current.idle - previous.idle);
  }

  if (totalDelta <= 0) return null;
  return Math.round(Math.min(100, Math.max(0, (1 - idleDelta / totalDelta) * 100)));
}

async function sampleCpuPercent(): Promise<number> {
  const before = cpus().map((core) => core.times);
  const processBefore = cpuUsage();
  const startedAt = Date.now();
  await new Promise((resolve) => setTimeout(resolve, 100));
  const elapsedMs = Math.max(1, Date.now() - startedAt);
  const after = cpus().map((core) => core.times);
  const hostPercent = computeHostCpuPercent(before, after);
  if (hostPercent !== null) return hostPercent;

  const processAfter = cpuUsage(processBefore);
  const processCpuMicros = processAfter.user + processAfter.system;
  const logicalCores = Math.max(1, after.length);
  return Math.round(
    Math.min(100, Math.max(0, (processCpuMicros / (elapsedMs * 1000 * logicalCores)) * 100))
  );
}

export async function getServerRuntimeHealth(): Promise<ServerRuntimeHealth> {
  const cpuList = cpus();
  const cores = Math.max(1, cpuList.length);
  const averages = loadavg() as [number, number, number];
  const normalizedLoad = computeNormalizedLoadPercent(averages[0] ?? 0, cores);
  const cpuLoadSource = platform() === "win32" && (averages[0] ?? 0) === 0
    ? "windows-sample"
    : "loadavg";
  const cpuLoadPercent =
    cpuLoadSource === "windows-sample" ? await sampleCpuPercent() : normalizedLoad;
  const memory = memoryUsage();

  return {
    cpuModel: cpuList[0]?.model || "Unknown CPU",
    logicalCores: cores,
    cpuLoadPercent,
    cpuLoadSource,
    loadAverages: averages.map((value) => Math.round(value * 100) / 100) as [number, number, number],
    processRssBytes: memory.rss,
    heapUsedBytes: memory.heapUsed,
    heapTotalBytes: memory.heapTotal,
    hostTotalMemoryBytes: totalmem(),
    hostFreeMemoryBytes: freemem(),
    uptimeSeconds: Math.floor(process.uptime()),
    nodeVersion: version,
    platform: platform(),
    architecture: arch(),
  };
}
