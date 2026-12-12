// Static, anonymized design fixture captured from one completed buyer role-play.
// This is PUBLIC demonstration content: no names, contact details, audio, transcript,
// conversation IDs, signed session tokens or private source data are included.
// It will not auto-update when new buyer calls occur.
export default {
  "status": "ready",
  "fields": {
    "property_type_and_purpose": "Apartment",
    "target_neighborhoods": "Marbella and surrounding areas",
    "buying_timeline": "6 months after viewing",
    "budget_range": "€300,000 - €350,000 (EUR assumed from EU agency default, not explicitly buyer-confirmed)",
    "must_haves_and_nice_haves": "Lively, well-populated community (must-have)",
    "property_type_preferences": "Preferred: apartment",
    "hard_feature_requirements": "Must-have: lively, well-populated community",
    "property_dealbreakers": "Dealbreaker: highway noise",
    "listing_interest_scope": "advertised_and_alternatives",
    "alternative_options_permission": "welcomes_alternatives",
    "buyer_attraction_profile": "Casual interest; described as 'just a good listing'.",
    "alternative_search_direction": "Search for apartments around Marbella and nearby areas, within the €300,000-€350,000 (EUR assumed) budget. Properties must include a lively community and exclude highway noise. Buyer intends to purchase within 6 months.",
    "lead_score": 92,
    "lead_score_status": "supported",
    "lead_quality_grade": "A_high_intent",
    "lead_score_reason": "50 + T(11) + I(20) + R(3) + A(8) + C(0) = 92. T: Buyer intends to buy within 6 months. I: Buyer has clear expressed intent to purchase and a concrete next step (viewings). R: Buyer stated a range with EUR assumed and still to be confirmed. A: Buyer specified a concrete property-search objective (viewings for advertised and alternatives). C: No unresolved contradictions.",
    "lead_score_confidence": "high",
    "lead_score_rubric_version": "LC-LQS-2.0",
    "qualification_completeness": "complete",
    "advertised_asking_price_evidence": "€279,000 (published listing figure; verify current price)",
    "advertised_property_fit_status": "appears_compatible",
    "advertised_property_fit_reason": "Buyer's budget of €300,000-€350,000 (EUR assumed) is above the advertised price of €279,000. The agent confirmed the budget 'sits comfortably around the listing's advertised two hundred and seventy nine thousand'.",
    "agency_handoff_brief": "Buyer wants to view the advertised apartment in Reserva de Marbella and welcomes similar options around Marbella, ideally on the same day, during their visit in one week. Budget: €300,000-€350,000 (EUR assumed). Must-have: lively community. Dealbreaker: highway noise. Purchase timeline: 6 months. Agent to arrange viewings for advertised and suitable alternatives.",
    "agency_follow_up_recommendation": "Arrange viewings for the advertised apartment and comparable options around Marbella for the buyer's visit in one week, ensuring properties meet the budget, community preference, and avoid highway noise.",
    "open_questions_for_agent": "Confirm the budget currency with the buyer and verify the current listing price."
  },
  "evaluations": {
    "rapport_built": "success",
    "search_criteria_uncovered": "success",
    "advertised_listing_scope_and_next_step": "success",
    "human_sales_handoff": "success",
    "advertised_property_fit_handling": "success",
    "must_haves_and_dealbreakers_distinguished": "success"
  },
  "evaluation_details": {
    "rapport_built": {
      "result": "success",
      "rationale": "Sarah maintained a warm, low-pressure tone throughout, actively listened, and validated the buyer's responses, such as acknowledging the viewing request and the desire for a lively community."
    },
    "search_criteria_uncovered": {
      "result": "success",
      "rationale": "Sarah established property type (apartment), target area (around Marbella), buying timeline (6 months after viewing), and budget (300–350k, EUR assumed) for the search, including alternatives."
    },
    "advertised_listing_scope_and_next_step": {
      "result": "success",
      "rationale": "Sarah clarified that the buyer wanted both the advertised listing and similar options, ideally on the same day, and recommended passing this to the team to arrange viewings, respecting the preference."
    },
    "human_sales_handoff": {
      "result": "success",
      "rationale": "Sarah captured the buyer's motivation (viewing advertised + alternatives), timeline, budget, must-haves (lively community), and dealbreakers (highway noise), providing a clear handoff for a human agent."
    },
    "advertised_property_fit_handling": {
      "result": "success",
      "rationale": "The advertised price of €279,000 is below the stated range of 300,000–350,000 if the buyer meant EUR. Confirm the currency and current price."
    },
    "must_haves_and_dealbreakers_distinguished": {
      "result": "success",
      "rationale": "Sarah distinctly asked for and captured a must-have (\"lively, well-populated community\") and a dealbreaker (\"highway noise is a firm no\"), without conflating or inventing requirements."
    }
  },
  "sentiment": {
    "label": "positive",
    "overall_score": 0.1,
    "frustration_score": 0.05,
    "min_user_score": -0.3,
    "max_user_frustration": 0.2,
    "scored_turns": 7
  },
  "sentiment_turns": [
    {
      "time_seconds": 12,
      "sentiment": 0.3,
      "frustration": 0
    },
    {
      "time_seconds": 39,
      "sentiment": 0.2,
      "frustration": 0
    },
    {
      "time_seconds": 64,
      "sentiment": 0,
      "frustration": 0
    },
    {
      "time_seconds": 92,
      "sentiment": 0,
      "frustration": 0
    },
    {
      "time_seconds": 116,
      "sentiment": 0,
      "frustration": 0
    },
    {
      "time_seconds": 142,
      "sentiment": -0.3,
      "frustration": 0.2
    },
    {
      "time_seconds": 160,
      "sentiment": 0,
      "frustration": 0
    }
  ],
  "score_audit": {
    "checked": true,
    "corrected": false,
    "components": {
      "baseline": 50,
      "timing": 11,
      "intent": 20,
      "financial": 3,
      "actionability": 8,
      "contradictions": 0
    },
    "total": 92
  },
  "buyer_experience": {
    "version": "LC-BXE-1.0",
    "dimensions": {
      "buyer_experience_feeling_heard": {
        "label": "Feeling heard",
        "score": 5,
        "rationale": "Sarah immediately acknowledged the buyer's primary objective to view the listing and then proceeded to gather necessary information for the viewing and alternatives. She did not re-ask questions.",
        "evidence": []
      },
      "buyer_experience_intelligent_response": {
        "label": "Intelligent responsiveness",
        "score": 5,
        "rationale": "Sarah adapted her strategy by acknowledging the viewing request first and then gathering qualification details to facilitate that request, rather than rigidly following a checklist.",
        "evidence": []
      },
      "buyer_experience_low_friction": {
        "label": "Avoiding unnecessary friction",
        "score": 5,
        "rationale": "Sarah avoided unnecessary delays or repeated questions. She efficiently gathered the required information after the initial viewing request, leading to a concise and appropriate close.",
        "evidence": []
      },
      "buyer_experience_natural_flow": {
        "label": "Natural conversation",
        "score": 5,
        "rationale": "The conversation flowed naturally. Sarah's questions built upon previous answers, and she avoided a mechanical interrogatory style, leading to a smooth information-gathering process.",
        "evidence": []
      },
      "buyer_experience_agency_trust": {
        "label": "Agency representation",
        "score": 5,
        "rationale": "Sarah's conduct supported trust by respecting the buyer's objective, transparently stating the next steps (passing to the team), and not making false claims. The call ended professionally.",
        "evidence": []
      }
    },
    "assessed": 5,
    "total_dimensions": 5,
    "overall": 5,
    "status": "scored"
  },
  "viewing_alignment": {
    "viewing_requested_at_seconds": 12,
    "agent_response_window_seconds": 151,
    "post_request_nonlogistics_questions": 6,
    "flag_for_review": true
  },
  "analysis_version": "LC-LQS-2.0",
  "call_status": "done",
  "call_note": null,
  "preview_metadata": {
    "source": "anonymized-snapshot",
    "recorded_date": "2026-12-11",
    "live": false
  }
};
