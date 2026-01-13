# Guide: ICS Telegram Document Generator

## Vue d'ensemble

Ce workflow n8n permet de générer automatiquement des devis et factures via Telegram, en utilisant l'intelligence artificielle pour créer des documents professionnels.

## Architecture du Workflow

```
Telegram → Normalisation → CRM Lookup → Normalisation Données → Switch
                                                                      ↓
                                                         ┌────────────┴────────────┐
                                                         ↓                         ↓
                                                   Agent IA Devis          Agent IA Facture
                                                         ↓                         ↓
                                                   Parse Response          Parse Response
                                                         └────────────┬────────────┘
                                                                      ↓
                                                              Génération PDF
                                                                      ↓
                                                                Envoi Gmail
                                                                      ↓
                                                           Confirmation Telegram
                                                                      ↓
                                                               Log to Sheets
```

## Composants du Workflow

### 1. **Telegram Trigger**
- Écoute les messages Telegram (texte et vocal)
- Webhook ID: `ics-telegram-docs`
- Supporte les messages texte et vocaux

### 2. **Normalize Telegram Data**
- Extrait les informations du message Telegram
- Détecte automatiquement le type de document (devis ou facture) basé sur les mots-clés
- Crée un ID de requête unique: `TG-{user_id}-{timestamp}`

**Mots-clés détectés:**
- **Devis**: "devis", "quote", "estimation"
- **Facture**: "facture", "invoice", "facturation"

### 3. **CRM Lookup (Google Sheets)**
- Recherche le client dans la feuille "Clients" du CRM
- Utilise le `telegram_user_id` comme clé de recherche
- Gère les erreurs si le client n'existe pas

### 4. **Normalize Client Data**
- Fusionne les données Telegram et CRM
- Normalise les numéros de téléphone suisses
- Formatte les emails et codes postaux
- Ajoute un timestamp de normalisation

**Normalisation des téléphones:**
- Format accepté: `+41 XX XXX XX XX`
- Supprime les espaces
- Remplace `0041` par `+41`

### 5. **Document Type Switch**
- Route vers l'agent IA approprié selon le type de document
- **Branch 0**: Devis (si `document_type === "devis"`)
- **Branch 1**: Facture (sinon)

### 6. **Agents IA (LLM)**

#### **Agent IA Devis**
- Modèle: GPT-4o
- Température: 0.3 (pour cohérence)
- Max tokens: 2000
- Génère un devis complet en markdown

**Structure du devis:**
- En-tête avec informations ICS
- Informations client
- Numéro et date du devis
- Description détaillée des travaux
- Liste des matériaux et main d'œuvre
- Prix HT, TVA 8.1%, Prix TTC
- Conditions: 30% acompte, 70% à la fin
- Validité: 30 jours
- Garanties: 2 ans pièces, 1 an main d'œuvre

#### **Agent IA Facture**
- Modèle: GPT-4o
- Température: 0.3
- Max tokens: 2000
- Génère une facture conforme aux normes suisses

**Structure de la facture:**
- En-tête avec logo ICS
- Numéro: `FACT-YYYY-XXXX`
- Date de facture et échéance (30 jours)
- Informations client
- Description des prestations
- Montant HT, TVA 8.1%, TTC
- Coordonnées bancaires (IBAN)
- Mention légale TVA

### 7. **Parse AI Response**
- Extrait le contenu markdown généré par l'IA
- Nettoie les balises markdown si présentes
- Prépare les données pour la génération PDF
- Crée le nom du fichier: `{type}_{client_id}_{timestamp}.pdf`

### 8. **Generate PDF**
- Convertit le markdown en HTML
- Applique un style CSS professionnel
- Format A4 avec marges de 20mm
- Éléments stylisés:
  - Titres avec bordures colorées
  - Tableaux structurés
  - Footer avec informations de contact
  - Mise en forme markdown (gras, italique)

### 9. **Send via Gmail**
- Envoie le PDF par email au client
- Email HTML professionnel
- Inclut les coordonnées ICS
- Gestion d'erreur en cas d'échec

**Template email:**
```html
Bonjour {client_name},

Veuillez trouver ci-joint votre {document_type} généré par ICS Chauffage & Sanitaire.

Contact:
- Téléphone: +41 79 674 53 19
- Email: douvemike@gmail.com
- Site web: www.sanitaire-jura.ch

Cordialement,
L'équipe ICS
```

