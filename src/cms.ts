import {
  CMSAuthResponse,
  CMSMediaResponse,
} from "./types";

const LoginUrl = "https://admin.xsmm.vn/wp-json/jwt-auth/v1/token";
const UploadImageUrl = "https://admin.xsmm.vn/wp-json/wp/v2/media";

export async function login(): Promise<string> {
  const username = process.env.CMS_USERNAME;
  const password = process.env.CMS_PASSWORD;

  if (!username || !password) {
    throw new Error("Missing CMS_USERNAME or CMS_PASSWORD environment variables");
  }

  const response = await fetch(LoginUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new Error(`CMS authentication failed: ${response.status} ${response.statusText}`);
  }

  const authData = (await response.json()) as CMSAuthResponse;
  return authData.token;
}

async function uploadImage(imageBuffer: Buffer, filename: string, token: string): Promise<CMSMediaResponse> {
  const response = await fetch(UploadImageUrl, {
    method: "POST",
    headers: {
      "Content-Disposition": `attachment; filename=${filename}`,
      "Content-Type": "image/jpeg",
      Authorization: `Bearer ${token}`,
    },
    body: imageBuffer,
  });

  if (!response.ok) {
    throw new Error(`CMS upload failed: ${response.status} ${response.statusText}`);
  }

  const mediaData = (await response.json()) as CMSMediaResponse;
  console.log(`Screenshot uploaded to CMS: ${mediaData.source_url}`);

  return mediaData;
}

export async function uploadScreenshot(
  screenshotBuffer: Buffer | Uint8Array,
  token: string,
  filename?: string
): Promise<CMSMediaResponse> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const finalFilename = filename ?? `capture-${timestamp}.jpg`;
  const buffer = Buffer.isBuffer(screenshotBuffer) ? screenshotBuffer : Buffer.from(screenshotBuffer);
  return uploadImage(buffer, finalFilename, token);
}
