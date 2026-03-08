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