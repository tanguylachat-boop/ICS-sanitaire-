# AGENT_CLIENT_RESPONSE_IA

> **AI Client Response Agent for ICS Chauffage & Sanitaire**
> Generates human-like, professional draft responses to client messages requiring manager validation before sending.

---

## 📋 Overview

This n8n workflow acts as an intelligent front-office assistant for ICS Chauffage & Sanitaire. It:

1. ✅ Receives client messages via webhook (email, form, WhatsApp)
2. 🔍 Identifies intent using GPT-4o (urgency, quote request, question, feedback, complaint)
3. 📝 Generates professional Swiss French draft responses
4. 🚫 Never auto-sends (requires human validation)
5. 📊 Logs all interactions to Google Sheets
6. 🔄 Creates or loads existing leads automatically

---

## 🎯 Business Rules

### ✅ What the AI DOES:
- Understand client intent with high confidence
- Generate empathetic, professional responses
- Use Swiss French with formal "vous" tone
- Suggest appropriate next actions (callback, appointment, email)
- Flag when photos or site visits are needed
- Provide internal notes for manager context

### ❌ What the AI NEVER DOES:
- Invent prices or tariffs
- Promise specific intervention dates/times
- Automatically send responses to clients
- Use technical jargon or overly formal language
- Provide information outside company capabilities

---

## 🔌 Webhook API

### Endpoint
```
POST /webhook/agent/client-response
```

### Request Body
```json
{
  "source": "email|form|whatsapp",           // Required: Message origin
  "lead_id": "abc123def456",                 // Optional: Existing lead ID
  "client_message": "Message text...",       // Required: Client's message
  "client_email": "client@example.ch",       // Optional: Client email
  "client_phone": "+41 79 123 45 67"         // Optional: Client phone
}
```

### Response (Success)
```json
{
  "ok": true,
  "lead_id": "generated_or_existing_id",
  "intent": "URGENCE|DEVIS|QUESTION|REMERCIEMENT|RECLAMATION|AUTRE",
  "confidence": 0.95,
  "draft_reply": "Bonjour,\n\nNous avons bien reçu...\n\nCordialement,\nL'équipe ICS",
  "suggested_action": "RAPPEL_URGENT|RDV_DEVIS|REPONSE_EMAIL|AUCUNE",
  "requires_photos": false,
  "requires_visit": true,
  "internal_notes": "Notes for manager...",
  "needs_validation": true,
  "message": "Draft response generated successfully. Awaiting human validation before sending."
}
```

### Response (Error)
```json
{
  "ok": false,
  "error": "Validation failed",
  "message": "client_message is required",
  "needs_validation": false
}
```

---

## 📊 Workflow Logic

```
┌─────────────────────┐
│  Webhook Trigger    │
│  POST /webhook/...  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Normalize Data     │
│  Validate input     │
│  Generate lead_id   │
└──────────┬──────────┘
           │
           ▼
      ┌────┴────┐
      │ Is New? │
      └─┬─────┬─┘
        │     │
    YES │     │ NO
        │     │
        ▼     ▼
┌──────────┐ ┌─────────────┐
│ Create   │ │ Load        │
│ New Lead │ │ Existing    │
└─────┬────┘ └──────┬──────┘
      │             │
      └──────┬──────┘
             ▼
    ┌────────────────┐
    │  Merge Lead    │
    │  Data          │
    └────────┬───────┘
             ▼
    ┌────────────────┐
    │  Prepare LLM   │
    │  Prompt        │
    │  (System +     │
    │   User)        │
    └────────┬───────┘
             ▼
    ┌────────────────┐
    │  OpenAI GPT-4o │
    │  Temperature:  │
    │  0.3           │
    │  Tokens: 1500  │
    └────────┬───────┘
             ▼
    ┌────────────────┐
    │  Parse JSON    │
    │  Response      │
    │  + Replace     │
    │  Placeholders  │
    └────────┬───────┘
             ▼
    ┌────────────────┐
    │  Log to        │
    │  Google Sheets │
    │  (DRAFT_       │
    │   RESPONSE)    │
    └────────┬───────┘
             ▼
    ┌────────────────┐
    │  Respond to    │
    │  Webhook       │
    │  (JSON)        │
    └────────────────┘
```

---

## 🧠 AI Agent Capabilities

### Intent Classification

