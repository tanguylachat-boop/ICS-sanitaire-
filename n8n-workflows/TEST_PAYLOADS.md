# Quick Test Payloads for AGENT_MISSING_INFO

## Setup Required Google Sheets Data

### Lead 1: Complete (for NO_MISSING_FIELDS test)
Add this row to **Leads** tab in `ICS_Leads_DB`:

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
status: NEW
consent_messaging: true
urgency_score: 5
```

### Lead 2: Missing City/Address (for SENT test)
Add this row to **Leads** tab in `ICS_Leads_DB`:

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
status: NEW
consent_messaging: true
urgency_score: 6
```

---

## Test 1: Complete Lead → NO_MISSING_FIELDS

**Request Body:**
```json
{
  "lead_id": "lead_001",
  "triggered_by": "dashboard",
  "mode": "manual",
  "channel_preference": "auto"
}
```

**Expected Response:**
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

**What happens:**
- ✅ No email sent
- ✅ No Telegram notification
- ✅ Log entry created with status `NO_MISSING_FIELDS`
- ✅ Lead status unchanged

---

## Test 2: Missing City/Address → SENT

**Request Body:**
```json
{
  "lead_id": "lead_002",
  "triggered_by": "dashboard",
  "mode": "manual",
  "channel_preference": "email",
  "notes": "Test missing city/address"
}
```

**Expected Response:**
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

**What happens:**
- ✅ Email sent to `marie@example.ch`
- ✅ Email subject: `Informations complémentaires nécessaires - Réf: lead_002`
- ✅ Email body in French listing missing: Ville, Adresse, Code postal
- ✅ Lead updated:
  - `status` → `NEED_INFO`
  - `missing_fields` → `city,address,postcode`
  - `next_action` → `Attente infos client`
  - `last_contact` → current timestamp
- ✅ Followup created with `reminder_type=MISSING_INFO`
- ✅ Log entry created with status `SENT`

---

## cURL Examples

### Test 1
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

### Test 2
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

---

## Expected Email (Test 2)

**To:** marie@example.ch
**Subject:** Informations complémentaires nécessaires - Réf: lead_002

**Body:**
```
Bonjour Marie Martin,

Nous avons bien reçu votre demande (réf: lead_002).

Afin de pouvoir vous établir un devis précis et vous proposer une intervention adaptée, nous aurions besoin de quelques informations complémentaires :

• Ville
• Adresse
• Code postal

Pourriez-vous nous transmettre ces éléments dès que possible ?
Vous pouvez répondre directement à ce message ou nous contacter par téléphone.

Merci de votre collaboration.

Cordialement,
L'équipe ICS
```
