# Production Readiness Checklist

**System**: ICS Chauffage & Sanitaire - n8n AI Agent Automation
**Version**: 1.0
**Date**: 2026-01-09

---

## 🔒 Security & Credentials

### API Keys & Secrets

- [ ] **OpenAI API Key**
  - [ ] Stored in n8n credentials (not hardcoded)
  - [ ] API key has usage limits set
  - [ ] Billing alerts configured in OpenAI dashboard
  - [ ] Rotate key every 90 days (calendar reminder set)

- [ ] **Google Sheets Credentials**
  - [ ] OAuth2 or Service Account configured
  - [ ] Credentials stored securely in n8n
  - [ ] Service Account has minimum required permissions (Editor on specific sheet)
  - [ ] Backup service account created (in case primary fails)

- [ ] **Telegram Bot Token**
  - [ ] Token stored in n8n credentials
  - [ ] Bot username documented
  - [ ] Bot privacy settings reviewed (only ICS owner can message)
  - [ ] Backup: Email notifications as fallback

- [ ] **SMTP Credentials**
  - [ ] App-specific password (not main email password)
  - [ ] Credentials stored in n8n
  - [ ] From email verified (SPF/DKIM configured if custom domain)
  - [ ] Daily sending limit noted (Gmail: 500/day, check with provider)

- [ ] **IMAP Credentials**
  - [ ] Same as SMTP or separate read-only account
  - [ ] Enable IMAP in email provider settings
  - [ ] Test connection with n8n

### Environment Variables

- [ ] All sensitive data in environment variables (not in workflows)
- [ ] `.env` file NOT committed to version control (in `.gitignore`)
- [ ] Environment variables documented in README
- [ ] Backup copy of `.env` stored securely (password manager)

### Access Control

- [ ] n8n instance password-protected (not publicly accessible without auth)
- [ ] Google Sheets shared only with service account (not "anyone with link")
- [ ] Telegram Bot only responds to owner's Chat ID
- [ ] Webhook endpoint does NOT expose sensitive data in URL

---

## 🛡️ Privacy & Compliance (LPD/GDPR)

### Data Minimization

- [ ] Only essential fields collected (name, contact, description)
- [ ] No sensitive data collected (health info, financial data, AVS number)
- [ ] Attachments limited to photos (no documents with personal info)
- [ ] Description field limited to 1000 characters (prevent data bloat)

### Consent Management

- [ ] `consent_messaging` field tracks client permission
- [ ] Telegram/WhatsApp messages only sent if `consent_messaging = true`
- [ ] Email (transactional) OK without explicit consent (legitimate interest)
- [ ] Consent checkbox present on web forms

### Data Retention

- [ ] **Policy documented**: Leads kept 2 years, then anonymized/deleted
- [ ] Manual process: Owner reviews and archives leads >2 years old quarterly
- [ ] Logs kept 1 year, then deleted
- [ ] Followups deleted after sent or cancelled

### Right to Erasure

- [ ] Process documented for client data deletion requests
- [ ] Owner can manually delete lead row in Sheets
- [ ] Logs referencing lead_id also deleted or anonymized
- [ ] Response time: within 30 days of request

### Privacy Policy

- [ ] Privacy policy link added to all client-facing emails
- [ ] Policy states: data collected, purpose, retention, contact for deletion
- [ ] Policy published on ICS website (if applicable)

---

## ⚙️ System Configuration

### n8n Workflows

- [ ] **All 4 workflows imported**:
  - [ ] ICS_Lead_Intake_Qualification
  - [ ] ICS_Dispatch_Notify
  - [ ] ICS_Quote_Assistant_Followups
  - [ ] ICS_Error_Handler_Alerts

- [ ] **All workflows activated** (green toggle)
- [ ] **Credentials assigned** to all nodes requiring them
- [ ] **Google Sheets ID updated** in all Sheets nodes (replace YOUR_GOOGLE_SHEET_ID)
- [ ] **Environment variables referenced** correctly ({{ $env.VAR_NAME }})
- [ ] **Workflow execution order** set to v1 (or latest)

