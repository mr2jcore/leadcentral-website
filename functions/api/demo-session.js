// Create a short-lived access proof for the browser visitor's OWN call.
// Works only when the server has ElevenLabs conversation-read credentials.
// No name, email or transcript is accepted by or stored in this endpoint.
import {json,configured,makeProof} from "../_lib/demo-auth.js";
export async function onRequestPost({request,env}){
  if(!configured(env))return json({ready:false,error:"The post-call Agency View is not connected yet. Voice testing still works."},503);
  const origin=request.headers.get("origin")||"";
  if(origin&&!/^https:\/\/(?:www\.)?leadcentral\.com$/i.test(origin))
    return json({ready:false,error:"Origin not allowed."},403);
  const {nonce,token}=await makeProof(env);
  return json({ready:true,nonce,token,expires_in_seconds:90*60});
}
