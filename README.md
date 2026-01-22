# ICS Chauffage & Sanitaire - n8n AI Agent Automation System

**Production-ready n8n automation for Swiss field-service businesses**

## Company Information

- **Name**: ICS Chauffage & Sanitaire
- **Website**: https://www.sanitaire-jura.ch
- **Service Area**: Jura + Jura-bernois, Switzerland
- **Address**: Grand-Rue 9, 2606 Corgémont, Switzerland
- **Phone**: +41 79 674 53 19
- **Email**: douvemike@gmail.com
- **Hours**: Mon–Fri 07:30–12:00 / 13:30–17:30 ; Sat–Sun closed

**Services**:
- Heating: boilers, heat pumps, underfloor heating, installation + advice
- Sanitary: bathroom creation/renovation, WC/sinks/showers installation, troubleshooting
- Express emergency: urgent intervention for heating/sanitary

---

## Architecture Overview

This system implements 5 AI agents orchestrated through n8n:

1. **Intake & Qualification Agent** - Normalizes leads, extracts structured data, asks follow-up questions
2. **Dispatch & Prioritization Agent** - Classifies requests, computes urgency score, routes to human
3. **Quote Assistant Agent** - Requests photos/info, generates pre-quote summaries, schedules reminders
4. **Review/Satisfaction Agent** (optional) - Post-completion satisfaction surveys
5. **🎙️ Vapi Virtual Secretary** (NEW) - AI voice agent that handles phone calls, checks calendar availability, logs interventions, and sends mobile-optimized email notifications to owner

**Data Store**: Google Sheets (easy setup, visual, SMB-friendly, scalable to 1000+ leads/month)

**Notifications**: Telegram (primary) + Email HTML (mobile-optimized for Vapi notifications)

**Voice Integration**: Vapi.ai - Professional French voice assistant for incoming calls

**Privacy**: Swiss LPD compliant - data minimization, consent-based messaging, no sensitive data storage

---

## Project Structure

```
/
├── README.md                           # This file
├── workflows/
│   ├── ICS_Lead_Intake_Qualification.json      # Main intake workflow
│   ├── ICS_Dispatch_Notify.json                # Dispatch & routing workflow
│   ├── ICS_Quote_Assistant_Followups.json      # Quote handling + reminders
│   ├── ICS_Error_Handler_Alerts.json           # Error handling & logging
│   └── ICS_Vapi_Virtual_Secretary.json         # 🎙️ NEW: Vapi voice agent backend
├── prompts/
│   ├── qualification_agent.md          # Qualification agent system prompt
│   ├── dispatch_agent.md               # Dispatch agent system prompt
│   ├── quote_agent.md                  # Quote agent system prompt
│   └── review_agent.md                 # Review agent system prompt
├── data/
│   └── sheets_schema.md                # Google Sheets structure
├── test/
│   ├── test_payloads.json              # 3 realistic test scenarios
│   └── vapi_test_payloads.json         # 🎙️ Vapi webhook test payloads
└── docs/
    ├── demo_script.md                  # 5-minute demo walkthrough
    ├── production_checklist.md         # Production readiness checklist
    ├── vapi_quick_start.md             # 🎙️ Vapi integration quick start (15 min)
    └── vapi_gmail_configuration.md     # 🎙️ Gmail HTML email configuration guide
```

---

## Prerequisites

1. **n8n self-hosted instance** (v1.0+)
   - Docker: `docker run -it --rm --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n`
   - Or npm: `npm install n8n -g && n8n start`

2. **Required Accounts/APIs**:
   - OpenAI API key (GPT-4o recommended for best results)
   - Google account (for Google Sheets API)
   - Telegram Bot Token (create via @BotFather)
   - SMTP server (Gmail, SendGrid, or any SMTP provider)
   - IMAP email account (for incoming emails)

3. **Environment Variables** (see `.env` section below)

---

## Setup Instructions

### 1. Clone/Extract This Repository

```bash
cd /path/to/project
# All files should be in the structure shown above
```

### 2. Configure Environment Variables

Create a `.env` file or set environment variables in your n8n instance:

