import { tools, type Tool } from "./tools.ts";

// Major tools first (Faisal, Dec 14, 2026), then small tools.
export const majorToolHrefs = [
  "/auto-caption-generator",
  "/free-audio-to-text-converter-online",
  "/podcast-to-captions",
  "/lyrics-to-captions",
  "/video-compressor",
  "/video-cropper",
  "/free-green-screen-remover",
  "/ai-eye-contact",
  "/compress-video-to-10mb",
  "/compress-mp4",
  "/reduce-video-file-size",
  "/compress-video-for-whatsapp",
  "/mov-compressor",
  "/compress-image-to-20kb",
] as const;
export function directoryTools(environment: string | undefined): readonly Tool[] {
  void environment;
  const major = majorToolHrefs.map(href => tools.find(tool => tool.href === href)).filter((tool): tool is Tool => Boolean(tool));
  const small = tools.filter(tool => !majorToolHrefs.includes(tool.href as typeof majorToolHrefs[number]));
  return [...major, ...small];
}
