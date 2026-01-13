# Guide d'Integration n8n - Generation PDF Devis

Guide complet pour integrer la generation de PDF de devis dans vos workflows n8n existants.

## Vue d'ensemble

Ce guide vous montre comment integrer APITemplate.io dans vos workflows n8n pour generer automatiquement des PDF de devis professionnels.

## Prerequis

1. **Compte APITemplate.io**
   - Creer un compte sur [APITemplate.io](https://apitemplate.io)
   - Obtenir votre API Key (Dashboard > API Keys)

2. **Template configure**
   - Uploader `quote_template.html` ou `quote_template_minimal.html`
   - Noter le Template ID genere

3. **Instance n8n**
   - Version 0.200.0 ou superieure
   - Acces a l'editeur de workflows

## Etape 1: Configuration des credentials

### Creer les credentials APITemplate.io

1. Dans n8n, aller dans **Settings** > **Credentials**
2. Cliquer sur **New Credential**
3. Chercher et selectionner **HTTP Header Auth**
4. Configurer:
   - **Name:** APITemplate.io API Key
   - **Header Name:** X-API-KEY
   - **Value:** Votre API Key APITemplate.io
5. Sauvegarder

## Etape 2: Importer le workflow exemple

### Option A: Import depuis fichier JSON

1. Copier le contenu de `n8n_integration_example.json`
2. Dans n8n, aller dans **Workflows**
3. Cliquer sur **Import from File** (ou Ctrl+O)
4. Coller le JSON et importer

### Option B: Creation manuelle

Suivre les etapes ci-dessous pour creer le workflow manuellement.

## Etape 3: Structure du workflow

Le workflow complet contient ces nodes:

```
Webhook
  ↓
Prepare Quote Data (Function)
  ↓
Generate PDF - APITemplate (HTTP Request)
  ↓
Format Response (Function)
  ↓
Respond to Webhook
```

### Node 1: Webhook

**Type:** Webhook
**Config:**
- HTTP Method: POST
- Path: `generate-quote-pdf`
- Response Mode: Using 'Respond to Webhook' node

### Node 2: Prepare Quote Data

**Type:** Function
**Description:** Calcule les totaux et formate les donnees

```javascript
// Prepare quote data for APITemplate.io
const input = items[0].json;

// Calculate item totals
const itemsWithTotals = input.items.map(item => {
  const total = parseFloat(item.quantity) * parseFloat(item.unit_price);
  return {
    ...item,
    total_price: total.toFixed(2)
  };
});

// Calculate totals
const subtotalHT = itemsWithTotals.reduce((sum, item) => {
  return sum + parseFloat(item.total_price);
}, 0);

const tvaRate = 7.7;
const tvaAmount = subtotalHT * (tvaRate / 100);
const totalTTC = subtotalHT + tvaAmount;

// Format date
const now = new Date();
const day = String(now.getDate()).padStart(2, '0');
const month = String(now.getMonth() + 1).padStart(2, '0');
const year = now.getFullYear();
const dateFormatted = `${day}.${month}.${year}`;

// Generate quote number
const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
const quoteNumber = `DEVIS-${year}${month}${day}-${random}`;

// Prepare final data
return [{
  json: {
    quote_number: input.quote_number || quoteNumber,
    quote_date: input.quote_date || dateFormatted,
    validity_days: input.validity_days || '30',

    client_name: input.client_name,
    client_company: input.client_company || '',
    client_address: input.client_address,
    client_postal_code: input.client_postal_code,
    client_city: input.client_city,
    client_phone: input.client_phone || '',
    client_email: input.client_email || '',

    items: itemsWithTotals,

    subtotal_ht: subtotalHT.toFixed(2),
    tva_rate: tvaRate.toFixed(1),
    tva_amount: tvaAmount.toFixed(2),
    total_ttc: totalTTC.toFixed(2),

    execution_delay: input.execution_delay || '2 a 3 semaines apres acceptation du devis',
    notes: input.notes || ''
  }
}];
```

### Node 3: Generate PDF - APITemplate

**Type:** HTTP Request
**Config:**
- **URL:** `https://api.apitemplate.io/v2/create-pdf`
- **Method:** POST
- **Authentication:** HTTP Header Auth (selectionner les credentials creees)
- **Body Parameters (JSON):**

```json
{
  "template_id": "YOUR_TEMPLATE_ID_HERE",
  "data": {{ $json }}
}
```

**IMPORTANT:** Remplacer `YOUR_TEMPLATE_ID_HERE` par votre Template ID reel.

### Node 4: Format Response

**Type:** Function
**Description:** Extrait les infos du PDF genere

```javascript
// Extract PDF info from APITemplate response
const response = items[0].json;

return [{
  json: {
    success: true,
    pdf_url: response.download_url,
    pdf_expires_at: response.download_url_expires_at,
    transaction_ref: response.transaction_ref,
    status: response.status,
    message: 'PDF generated successfully'
  }
}];
```

### Node 5: Respond to Webhook

**Type:** Respond to Webhook
**Config:**
- Response With: JSON
- Response Body: `{{ $json }}`

## Etape 4: Integration dans workflow existant

### Integration avec ICS_Quote_Assistant_Followups

Pour integrer la generation PDF dans le workflow existant:

1. **Apres generation du devis texte:**
   - Ajouter un node "Should Generate PDF?" (IF)
   - Condition: Verifier si PDF requis

2. **Preparer les donnees:**
   - Extraire les infos client depuis Google Sheets
   - Extraire les articles du devis
   - Formatter selon la structure attendue

3. **Appeler la generation PDF:**
   - Utiliser le node HTTP Request configure ci-dessus
   - Passer les donnees formatees

4. **Stocker l'URL du PDF:**
   - Ajouter une colonne "pdf_url" dans Google Sheets
   - Mettre a jour le lead avec l'URL du PDF genere

5. **Envoyer au client (optionnel):**
   - Telecharger le PDF via l'URL
   - L'attacher a un email
   - Envoyer via SMTP

### Exemple de connexion

```
[Existing Quote Generation]
        ↓
  [Should Generate PDF?] (IF)
        ↓ (true)
  [Extract Client Info] (Function)
        ↓
  [Extract Quote Items] (Function)
        ↓
  [Format for APITemplate] (Function)
        ↓
  [Generate PDF] (HTTP Request)
        ↓
  [Store PDF URL in Sheets] (Google Sheets)
        ↓
  [Send PDF to Client] (Email)
```

## Etape 5: Test du workflow

### Test manuel

1. Activer le workflow
2. Obtenir l'URL du webhook
3. Envoyer une requete POST avec curl:

```bash
curl -X POST https://your-n8n-instance.com/webhook/generate-quote-pdf \
  -H "Content-Type: application/json" \
  -d @quote_test_data.json
```

### Reponse attendue

```json
{
  "success": true,
  "pdf_url": "https://apitemplate.io/download/xxx",
  "pdf_expires_at": "2026-01-14T12:00:00Z",
  "transaction_ref": "txn_xxx",
  "status": "success",
  "message": "PDF generated successfully"
}
```

## Etape 6: Gestion des erreurs

### Ajouter un gestionnaire d'erreurs

1. Connecter le node HTTP Request a un node d'erreur
2. Creer un node Function "Handle Error"
3. Logger l'erreur et retourner une reponse appropriee

```javascript
// Handle Error node
const error = items[0].json.error || items[0].json;

return [{
  json: {
    success: false,
    error: error.message || 'An error occurred',
    details: error
  }
}];
```

### Types d'erreurs communes

| Erreur | Cause | Solution |
|--------|-------|----------|
| 401 Unauthorized | API Key invalide | Verifier les credentials |
| 404 Not Found | Template ID invalide | Verifier le Template ID |
| 400 Bad Request | Donnees JSON invalides | Valider la structure JSON |
| 500 Server Error | Probleme APITemplate | Reessayer ou contacter le support |

## Etape 7: Optimisations

### Cache des templates

Pour eviter de regenerer le meme PDF:
1. Stocker les PDF generes dans Google Drive
2. Verifier si un PDF existe deja avant d'en generer un nouveau

### Webhook securise

Ajouter une authentification:
1. Utiliser un token secret dans les headers
2. Valider le token dans un node Function

```javascript
const authToken = $('Webhook').item.json.headers['x-auth-token'];
const expectedToken = 'your-secret-token';

if (authToken !== expectedToken) {
  throw new Error('Unauthorized');
}

return items;
```

### Notifications

Envoyer des notifications:
1. Telegram: Notifier Mike quand un PDF est genere
2. Email: Envoyer une copie a douvemike@gmail.com

## Variables d'environnement

Ajouter ces variables dans les Settings n8n:

```bash
APITEMPLATE_API_KEY=your-api-key
APITEMPLATE_TEMPLATE_ID=your-template-id
```

Utiliser dans le workflow:
```javascript
const apiKey = $env.APITEMPLATE_API_KEY;
const templateId = $env.APITEMPLATE_TEMPLATE_ID;
```

## Monitoring

### Logs a surveiller

- Nombre de PDF generes par jour
- Temps de generation moyen
- Taux d'erreurs
- Couts APITemplate.io

### Dashboard n8n

Creer un dashboard pour:
- Visualiser les executions
- Identifier les erreurs
- Optimiser les performances

## Support et documentation

### Ressources

- **APITemplate.io Docs:** https://apitemplate.io/docs
- **n8n Docs:** https://docs.n8n.io
- **Support ICS:** douvemike@gmail.com

### Troubleshooting

**Probleme:** Le PDF ne se genere pas
- Verifier les credentials
- Tester le template sur APITemplate.io
- Verifier la structure JSON

**Probleme:** Les donnees ne s'affichent pas correctement
- Verifier le mapping des variables
- Tester avec quote_test_data.json
- Utiliser quote_template_minimal.html

**Probleme:** Erreur 500 d'APITemplate
- Verifier le format HTML du template
- Verifier qu'il n'y a pas de JS dans le template
- Contacter le support APITemplate

---

**Version:** 1.0
**Date:** 13.01.2026
**Auteur:** ICS Chauffage & Sanitaire
