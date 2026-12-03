// Read only the browser visitor's own finished Leadcentral conversation.
// ElevenLabs API key stays exclusively in Cloudflare's server environment.
// The signed token and the nonce stored with this exact conversation must match.
import {json,configured,verifyProof,DEMO_AGENT_ID} from "../_lib/demo-auth.js";
const FIELDS=[
  "property_type_and_purpose","target_neighborhoods","buying_timeline","budget_range",
  "must_haves_and_nice_haves","listing_interest_scope","alternative_options_permission",
  "buyer_attraction_profile","alternative_search_direction",
  "lead_score","lead_score_status","lead_quality_grade","lead_score_reason",
  "lead_score_confidence","lead_score_rubric_version","qualification_completeness",
  "advertised_asking_price_evidence","advertised_property_fit_status","advertised_property_fit_reason",
  "agency_handoff_brief","agency_follow_up_recommendation","open_questions_for_agent"
];
export async function onRequestPost({request,env}){
  if(!configured(env))return json({status:"unavailable",message:"Agency View has not been connected to ElevenLabs on the website server yet."},503);
  const origin=request.headers.get("origin")||"";
  if(origin&&!/^https:\/\/(?:www\.)?leadcentral\.com$/i.test(origin))
    return json({status:"error",message:"Origin not allowed."},403);
  const length=Number(request.headers.get("content-length")||0);
  if(length>1000)return json({status:"error",message:"Request too large."},413);
  let input;
  try{
    const body=await request.text();if(body.length>1000)throw Error("Too large");
    input=JSON.parse(body);
  }catch{return json({status:"error",message:"Invalid request."},400);}
  const id=input?.conversation_id, token=input?.token;
  if(typeof id!=="string"||!/^conv_[a-z0-9]{12,80}$/i.test(id))
    return json({status:"error",message:"Invalid conversation reference."},400);
  const proof=await verifyProof(env,token);
  if(!proof)return json({status:"error",message:"This demo session has expired or is not authorized."},403);
  let response;
  try{
    response=await fetch("https://api.elevenlabs.io/v1/convai/conversations/"+encodeURIComponent(id),{
      headers:{"accept":"application/json","xi-api-key":env.ELEVENLABS_API_KEY},
      signal:AbortSignal.timeout(8500)
    });
  }catch{return json({status:"processing",message:"Waiting for the conversation service to respond."});}
  if(response.status===404)return json({status:"processing",message:"Waiting for the conversation to appear in post-call analysis."});
  if(response.status===401||response.status===403)
    return json({status:"unavailable",message:"The website needs an ElevenLabs API key with conversation-read permission."},503);
  if(!response.ok)return json({status:"processing",message:"Post-call analysis is not available yet."});
  let call;
  try{call=await response.json();}catch{return json({status:"processing",message:"Waiting for the analysis response."});}
  const vars=call?.conversation_initiation_client_data?.dynamic_variables||{};
  // CRITICAL: The ID alone is not authorization. Do not expose ANY values until
  // both the signed token and the same call's injected nonce are verified.
  if(call.agent_id!==DEMO_AGENT_ID||vars.demo_session_nonce!==proof.nonce)
    return json({status:"error",message:"This conversation does not belong to this demo session."},403);
  const started=Number(call.metadata?.start_time_unix_secs||0);
  if(!started||started<proof.issued-120||started>proof.issued+90*60)
    return json({status:"error",message:"Conversation timestamp does not match the demo session."},403);
  if(call.status==="failed")
    return json({status:"unavailable",message:"The voice session ended without a completed post-call report."});
  if(call.status!=="done"||!call.analysis?.data_collection_results)
    return json({status:"processing",message:"Sarah has finished speaking. ElevenLabs is preparing the buyer intelligence."});
  const source=call.analysis.data_collection_results;
  const fields={};
  for(const key of FIELDS){
    const val=source[key]?.value;
    if(typeof val==="string")fields[key]=val.trim().slice(0,2000);
    else if(typeof val==="number"&&Number.isFinite(val))fields[key]=val;
    else if(typeof val==="boolean")fields[key]=val;
  }
  // Wait for the core analysis: do not show incomplete/invented scores.
  if(!("lead_score_status" in fields)||!("agency_handoff_brief" in fields))
    return json({status:"processing",message:"Qualification analysis is still being finalized."});
  const evaluations={};
  for(const [key,value] of Object.entries(call.analysis.evaluation_criteria_results||{})){
    if(/^[a-z0-9_]{2,80}$/i.test(key))
      evaluations[key]=["success","failure","unknown","error"].includes(value?.result)?value.result:"unknown";
  }
  return json({status:"ready",conversation_id:id,fields,evaluations,analysis_version:fields.lead_score_rubric_version||null,
    disclaimer:"Prepared from the call. Not independently verified and not yet delivered to an agency CRM."});
}
