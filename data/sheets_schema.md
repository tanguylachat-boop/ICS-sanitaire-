# Google Sheets Data Schema

## Sheet Name: ICS_Leads_DB

Create a new Google Sheet with this exact name: **ICS_Leads_DB**

This sheet must contain **3 tabs (sheets)**:
1. **Leads** - Main lead tracking
2. **Logs** - Activity and error logs
3. **Followups** - Scheduled follow-up reminders

---

## Tab 1: Leads

### Column Structure (in exact order)

| Column Letter | Column Name | Data Type | Description | Example Values |
|--------------|-------------|-----------|-------------|----------------|
| A | lead_id | String | Unique identifier (MD5 hash) | a1b2c3d4e5f6 |
| B | source | String | Lead origin | webhook, email, telegram |
| C | created_at | DateTime | ISO 8601 timestamp | 2026-01-09T10:30:00Z |
| D | status | String | Current lead status | NEW, NEED_INFO, DISPATCHED, QUOTE, IN_PROGRESS, COMPLETED, CLOSED, ERROR |
| E | owner | String | Assigned technician/owner | Mike, Jean, (empty) |
| F | full_name | String | Client full name | Jean Dupont |
| G | phone | String | Phone number (Swiss format) | +41 79 123 45 67 |
| H | email | String | Email address | jean.dupont@example.ch |
| I | address | String | Street address | Rue de la Gare 15 |
| J | city | String | City/Town | Corgémont, Tramelan, Courtelary |
| K | postcode | String | Postal code (NPA) | 2606, 2720, 2608 |
| L | problem_category | String | Main category | chauffage, sanitaire |
| M | problem_type | String | Specific problem type | fuite, installation, rénovation, panne |
| N | description | Text | Full problem description | Fuite d'eau dans la salle de bain... |
| O | urgency_level | String | Urgency classification | HAUTE, MOYENNE, BASSE |
| P | urgency_score | Number | Computed urgency (1-10) | 9 |
| Q | preferred_time_window | String | Client availability | Lundi matin, Dans la semaine, Urgent |
| R | consent_messaging | Boolean | Messaging consent | TRUE, FALSE |
| S | attachments | Text | Links or JSON of attachments | https://..., {"file1": "..."} |
| T | classification | String | Agent classification | URGENCE, DEVIS, SAV_ENTRETIEN |
| U | next_action | String | Recommended next step | APPELER CLIENT, Demander photos, etc. |
| V | followup_scheduled | DateTime | Next scheduled followup | 2026-01-10T09:00:00Z |
| W | completed_at | DateTime | Completion timestamp | 2026-01-09T16:30:00Z |
| X | satisfaction_sent | Boolean | Satisfaction survey sent | TRUE, FALSE |
| Y | satisfaction_sent_at | DateTime | When satisfaction sent | 2026-01-11T09:00:00Z |
| Z | notes | Text | Internal notes | Client préfère SMS, ... |

### Header Row (Row 1)

```
lead_id | source | created_at | status | owner | full_name | phone | email | address | city | postcode | problem_category | problem_type | description | urgency_level | urgency_score | preferred_time_window | consent_messaging | attachments | classification | next_action | followup_scheduled | completed_at | satisfaction_sent | satisfaction_sent_at | notes
```

### Status Values (Enum)

- **NEW**: Just received, not yet processed
- **NEED_INFO**: Waiting for client to provide missing information
- **DISPATCHED**: Notification sent to owner, awaiting action
- **QUOTE**: In quote preparation phase
- **IN_PROGRESS**: Owner actively working on it
- **COMPLETED**: Work finished, awaiting satisfaction survey
- **CLOSED**: Fully closed (with or without satisfaction)
- **ERROR**: System error occurred

### Sample Data Row