### Google Sheets

- [ ] **Sheet created**: `ICS_Leads_DB`
- [ ] **3 tabs present**: Leads, Logs, Followups
- [ ] **Headers match schema** exactly (case-sensitive)
- [ ] **Column formatting applied**:
  - [ ] Date columns formatted as DateTime
  - [ ] Checkbox columns for boolean fields
  - [ ] Number column for urgency_score
- [ ] **Conditional formatting** applied for visual urgency indicators (optional but recommended)
- [ ] **Data validation** on status, classification, urgency_level columns
- [ ] **Sheet shared** with service account or OAuth user
- [ ] **Permissions**: Editor access required

### Webhook Configuration

- [ ] Webhook URL copied from ICS_Lead_Intake_Qualification workflow
- [ ] URL format: `https://your-n8n.com/webhook/ics-lead`
- [ ] Webhook tested with curl or Postman
- [ ] Response time < 5 seconds for typical payload
- [ ] Webhook path documented and shared with website developer

### AI Prompts

- [ ] **System prompts reviewed** and customized for ICS
- [ ] **Few-shot examples** in prompts accurate
- [ ] **Guardrails** in place (no prices, no promises)
- [ ] **Temperature** set to 0.3 for consistency
- [ ] **Max tokens** set appropriately (1000-1500)
- [ ] **Fallback logic** in parsing code if AI returns malformed JSON

---

## 🔧 Error Handling & Resilience

### Retry Logic

