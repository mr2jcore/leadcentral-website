// Create a short-lived access proof for the browser visitor's OWN call.
// Works only when the server has conversation-read credentials configured.
// No name, email or transcript is accepted by or stored in this endpoint.
import {json,configured,makeProof,originAllowed} from "../_lib/demo-auth.js";
export async function onRequestPost({request,env}){
  if(!configured(env))return json({ready:false,error:"The post-call Agency View is not connected on this environment yet. Voice testing still works."},503);
  if(!originAllowed(request))return json({ready:false,error:"Origin not allowed."},403);
  const {nonce,token}=await makeProof(env);
  return json({ready:true,nonce,token,expires_in_seconds:90*60});
}