```bash
# OpenAI
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxx

# Google Sheets (obtain from Google Cloud Console)
GOOGLE_SHEETS_CLIENT_ID=your-client-id
GOOGLE_SHEETS_CLIENT_SECRET=your-client-secret
GOOGLE_SHEETS_REDIRECT_URI=https://your-n8n-instance.com/rest/oauth2-credential/callback

# Telegram
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_ID=your-chat-id  # Owner's chat ID (get from @userinfobot)

# SMTP (Email Sending)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=douvemike@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM_EMAIL=douvemike@gmail.com
SMTP_FROM_NAME=ICS Chauffage & Sanitaire

# IMAP (Email Receiving)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=douvemike@gmail.com
IMAP_PASSWORD=your-app-specific-password

# ICS Business Info
ICS_BUSINESS_NAME=ICS Chauffage & Sanitaire
ICS_PHONE=+41796745319
ICS_EMAIL=douvemike@gmail.com
ICS_WEBSITE=https://www.sanitaire-jura.ch
```

**Note**: For Gmail, use [App Passwords](https://support.google.com/accounts/answer/185833) instead of your main password.

### 3. Set Up Google Sheets Credentials in n8n

1. Go to n8n UI → **Credentials** → **Add Credential** → **Google Sheets API**
2. Follow OAuth2 flow or use Service Account
3. Name the credential: `ICS Google Sheets`
4. Grant permissions to read/write sheets

### 4. Create Telegram Bot

1. Message @BotFather on Telegram
2. Send `/newbot` and follow instructions
3. Copy the Bot Token
4. Get your Chat ID by messaging @userinfobot with `/start`
5. Add credentials in n8n: **Credentials** → **Telegram API** → name: `ICS Telegram Bot`

### 5. Set Up SMTP & IMAP Credentials in n8n

**SMTP**:
- n8n UI → **Credentials** → **SMTP** → name: `ICS SMTP`
- Fill in host, port, user, password

**IMAP**:
- n8n UI → **Credentials** → **IMAP** → name: `ICS IMAP`
- Fill in host, port, user, password, enable SSL

### 6. Set Up OpenAI Credentials

- n8n UI → **Credentials** → **OpenAI API** → name: `ICS OpenAI`
- Paste API key
- Select organization (optional)

### 7. Create Google Sheets

Create a new Google Sheet named: **ICS_Leads_DB**

**Share it with your Google Service Account** or ensure OAuth credentials have access.

Add **3 sheets (tabs)**:

1. **Leads** - main lead tracking
2. **Logs** - error and activity logs
3. **Followups** - scheduled follow-up tracking

Refer to `data/sheets_schema.md` for exact column structure.

### 8. Import n8n Workflows

1. Open n8n UI
2. Go to **Workflows** → **Import from File**
3. Import each workflow in order:
   - `workflows/ICS_Error_Handler_Alerts.json` (import first)
   - `workflows/ICS_Lead_Intake_Qualification.json`
   - `workflows/ICS_Dispatch_Notify.json`
   - `workflows/ICS_Quote_Assistant_Followups.json`

4. For each workflow:
   - Open the workflow
   - Click on nodes with credential placeholders
   - Select the credentials you created (ICS Google Sheets, ICS OpenAI, etc.)
   - Update the Google Sheets ID in **all Google Sheets nodes**:
     - Right-click on any cell in your Google Sheet → Copy link
     - Extract the ID from URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
   - **Save** the workflow

5. **Activate** all workflows (toggle switch in top-right)

### 9. Configure Webhook URLs

After activating the **ICS_Lead_Intake_Qualification** workflow:

1. Click on the **Webhook** node
2. Copy the **Production URL** (e.g., `https://your-n8n.com/webhook/ics-lead`)
3. This is your lead intake endpoint
4. Test it with the payloads in `test/test_payloads.json`

---

## Usage

### Incoming Lead Channels

1. **Webhook** (e.g., from website form):
   ```bash
   POST https://your-n8n.com/webhook/ics-lead
   Content-Type: application/json

   {
     "source": "website",
     "full_name": "Jean Dupont",
     "email": "jean.dupont@example.ch",
     "phone": "+41 79 123 45 67",
     "city": "Corgémont",
     "description": "Fuite d'eau urgente dans la salle de bain",
     "consent_messaging": true
   }
   ```

2. **Email** (IMAP trigger):
   - Customers send emails to `douvemike@gmail.com`
   - n8n polls every 2 minutes
   - Emails are parsed and normalized into lead format

3. **Telegram** (future - requires inbound webhook):
   - Customers message the bot
   - Bot receives message and processes

### Lead Flow

1. **Intake**: Lead arrives → normalized → saved to Sheets → OpenAI extracts structured data
2. **Qualification**: If missing fields → follow-up questions sent to customer
3. **Dispatch**: Complete lead → classified → urgency scored → notification to owner
4. **Quote Flow** (if category=DEVIS):
   - Request photos/dimensions
   - Generate pre-quote summary (no prices)
   - Schedule reminders (T+1 day, T+3 days)
5. **Review** (optional, after job completion):
   - Send satisfaction message
   - Request Google review (if consent given)

### Human Interaction Points

- **Owner receives Telegram + Email** with lead summary and recommended action
- **Owner updates status in Google Sheet**:
  - `NEW` → `IN_PROGRESS` → `COMPLETED` → `CLOSED`
- **Owner can manually trigger quote flow** by setting status to `QUOTE`

---

## 🎙️ NEW: Vapi Voice Agent Integration

### What is it?

A professional French-speaking AI voice assistant that answers incoming calls to ICS, handles customer requests, and automatically notifies the owner with mobile-optimized emails.

### Key Features

1. **Phone Call Handling**:
   - Professional French voice (Vapi.ai)
   - Collects client info (name, phone, address, problem description)
   - Classifies urgency (Emergency, Quote, Administrative)

2. **Calendar Integration**:
   - Checks availability in Google Calendar
   - Books appointments automatically
   - Syncs with owner's schedule

3. **Smart Notifications**:
   - **Mobile-first HTML emails** with color-coded urgency
   - **One-click phone dialing** from notification
   - Clear action required: "CALL CLIENT NOW" vs "Appointment booked, no action needed"

4. **Client Status Lookup**:
   - Searches existing leads/quotes by phone number
   - Informs caller about their job status

### Quick Start

**See full guide**: `docs/vapi_quick_start.md` (15-minute setup)

**Workflow**: `workflows/ICS_Vapi_Virtual_Secretary.json`

**Test payloads**: `test/vapi_test_payloads.json`

### Email Notification Example (Mobile)

```
┌─────────────────────────────────┐
│   [Urgence]                     │  ← Purple header
│   Nouvelle intervention ICS     │
├─────────────────────────────────┤
│ ⚠️ ACTION REQUISE               │
│ 🔴 Rappeler le client           │  ← Red alert
│    IMMÉDIATEMENT                │
├─────────────────────────────────┤
│ 👤 INFORMATIONS CLIENT          │
│ Téléphone: +41 79 123 45 67     │  ← Clickable link
│ Ville:     Corgémont            │
├─────────────────────────────────┤
│ 📝 RÉSUMÉ DE L'AGENT            │
│ Fuite d'eau importante...       │
└─────────────────────────────────┘
```

### Integration Points

| Vapi Function | n8n Action | Result |
|---------------|------------|--------|
| `check_availability` | Query Google Calendar | "Slot is free/occupied" |
| `log_intervention` | Save to Sheets + Send email + Create calendar event | Owner notified |
| `check_client_status` | Search Sheets by phone | "Job in progress / Quote sent / New client" |

---

## 5-Minute Demo Script

See `docs/demo_script.md` for step-by-step demo walkthrough.

**Quick Demo**:

1. Show Google Sheet (empty or with sample data)
2. Send test payload #1 (emergency leak) via webhook or Postman
3. Show lead appears in Sheets within 10 seconds
4. Show Telegram notification arrives with urgency score
5. Show email notification (same content)
6. Send test payload #2 (bathroom quote request)
7. Show quote assistant requests photos
8. Update lead status to `COMPLETED` in Sheets
9. Show review workflow triggers (if implemented)

---

## Switching from Telegram to WhatsApp (Twilio)

**Current setup uses Telegram** for ease of demo. To switch to WhatsApp:

### Required Changes:

1. **Sign up for Twilio**:
   - Get Account SID, Auth Token
   - Enable WhatsApp Business API or Twilio Sandbox
   - Get WhatsApp-enabled phone number

2. **Add Twilio credentials in n8n**:
   - Credentials → Twilio API → add Account SID + Auth Token

3. **Replace Telegram nodes**:
   - In each workflow, replace **Telegram** node with **Twilio** node
   - Set action to "Send Message"
   - To: `whatsapp:+41796745319` (owner's WhatsApp)
   - From: `whatsapp:+1234567890` (Twilio number)
   - Body: same message content

4. **Inbound WhatsApp**:
   - Configure Twilio webhook to point to n8n webhook endpoint
   - Parse incoming WhatsApp messages similar to email parsing

5. **Consent & Compliance**:
   - WhatsApp requires explicit opt-in
   - Add consent checkbox to intake form
   - Update `consent_messaging` logic to be WhatsApp-specific

**Estimated time**: 30-60 minutes

---

## Data Schema

See `data/sheets_schema.md` for complete Google Sheets structure.

**Quick reference**:

**Leads sheet columns**:
- `lead_id`, `source`, `created_at`, `status`, `owner`
- `full_name`, `phone`, `email`, `address`, `city`, `postcode`
- `problem_category`, `problem_type`, `description`, `urgency_level`, `urgency_score`
- `preferred_time_window`, `consent_messaging`, `attachments`
- `classification`, `next_action`, `followup_scheduled`, `completed_at`

---

## AI Agent Prompts

All system prompts are in the `prompts/` folder:

- `qualification_agent.md` - Lead extraction & follow-up generation
- `dispatch_agent.md` - Classification & urgency scoring
- `quote_agent.md` - Quote request handling & pre-quote summary
- `review_agent.md` - Post-completion satisfaction survey

**Key guardrails**:
- Never invent prices
- Never promise availability
- Ask clarifying questions when uncertain
- Swiss professional tone (French), short sentences, polite
- Minimize personal data collection

---

## Error Handling & Observability

1. **Error Workflow**: `ICS_Error_Handler_Alerts.json`
   - Catches all workflow errors
   - Logs to `Logs` sheet
   - Sends admin alert via Telegram + Email

2. **Retries**:
   - OpenAI API calls: 3 retries with exponential backoff
   - Email send: 2 retries
   - Sheets write: 2 retries

3. **Idempotence**:
   - `lead_id` generated from hash of (source + email/messageId + timestamp bucket)
   - Before inserting, check if `lead_id` exists in Sheets
   - If exists → update instead of insert

4. **Logging**:
   - All actions logged to `Logs` sheet with timestamp, workflow name, status

---

## Production Checklist

See `docs/production_checklist.md` for full checklist.

**Critical items**:
- ✅ Secrets in environment variables (not hardcoded)
- ✅ Rate limiting on webhook (n8n built-in or nginx)
- ✅ OpenAI API quotas monitored
- ✅ Google Sheets backup (automated export)
- ✅ Error alerts configured (Telegram + email)
- ✅ GDPR/LPD compliance (consent, data retention policy)
- ✅ Idempotence validation (test duplicate submissions)
- ✅ Load testing (100 concurrent leads)

---

## Testing

Use the 3 test payloads in `test/test_payloads.json`:

1. **Emergency Leak** (high urgency)
2. **Bathroom Renovation Quote** (medium urgency)
3. **Boiler Maintenance** (low urgency)

Send via:
```bash
curl -X POST https://your-n8n.com/webhook/ics-lead \
  -H "Content-Type: application/json" \
  -d @test/test_payloads.json
```

Or use Postman/Insomnia.

---

## Scaling Considerations

**Current capacity** (Google Sheets):
- Up to 1,000 leads/month: ✅ No issues
- 1,000-5,000 leads/month: ⚠️ Consider Airtable or PostgreSQL
- 5,000+ leads/month: ❌ Migrate to PostgreSQL + Redis

**Migration path**:
1. Export Sheets to CSV
2. Replace Google Sheets nodes with PostgreSQL nodes in n8n
3. Update schema (same fields, SQL tables)
4. Add Redis for caching and queuing

---

## Support & Maintenance

**Common issues**:

1. **Webhook not triggering**:
   - Check workflow is activated
   - Check firewall/CORS settings
   - Verify URL is correct

2. **OpenAI errors**:
   - Check API key is valid
   - Check quota/billing
   - Review rate limits (3 req/min for free tier)

3. **Email not sending**:
   - Check SMTP credentials
   - Use app-specific password (Gmail)
   - Check spam folder

4. **Sheets not updating**:
   - Check credentials
   - Verify sheet ID is correct
   - Check sheet name (tab name) matches node config

**Logs**: Check `Logs` sheet in Google Sheets for all activity and errors.

---

## License & Usage

This system is designed for **ICS Chauffage & Sanitaire** and similar Swiss SMB field-service businesses.

**Demo usage**: Free to use for evaluation and demonstration.

**Production usage**: Requires licensing of n8n (self-hosted is free for personal use, see n8n.io for commercial terms).

---

## Contact

For demo or implementation questions:
- **ICS Owner**: Mike Douvé - douvemike@gmail.com / +41 79 674 53 19
- **System**: Built for demo on 2026-01-09

---

**Built with**: n8n, OpenAI GPT-4, Google Sheets, Telegram API, Swiss privacy principles (LPD)