```
a1b2c3d4e5f6 | website | 2026-01-09T10:30:00Z | DISPATCHED | Mike | Jean Dupont | +41 79 123 45 67 | jean.dupont@example.ch | Rue de la Gare 15 | Corgémont | 2606 | sanitaire | fuite | Fuite d'eau importante dans la salle de bain depuis ce matin | HAUTE | 9 | Immédiatement | TRUE | | URGENCE | 🚨 APPELER CLIENT IMMÉDIATEMENT | | | FALSE | | Eau coupée temporairement
```

---

## Tab 2: Logs

### Column Structure

| Column Letter | Column Name | Data Type | Description | Example Values |
|--------------|-------------|-----------|-------------|----------------|
| A | timestamp | DateTime | ISO 8601 timestamp | 2026-01-09T10:30:15Z |
| B | workflow | String | Workflow name | ICS_Lead_Intake_Qualification |
| C | lead_id | String | Associated lead ID | a1b2c3d4e5f6 |
| D | action | String | Action type | lead_received, dispatched, error, quote_sent |
| E | status | String | Action result | success, failure, warning |
| F | details | Text | Full details (JSON or text) | {"error": "..."} or Success message |

### Header Row (Row 1)

```
timestamp | workflow | lead_id | action | status | details
```

### Action Values (Common)

- **lead_received**: New lead ingested
- **dispatched**: Notification sent to owner
- **quote_sent**: Quote request sent to client
- **reminder_sent**: Follow-up reminder sent
- **satisfaction_sent**: Satisfaction survey sent
- **error**: Error occurred
- **status_updated**: Lead status changed

### Status Values

- **success**: Action completed successfully
- **failure**: Action failed
- **warning**: Action completed with warnings

### Sample Data Row

```
2026-01-09T10:30:15Z | ICS_Lead_Intake_Qualification | a1b2c3d4e5f6 | lead_received | success | Lead received from website webhook and saved to Sheets
```

---

## Tab 3: Followups

### Column Structure

| Column Letter | Column Name | Data Type | Description | Example Values |
|--------------|-------------|-----------|-------------|----------------|
| A | lead_id | String | Associated lead ID | a1b2c3d4e5f6 |
| B | scheduled_at | DateTime | When to send reminder | 2026-01-10T09:00:00Z |
| C | reminder_type | String | Type of reminder | T+1_quote, T+3_quote, custom |
| D | status | String | Reminder status | pending, sent, cancelled |
| E | message | Text | Reminder message preview | Premier rappel devis pour Jean Dupont |
| F | sent_at | DateTime | When actually sent | 2026-01-10T09:05:12Z |

### Header Row (Row 1)

```
lead_id | scheduled_at | reminder_type | status | message | sent_at
```

### Reminder Type Values

- **T+1_quote**: First quote follow-up (T+1 day)
- **T+3_quote**: Second quote follow-up (T+3 days)
- **custom**: Manually scheduled reminder

### Status Values

- **pending**: Not yet sent
- **sent**: Successfully sent
- **cancelled**: Cancelled (lead completed or closed)

### Sample Data Row

```
a1b2c3d4e5f6 | 2026-01-10T09:00:00Z | T+1_quote | pending | Premier rappel devis pour Jean Dupont |
```

---

## Google Sheets Setup Instructions

### Step 1: Create the Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Rename it: **ICS_Leads_DB**
4. Note the Sheet ID from URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

### Step 2: Create Tabs

1. Rename "Sheet1" to **Leads**
2. Click "+" to add new sheet, name it **Logs**
3. Click "+" to add new sheet, name it **Followups**

### Step 3: Add Headers

**In Leads tab (Row 1)**:
Copy-paste this entire row:
```
lead_id	source	created_at	status	owner	full_name	phone	email	address	city	postcode	problem_category	problem_type	description	urgency_level	urgency_score	preferred_time_window	consent_messaging	attachments	classification	next_action	followup_scheduled	completed_at	satisfaction_sent	satisfaction_sent_at	notes
```

**In Logs tab (Row 1)**:
```
timestamp	workflow	lead_id	action	status	details
```

