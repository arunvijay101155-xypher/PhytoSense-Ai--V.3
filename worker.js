const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function corsHeaders(origin, env) {
  const allowed = (env.CORS_ORIGIN || "*").split(",").map(x => x.trim());
  const allowOrigin = allowed.includes("*") ? "*" : (allowed.includes(origin) ? origin : "null");
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function response(data, status, origin, env) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...corsHeaders(origin, env) } });
}
function extractDataUrl(dataUrl) {
  if (typeof dataUrl !== "string" || dataUrl.length > 16_000_000) throw new Error("Image is missing or too large. Please use an image under 12 MB.");
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) throw new Error("Unsupported image format. Use JPG, PNG, or WEBP.");
  return { mime: match[1] === "image/jpg" ? "image/jpeg" : match[1], data: match[2] };
}
function safeText(value, max=1200) {
  return typeof value === "string" ? value.trim().slice(0,max) : "";
}
async function callNvidia(env, messages, maxTokens=1000) {
  if (!env.NVIDIA_API_KEY) throw new Error("NVIDIA API key is not configured in Cloudflare Worker secrets.");
  const model = env.NVIDIA_MODEL || "meta/llama-3.2-11b-vision-instruct";
  const endpoint = (env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1").replace(/\/+$/,"") + "/chat/completions";
  const res = await fetch(endpoint, {
    method:"POST",
    headers:{"Authorization":`Bearer ${env.NVIDIA_API_KEY}`,"Content-Type":"application/json"},
    body:JSON.stringify({model,messages,max_tokens:maxTokens,temperature:0.2,stream:false})
  });
  const raw = await res.text();
  let data; try { data=JSON.parse(raw); } catch { throw new Error(`NVIDIA returned an unreadable response (${res.status}).`); }
  if(!res.ok) throw new Error(data.error?.message || data.detail || `NVIDIA API error (${res.status}). Check the model name and API access.`);
  const content=data.choices?.[0]?.message?.content;
  if(typeof content!=="string" || !content.trim()) throw new Error("The selected NVIDIA model returned no text. Confirm that it supports vision input.");
  return content.trim();
}
const languageName = lang => lang === "ta" ? "Tamil" : "English";

export default {
 async fetch(request, env) {
  const origin=request.headers.get("Origin") || "";
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders(origin,env)});
  const url=new URL(request.url);
  if(request.method==="GET" && url.pathname==="/") return response({service:"PhytoSense AI Worker",status:"ok"},200,origin,env);
  if(request.method!=="POST") return response({error:"Method not allowed"},405,origin,env);
  if(!["/analyze","/ask"].includes(url.pathname)) return response({error:"Not found"},404,origin,env);
  try {
   const body=await request.json();
   const lang=body.language==="ta"?"ta":"en";
   const crop=safeText(body.crop,80) || "Not specified";
   const stage=safeText(body.stage,80) || "Not specified";
   const location=safeText(body.location,100) || "Not specified";
   if(url.pathname==="/analyze"){
    const image=extractDataUrl(body.image);
    const prompt = `You are PhytoSense, a cautious agricultural plant-health assistant for farmers. Reply entirely in ${languageName(lang)}. User context: crop=${crop}; growth stage=${stage}; location=${location}. Inspect the attached leaf image. Do not claim certainty from an image. If the plant or symptom is unclear, say so and ask for a clearer photo. Distinguish visible observations from possible causes. Do not invent a disease or give unsupported pesticide dosage. Use this exact structure with clear headings: 1) What I can see / படத்தில் தெரிகிறது; 2) Possible issue (not confirmed) / இருக்கக்கூடிய பிரச்சினை; 3) Confidence (Low/Medium/High) and why; 4) What to do now (low-risk steps); 5) What extra information/photo would help; 6) When to contact local agriculture officer/KVK. Recommend local expert confirmation before chemical treatment. Keep advice practical for small farmers.`;
    const result=await callNvidia(env,[{role:"user",content:[
      {type:"text",text:prompt},
      {type:"image_url",image_url:{url:`data:${image.mime};base64,${image.data}`}}
    ]}],1100);
    return response({result,model:env.NVIDIA_MODEL || "meta/llama-3.2-11b-vision-instruct"},200,origin,env);
   }
   const question=safeText(body.question,1200);
   if(!question) return response({error:"Please enter a question."},400,origin,env);
   const prompt=`You are PhytoSense, a practical and cautious farming assistant. Reply entirely in ${languageName(lang)}. Crop: ${crop}. Growth stage: ${stage}. Location: ${location}. Answer this question: ${question}. Give safe, locally sensible general guidance. Do not invent exact pesticide doses, legal approvals, or local facts. For chemical treatment, ask the farmer to verify product label and consult local agriculture officer/KVK. If uncertain, say so.`;
   const answer=await callNvidia(env,[{role:"user",content:prompt}],850);
   return response({answer},200,origin,env);
  } catch(err) {
   return response({error:err.message || "Unexpected server error."},400,origin,env);
  }
 }
};