| Intent | Description | Confidence Target | Suggested Action |
|--------|-------------|-------------------|------------------|
| **URGENCE** | Water leak, heating failure, emergency | > 0.90 | RAPPEL_URGENT |
| **DEVIS** | Quote requests, renovation, installation | > 0.85 | RDV_DEVIS |
| **QUESTION** | Service area, hours, simple inquiries | > 0.80 | REPONSE_EMAIL |
| **REMERCIEMENT** | Thank you, positive feedback | > 0.90 | AUCUNE |
| **RECLAMATION** | Complaint, problem, dissatisfaction | > 0.85 | RAPPEL_URGENT |
| **AUTRE** | Unclassified messages | < 0.80 | REPONSE_EMAIL |

### Response Quality Standards

✅ **Professional Tone**
- Swiss French with regional awareness (Jura)
- Formal "vous" address
- Natural, human-like phrasing
- Empathetic without being excessive

✅ **Structure**
- Clear greeting
- Brief acknowledgment of request
- Proposed next step
- Contact information in signature
- Professional closing

✅ **Safety Guardrails**
- No pricing information (even estimates)
- No intervention date commitments
- Technical recommendations only when certain
- Always defer to manager for validation

---

## 📝 Google Sheets Integration

### Leads Tab (Created/Updated)

When a **new lead** is detected:
```
lead_id: Generated MD5 hash
source: webhook|email|form|whatsapp
status: NEW
next_action: PENDING_RESPONSE
description: client_message
phone: client_phone
email: client_email
notes: "Lead créé automatiquement par agent de réponse client"
```

When an **existing lead** is found:
- Lead data is loaded for context
- Previous status/classification enriches LLM prompt
- No update to lead record (response only)

### Logs Tab (Always Appended)

Every successful execution logs:
```
timestamp: ISO 8601
workflow: AGENT_CLIENT_RESPONSE_IA
lead_id: abc123def456
action: DRAFT_RESPONSE
status: success
details: {"intent":"URGENCE","confidence":0.95,"suggested_action":"RAPPEL_URGENT",...}
```

Errors are also logged:
```
action: error
status: failure
details: {"error":"...", "message":"..."}
```

---

## ⚙️ Configuration Requirements

### Environment Variables

Set these in n8n environment or workflow settings:

```bash
GOOGLE_SHEETS_ID         # Google Sheets document ID
ICS_PHONE               # Company phone number (+41...)
ICS_WEBSITE             # Company website URL
ICS_EMAIL               # Contact email
GOOGLE_REVIEW_URL       # Google Business review link
ERROR_WORKFLOW_ID       # (Optional) Global error handler workflow ID
```

### Credentials Required

1. **ICS OpenAI** (`openAiApi`)
   - API key with GPT-4o access
   - Configured in n8n credentials

2. **ICS Google Sheets** (`googleSheetsOAuth2Api`)
   - OAuth2 with read/write access to ICS_Leads_DB
   - Configured in n8n credentials

### Google Sheets Schema

Ensure your Google Sheet has these tabs:

**Leads** (columns A-W):
- lead_id, source, created_at, status, full_name, phone, email, address, city, postcode
- problem_category, problem_type, description, urgency_level, urgency_score
- classification, next_action, followup_scheduled, completed_at, owner
- satisfaction_sent, satisfaction_sent_at, notes

**Logs** (columns A-F):
- timestamp, workflow, lead_id, action, status, details

---

## 🧪 Testing

### Test Payloads

See `/test/test_payloads_client_response.json` for 10 comprehensive test cases:

1. ✅ Emergency water leak (new lead)
2. ✅ Bathroom renovation quote (new lead)
3. ✅ Service area question
4. ✅ Thank you message (existing lead)
5. ✅ Complaint about persistent issue
6. ✅ Winter heating emergency
7. ✅ Price inquiry (should NOT give prices)
8. ✅ Missing client_message (validation error)
9. ✅ Minimal valid request
10. ✅ Quote follow-up (existing lead)

### Quick Test with curl

```bash
curl -X POST https://your-n8n.com/webhook/agent/client-response \
  -H 'Content-Type: application/json' \
  -d '{
    "source": "email",
    "client_message": "Bonjour, j'\''ai une fuite d'\''eau urgente!",
    "client_email": "test@example.ch",
    "client_phone": "+41 79 123 45 67"
  }'
```

### Expected Response

```json
{
  "ok": true,
  "lead_id": "a1b2c3d4e5f6",
  "intent": "URGENCE",
  "confidence": 0.98,
  "draft_reply": "Bonjour,\n\nNous avons bien reçu votre demande concernant la fuite d'eau. Nous comprenons qu'il s'agit d'une situation urgente...\n\nCordialement,\nL'équipe ICS Chauffage & Sanitaire\nTél: +41 32 XXX XX XX\nWeb: https://ics-chauffage.ch",
  "suggested_action": "RAPPEL_URGENT",
  "requires_visit": true,
  "internal_notes": "Urgence haute - fuite active. Prévoir intervention rapide.",
  "needs_validation": true,
  "message": "Draft response generated successfully. Awaiting human validation before sending."
}
```

