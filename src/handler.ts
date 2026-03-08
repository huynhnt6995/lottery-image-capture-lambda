import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { captureImage } from "./capture";
import { login, uploadScreenshot } from "./cms";

interface CaptureRequest {
  url: string;
  selector: string;
  filename?: string;
}

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    if (!event.body) {
      return respond(400, { error: "Request body is required" });
    }

    const body: CaptureRequest = JSON.parse(event.body);
    const { url, selector, filename } = body;

    if (!url || !selector) {
      return respond(400, { error: "url and selector are required" });
    }

    console.log(`Capturing: url=${url} selector=${selector}`);

    const [imageBuffer, token] = await Promise.all([
      captureImage(url, selector),
      login(),
    ]);

    const media = await uploadScreenshot(imageBuffer, token, filename);

    return respond(200, { url: media.source_url, media_id: media.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("Handler error:", err);
    return respond(500, { error: message });
  }
};

function respond(statusCode: number, body: object): APIGatewayProxyResult {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}
