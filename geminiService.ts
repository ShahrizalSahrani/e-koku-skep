
import { GoogleGenAI } from "@google/genai";

export const enhanceReport = async (rawReport: string): Promise<string> => {
  if (!rawReport || rawReport.length < 5) return rawReport;

  try {
    // Use process.env.API_KEY exclusively for initialization as per @google/genai guidelines.
    // This avoids using import.meta.env which was causing a TypeScript error and ensures compliance with the SDK rules.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Tukarkan nota ringkas aktiviti kokurikulum berikut kepada satu laporan rasmi yang lengkap dan profesional dalam Bahasa Melayu. Pastikan gaya bahasa sesuai untuk laporan sekolah: \n\n${rawReport}`,
      config: {
        systemInstruction: "Anda adalah pembantu setiausaha kokurikulum sekolah yang mahir menulis laporan aktiviti murid dengan bahasa yang gramatis dan formal.",
        temperature: 0.7,
      }
    });

    // The text property of GenerateContentResponse directly returns the string output.
    return response.text || rawReport;
  } catch (error) {
    console.error("Gemini Error:", error);
    return rawReport;
  }
};
