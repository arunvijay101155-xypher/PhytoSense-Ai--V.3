(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const translations = {
en:{
tagline:"Tamil Farmer AI",eyebrow:"SMART FARMING ASSISTANT",heroTitle:"Healthy plants. Better harvests.",heroText:"Take a clear photo of a leaf and get AI-assisted guidance in Tamil or English.",
photoTitle:"Upload a leaf photo",required:"Required",uploadPrompt:"Capture or choose a leaf image",uploadHint:"Use good light. Keep one leaf in focus.",camera:"Open camera",gallery:"Choose from gallery",remove:"Remove",
cropTitle:"About your crop",optional:"Optional",cropLabel:"Crop / plant name",cropPlaceholder:"e.g. Tomato, paddy, chilli",stageLabel:"Growth stage",selectStage:"Select stage",seedling:"Seedling",vegetative:"Vegetative",flowering:"Flowering",fruiting:"Fruiting / grain filling",locationLabel:"Village / district (optional)",locationPlaceholder:"e.g. Coimbatore, Tamil Nadu",analyse:"Analyse leaf",privacy:"Your photo is sent to the configured AI service for analysis. Do not upload personal or sensitive images.",
resultTitle:"Analysis result",copy:"Copy result",askTitle:"Ask a farming question",questionPlaceholder:"Ask about crop care, watering, or visible symptoms...",ask:"Ask PhytoSense",importantTitle:"Important",importantText:"AI results are guidance, not a confirmed laboratory diagnosis. Check with your local agricultural officer or KVK before applying pesticides or changing treatment.",footer:"Built for farmers • Works best with internet",
choosePhoto:"Please select a leaf photo first.",configure:"AI service is not connected yet. Add your Cloudflare Worker URL in config.js.",analysing:"Analysing your leaf…",asking:"Preparing an answer…",analysisFailed:"Could not analyse the photo. Check your internet and Worker setup, then try again.",questionEmpty:"Please type a question first.",questionFailed:"Could not get an answer. Check your internet and Worker setup.",copied:"Result copied.",removed:"Photo removed.",ready:"AI analysis complete",error:"Error"
},
ta:{
tagline:"தமிழ் விவசாயி AI",eyebrow:"நவீன விவசாய உதவியாளர்",heroTitle:"ஆரோக்கியமான பயிர்கள். சிறந்த விளைச்சல்.",heroText:"இலையின் தெளிவான புகைப்படத்தை எடுத்து தமிழில் அல்லது ஆங்கிலத்தில் AI வழிகாட்டுதலைப் பெறுங்கள்.",
photoTitle:"இலையின் புகைப்படத்தை பதிவேற்றவும்",required:"கட்டாயம்",uploadPrompt:"புகைப்படம் எடுக்கவும் அல்லது தேர்வு செய்யவும்",uploadHint:"நல்ல வெளிச்சத்தில் ஒரே இலையைத் தெளிவாகப் படம் எடுக்கவும்.",camera:"கேமராவைத் திற",gallery:"கேலரியிலிருந்து தேர்வு செய்",remove:"நீக்கு",
cropTitle:"உங்கள் பயிர் விவரம்",optional:"விருப்பம்",cropLabel:"பயிர் / செடியின் பெயர்",cropPlaceholder:"எ.கா. தக்காளி, நெல், மிளகாய்",stageLabel:"வளர்ச்சி நிலை",selectStage:"நிலையைத் தேர்வு செய்க",seedling:"நாற்று நிலை",vegetative:"வளர்ச்சி நிலை",flowering:"பூக்கும் நிலை",fruiting:"காய்க்கும் / மணிநிரப்பும் நிலை",locationLabel:"கிராமம் / மாவட்டம் (விருப்பம்)",locationPlaceholder:"எ.கா. கோயம்புத்தூர், தமிழ்நாடு",analyse:"இலையை ஆய்வு செய்",privacy:"ஆய்விற்காக உங்கள் புகைப்படம் இணைக்கப்பட்ட AI சேவைக்கு அனுப்பப்படும். தனிப்பட்ட அல்லது முக்கியமான படங்களைப் பதிவேற்ற வேண்டாம்.",
resultTitle:"ஆய்வு முடிவு",copy:"முடிவை நகலெடு",askTitle:"விவசாயக் கேள்வி கேளுங்கள்",questionPlaceholder:"பயிர் பராமரிப்பு, நீர்ப்பாசனம் அல்லது அறிகுறிகள் பற்றி கேளுங்கள்...",ask:"PhytoSense-யிடம் கேள்",importantTitle:"முக்கிய குறிப்பு",importantText:"AI முடிவுகள் வழிகாட்டுதல் மட்டுமே; ஆய்வகத்தால் உறுதிப்படுத்தப்பட்ட நோயறிதல் அல்ல. பூச்சிக்கொல்லி பயன்படுத்துவதற்கு முன் உள்ளூர் வேளாண்மை அலுவலர் அல்லது KVK-ஐ அணுகவும்.",footer:"விவசாயிகளுக்காக உருவாக்கப்பட்டது • இணையத்துடன் சிறப்பாகச் செயல்படும்",
choosePhoto:"முதலில் இலையின் புகைப்படத்தைத் தேர்வு செய்யவும்.",configure:"AI சேவை இன்னும் இணைக்கப்படவில்லை. config.js கோப்பில் Cloudflare Worker URL-ஐ சேர்க்கவும்.",analysing:"இலையை ஆய்வு செய்கிறது…",asking:"பதில் தயாராகிறது…",analysisFailed:"புகைப்படத்தை ஆய்வு செய்ய முடியவில்லை. இணையம் மற்றும் Worker அமைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",questionEmpty:"முதலில் உங்கள் கேள்வியை உள்ளிடவும்.",questionFailed:"பதில் பெற முடியவில்லை. இணையம் மற்றும் Worker அமைப்பைச் சரிபார்க்கவும்.",copied:"முடிவு நகலெடுக்கப்பட்டது.",removed:"புகைப்படம் நீக்கப்பட்டது.",ready:"AI ஆய்வு முடிந்தது",error:"பிழை"
}};
let lang = localStorage.getItem("ps-lang") || "en";
let selectedFile = null, selectedDataUrl = null, deferredInstall = null;
function t(key){return translations[lang][key] || translations.en[key] || key;}
function applyLanguage(){
 document.documentElement.lang = lang;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(translations[lang][k])el.textContent=t(k);});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(translations[lang][k])el.placeholder=t(k);});
 $("langBtn").textContent = lang==="en"?"தமிழ்":"English";
}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800);}
function setBusy(button,busy,label){button.disabled=busy;button.dataset.original=button.dataset.original||button.textContent;button.textContent=busy?label:button.dataset.original;}
function workerUrl(){
 const u=window.PHYTOSENSE_CONFIG?.workerUrl || "";
 if(!u || u.includes("PASTE_YOUR")) return "";
 return u.replace(/\/+$/,"");
}
async function imageToDataUrl(file){
 if(!file || !file.type.startsWith("image/")) throw new Error("Please choose an image file.");
 if(file.size>12*1024*1024) throw new Error("Image must be smaller than 12 MB.");
 const img = await createImageBitmap(file);
 const max=1400, scale=Math.min(1,max/Math.max(img.width,img.height));
 const canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
 canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
 return canvas.toDataURL("image/jpeg",0.82);
}
async function chooseFile(file){
 if(!file)return;
 try{
  selectedFile=file;selectedDataUrl=await imageToDataUrl(file);
  $("preview").src=selectedDataUrl;$("fileName").textContent=file.name || "Leaf photo";
  $("previewWrap").hidden=false;$("analyseBtn").disabled=false;
 }catch(e){toast(e.message);selectedFile=null;selectedDataUrl=null;$("analyseBtn").disabled=true;}
}
$("cameraInput").addEventListener("change",e=>chooseFile(e.target.files[0]));
$("fileInput").addEventListener("change",e=>chooseFile(e.target.files[0]));
$("removePhoto").addEventListener("click",()=>{selectedFile=null;selectedDataUrl=null;$("cameraInput").value="";$("fileInput").value="";$("previewWrap").hidden=true;$("analyseBtn").disabled=true;toast(t("removed"));});
$("langBtn").addEventListener("click",()=>{lang=lang==="en"?"ta":"en";localStorage.setItem("ps-lang",lang);applyLanguage();});
async function post(path,body){
 const url=workerUrl();if(!url)throw new Error(t("configure"));
 const res=await fetch(url+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 const data=await res.json().catch(()=>({error:"Invalid response from AI service"}));
 if(!res.ok)throw new Error(data.error || `Request failed (${res.status})`);
 return data;
}
$("analyseBtn").addEventListener("click",async()=>{
 if(!selectedDataUrl){toast(t("choosePhoto"));return;}
 const btn=$("analyseBtn");setBusy(btn,true,t("analysing"));
 $("resultPanel").hidden=false;$("resultStatus").textContent="";$("resultText").textContent=t("analysing");
 try{
  const data=await post("/analyze",{image:selectedDataUrl,language:lang,crop:$("crop").value.trim(),stage:$("stage").value,location:$("location").value.trim()});
  $("resultText").textContent=data.result || data.answer || "No result returned.";
  $("resultStatus").textContent=t("ready");$("resultPanel").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(e){$("resultText").textContent=e.message || t("analysisFailed");$("resultStatus").textContent=t("error");}
 finally{setBusy(btn,false);}
});
$("askBtn").addEventListener("click",async()=>{
 const q=$("question").value.trim();if(!q){toast(t("questionEmpty"));return;}
 const btn=$("askBtn");setBusy(btn,true,t("asking"));$("answer").hidden=false;$("answer").textContent=t("asking");
 try{const data=await post("/ask",{question:q,language:lang,crop:$("crop").value.trim(),stage:$("stage").value,location:$("location").value.trim()});$("answer").textContent=data.answer || "No answer returned.";}
 catch(e){$("answer").textContent=e.message || t("questionFailed");}
 finally{setBusy(btn,false);}
});
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("resultText").textContent);toast(t("copied"));}catch(e){toast("Copy is not supported by this browser.");}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
applyLanguage();
})();