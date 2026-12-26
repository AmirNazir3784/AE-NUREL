import type { EditorDocument } from "../../lib/subtitle-editor.ts";
import { ASR_ORT_VERSION } from "./asr-core.ts";
import { LANGUAGE_NAMES } from "./language-names.ts";

export const TRANSLATION_MODEL = "Xenova/m2m100_418M";
export const TRANSLATION_REVISION = "9c374f0b7aca709787cea97b047bfbbd1559d177";
export const TRANSLATION_CACHE = "aenural-m2m100-v1";
export const TRANSLATION_FILE_BYTES: Readonly<Record<string, number>> = {
  [`https://huggingface.co/${TRANSLATION_MODEL}/resolve/${TRANSLATION_REVISION}/onnx/encoder_model_quantized.onnx`]: 287856370,
  [`https://huggingface.co/${TRANSLATION_MODEL}/resolve/${TRANSLATION_REVISION}/onnx/decoder_model_merged_quantized.onnx`]: 344128178,
};
export type TranslationModelSpec = { model:string; revision:string; size:number; files:Readonly<Record<string,number>>; compact:boolean };
// Immutable repository revisions and byte sizes from Hugging Face model metadata.
// OPUS-MT weights are only loaded for their actual translation direction.
const COMPACT_SPECS: Readonly<Record<string,readonly [string,string,number,number]>> = {
  "en-ur": ["fintutto/opus-mt-en-ur","726038860037b4ec07542fba491fa85af8be4324",51_376_029,90_745_524],
  "en-es": ["Xenova/opus-mt-en-es","4b002a4c7edd54a7ced58877258b87f7efd3f892",52_899_742,60_212_804],
  "es-en": ["Xenova/opus-mt-es-en","eadfd7c658a9d8929ac3b8e996b68a68e2c7d480",52_899_742,60_212_804],
  "en-fr": ["Xenova/opus-mt-en-fr","28726206f80896b90035bd99cccd5cc1e151f916",50_090_398,57_381_512],
  "fr-en": ["Xenova/opus-mt-fr-en","6b166a182780e118c997879d0ad5be4b53671644",50_090_398,57_381_512],
  "en-de": ["Xenova/opus-mt-en-de","1ca130c44c4c5441ef16d48aae521a424ab644f7",49_366_942,56_652_404],
  "de-en": ["Xenova/opus-mt-de-en","399dfd68706739fffd503f876093e455ae268a06",49_366_942,56_652_404],
  "en-ar": ["Xenova/opus-mt-en-ar","034a684356c19021a187cda4d7f823298b913921",51_773_854,59_078_120],
  "ar-en": ["Xenova/opus-mt-ar-en","09c7556866400dcc53562ba8d7035119e7d9a2c1",51_790_238,59_094_632],
  "en-hi": ["Xenova/opus-mt-en-hi","7aad72006a1588a9c3485ed6203aed99eebbc872",51_337_630,58_638_488],
  "hi-en": ["Xenova/opus-mt-hi-en","99853100ed9d932987a6816e8cf7b1b6742a6116",50_916_254,58_213_820],
  "en-zh": ["Xenova/opus-mt-en-zh","046f55aec303cdee3e0318604406d4df20f1e8ea",52_899_742,60_212_804],
  "zh-en": ["Xenova/opus-mt-zh-en","39d480d52a9ea3065a1f117adfe4dbc55de10e6f",52_899_742,60_212_804],
  "en-ru": ["Xenova/opus-mt-en-ru","e050376e960175e8ddc5cff85025dc8436cddd68",51_628_446,58_931_576],
  "ru-en": ["Xenova/opus-mt-ru-en","afe8c6c738ec81b6d033fd8f44f9678a639a7c67",51_628_446,58_931_576],
};
const MULTILINGUAL: TranslationModelSpec={ model:TRANSLATION_MODEL, revision:TRANSLATION_REVISION, size:631_984_548, files:TRANSLATION_FILE_BYTES, compact:false };
export function selectTranslationModel(source:string,target:string):TranslationModelSpec {
  const pair=COMPACT_SPECS[`${translationCode(source)}-${target}`];
  if(!pair)return MULTILINGUAL;
  const [model,revision,encoder,decoder]=pair, root=`https://huggingface.co/${model}/resolve/${revision}/onnx/`;
  return {model,revision,size:encoder+decoder,files:{[root+"encoder_model_quantized.onnx"]:encoder,[root+"decoder_model_merged_quantized.onnx"]:decoder},compact:true};
}
export function permittedTranslationAsset(url: URL, method: string, body: boolean, spec:TranslationModelSpec=MULTILINGUAL) {
  return !body && ["GET", "HEAD"].includes(method.toUpperCase()) && !url.search && (
    url.origin === "https://huggingface.co" && url.pathname.startsWith("/" + spec.model + "/resolve/" + spec.revision + "/") ||
    url.origin === "https://cdn.jsdelivr.net" && url.pathname.startsWith("/npm/onnxruntime-web@" + ASR_ORT_VERSION + "/dist/")
  );
}
// additional_special_tokens from the pinned tokenizer_config.json, not the
// transcription model's different set of supported languages.
export const TRANSLATION_CODES = "af am ar ast az ba be bg bn br bs ca ceb cs cy da de el en es et fa ff fi fr fy ga gd gl gu ha he hi hr ht hu hy id ig ilo is it ja jv ka kk km kn ko lb lg ln lo lt lv mg mk ml mn mr ms my ne nl no ns oc or pa pl ps pt ro ru sd si sk sl so sq sr ss su sv sw ta th tl tn tr uk ur uz vi wo xh yi yo zh zu".split(" ");
// Hinglish (hi-Latn) is Hindi written in Roman/English letters. It is a
// target in the caption Translate tab and the Subtitle Translator; the
// conversion itself runs on Gemini (no on-device model for it).
export const HINGLISH_LANGUAGE = { code: "hi-Latn", name: "Hinglish (Hindi in English letters)" };
export const SUBTITLE_LANGUAGES = [...TRANSLATION_CODES.map(code => ({ code, name: LANGUAGE_NAMES[code] ?? code })), HINGLISH_LANGUAGE].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
// Detected languages arrive as BCP-47 tags (ur-PK, en-US, zh-Hans,
// pt-BR). Comparing them raw against the selected code ("ur") made
// Urdu captions look like a different language and started a bogus
// ur-PK -> ur translation, which the server then rejected.
export const translationCode = (code: string) => {
  const clean = (code ?? "").trim();
  if (clean === "hi-Latn") return clean;
  const base = clean.split(/[-_]/)[0].toLowerCase();
  return base === "jw" ? "jv" : base;
};
export function needsTranslation(source: string, target: string) {
  // "Same as original" (and auto/empty) means NEVER translate, whatever
  // the spoken or detected language is. Only an explicit, different
  // caption language starts translation.
  if (!target || target === "same" || target === "auto") return false;
  return translationCode(source) !== translationCode(target);
}
export function validateTranslationPair(source: string, target: string) {
  if (target === "hi-Latn" || source === "hi-Latn") throw new Error("Hinglish conversion needs the Gemini AI engine — choose Gemini AI above, or pick another language for on-device translation.");
  if (!TRANSLATION_CODES.includes(translationCode(source))) throw new Error("This spoken language is supported for transcription but not by the local translation model. Choose Same as spoken language.");
  if (!TRANSLATION_CODES.includes(target)) throw new Error("Choose a supported subtitle language.");
}
export type CueTranslation = { id: string; text: string };
export function applyCueTranslations(document: EditorDocument, translations: readonly CueTranslation[], language: string): EditorDocument {
  if (translations.length !== document.cues.length) throw new Error("Translation returned a different number of cues.");
  const cues = document.cues.map((cue, index) => {
    const item = translations[index];
    if (item.id !== cue.id || typeof item.text !== "string" || !item.text.trim() || item.text.length > 8000 || /\u0000|-->|\n\s*\n/u.test(item.text)) throw new Error("Translation returned an invalid cue. Its timing and text were not replaced.");
    return { ...cue, text: item.text.trim() };
  });
  return { ...document, filename: languageFilename(document.filename, language), cues };
}
export function languageFilename(filename: string, language: string) {
  if (!/^[a-z]{2,3}(-Latn)?$/.test(language)) throw new Error("Invalid subtitle language code.");
  return filename.replace(/\.srt$/i, "") + "." + language + ".srt";
}