---

## 🔐 Security & Privacy

- ✅ No automatic sending (human-in-the-loop required)
- ✅ All client data stays in Google Sheets (EU/Swiss compliance)
- ✅ OpenAI API calls use encrypted transport
- ✅ Webhook endpoint should use HTTPS in production
- ✅ Input validation prevents empty/malformed requests
- ✅ Error details logged but sensitive data sanitized

---

## 🚀 Deployment Checklist

1. ✅ Import `AGENT_CLIENT_RESPONSE_IA.json` into n8n
2. ✅ Configure credentials: ICS OpenAI, ICS Google Sheets
3. ✅ Set environment variables (see Configuration section)
4. ✅ Verify Google Sheets tabs exist (Leads, Logs, Followups)
5. ✅ Test webhook with curl or Postman
6. ✅ Validate draft responses are professional and accurate
7. ✅ Check Google Sheets Logs for DRAFT_RESPONSE entries
8. ✅ Activate workflow
9. ✅ Integrate webhook into website forms, email parsing, WhatsApp bot

---

## 📚 Related Files

- **Workflow**: `/workflows/AGENT_CLIENT_RESPONSE_IA.json`
- **Prompt**: `/prompts/client_response_agent.md`
- **Tests**: `/test/test_payloads_client_response.json`
- **Schema**: `/data/sheets_schema.md`

---

## 🔄 Integration with Other Workflows

This workflow can be integrated with:

1. **ICS_Lead_Intake_Qualification** - For new lead processing
2. **ICS_Dispatch_Notify** - After manager validates and approves response
3. **ICS_Quote_Assistant_Followups** - For quote-related responses
4. **Email Parser** - Automatically trigger on incoming emails
5. **WhatsApp Bot** - Real-time client messaging

---

## 🛠️ Troubleshooting

### Issue: Webhook returns 400 "client_message is required"
**Solution**: Ensure POST body includes `client_message` field with non-empty string.

### Issue: LLM response not parsing correctly
**Solution**: Check OpenAI credentials, verify model is `gpt-4o`, review raw_llm_response in logs.

### Issue: Lead not created in Google Sheets
**Solution**: Verify `GOOGLE_SHEETS_ID` environment variable, check Google Sheets credentials, ensure Leads tab exists.

### Issue: Draft reply contains [PHONE] placeholders
**Solution**: Set environment variables `ICS_PHONE`, `ICS_WEBSITE`, `ICS_EMAIL`, `GOOGLE_REVIEW_URL`.

### Issue: Low confidence scores
**Solution**: Review client message quality, check if intent is genuinely ambiguous, consider adjusting prompt in `/prompts/client_response_agent.md`.

---

## 📊 Performance Metrics

- **Average execution time**: 3-5 seconds
- **OpenAI API latency**: 1-2 seconds (gpt-4o)
- **Google Sheets operations**: 0.5-1 second each
- **Retry logic**: 3 attempts with 1s interval
- **Token usage**: ~500-1000 tokens per request

---

## 🆘 Support & Maintenance

- **Workflow version**: 1.0
- **n8n compatibility**: >= 1.0.0
- **Created**: 2026-01-11
- **Author**: ICS Chauffage & Sanitaire + Claude AI

For issues or feature requests, review:
1. Google Sheets Logs tab for error details
2. n8n execution logs for node failures
3. OpenAI API status if LLM calls fail
4. Webhook error responses for client-side issues

---

## 📜 License & Usage

© 2026 ICS Chauffage & Sanitaire
Internal use only. Do not redistribute without permission.

AI Prompt (`/prompts/client_response_agent.md`) can be customized for:
- Tone adjustments (more/less formal)
- Additional intents (maintenance, consultation, etc.)
- Language variations (German, Italian for Swiss multilingual)
- Industry-specific terminology

---

## 🎯 Success Criteria

The workflow is successful when:

✅ **Accuracy**: Intent classification > 85% confidence for clear messages
✅ **Quality**: Draft replies are professional, empathetic, and actionable
✅ **Safety**: No prices, no commitments, no technical errors
✅ **Speed**: < 5 seconds end-to-end response time
✅ **Reliability**: > 99% uptime with proper error handling
✅ **Compliance**: All data logged, human validation enforced

Manager should only need to:
1. Read the draft
2. Approve or make minor edits
3. Send to client

**Goal**: Save 80% of time on routine client response drafting while maintaining high quality and safety.
