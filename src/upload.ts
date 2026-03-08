export interface CMSMediaResponse {
  id: number;
  source_url: string;
  slug: string;
  title: { rendered: string };
}

export async function uploadImage(
  imageBuffer: Buffer,
  filename: string
): Promise<CMSMediaResponse> {
  const uploadUrl = process.env.WP_UPLOAD_URL;
  const token = process.env.WP_TOKEN;

  if (!uploadUrl || !token) {
    throw new Error("Missing WP_UPLOAD_URL or WP_TOKEN environment variables");
  }

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      "Content-Disposition": `attachment; filename=${filename}`,
      "Content-Type": "image/jpeg",
      Authorization: `Bearer ${token}`,
    },
    body: imageBuffer,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`CMS upload failed: ${response.status} ${response.statusText} - ${body}`);
  }

  const mediaData = (await response.json()) as CMSMediaResponse;
  console.log(`Screenshot uploaded to CMS: ${mediaData.source_url}`);

  return mediaData;
}
