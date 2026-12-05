const { applyCors, rateLimit, readJsonBody, sendJson, sendFailure, httpErr, safeText } = require("../lib/http");
const { chat } = require("../lib/nvidia");
const { buildAnalyzePrompt } = require("../lib/prompts");

// Vercel rejects request bodies above about 4.5 MB before this code runs.
// Base64 adds about a third, so the decoded image is capped at 3 MB.
// The website already shrinks photos to 1400 px JPEG, which is far below this.
const MAX_BODY_BYTES = 4.4 * 1024 * 1024;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MIN_IMAGE_BYTES = 1024;
const IMAGE_PATTERN = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

// Check the real file signature, so a renamed file is not accepted as an image.
function sniffMime(b64) {
  const head = Buffer.from(b64.slice(0, 16), "base64");
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head.toString("hex", 0, 4) === "89504e47") return "image/png";
  if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return sendJson(res, 405, { error: "Method not allowed", code: "METHOD_NOT_ALLOWED" });
  }

  try {
    rateLimit(req, { name: "analyze", max: 10 });
    const body = await readJsonBody(req, MAX_BODY_BYTES);

    const lang = body.language === "ta" ? "ta" : "en";
    const crop = safeText(body.crop, 80) || "Not specified";
    const stage = safeText(body.stage, 80) || "Not specified";
    const location = safeText(body.location, 100) || "Not specified";

    if (typeof body.image !== "string") {
      throw httpErr(400, "INVALID_IMAGE", "Please choose a leaf photo first.");
    }
    const match = IMAGE_PATTERN.exec(body.image);
    if (!match) {
      throw httpErr(400, "INVALID_IMAGE", "Unsupported image format. Use JPG, PNG, or WEBP.");
    }
    const mime = match[1] === "image/jpg" ? "image/jpeg" : match[1];
    const approxBytes = Math.floor((match[2].length * 3) / 4);
    if (approxBytes > MAX_IMAGE_BYTES) {
      throw httpErr(413, "IMAGE_TOO_LARGE", "The photo is too large. Please choose a smaller photo.");
    }
    if (approxBytes < MIN_IMAGE_BYTES) {
      throw httpErr(400, "INVALID_IMAGE", "The photo file looks empty or damaged. Please try again.");
    }
    if (sniffMime(match[2]) !== mime) {
      throw httpErr(400, "INVALID_IMAGE", "The file does not match its image type. Please use a JPG, PNG, or WEBP photo.");
    }

    const result = await chat({
      maxTokens: 1100,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: buildAnalyzePrompt({ lang, crop, stage, location }) },
            { type: "image_url", image_url: { url: `data:${mime};base64,${match[2]}` } },
          ],
        },
      ],
    });

    return sendJson(res, 200, { result });
  } catch (err) {
    return sendFailure(res, err);
  }
};