**In Followups tab (Row 1)**:
```
lead_id	scheduled_at	reminder_type	status	message	sent_at
```

### Step 4: Format Columns

**Leads tab**:
- Column C (created_at): Format → Number → Date time
- Column P (urgency_score): Format → Number → Number
- Column R (consent_messaging): Format → Number → Checkbox
- Column V (followup_scheduled): Format → Number → Date time
- Column W (completed_at): Format → Number → Date time
- Column X (satisfaction_sent): Format → Number → Checkbox
- Column Y (satisfaction_sent_at): Format → Number → Date time

**Logs tab**:
- Column A (timestamp): Format → Number → Date time

**Followups tab**:
- Column B (scheduled_at): Format → Number → Date time
- Column F (sent_at): Format → Number → Date time

### Step 5: Conditional Formatting (Optional but Recommended)

**Leads tab - Color-code by urgency_score**:
1. Select column P (urgency_score)
2. Format → Conditional formatting
3. Add rules:
   - Score 8-10: Red background
   - Score 5-7: Orange background
   - Score 3-4: Yellow background
   - Score 1-2: Green background

**Leads tab - Color-code by status**:
1. Select column D (status)
2. Format → Conditional formatting
3. Add rules:
   - Status = ERROR: Red text, bold
   - Status = COMPLETED: Green text
   - Status = NEED_INFO: Orange text

### Step 6: Share with Service Account

**If using Service Account**:
1. Click "Share" button
2. Add your service account email (looks like: `xxx@xxx.iam.gserviceaccount.com`)
3. Grant "Editor" permissions

**If using OAuth2**:
1. Ensure the Google account used in n8n has edit access to this sheet

### Step 7: Protect Headers (Optional)

1. Select Row 1 in each tab
2. Data → Protected sheets and ranges
3. Set permissions to "Only you" to prevent accidental deletion of headers

---

## Data Validation Rules

### Status Column (Leads tab, Column D)

Add dropdown validation:
1. Select column D (starting from D2)
2. Data → Data validation
3. Criteria: List of items
4. Values: `NEW,NEED_INFO,DISPATCHED,QUOTE,IN_PROGRESS,COMPLETED,CLOSED,ERROR`

### Urgency Level Column (Leads tab, Column O)

Add dropdown validation:
1. Select column O (starting from O2)
2. Data → Data validation
3. Criteria: List of items
4. Values: `HAUTE,MOYENNE,BASSE`

### Classification Column (Leads tab, Column T)

Add dropdown validation:
1. Select column T (starting from T2)
2. Data → Data validation
3. Criteria: List of items
4. Values: `URGENCE,DEVIS,SAV_ENTRETIEN`

---

## Querying & Filtering Tips

### Find all urgent leads
```
Filter: status = NEW or DISPATCHED
AND urgency_score >= 8
Sort by: urgency_score DESC, created_at ASC
```

### Find leads needing follow-up
```
Filter: status = QUOTE
AND followup_scheduled <= TODAY()
Sort by: followup_scheduled ASC
```

### Find completed leads without satisfaction survey
```
Filter: status = COMPLETED
AND satisfaction_sent = FALSE
AND completed_at >= TODAY() - 7 days
```

### Error logs (last 24h)
```
Logs tab
Filter: status = failure
AND timestamp >= NOW() - 1 day
```

---

## Backup & Export

### Recommended Backup Strategy

1. **Daily automated backup**:
   - Use Google Sheets API or n8n workflow
   - Export to CSV or JSON
   - Store in Google Drive folder or cloud storage

2. **Weekly manual export**:
   - File → Download → CSV (each tab separately)
   - Archive with date: `ICS_Leads_backup_2026-01-09.csv`

3. **Version history**:
   - Google Sheets automatically keeps version history
   - File → Version history → See version history

### Export Script (Optional)

