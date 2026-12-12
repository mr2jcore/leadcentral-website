// Read only the browser visitor's own finished Leadcentral conversation.
// ElevenLabs API key stays exclusively in Cloudflare's server environment.
// The signed token and the nonce stored with this exact conversation must match.
import {json,configured,verifyProof,originAllowed,DEMO_AGENT_ID} from "../_lib/demo-auth.js";
import {previewBriefProxy} from "../_lib/preview-brief-proxy.js";
// LC-BXE-1.0: independent agent-conduct evaluation, NEVER part of buyer priority.
// Numeric 1-5 scores come only from ElevenLabs post-call criteria; 0/absent is unscored.
const EXPERIENCE_AXES=[
  ["buyer_experience_feeling_heard","Feeling heard"],
  ["buyer_experience_intelligent_response","Intelligent responsiveness"],
  ["buyer_experience_low_friction","Avoiding unnecessary friction"],
  ["buyer_experience_natural_flow","Natural conversation"],
  ["buyer_experience_agency_trust","Agency representation"]
];
function transcriptQuoteEvidence(rationale,transcript){
  if(typeof rationale!=="string"||!Array.isArray(transcript))return [];
  const quotes=[...rationale.matchAll(/[“"]([^”"]{8,150})[”"]|[‘']([^’']{8,150})[’']/g)]
    .map(x=>(x[1]||x[2]||"").replace(/\s+/g," ").trim()).slice(0,7);
  const items=[];
  for(const q of quotes){
    const target=q.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[.!?.,]+$/g,"");
    const turn=transcript.find(t=>["user","agent"].includes(t?.role)&&
      typeof t.message==="string"&&
      t.message.toLowerCase().replace(/[\u2018\u2019]/g,"'").includes(target));
    if(!turn||!Number.isFinite(turn.time_in_call_secs))continue;
    if(items.some(x=>x.time_seconds===Math.round(turn.time_in_call_secs)))continue;
    items.push({time_seconds:Math.round(turn.time_in_call_secs),speaker:turn.role,quote:q.slice(0,145)});
    if(items.length>=2)break;
  }
  return items;
}
function buyerExperience(call){
  const evaluations=call?.analysis?.evaluation_criteria_results||{};
  const dims={};let assessed=0,total=0;
  for(const [key,label] of EXPERIENCE_AXES){
    const x=evaluations[key]||{};
    const score=typeof x.score==="number"&&Number.isInteger(x.score)&&
      x.score>=1&&x.score<=5?x.score:null;
    const rationale=typeof x.rationale==="string"?x.rationale.slice(0,800):"";
    if(score!==null){total+=score;assessed++;}
    dims[key]={label,score,rationale,evidence:transcriptQuoteEvidence(rationale,call.transcript)};
  }
  // Aggregate only when all five dimensions were actually scored.
  return {version:"LC-BXE-1.0",dimensions:dims,assessed,total_dimensions:5,
    overall:assessed===5?Math.round(total/assessed*10)/10:null,
    status:assessed===5?"scored":assessed>0?"partial":"not_available",
    caveat:"LLM-judged transcript review, not a buyer satisfaction measurement. Independent of buyer lead priority."};
}
function requestedViewingSignals(transcript){
  // Factual conversational friction diagnostic. No generated sentiment or grades.
  const turns=Array.isArray(transcript)?transcript:[];
  const view=turns.find(t=>t?.role==="user"&&typeof t.message==="string"&&
    (/(?:arrang\w*|book\w*|schedul\w*|organis\w*|how can we|can we|could we|want to|like to).{0,75}(?:viewing|visning|view this|view the|see this property|see this one)/i.test(t.message)||
      /(?:i'd|i would|i|we)\s+(?:really\s+)?(?:like|want)\s+to\s+(?:see|view)\b/i.test(t.message))&&
      !/\b(?:don't want|do not want|not interested|no viewing)\b/i.test(t.message));
  if(!view||!Number.isFinite(view.time_in_call_secs))return null;
  let optionalQuestions=0;
  let lastTime=view.time_in_call_secs;
  for(const t of turns){
    if(t?.role!=="agent"||!Number.isFinite(t.time_in_call_secs)||t.time_in_call_secs<=view.time_in_call_secs)continue;
    if(typeof t.message!=="string"||!t.message.trim())continue;
    lastTime=Math.max(lastTime,t.time_in_call_secs);
    const question=t.message.includes("?");
    const logistics=/(?:when would|what (?:day|time)|which (?:day|time)|available for|viewing time|viewing date|appointment time|which date)/i.test(t.message);
    if(question&&!logistics)optionalQuestions++;
  }
  return {viewing_requested_at_seconds:Math.round(view.time_in_call_secs),
    agent_response_window_seconds:Math.round(lastTime-view.time_in_call_secs),
    post_request_nonlogistics_questions:optionalQuestions,
    flag_for_review:optionalQuestions>=3,
    note:"Transcript-only indicator: conversational turns after a viewing request; not evidence of an actual appointment."};
}

const FIELDS=[
  "property_type_and_purpose","target_neighborhoods","buying_timeline","budget_range",
  "must_haves_and_nice_haves","property_type_preferences","hard_feature_requirements","property_dealbreakers",
  "listing_interest_scope","alternative_options_permission",
  "buyer_attraction_profile","alternative_search_direction",
  "lead_score","lead_score_status","lead_quality_grade","lead_score_reason",
  "lead_score_confidence","lead_score_rubric_version","qualification_completeness",
  "advertised_asking_price_evidence","advertised_property_fit_status","advertised_property_fit_reason",
  "agency_handoff_brief","agency_follow_up_recommendation","open_questions_for_agent"
];
// On an unexpected SDK conversation ID, securely recover ONLY a call whose
// ElevenLabs dynamic variable equals this browser's signed session nonce.
// Never show the originally requested call unless its ownership checks pass.
async function resolveByVerifiedNonce(env,proof){
  const u=new URL("https://api.elevenlabs.io/v1/convai/conversations");
  u.searchParams.set("agent_id",DEMO_AGENT_ID);
  u.searchParams.set("dynamic_variable_filter","demo_session_nonce:eq:"+proof.nonce);
  u.searchParams.set("call_start_after_unix",String(proof.issued-120));
  u.searchParams.set("page_size","5");
  u.searchParams.set("sort_direction","desc");
  let list;
  try{
    const response=await fetch(u.toString(),{
      headers:{"accept":"application/json","xi-api-key":env.ELEVENLABS_API_KEY},
      signal:AbortSignal.timeout(8500)
    });
    if(!response.ok)return null;
    list=await response.json();
  }catch{return null;}
  for(const item of (list.conversations||[]).slice(0,5)){
    if(typeof item.conversation_id!=="string"||!/^conv_[a-z0-9]{12,80}$/i.test(item.conversation_id))continue;
    try{
      const response=await fetch("https://api.elevenlabs.io/v1/convai/conversations/"+encodeURIComponent(item.conversation_id),{
        headers:{"accept":"application/json","xi-api-key":env.ELEVENLABS_API_KEY},
        signal:AbortSignal.timeout(8500)
      });
      if(!response.ok)continue;
      const call=await response.json();
      const nonce=call?.conversation_initiation_client_data?.dynamic_variables?.demo_session_nonce;
      const t=Number(call?.metadata?.start_time_unix_secs||0);
      if(call.agent_id===DEMO_AGENT_ID&&nonce===proof.nonce&&t>=proof.issued-120&&t<=proof.issued+90*60)
        return call;
    }catch{}
  }
  return null;
}

export async function onRequestPost({request,env}){
  if(!configured(env))return previewBriefProxy(request,"demo-results");
  if(!originAllowed(request))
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
  if(response.status===401||response.status===403)
    return json({status:"unavailable",message:"The server requires conversation-read credentials to load the post-call Agency Brief."},503);
  if(!response.ok&&response.status!==404)
    return json({status:"processing",message:"Post-call analysis is not available yet."});
  let call=null;
  if(response.ok){
    try{call=await response.json();}catch{}
  }
  // CRITICAL: The ID alone is not authorization. Some SDK disconnect paths
  // can report a stale conversation ID. Find the correct call using only the
  // signed session nonce, then verify the nonce and agent on the call itself.
  if(call?.agent_id!==DEMO_AGENT_ID||
     call?.conversation_initiation_client_data?.dynamic_variables?.demo_session_nonce!==proof.nonce){
    call=await resolveByVerifiedNonce(env,proof);
    if(!call)return json({status:"processing",message:"Matching your browser session with the completed call record…"});
  }
  const started=Number(call.metadata?.start_time_unix_secs||0);
  if(!started||started<proof.issued-120||started>proof.issued+90*60)
    return json({status:"error",message:"Conversation timestamp does not match the demo session."},403);
  // ElevenLabs can mark a valid conversation 'failed' when the visitor's
  // internet drops, despite successfully extracting buyer intelligence.
  // Show genuine post-call analysis with an explicit interruption warning.
  if(call.status!=="done"&&call.status!=="failed")
    return json({status:"processing",message:"Sarah has finished speaking. Preparing your structured buyer intelligence brief…"});
  if(!call.analysis?.data_collection_results||!Object.keys(call.analysis.data_collection_results).length){
    return call.status==="failed"?
      json({status:"unavailable",message:"The call was interrupted before any usable buyer intelligence could be extracted."}):
      json({status:"processing",message:"Sarah has finished speaking. Preparing your structured buyer intelligence brief…"});
  }
  const source=call.analysis.data_collection_results;
  const fields={};
  for(const key of FIELDS){
    const val=source[key]?.value;
    if(typeof val==="string")fields[key]=val.trim().slice(0,2000);
    else if(typeof val==="number"&&Number.isFinite(val))fields[key]=val;
    else if(typeof val==="boolean")fields[key]=val;
  }
  // Check scoring arithmetic against the five point components supplied in
  // the existing lead_score_reason. This avoids extra data-collection fields
  // (the workspace tier already uses its 25-field quota).
  let score_audit={checked:false};
  const reason=typeof fields.lead_score_reason==="string"?fields.lead_score_reason:"";
  const formula=reason.match(/(?:^|\n)\s*50\s*\+\s*T\(\s*([+-]?\d+)\s*\)\s*\+\s*I\(\s*([+-]?\d+)\s*\)\s*\+\s*R\(\s*([+-]?\d+)\s*\)\s*\+\s*A\(\s*([+-]?\d+)\s*\)\s*\+\s*C\(\s*([+-]?\d+)\s*\)\s*=\s*(\d{1,3})/i);
  if(formula && ["supported","provisional"].includes(fields.lead_score_status)){
    const [t,i,r,a,c,claimed]=formula.slice(1).map(Number);
    const valid=[-15,-8,0,3,7,11,15].includes(t)&&
      [-20,-8,0,8,14,20].includes(i)&&
      [-10,0,3,7].includes(r)&&[0,2,5,8].includes(a)&&
      (c===0||(c<=-5&&c>=-10));
    if(valid){
      const computed=Math.max(0,Math.min(100,50+t+i+r+a+c));
      const original=Number.isInteger(fields.lead_score)?fields.lead_score:null;
      fields.lead_score=computed;
      const verifiedPrefix="50 + T("+t+") + I("+i+") + R("+r+") + A("+a+") + C("+c+") = "+computed;
      fields.lead_score_reason=reason.replace(formula[0],verifiedPrefix);
      score_audit={checked:true,corrected:original!==computed||claimed!==computed,
        components:{baseline:50,timing:t,intent:i,financial:r,actionability:a,contradictions:c},total:computed};
    }
  }

  // Numeric grade is a deterministic representation of the lead score,
  // not a separate opinion. Normalize contradictory LLM grade/score pairs.
  if(fields.lead_score_status==="unscored"){
    fields.lead_score=null; // Never export the neutral rubric baseline as a buyer score.
    fields.lead_quality_grade="unscored_needs_review";
  }else if(Number.isInteger(fields.lead_score) &&
    fields.lead_score>=0 && fields.lead_score<=100 &&
    ["supported","provisional"].includes(fields.lead_score_status)){
    fields.lead_quality_grade=fields.lead_score>=80?"A_high_intent":
      fields.lead_score>=55?"B_medium_intent":"C_low_intent_or_browsing";
  }

  // The original listing price is SOURCE DATA, not a financial guess.
  // Some post-call extractors omitted it despite its presence in ElevenLabs'
  // per-conversation dynamic research briefing; faithfully carry it forward.
  const sourceBrief=String(call.conversation_initiation_client_data?.dynamic_variables?.research_context||"");
  const sourcePrice=sourceBrief.match(/Advertised asking price:\s*(€\s*[0-9][0-9,.]*)\s*;/i);
  if(sourcePrice){
    const val=sourcePrice[1].trim();
    fields.advertised_asking_price_evidence=val+
      " (public asking price in the exact listing's source briefing; verify current price)";
  }

  // Wait for the core analysis: do not show incomplete/invented scores.
  if(!("lead_score_status" in fields)||!("agency_handoff_brief" in fields))
    return json({status:"processing",message:"Qualification analysis is still being finalized."});
  const evaluations={};
  const evaluation_details={};
  const evalAllow=new Set(["rapport_built","search_criteria_uncovered",
    "advertised_listing_scope_and_next_step","human_sales_handoff",
    "advertised_property_fit_handling","must_haves_and_dealbreakers_distinguished"]);
  for(const [key,value] of Object.entries(call.analysis.evaluation_criteria_results||{})){
    if(!evalAllow.has(key))continue;
    const result=["success","failure","unknown","error"].includes(value?.result)?value.result:"unknown";
    evaluations[key]=result;
    evaluation_details[key]={result,rationale:typeof value?.rationale==="string"?value.rationale.slice(0,650):""};
  }
  // Native ElevenLabs sentiment data — sourced from the transcript analysis.
  // Never synthesize sentiment scores or use them to change buyer priority.
  const sourceSentiment=call.analysis.sentiment_analysis||{};
  const numeric=x=>typeof x==="number"&&Number.isFinite(x)?x:null;
  const sentiment=sourceSentiment&&["positive","neutral","negative"].includes(sourceSentiment.overall_label)?{
    label:sourceSentiment.overall_label,
    overall_score:numeric(sourceSentiment.overall_sentiment_score),
    frustration_score:numeric(sourceSentiment.overall_frustration_score),
    min_user_score:numeric(sourceSentiment.min_user_sentiment_score),
    max_user_frustration:numeric(sourceSentiment.max_user_frustration_score),
    scored_turns:Number.isInteger(sourceSentiment.num_scored_user_turns)?sourceSentiment.num_scored_user_turns:null
  }:null;
  const sentiment_turns=(Array.isArray(call.transcript)?call.transcript:[]).filter(t=>t?.role==="user")
    .map(t=>({time_seconds:numeric(t.time_in_call_secs),
      sentiment:numeric(t.analysis?.user_sentiment_score),
      frustration:numeric(t.analysis?.user_frustration_score)}))
    .filter(t=>t.time_seconds!==null&&(t.sentiment!==null||t.frustration!==null))
    .slice(0,50);
  const buyer_experience=buyerExperience(call);
  const viewing_alignment=requestedViewingSignals(call.transcript);
  return json({status:"ready",conversation_id:call.conversation_id||id,fields,evaluations,
    evaluation_details,sentiment,sentiment_turns,score_audit,buyer_experience,viewing_alignment,
    analysis_version:fields.lead_score_rubric_version||null,
    call_status:call.status,
    call_note:call.status==="failed"?"Call ended early — Leadcentral extracted confirmed buyer details before disconnect. Unanswered items remain flagged for your agent.":null,
    disclaimer:"Prepared from the call. Not independently verified and not yet delivered to an agency CRM."});
}
