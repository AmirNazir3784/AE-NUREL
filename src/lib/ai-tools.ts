import type { Tool } from "./tools";

export const audioToTextTool: Tool = {
  title: "Free Audio to Text Converter Online",
  description: "Turn recorded speech into editable text. Review your transcript and download TXT, SRT, or VTT.",
  href: "/free-audio-to-text-converter-online",
  category: "AI Tools",
  categoryId: "ai-tools",
  icon: "subtitle",
  processing: "local",
};

export const autoCaptionTool: Tool = {
  title: "Auto Caption Generator",
  description: "Generate, review, and style captions for your videos in Caption Studio.",
  href: "/auto-caption-generator",
  category: "AI Tools",
  categoryId: "ai-tools",
  icon: "video",
  group: "Caption Generation",
  processing: "local",
};
