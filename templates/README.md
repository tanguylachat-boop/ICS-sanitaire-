# Templates de Devis ICS Chauffage & Sanitaire

Templates HTML pour generation de PDF via **APITemplate.io**.

## Fichiers disponibles

### 1. `quote_template.html` - Template complet
Template professionnel avec design soigne, sections detaillees et mise en page optimisee.

**Caracteristiques:**
- Header avec informations entreprise
- Section client avec encadre
- Tableau des articles avec descriptions
- Totaux detailles (HT, TVA, TTC)
- Conditions de paiement et garanties
- Footer professionnel
- Design en bleu corporate (#2c5aa0)

### 2. `quote_template_minimal.html` - Template de secours
Version minimaliste ultra-simple, garantie de fonctionner sur APITemplate.io meme en cas de probleme.

**Caracteristiques:**
- Design basique noir et blanc
- Tableau simple sans fioriture
- Mise en page minimaliste
- 100% compatible APITemplate

### 3. `quote_test_data.json` - Donnees de test
Fichier JSON avec exemple complet de donnees pour tester les templates.

## Utilisation avec APITemplate.io

### Etape 1: Creer un template sur APITemplate.io

1. Connectez-vous a [APITemplate.io](https://apitemplate.io)
2. Allez dans **Templates** > **New Template**
3. Choisissez **HTML to PDF**
4. Collez le contenu de `quote_template.html` (ou `quote_template_minimal.html`)
5. Cliquez sur **Save Template**

### Etape 2: Tester le template

1. Dans l'editeur de template, cliquez sur **Test**
2. Collez le contenu de `quote_test_data.json` dans le champ de donnees
3. Cliquez sur **Generate PDF**
4. Verifiez le rendu du PDF

### Etape 3: Integrer via API

```bash
# Exemple avec curl
curl -X POST https://api.apitemplate.io/v2/create-pdf \
  -H "X-API-KEY: your-api-key" \
  -H "Content-Type: application/json" \
  -d @quote_test_data.json
```

```javascript
// Exemple avec Node.js
const response = await fetch('https://api.apitemplate.io/v2/create-pdf', {
  method: 'POST',
  headers: {
    'X-API-KEY': 'your-api-key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(quoteData)
});

const result = await response.json();
console.log('PDF URL:', result.download_url);
```

## Structure des donnees JSON

### Variables obligatoires

```json
{
  "quote_number": "DEVIS-2026-001",
  "quote_date": "13.01.2026",
  "validity_days": "30",
  "client_name": "Nom du client",
  "client_address": "Adresse",
  "client_postal_code": "2735",
  "client_city": "Ville",
  "items": [...],
  "subtotal_ht": "10000.00",
  "tva_rate": "7.7",
  "tva_amount": "770.00",
  "total_ttc": "10770.00",
  "execution_delay": "2 a 3 semaines"
}
```

### Variables optionnelles

```json
{
  "client_company": "Nom de l'entreprise",
  "client_phone": "+41 32 123 45 67",
  "client_email": "client@example.com",
  "notes": "Remarques particulieres..."
}
```

### Structure d'un article (items)

```json
{
  "name": "Nom de l'article",
  "description": "Description detaillee (optionnel)",
  "quantity": "1",
  "unit": "pc",
  "unit_price": "1000.00",
  "total_price": "1000.00"
}
```

**Unites courantes:**
- `pc` - Piece
- `m2` - Metre carre
- `ml` - Metre lineaire
- `forfait` - Forfait
- `h` - Heure
- `jour` - Jour

## Calculs automatiques

Les totaux doivent etre calcules avant d'envoyer les donnees a APITemplate.io:

```javascript
// Exemple de calcul des totaux
function calculateTotals(items, tvaRate = 7.7) {
  const subtotalHT = items.reduce((sum, item) => {
    return sum + parseFloat(item.total_price);
  }, 0);

  const tvaAmount = subtotalHT * (tvaRate / 100);
  const totalTTC = subtotalHT + tvaAmount;

  return {
    subtotal_ht: subtotalHT.toFixed(2),
    tva_rate: tvaRate.toString(),
    tva_amount: tvaAmount.toFixed(2),
    total_ttc: totalTTC.toFixed(2)
  };
}
```

## Integration avec n8n

Pour integrer la generation de PDF dans le workflow n8n existant:

1. Ajouter un node **HTTP Request** apres la generation du devis
2. Configurer l'appel a APITemplate.io
3. Stocker l'URL du PDF genere dans Google Sheets
4. Optionnellement, envoyer le PDF par email au client

### Exemple de node n8n

```json
{
  "name": "Generate PDF Quote",
  "type": "n8n-nodes-base.httpRequest",
  "parameters": {
    "url": "https://api.apitemplate.io/v2/create-pdf",
    "authentication": "headerAuth",
    "method": "POST",
    "bodyParameters": {
      "parameters": [
        {
          "name": "template_id",
          "value": "YOUR_TEMPLATE_ID"
        },
        {
          "name": "data",
          "value": "={{$json}}"
        }
      ]
    }
  }
}
```

## Specifications techniques

### Encodage
- **Charset:** UTF-8
- **Accents:** Autorises dans le texte HTML
- **Caracteres speciaux:** Echappes en HTML (`&amp;`, `&eacute;`, etc.)

### CSS
- **Methode:** CSS interne dans balise `<style>`
- **Fonts:** Systeme (Arial, Helvetica, sans-serif)
- **Layout:** Tables et display CSS (pas de flexbox/grid pour compatibilite)
- **Unites:** pt pour les fonts, px pour les espacements

### Compatibilite APITemplate.io
- ✅ Variables Handlebars: `{{variable}}`
- ✅ Conditions: `{{#if condition}}...{{/if}}`
- ✅ Boucles: `{{#each items}}...{{/each}}`
- ❌ JavaScript interdit
- ❌ Fonts externes interdites
- ❌ Imports CSS externes interdits

## Personnalisation

### Changer les couleurs

Dans le `<style>`, recherchez `#2c5aa0` (bleu corporate) et remplacez par votre couleur:

```css
/* Couleur principale */
color: #2c5aa0; /* Remplacez par votre couleur */
background: #2c5aa0;
border: 3px solid #2c5aa0;
```

### Ajouter un logo

Ajoutez dans le header (apres `<div class="header-left">`):

```html
<div style="margin-bottom: 10px;">
  <img src="data:image/png;base64,YOUR_BASE64_IMAGE" alt="Logo" style="max-width: 150px;">
</div>
```

**Important:** Le logo doit etre encode en Base64 (pas d'URL externe).

### Modifier la mise en page

Les templates utilisent des tables CSS pour la compatibilite maximale avec les moteurs de rendu PDF.

## Depannage

### Le PDF ne se genere pas
1. Verifiez que toutes les variables obligatoires sont presentes
2. Testez avec `quote_template_minimal.html` (version simplifiee)
3. Verifiez le JSON avec un validateur JSON
4. Consultez les logs d'erreur APITemplate.io

### Les accents ne s'affichent pas correctement
- Verifiez que le JSON est encode en UTF-8
- Utilisez les entites HTML si necessaire: `&eacute;` pour e, `&agrave;` pour a, etc.

### La mise en page est cassee
- APITemplate.io utilise un moteur de rendu specifique
- Evitez flexbox et CSS Grid
- Utilisez des tables pour les layouts complexes
- Testez d'abord avec le template minimal

### Les totaux ne correspondent pas
- Verifiez les arrondis (2 decimales)
- Calculez les totaux cote serveur avant d'envoyer a APITemplate
- Ne faites pas de calculs dans le template HTML

## Support

Pour toute question sur les templates:
- Email: douvemike@gmail.com
- Documentation APITemplate.io: https://apitemplate.io/docs

---

**Version:** 1.0
**Date:** 13.01.2026
**Auteur:** ICS Chauffage & Sanitaire
**Licence:** Usage interne uniquement
