const { applyCors, rateLimit, readJsonBody, sendJson, sendFailure, httpErr, safeText } = require("../lib/http");
const { chat } = require("../lib/nvidia");
const { buildAskPrompt } = require("../lib/prompts");

const MAX_BODY_BYTES = 64 * 1024;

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
    rateLimit(req, { name: "ask", max: 30 });
    const body = await readJsonBody(req, MAX_BODY_BYTES);

    const lang = body.language === "ta" ? "ta" : "en";
    const crop = safeText(body.crop, 80) || "Not specified";
    const stage = safeText(body.stage, 80) || "Not specified";
    const location = safeText(body.location, 100) || "Not specified";
    const question = safeText(body.question, 1200);
    if (!question) {
      throw httpErr(400, "EMPTY_QUESTION", "Please enter a question.");
    }

    const answer = await chat({
      maxTokens: 850,
      messages: [{ role: "user", content: buildAskPrompt({ lang, crop, stage, location, question }) }],
    });

    return sendJson(res, 200, { answer });
  } catch (err) {
    return sendFailure(res, err);
  }
};
