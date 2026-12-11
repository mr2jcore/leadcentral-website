// Short-lived ownership proof for a browser demo conversation.
// Do not expose the ElevenLabs API key. Server derives an HMAC signing
// key from a dedicated secret if present, or from the server-only API key.
export const DEMO_AGENT_ID="agent_6601m86c2nmaf7x8cqe64kzv7j4j";
export const MAX_TOKEN_AGE_SECONDS=60*90;
const utf8=new TextEncoder();
const jsonHeaders={"content-type":"application/json; charset=utf-8","cache-control":"private, no-store","x-content-type-options":"nosniff"};
export function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:jsonHeaders});}
export function serverSecret(env){
  return String(env.DEMO_RESULTS_SIGNING_KEY||env.ELEVENLABS_API_KEY||"");
}
export function configured(env){
  return Boolean(String(env.ELEVENLABS_API_KEY||"").trim()&&serverSecret(env));
}
export function originAllowed(request){
  const origin=request.headers.get("origin")||"";
  if(!origin)return true;
  if(/^https:\/\/(?:[a-z0-9-]+\.)?leadcentral\.com$/i.test(origin))return true;
  try{
    const reqOrigin=new URL(request.url).origin;
    if(origin.toLowerCase()===reqOrigin.toLowerCase()&&
       /^https:\/\/(?:[a-z0-9-]+\.)*leadcentral[a-z0-9-]*\.pages\.dev$/i.test(origin))return true;
  }catch{}
  return false;
}
function hex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");}
async function keyFor(env){
  const secret=serverSecret(env);
  if(secret.length<20)throw Error("Demo result signing is not configured");
  return crypto.subtle.importKey("raw",utf8.encode("Leadcentral/agency-view/v1/"+secret),
    {name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
}
export async function makeProof(env){
  const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
  const issued=String(Math.floor(Date.now()/1000));
  const body="v1."+nonce+"."+issued;
  const signature=await crypto.subtle.sign("HMAC",await keyFor(env),utf8.encode(body));
  return {nonce,token:body+"."+hex(new Uint8Array(signature))};
}
export async function verifyProof(env,token){
  if(typeof token!=="string"||!/^v1\.[0-9a-f]{32}\.[0-9]{10}\.[0-9a-f]{64}$/.test(token))return null;
  const [version,nonce,issued,signature]=token.split(".");
  const age=Math.floor(Date.now()/1000)-Number(issued);
  if(!Number.isFinite(age)||age<(-60)||age>MAX_TOKEN_AGE_SECONDS)return null;
  const bytes=new Uint8Array(signature.match(/../g).map(x=>parseInt(x,16)));
  const ok=await crypto.subtle.verify("HMAC",await keyFor(env),bytes,utf8.encode(version+"."+nonce+"."+issued));
  return ok?{nonce,issued:Number(issued)}:null;
}