### 10. **Telegram Confirmation**
- Envoie un message de confirmation sur Telegram
- Format markdown avec emoji ✅
- Résumé de l'opération:
  - Client
  - Email
  - Nom du fichier
  - Statut d'envoi

### 11. **Log to Sheets**
- Enregistre toutes les opérations dans "Documents_Log"
- Champs loggés:
  - timestamp
  - request_id
  - document_type
  - client_id
  - client_name
  - client_email
  - filename
  - telegram_user_id
  - status

## Configuration Requise

### Credentials n8n

1. **Telegram Bot API**
   - ID: `1`
   - Name: `ICS Telegram Bot`
   - Token du bot Telegram

2. **Google Sheets OAuth2**
   - ID: `1`
   - Name: `ICS Google Sheets`
   - Accès aux feuilles:
     - `Clients`: Données clients
     - `Documents_Log`: Historique des documents

3. **OpenAI API**
   - ID: `1`
   - Name: `ICS OpenAI`
   - Clé API OpenAI (pour GPT-4o)

4. **Gmail OAuth2**
   - ID: `1`
   - Name: `ICS Gmail`
   - Compte Gmail autorisé

### Variables d'environnement

```bash
GMAIL_FROM_EMAIL=douvemike@gmail.com
TELEGRAM_CHAT_ID=your_chat_id
GOOGLE_SHEET_ID=your_sheet_id
```

### Structure Google Sheets

#### Feuille "Clients"
| Colonne | Type | Description |
|---------|------|-------------|
| client_id | String | ID unique client |
| telegram_user_id | Number | ID Telegram |
| full_name | String | Nom complet |
| email | String | Email |
| phone | String | Téléphone |
| address | String | Adresse |
| city | String | Ville |
| postcode | String | Code postal |

#### Feuille "Documents_Log"
| Colonne | Type | Description |
|---------|------|-------------|
| timestamp | DateTime | Date/heure génération |
| request_id | String | ID requête unique |
| document_type | String | devis ou facture |
| client_id | String | ID client |
| client_name | String | Nom client |
| client_email | String | Email client |
| filename | String | Nom fichier PDF |
| telegram_user_id | Number | ID Telegram |
| status | String | success ou error |

## Utilisation

### Via Telegram

1. **Pour un devis:**
   ```
   Bonjour, je voudrais un devis pour l'installation
   d'une nouvelle chaudière à gaz dans ma maison.
   ```

2. **Pour une facture:**
   ```
   Pouvez-vous m'envoyer la facture pour les travaux
   de réparation effectués le 15 janvier ?
   ```

### Workflow d'exécution

1. Client envoie un message sur Telegram
2. Le bot détecte le type de document (devis/facture)
3. Recherche des informations client dans le CRM
4. L'IA génère le document professionnel
5. Conversion en PDF avec mise en forme
6. Envoi par email au client
7. Confirmation sur Telegram
8. Enregistrement dans les logs

## Gestion des Erreurs

### Client non trouvé dans CRM
- Le workflow continue avec les données Telegram
- Utilise le nom/prénom Telegram comme nom client
- Champs email/téléphone peuvent être vides

### Erreur d'envoi Gmail
- L'erreur est capturée (`onError: continueErrorOutput`)
- Le workflow continue vers la confirmation Telegram
- L'erreur est loggée dans Documents_Log

### Type de document non détecté
- Par défaut, route vers la branche "Facture"
- L'utilisateur peut spécifier explicitement le type

## Améliorations Futures

1. **Support des messages vocaux**
   - Transcription audio → texte via Whisper API
   - Analyse du contenu vocal

2. **Validation des données**
   - Vérifier que l'email client existe
   - Valider les numéros de téléphone

3. **Templates personnalisables**
   - Permettre différents styles de PDF
   - Templates par type de client

4. **Workflow de validation**
   - Relecture humaine avant envoi
   - Modification manuelle du document

5. **Intégration comptable**
   - Export vers logiciel de comptabilité
   - Numérotation automatique des factures

6. **Historique des documents**
   - Stockage des PDFs dans Google Drive
   - Lien vers le document dans le CRM

## Support et Contact

Pour toute question ou assistance:
- **Email**: douvemike@gmail.com
- **Téléphone**: +41 79 674 53 19
- **Adresse**: Grand-Rue 9, 2606 Corgémont, Suisse

---

**Version**: 1.0
**Date**: 2026-01-13
**Auteur**: ICS Chauffage & Sanitaire
