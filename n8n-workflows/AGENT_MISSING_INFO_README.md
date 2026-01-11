# AGENT_MISSING_INFO - Setup & Testing Guide

## Quick Setup (2 minutes)

### 1. Import Workflow
1. Open n8n
2. Go to Workflows → Import from File
3. Select `AGENT_MISSING_INFO.json`
4. Workflow imported ✅

### 2. Configure Credentials

Required credentials to create/assign:

| Credential | Type | ID to use |
|------------|------|-----------|
| Google Sheets | OAuth2 | `GOOGLE_SHEETS_CRED` |
| Gmail | OAuth2 | `GMAIL_CRED` |
| Telegram Bot | API Token | `TELEGRAM_CRED` |

**Steps:**
- n8n → Credentials → Add New Credential
- For each credential type above, create and name it exactly as shown
- Update all nodes to use these credentials

### 3. Environment Variables

Add to n8n environment or `.env`:

```bash
TELEGRAM_MANAGER_CHAT_ID=your_telegram_chat_id
```

To get your Telegram chat ID:
1. Message your bot: `/start`
2. Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
3. Find `"chat":{"id":123456789}`

### 4. Google Sheets Setup

**Spreadsheet name:** `ICS_Leads_DB`

**Required tabs & columns:**

**Leads tab:**
```
lead_id, full_name, phone, email, city, address, postcode, problem_category,
description, status, needs_follow_up, missing_fields, next_action,
last_contact, updated_at, consent_messaging, urgency_score
```

**Followups tab:**
```
lead_id, scheduled_at, reminder_type, status, channel, message_preview, sent_at
```

**Logs tab:**
```
timestamp, lead_id, event_type, status, message, metadata_json
```

### 5. Activate Workflow
- Click "Active" toggle in n8n
- Copy webhook URL (e.g., `https://your-n8n.com/webhook/agent/missing-info`)

---

## Test in 2 Minutes

### Test 1: Complete Lead (NO_MISSING_FIELDS)

**Setup:**
Add row to Leads tab:
```
lead_id: lead_001
full_name: Jean Dupont
phone: +41791234567
email: jean@example.ch
city: Lausanne
address: Rue de la Paix 10
postcode: 1003
problem_category: Chauffage
description: Chaudière en panne
consent_messaging: true
urgency_score: 5
```

**Test:**
```bash
curl -X POST https://your-n8n.com/webhook/agent/missing-info \
  -H "Content-Type: application/json" \
  -d '{
    "lead_id": "lead_001",
    "triggered_by": "dashboard",
    "mode": "manual",
    "channel_preference": "auto"
  }'
```

**Expected response:**
```json
{
  "ok": true,
  "lead_id": "lead_001",
  "mode": "manual",
  "missing_fields": [],
  "channel_used": "none",
  "sent": false,
  "message_preview": "",
  "reason": "NO_MISSING_FIELDS",
  "errors": []
}
```

**Verify:**
- ✅ No email sent
- ✅ Logs tab has new row: `event_type=AGENT_MISSING_INFO, status=NO_MISSING_FIELDS`

---

### Test 2: Missing Info (SENT)

**Setup:**
Add row to Leads tab:
```
lead_id: lead_002
full_name: Marie Martin
phone: +41797654321
email: marie@example.ch
city:
address:
postcode:
problem_category: Sanitaire
description: Fuite d'eau
consent_messaging: true
urgency_score: 6
```

**Test:**
```bash
curl -X POST https://your-n8n.com/webhook/agent/missing-info \
  -H "Content-Type: application/json" \
  -d '{
    "lead_id": "lead_002",
    "triggered_by": "dashboard",
    "mode": "manual",
    "channel_preference": "email",
    "notes": "Test missing city/address"
  }'
```

**Expected response:**
```json
{
  "ok": true,
  "lead_id": "lead_002",
  "mode": "manual",
  "missing_fields": ["city", "address", "postcode"],
  "channel_used": "email",
  "sent": true,
  "message_preview": "Bonjour Marie Martin,\n\nNous avons bien reçu votre demande (réf: lead_002).\n\nAfin de pouvoir vous établir...",
  "reason": "SENT",
  "errors": []
}
```

**Verify:**
- ✅ Email sent to `marie@example.ch`
- ✅ Email subject: `Informations complémentaires nécessaires - Réf: lead_002`
- ✅ Email body in French with bullet list: Ville, Adresse, Code postal
- ✅ Leads tab updated:
  - `status=NEED_INFO`
  - `missing_fields=city,address,postcode`
  - `next_action=Attente infos client`
  - `last_contact` = now
- ✅ Followups tab has new row with `reminder_type=MISSING_INFO, status=SENT`
- ✅ Logs tab has row: `status=SENT, event_type=AGENT_MISSING_INFO`

---

## Postman Test Collection

### Test 1: Complete Lead
```json
{
  "lead_id": "lead_001",
  "triggered_by": "dashboard",
  "mode": "manual",
  "channel_preference": "auto"
}
```

### Test 2: Missing City/Address
```json
{
  "lead_id": "lead_002",
  "triggered_by": "dashboard",
  "mode": "manual",
  "channel_preference": "email",
  "notes": "Test missing city/address"
}
```

---

## Mode Behavior

| Mode | Description | When to Send |
|------|-------------|--------------|
| `manual` | Manual trigger only | Always sends when webhook called (if valid) |
| `semi_auto` | Semi-automatic | Same as manual (for now) |
| `auto` | Autopilot | Same logic, but can be triggered by system |

**Guardrails apply to all modes:**
- ✅ Idempotency (10 min)
- ✅ Consent check
- ✅ No data invention
- ✅ Rate limiting

---

## Troubleshooting

**No email sent?**
- Check `consent_messaging=true` in Leads
- Check email field is not empty
- Check Gmail credential is valid

**Webhook returns 404?**
- Ensure workflow is Active
- Check webhook path: `/webhook/agent/missing-info`

**Google Sheets error?**
- Verify spreadsheet name exactly: `ICS_Leads_DB`
- Check all required columns exist
- Ensure credential has edit permissions

---

## Next Steps

1. ✅ Test with real lead data
2. ✅ Connect from Lovable dashboard
3. ✅ Monitor Logs tab for all activity
4. ✅ Adjust message template in "Prepare Message" node
5. ✅ Add more test cases (no consent, urgent, etc.)

**Ready for production!** 🚀
