import {
  setExpandFunc,
  setRemoveBackgroundFunc,
  setRemoveObjectFunc,
  setReplaceObjectFunc,
  setUpscaleFunc,
} from 'polotno/config';
import type { ImageEditResult } from 'polotno/config';
import { prepareImageInput } from 'polotno/utils/image-edit';

// this is a demo key just for that project
// (!) please don't use it in your projects
// to create your own API key please go here: https://polotno.com/sdk/sign-up
export const POLOTNO_KEY = 'nFA5H9elEytDyPyvKL7T';

// Polotno's AI endpoints, charged to the prepaid balance of the account
// whose server key minted the token. You can point the handlers at your own
// provider instead.
const API = 'https://api.polotno.com/api';

type Tool = 'expand' | 'replace-object' | 'remove-object' | 'upscale';

// Keep it short: the stock UI shows it in a one-line status chip.
const RATE_LIMIT_MESSAGE = 'Demo limit reached. Try again later.';

const rateLimited = () =>
  // Polotno shows `userMessage` in its stock UI instead of the generic text.
  Object.assign(new Error('Image edit rate limit reached.'), {
    userMessage: RATE_LIMIT_MESSAGE,
  });

// Paid calls carry a short-lived token. Your server mints one with
// POST https://api.polotno.com/api/tokens and its server key, which never
// reaches the page; polotno.com mints this demo's.
let token: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  // Reused until 30 seconds before it expires.
  if (token && token.expiresAt - Date.now() > 30_000) return token.value;
  const response = await fetch('/api/demo-token', { method: 'POST' });
  if (response.status === 429) throw rateLimited();
  if (!response.ok) {
    throw new Error(`Demo token failed (HTTP ${response.status})`);
  }
  const data: { access_token: string; expires_in: number } =
    await response.json();
  token = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return token.value;
}

// Keeps uploads small, and 2x upscale within the endpoint's 4096 px output.
const MAX_SIDE = 2048;

async function readResult(response: Response, tool: string): Promise<string> {
  if (response.status === 429) throw rateLimited();
  if (!response.ok) {
    // Polotno shows its generic failure message for errors without userMessage.
    const reason = await response.text().catch(() => '');
    throw new Error(`Image ${tool} failed (HTTP ${response.status}): ${reason}`);
  }
  const data: { src?: unknown; url?: unknown } = await response.json();
  const src = data.src ?? data.url;
  if (typeof src !== 'string') {
    throw new Error(`Image ${tool} failed: bad response`);
  }
  // The endpoints answer a data URL. A production adapter usually stores the
  // result and returns a durable, CORS-enabled URL, so designs do not embed
  // large images.
  return src;
}

async function runTool(
  tool: Tool,
  fields: { image: Blob; mask?: Blob; prompt?: string; frame?: object },
  signal: AbortSignal,
): Promise<ImageEditResult> {
  const body = new FormData();
  body.append('image', fields.image, 'image.png');
  if (fields.mask) body.append('mask', fields.mask, 'mask.png');
  if (fields.prompt?.trim()) body.append('prompt', fields.prompt.trim());
  if (fields.frame) body.append('frame', JSON.stringify(fields.frame));

  // Passing `signal` cancels the upload when the user cancels the edit. The
  // resulting AbortError tells Polotno to end the run without an error message.
  const response = await fetch(`${API}/ai/image/${tool}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await getToken()}` },
    body,
    signal,
  });
  return { src: await readResult(response, tool) };
}

export function registerImageTools() {
  // Expand gets the current view of the image plus the frame to fill, as a
  // rect normalized to the image. The endpoint pads the image itself, so it
  // takes the image as is. The size cap covers the whole expanded canvas.
  setExpandFunc(async ({ image, size, frame, prompt, signal }) => {
    const prepared = await prepareImageInput(
      { image, size, frame },
      { maxSide: MAX_SIDE },
    );
    return runTool('expand', { image: prepared.image, frame, prompt }, signal);
  });

  // Generative fill. Polotno's mask is already white = edit, black = keep,
  // which is the convention the endpoint expects, so no formatMask() call.
  // prepareImageInput resizes the image and its mask together.
  setReplaceObjectFunc(async ({ image, size, mask, prompt, signal }) => {
    const input = await prepareImageInput(
      { image, size, mask },
      { maxSide: MAX_SIDE },
    );
    return runTool('replace-object', { ...input, prompt }, signal);
  });
  setRemoveObjectFunc(async ({ image, size, mask, signal }) => {
    const input = await prepareImageInput(
      { image, size, mask },
      { maxSide: MAX_SIDE },
    );
    return runTool('remove-object', input, signal);
  });

  setUpscaleFunc(async ({ image, size, signal }) => {
    const input = await prepareImageInput({ image, size }, { maxSide: MAX_SIDE });
    return runTool('upscale', input, signal);
  });

  // Background removal gets the image's source URL, not pixels. A custom
  // handler shows the menu entry whatever the key's Cloud plan includes.
  setRemoveBackgroundFunc(async (src, signal) => {
    const response = await fetch(
      `${API}/remove-image-background?KEY=${POLOTNO_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: src }),
        signal,
      },
    );
    return readResult(response, 'background removal');
  });
}
