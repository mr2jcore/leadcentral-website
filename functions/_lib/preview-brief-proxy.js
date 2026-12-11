// Securely delegate preview-only demo reporting to production's existing,
// secret-backed post-call service. Never expose the ElevenLabs API key.
// The production service still verifies a signed, session-specific nonce on
// every conversation read; arbitrary conversation IDs cannot retrieve data.
import {json,originAllowed} from "./demo-auth.js";

const PREVIEW_HOST=/^(?:[a-z0-9-]+\.)?leadcentral-website\.pages\.dev$/i;
const PRODUCTION_HOST="https://leadcentral-website.pages.dev";

export async function previewBriefProxy(request,endpoint){
  const u=new URL(request.url);
  if(request.method!=="POST"||!["demo-session","demo-results"].includes(endpoint)||
     !PREVIEW_HOST.test(u.hostname)){
    return json({status:"unavailable",error:"Preview reporting proxy is not available here."},503);
  }
  if(!originAllowed(request)){
    return json({status:"error",error:"Origin not allowed."},403);
  }
  const len=Number(request.headers.get("content-length")||0);
  if(len>1000)return json({status:"error",error:"Request too large."},413);
  let body="{}";
  if(endpoint==="demo-results"){
    try{
      body=await request.text();
      if(body.length>1000)throw Error("Too large");
      const data=JSON.parse(body);
      if(typeof data?.conversation_id!=="string"||
         !/^conv_[a-z0-9]{12,80}$/i.test(data.conversation_id)||
         typeof data?.token!=="string"||data.token.length>250)
        return json({status:"error",error:"Invalid session proof."},400);
    }catch{
      return json({status:"error",error:"Invalid reporting request."},400);
    }
  }
  try{
    // Do not forward visitor cookies, browser headers or arbitrary URLs.
    // Origin is omitted on this server-side call, as permitted by the
    // production endpoint for server-to-server requests.
    const response=await fetch(PRODUCTION_HOST+"/api/"+endpoint,{
      method:"POST",headers:{"content-type":"application/json","accept":"application/json"},
      body,redirect:"error",signal:AbortSignal.timeout(11000)
    });
    if(!/^application\/json\b/i.test(response.headers.get("content-type")||"")){
      return json({status:"unavailable",error:"The secure reporting service did not return JSON."},503);
    }
    const result=await response.text();
    if(result.length>120000)throw Error("Unusually large reporting response");
    return new Response(result,{
      status:response.status,
      headers:{"content-type":"application/json; charset=utf-8",
        "cache-control":"private, no-store","x-content-type-options":"nosniff"}
    });
  }catch(e){
    return json({status:"unavailable",error:"Secure reporting service is not reachable from the preview.",diagnostic:String(e?.name||"error")+": "+String(e?.message||"").slice(0,140)},503);
  }
}