Create a scheduled n8n workflow that:
1. Reads all data from Leads tab weekly
2. Exports to CSV
3. Uploads to Google Drive or emails to owner

---

## Performance Considerations

### Current Capacity
- **Up to 1,000 leads**: No performance issues
- **1,000-5,000 leads**: Slight slowdown in queries, but manageable
- **5,000-10,000 leads**: Consider archiving old completed leads to separate sheet
- **10,000+ leads**: Migrate to Airtable or PostgreSQL

### Optimization Tips
1. **Archive old leads**: Move leads older than 6 months with status CLOSED to "Archive" tab
2. **Index by lead_id**: Keep lead_id in column A for fast lookups
3. **Limit data retrieval**: In n8n, always use filters instead of "read all rows"
4. **Use cache**: Store frequently accessed data (e.g., pending followups) in n8n static data

---

## Troubleshooting

### Common Issues

**1. "Cannot find sheet"**
- Verify sheet name is exactly `ICS_Leads_DB` (case-sensitive)
- Check n8n credentials have access to the sheet
- Verify Sheet ID in n8n workflow nodes

**2. "Column not found"**
- Check column names match exactly (case-sensitive, no extra spaces)
- Verify headers are in Row 1
- Check spelling: `lead_id`, not `leadId` or `lead-id`

**3. "Invalid date format"**
- Ensure dates are ISO 8601: `2026-01-09T10:30:00Z`
- In n8n, use `{{ $now.toISO() }}` for current timestamp
- Format column as "Date time" in Google Sheets

**4. "Duplicate lead_id"**
- Check idempotence logic in intake workflow
- Verify lead_id generation includes timestamp bucket
- Use "Update" instead of "Append" if lead exists

**5. Slow performance**
- Reduce number of rows (archive old data)
- Optimize n8n queries (use filters, not "read all")
- Consider Airtable if >5,000 leads

---

## Migration to Airtable (Future)

If you outgrow Google Sheets, here's the migration path:

### Airtable Advantages
- Better performance at scale (100k+ records)
- API rate limits more generous
- Built-in views, filters, automations
- Better data relationships

### Migration Steps
1. Export Leads, Logs, Followups to CSV
2. Create Airtable base with 3 tables
3. Import CSVs into respective tables
4. Replace Google Sheets nodes in n8n with Airtable nodes
5. Update credentials and table IDs
6. Test thoroughly before switching production

### Schema Mapping
- Google Sheets tab → Airtable table
- Column → Field
- Row → Record
- All data types map 1:1

---

## Data Retention & Privacy (LPD/RGPD)

### Recommended Retention Policy

**Active Leads** (status != CLOSED):
- Keep indefinitely until closed

**Completed Leads** (status = COMPLETED/CLOSED):
- Keep 2 years for legal/tax purposes
- After 2 years: anonymize or delete

**Logs**:
- Keep 1 year for troubleshooting
- Archive or delete after 1 year

**Followups**:
- Delete after sent or cancelled
- Or archive after 6 months

### Anonymization Script (Manual)

For leads older than 2 years:
1. Replace `full_name` with "ANONYMIZED"
2. Replace `phone` with ""
3. Replace `email` with "anonymized@example.com"
4. Replace `address` with ""
5. Keep: lead_id, classification, description (problem type only), dates

### GDPR/LPD Compliance
- ✅ Data minimization: only collect necessary fields
- ✅ Consent: consent_messaging field tracks permission
- ✅ Right to erasure: owner can manually delete lead row
- ✅ Data portability: easy CSV export
- ⚠️ Add privacy policy link in all client communications

---

## Support & Maintenance

**For questions or issues**:
- Check n8n execution logs
- Review Logs tab in Google Sheets
- Verify credentials and permissions
- Contact: douvemike@gmail.com

**Regular maintenance tasks**:
- Weekly: Review error logs
- Monthly: Archive old completed leads
- Quarterly: Export backup
- Yearly: Review retention and delete old data
