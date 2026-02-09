export async function performOCR(
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  const Tesseract = await import("tesseract.js");

  const recognize = Tesseract.recognize ?? Tesseract.default?.recognize;

  if (!recognize) {
    throw new Error("Tesseract.js API not found");
  }

  const result = await recognize(file, "eng", {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text" && onProgress) {
        onProgress(m.progress);
      }
    },
  });

  return result.data.text.trim();
}