- [ ] **OpenAI calls**: 3 retries with exponential backoff (1s, 2s, 4s)
- [ ] **Email sending**: 2 retries
- [ ] **Sheets writes**: 2 retries
- [ ] **Telegram sends**: onError = continueErrorOutput (don't fail workflow)

### Error Workflow

- [ ] **ICS_Error_Handler_Alerts** workflow activated
- [ ] **Error Trigger** node configured to catch all workflow errors
- [ ] **Alerts sent** to owner via Telegram + Email
- [ ] **Errors logged** to Logs sheet for review
- [ ] **Critical errors** update lead status to ERROR

### Idempotence

- [ ] **lead_id** generated deterministically (hash of source + email + timestamp bucket)
- [ ] **Duplicate check** logic in intake workflow (commented or active)
- [ ] **Test**: Sending same payload twice should not create duplicate lead (or should update existing)
- [ ] **Timestamp bucket**: 60 seconds (allows re-sends within 1 min to be deduplicated)

### Fallback Paths

- [ ] If Telegram fails → Email still sent (both nodes have onError = continue)
- [ ] If OpenAI fails → Lead still saved to Sheets, error logged, owner alerted
- [ ] If Sheets write fails → Error logged, owner alerted immediately
- [ ] If email fails → Logged, owner can manually contact client

---

## 📊 Observability & Monitoring

### Logging

- [ ] **All actions logged** to Logs sheet:
  - [ ] lead_received
  - [ ] dispatched
  - [ ] quote_sent
  - [ ] reminder_sent
  - [ ] error
- [ ] **Log entries include**: timestamp, workflow, lead_id, action, status, details
- [ ] **Owner reviews Logs weekly** for anomalies

### Metrics to Track (Manual)

- [ ] **Leads received per day/week/month**
- [ ] **Classification distribution** (URGENCE vs DEVIS vs SAV)
- [ ] **Average urgency score**
- [ ] **Response time** (lead received → owner action)
- [ ] **Error rate** (count of failure logs)
- [ ] **OpenAI API usage** (cost per month)

### Alerts

- [ ] **Error alerts** go to Telegram + Email
- [ ] **Owner acknowledges** alerts within 1 hour (manual process)
- [ ] **Critical errors** (Sheets, OpenAI) trigger immediate investigation

### n8n Execution History

- [ ] **Owner checks** n8n executions daily for first week
- [ ] **Failed executions** reviewed immediately
- [ ] **Execution data retention** set to 7 days minimum (n8n setting)

---

## 🚀 Performance & Scalability

### Current Capacity

- [ ] **Google Sheets**: Max 1,000 leads/month comfortably
- [ ] **OpenAI API**: Default rate limits (check tier: 3 req/min free, 60 req/min paid)
- [ ] **Telegram API**: 30 messages/second (no issue for ICS)
- [ ] **SMTP**: Gmail 500/day, check provider limit

### Rate Limiting

- [ ] **Webhook**: No built-in rate limit (consider nginx if spam risk)
- [ ] **OpenAI**: Handled by retries, no burst protection needed for SMB
- [ ] **Sheets writes**: 60 req/min limit (n8n handles automatically)

### Load Testing

- [ ] **Test 10 concurrent leads**: All processed successfully?
- [ ] **Test 100 leads in 1 hour**: Sheets responsive, no errors?
- [ ] **Test duplicate leads**: Idempotence working?

### Scaling Plan

- [ ] **1,000-5,000 leads/month**: Migrate to Airtable
- [ ] **5,000+ leads/month**: Migrate to PostgreSQL + Redis
- [ ] **Migration guide** documented in README

---

## 💾 Backup & Disaster Recovery

### Google Sheets Backup

- [ ] **Manual weekly export** to CSV (3 files: Leads, Logs, Followups)
- [ ] **Automated backup** (optional): n8n workflow exports Sheets to Google Drive weekly
- [ ] **Backup storage**: Google Drive folder or Dropbox
- [ ] **Retention**: Keep backups 3 months

### n8n Workflows Backup

- [ ] **Workflows exported** to JSON files (already done in `/workflows`)
- [ ] **JSON files** committed to Git repository
- [ ] **Repository** hosted on GitHub or GitLab (private repo)
- [ ] **Backup location** documented

### Credentials Backup

- [ ] **All credentials** documented in secure password manager (1Password, Bitwarden)
- [ ] **Service account JSON** backed up securely
- [ ] **API keys** stored in password manager with expiry dates

### Recovery Plan

- [ ] **n8n failure**: Re-import workflows from JSON backups, reconfigure credentials
- [ ] **Sheets deleted**: Restore from CSV backup, update Sheet ID in workflows
- [ ] **Credentials compromised**: Rotate immediately, update in n8n, test workflows
- [ ] **Complete system loss**: Setup guide in README, 1-day recovery time

---

## 🧪 Testing & Validation

### Pre-Production Tests

- [ ] **Test 1 (Emergency)**: Lead received, classified URGENCE, score 9-10, Telegram + Email sent ✅
- [ ] **Test 2 (Quote)**: Lead received, classified DEVIS, score 3-4, quote workflow triggered, followups scheduled ✅
- [ ] **Test 3 (Incomplete)**: Lead with missing fields, follow-up questions generated and sent ✅
- [ ] **Test 4 (Duplicate)**: Same payload sent twice, no duplicate lead created ✅
- [ ] **Test 5 (Error handling)**: Simulate OpenAI failure, error logged and alerted ✅

### User Acceptance Testing (Owner)

- [ ] Owner can read and understand Telegram notifications
- [ ] Owner can update lead status in Google Sheets
- [ ] Owner knows how to respond to error alerts
- [ ] Owner tested end-to-end flow (send test lead, receive notification, update status)

### Ongoing Testing (Monthly)

- [ ] Send 1 test lead per month to validate system still working
- [ ] Check OpenAI API still responding (billing active)
- [ ] Verify Telegram bot still active
- [ ] Review error logs for patterns

---

## 📚 Documentation

### Provided Documentation

- [ ] **README.md**: Complete setup guide ✅
- [ ] **Workflow JSONs**: All 4 workflows ✅
- [ ] **Prompts**: AI agent system prompts + examples ✅
- [ ] **Data schema**: Google Sheets structure ✅
- [ ] **Test payloads**: 3 realistic test scenarios ✅
- [ ] **Demo script**: 5-minute demo walkthrough ✅
- [ ] **Production checklist**: This file ✅

### Owner Training

- [ ] **Setup walkthrough**: Owner can import workflows and configure credentials
- [ ] **Google Sheets usage**: Owner can filter, update statuses, read logs
- [ ] **Telegram/Email**: Owner understands notification format
- [ ] **Error handling**: Owner knows how to respond to alerts
- [ ] **Escalation**: Owner knows who to contact if system fails (you!)

### Ongoing Documentation

- [ ] **Changes log**: Document any customizations made to workflows/prompts
- [ ] **Incident log**: Track any production issues and resolutions
- [ ] **Contact info**: Your contact details for support

---

## 💰 Cost Management

### Monthly Cost Estimate

- [ ] **n8n self-hosted**: Free (or 20€/month if n8n Cloud)
- [ ] **OpenAI API**:
  - Estimate: 100 leads/month × $0.01 = **~$1-5/month**
  - GPT-4o: $2.50 per 1M input tokens, ~1000 tokens per lead
- [ ] **Google Sheets API**: Free
- [ ] **Telegram API**: Free
- [ ] **SMTP**: Free (Gmail) or $10-20/month (SendGrid, Mailgun)
- [ ] **Total**: **~30-50 CHF/month**

### Billing Alerts

- [ ] **OpenAI**: Set usage alert at $10/month
- [ ] **n8n Cloud** (if used): Monitor billing dashboard
- [ ] **SMTP provider** (if paid): Monitor usage

### Cost Optimization

- [ ] Use GPT-4o-mini for non-critical classifications (cheaper)
- [ ] Batch OpenAI calls if possible (though latency is important for ICS)
- [ ] Archive old Sheets data to reduce API calls

---

## 🔄 Maintenance Schedule

### Daily (Automated)

- [x] Followup reminders checked and sent (9am via scheduled workflow)
- [x] Error logs monitored (alerts sent automatically)

### Weekly (Manual - 15 min)

- [ ] Review Logs sheet for errors or anomalies
- [ ] Check n8n execution history for failed workflows
- [ ] Review OpenAI API usage (dashboard)
- [ ] Scan Leads sheet for stuck leads (status = NEW for >3 days)

### Monthly (Manual - 30 min)

- [ ] Export Google Sheets backup to CSV
- [ ] Send 1 test lead to validate system
- [ ] Review classification accuracy (sample 10 leads, check if classification makes sense)
- [ ] Update prompts if needed (new services, seasonal keywords)

### Quarterly (Manual - 1 hour)

- [ ] Archive completed leads older than 6 months to separate sheet
- [ ] Delete followups older than 6 months
- [ ] Review and delete logs older than 1 year
- [ ] Check for n8n workflow updates (n8n.io releases)
- [ ] Review and update this checklist

### Yearly (Manual - 2 hours)

- [ ] Rotate OpenAI API key
- [ ] Review Google Service Account permissions
- [ ] Anonymize/delete leads older than 2 years (LPD compliance)
- [ ] Full system audit (security, performance, costs)
- [ ] Update documentation with lessons learned

---

## 🚨 Incident Response Plan

### Severity Levels

**P0 - Critical** (System down, no leads processed):
- All leads failing to save to Sheets
- OpenAI API completely down (>1 hour)
- n8n instance crashed
- **Response time**: Immediate (< 15 min)
- **Action**: Switch to manual process (email forwarding), investigate, fix

**P1 - High** (Partial failure):
- Telegram notifications not sending (email still works)
- OpenAI slow (> 30s response time)
- Some leads failing
- **Response time**: < 1 hour
- **Action**: Monitor, investigate, fix within 4 hours

**P2 - Medium** (Degraded):
- Followup reminders not sending
- Classification accuracy degraded
- Logs not writing (but leads processed)
- **Response time**: < 4 hours
- **Action**: Fix within 24 hours

**P3 - Low** (Minor issue):
- Formatting issue in notifications
- Missing field in logs
- Non-critical error
- **Response time**: < 24 hours
- **Action**: Fix during next maintenance window

### Escalation

1. **Error alert received** → Owner checks Logs sheet and n8n executions
2. **Severity assessed** using levels above
3. **If P0/P1**: Contact developer immediately (you)
4. **If P2/P3**: Log issue, fix during business hours

### Common Issues & Fixes

**"Webhook not responding"**:
1. Check n8n instance running: `curl https://your-n8n.com/health`
2. Check workflow activated
3. Check firewall/network
4. Restart n8n if needed

**"OpenAI errors"**:
1. Check API key valid (test in OpenAI playground)
2. Check billing/quota in OpenAI dashboard
3. Check rate limits (wait and retry)
4. Fallback: Use pre-defined classification rules temporarily

**"Sheets not updating"**:
1. Check Google credentials in n8n
2. Check Sheet ID correct in workflows
3. Check Sheet permissions (service account has Editor access)
4. Check quota (60 writes/min limit)

**"No Telegram notifications"**:
1. Check bot token valid
2. Check chat ID correct (message @userinfobot)
3. Check Telegram node has onError = continueErrorOutput
4. Fallback: Email notifications should still work

---

## ✅ Final Pre-Production Sign-Off

**Date**: ___________
**Owner**: ___________ (Mike Douvé)
**Developer**: ___________ (Your name)

### Critical Items (Must be 100% before production)

- [ ] All 4 workflows imported, configured, and activated
- [ ] All credentials working (OpenAI, Google, Telegram, SMTP, IMAP)
- [ ] Google Sheets created with correct schema and permissions
- [ ] Test payloads sent and processed successfully (3/3 passed)
- [ ] Owner trained and comfortable using the system
- [ ] Error handling tested and alerts working
- [ ] Backup procedures in place
- [ ] Documentation complete and accessible

### Important Items (Should be done, but not blocking)

- [ ] Conditional formatting in Sheets (visual aids)
- [ ] Data validation rules in Sheets (dropdown lists)
- [ ] Weekly/monthly maintenance scheduled in calendar
- [ ] Privacy policy published (if applicable)
- [ ] Migration plan to Airtable documented

### Nice-to-Have Items (Can be done later)

- [ ] Automated weekly Sheets backup workflow
- [ ] Dashboard for metrics (leads/day, classification distribution)
- [ ] SMS integration (Twilio)
- [ ] WhatsApp integration (instead of Telegram)
- [ ] CRM integration (Pipedrive, HubSpot)

---

## 🎉 Production Go-Live

**Checklist complete?** → System is production-ready!

**Go-live steps**:
1. Announce to team: "ICS automation is live!"
2. Monitor closely for first 48 hours
3. Check Logs sheet multiple times per day
4. Respond to any error alerts immediately
5. Collect feedback from owner after 1 week
6. Adjust prompts/workflows based on feedback
7. Celebrate success! 🎉

---

## 📞 Support & Contacts

**System Developer**: [Your Name]
**Email**: [Your Email]
**Phone**: [Your Phone]

**ICS Owner**: Mike Douvé
**Email**: douvemike@gmail.com
**Phone**: +41 79 674 53 19

**OpenAI Support**: https://help.openai.com
**n8n Community**: https://community.n8n.io
**Google Sheets Support**: https://support.google.com/sheets

---

**System Status**: ⚪ Pre-Production | 🟢 Production | 🔴 Incident

**Last Updated**: 2026-01-09
**Next Review**: [3 months from now]

---

**Notes**:

_Use this space for production-specific notes, customizations, or issues encountered._

---

**This checklist ensures the ICS AI Agent system is secure, reliable, compliant, and ready for production use. Review and update quarterly.**
