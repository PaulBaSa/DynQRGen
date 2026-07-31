import QRCode from "qrcode";

// Matches placeholder tokens like {timestamp} inside the user's template text.
const PLACEHOLDER_PATTERN = /\{(\w+)\}/g;

const RESOLVERS: Record<string, () => string> = {
  timestamp: () => new Date().toISOString(),
};

export function resolveTemplate(template: string): string {
  return template.replace(PLACEHOLDER_PATTERN, (match, key: string) => {
    const resolver = RESOLVERS[key];
    return resolver ? resolver() : match;
  });
}

export async function renderQrCode(canvas: HTMLCanvasElement, payload: string): Promise<void> {
  await QRCode.toCanvas(canvas, payload, { width: 240, margin: 1 });
}
