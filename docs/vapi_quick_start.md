# 🎙️ Guide de Démarrage Rapide - Secrétaire Virtuelle Vapi + n8n

## 🎯 Objectif

Créer un backend n8n complet qui reçoit les appels de l'agent vocal Vapi.ai et :
1. ✅ Vérifie la disponibilité dans Google Calendar
2. ✅ Enregistre les interventions dans Google Sheets
3. ✅ Notifie le patron par email HTML formaté (lecture rapide mobile)
4. ✅ Crée automatiquement des RDV dans Google Calendar
5. ✅ Recherche le statut de dossiers clients existants

---

## 📋 Prérequis

- ✅ n8n installé et fonctionnel
- ✅ Compte Google (Gmail + Calendar + Sheets)
- ✅ Compte Vapi.ai (pour l'agent vocal)
- ✅ Google Sheets "ICS_Leads_DB" existant (du système actuel)

---

## 🚀 Installation Rapide (15 minutes)

### Étape 1 : Importer le Workflow n8n

1. **Ouvrir n8n** → Workflows → **Import from File**
2. **Sélectionner** : `workflows/ICS_Vapi_Virtual_Secretary.json`
3. Le workflow s'ouvre avec tous les nœuds

### Étape 2 : Configurer les Credentials

#### A. Google Sheets OAuth2

1. **Credentials** → **Add Credential** → **Google Sheets OAuth2 API**
2. **Nom** : `ICS Google Sheets`
3. **Suivre le flow OAuth** (autoriser accès)
4. **Tester** la connexion
5. **Sauvegarder**

#### B. Google Calendar OAuth2

1. **Credentials** → **Add Credential** → **Google Calendar OAuth2 API**
2. **Nom** : `ICS Google Calendar`
3. **Suivre le flow OAuth**
4. **Sauvegarder**

#### C. SMTP (Gmail)

1. **Générer un mot de passe d'application Gmail** :
   - Aller sur : https://myaccount.google.com/apppasswords
   - Sélectionner : App = Mail, Device = n8n
   - **Copier** le mot de passe (16 caractères)

2. **Dans n8n** :
   - **Credentials** → **SMTP**
   - **Nom** : `ICS SMTP`
   - **Host** : `smtp.gmail.com`
   - **Port** : `587`
   - **User** : `douvemike@gmail.com`
   - **Password** : [Mot de passe d'application copié]
   - **SSL/TLS** : ✅ Activé
   - **Sauvegarder**

### Étape 3 : Configurer Google Sheets

#### Créer l'onglet "Interventions"

1. **Ouvrir** : Google Sheets `ICS_Leads_DB`
2. **Créer un nouvel onglet** (clic sur +)
3. **Renommer** : `Interventions`
4. **Ajouter les en-têtes** (Row 1) :
   ```
   Date | Client | Téléphone | Type | Action | Résumé
   ```
5. **Formater** la colonne "Date" en Date/Heure

#### Récupérer l'ID du Google Sheet

1. **Copier l'URL** du Google Sheet
2. **Extraire l'ID** : `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
3. **Copier** le `SHEET_ID`

### Étape 4 : Configurer le Workflow

1. **Ouvrir** le workflow `ICS_Vapi_Virtual_Secretary`
2. **Pour CHAQUE nœud Google Sheets** (3 nœuds au total) :
   - Cliquer sur le nœud
   - **Document ID** → Remplacer `YOUR_GOOGLE_SHEET_ID` par votre ID
   - **Sheet Name** :
     - "Log to Google Sheets" → `Interventions`
     - "Search Client in Sheets" → `Leads`
     - "Log Vapi Call" → `Logs`
   - **Credentials** → Sélectionner `ICS Google Sheets`

3. **Pour les nœuds Google Calendar** (2 nœuds) :
   - **Credentials** → Sélectionner `ICS Google Calendar`
   - **Calendar ID** → Sélectionner `Primary`

4. **Pour le nœud "Send Email to Patron"** :
   - **Credentials** → Sélectionner `ICS SMTP`
   - **Email Type** → ⚠️ **IMPORTANT** : Sélectionner **HTML** (pas Text)

5. **Sauvegarder** le workflow

### Étape 5 : Activer et Récupérer l'URL Webhook

1. **Activer** le workflow (toggle en haut à droite)
2. **Cliquer** sur le nœud "Webhook Vapi Trigger"
3. **Copier** l'URL de production :
   ```
   https://YOUR_N8N_URL/webhook/vapi-secretary
   ```
4. **Noter** cette URL pour la configuration Vapi

---

## 🎙️ Configuration Vapi.ai

### Étape 1 : Créer l'Assistant Vocal

1. **Se connecter** sur https://vapi.ai
2. **Dashboard** → **Assistants** → **Create Assistant**
3. **Configurer** :
   - **Name** : `ICS Secrétaire Virtuelle`
   - **Voice** : Choisir une voix française féminine (ex: Azure/Jenny FR)
   - **Language** : Français (fr-FR)

### Étape 2 : Ajouter le System Prompt

Copier-coller ce prompt dans la section "System Message" :

```
Tu es la secrétaire virtuelle d'ICS Chauffage & Sanitaire, entreprise suisse de plomberie et chauffage située à Corgémont (Jura).

Ton rôle :
1. Accueillir chaleureusement les appelants
2. Comprendre leur demande (urgence, devis, suivi de dossier)
3. Collecter les informations nécessaires (nom, téléphone, adresse, ville, description du problème)
4. Vérifier la disponibilité de l'agenda si nécessaire
5. Enregistrer l'intervention et rassurer le client

Informations ICS :
- Téléphone : +41 79 674 53 19
- Email : douvemike@gmail.com
- Zone d'intervention : Jura et Jura-bernois (Corgémont, Tramelan, Courtelary, Saint-Imier, etc.)
- Horaires : Lun-Ven 07h30-12h00 / 13h30-17h30

Ton de voix :
- Professionnel mais chaleureux
- Phrases courtes et claires
- Rassurant pour les urgences
- Patient avec les clients âgés
- Ne jamais donner de prix (uniquement le patron peut donner des devis)

Utilise les fonctions disponibles :
- check_availability : pour vérifier si un créneau est libre
- log_intervention : pour enregistrer une nouvelle demande
- check_client_status : pour vérifier le statut d'un dossier existant
```

### Étape 3 : Ajouter les 3 Functions

#### Function 1 : check_availability

**Name** : `check_availability`

**Description** :
```
Vérifie si un créneau horaire est disponible dans l'agenda du technicien ICS
```

**Parameters** (JSON Schema) :
```json
{
  "type": "object",
  "properties": {
    "date": {
      "type": "string",
      "description": "Date au format YYYY-MM-DD (ex: 2026-01-25)"
    },
    "time": {
      "type": "string",
      "description": "Heure au format HH:MM (ex: 14:00)"
    }
  },
  "required": ["date", "time"]
}
```

**Server Configuration** :
- **URL** : `https://YOUR_N8N_URL/webhook/vapi-secretary`
- **Method** : `POST`

---

#### Function 2 : log_intervention

**Name** : `log_intervention`

**Description** :
```
Enregistre une nouvelle demande d'intervention et notifie le patron par email
```

**Parameters** (JSON Schema) :
```json
{
  "type": "object",
  "properties": {
    "nom": {
      "type": "string",
      "description": "Nom complet du client"
    },
    "telephone": {
      "type": "string",
      "description": "Numéro de téléphone au format +41 XX XXX XX XX"
    },
    "ville": {
      "type": "string",
      "description": "Ville du client"
    },
    "adresse": {
      "type": "string",
      "description": "Adresse complète (rue + numéro)"
    },
    "type": {
      "type": "string",
      "enum": ["Urgence", "Devis", "Administratif"],
      "description": "Type de demande"
    },
    "resume": {
      "type": "string",
      "description": "Résumé détaillé de l'appel et de la demande du client"
    },
    "rappel_necessaire": {
      "type": "string",
      "enum": ["Oui", "Non"],
      "description": "Le patron doit-il rappeler le client ?"
    },
    "rdv_date": {
      "type": "string",
      "description": "Date du RDV si fixé (YYYY-MM-DD), optionnel"
    },
    "rdv_time": {
      "type": "string",
      "description": "Heure du RDV si fixé (HH:MM), optionnel"
    }
  },
  "required": ["nom", "telephone", "ville", "adresse", "type", "resume", "rappel_necessaire"]
}
```

**Server Configuration** :
- **URL** : `https://YOUR_N8N_URL/webhook/vapi-secretary`
- **Method** : `POST`

---

#### Function 3 : check_client_status

**Name** : `check_client_status`

**Description** :
```
Recherche le statut d'un dossier client existant (devis, facture, intervention en cours)
```

**Parameters** (JSON Schema) :
```json
{
  "type": "object",
  "properties": {
    "telephone": {
      "type": "string",
      "description": "Numéro de téléphone du client à rechercher"
    }
  },
  "required": ["telephone"]
}
```

**Server Configuration** :
- **URL** : `https://YOUR_N8N_URL/webhook/vapi-secretary`
- **Method** : `POST`

---

### Étape 4 : Configurer le Numéro de Téléphone

1. **Phone Numbers** → **Buy Number** (ou utiliser un numéro Twilio existant)
2. **Assigner** le numéro à l'assistant `ICS Secrétaire Virtuelle`
3. **Sauvegarder**

---

## 🧪 Tests

### Test 1 : Vérifier Disponibilité Agenda

**Scénario** : Appeler et demander un RDV le 25 janvier à 14h

**Ce qui devrait se passer** :
1. L'agent demande la date et l'heure
2. n8n vérifie Google Calendar
3. L'agent répond "Le créneau est libre" ou "Le créneau est occupé"

**Vérification** :
- Onglet "Logs" de Google Sheets → Nouvelle ligne avec action `check_availability`

---

### Test 2 : Enregistrer Intervention URGENCE

**Scénario** : Appeler et signaler une fuite d'eau urgente

**Ce qui devrait se passer** :
1. L'agent collecte : nom, téléphone, adresse, ville, description
2. L'agent détecte l'urgence
3. n8n enregistre dans Google Sheets
4. Email HTML envoyé au patron avec **alerte ROUGE**
5. L'agent confirme "Votre demande a été enregistrée, notre équipe reviendra vers vous rapidement"

**Vérification** :
- ✅ Nouvelle ligne dans onglet "Interventions"
- ✅ Email reçu dans `douvemike@gmail.com` avec sujet `[Urgence] - ...`
- ✅ Email formaté HTML avec zone rouge "🔴 Rappeler le client IMMÉDIATEMENT"
- ✅ Téléphone cliquable dans l'email

---

### Test 3 : Enregistrer Intervention DEVIS avec RDV

**Scénario** : Appeler pour un devis de rénovation salle de bain et fixer un RDV

**Ce qui devrait se passer** :
1. L'agent collecte les infos
2. L'agent propose des créneaux et fixe un RDV
3. n8n enregistre + crée l'événement Google Calendar
4. Email HTML envoyé au patron avec **alerte VERTE** (aucune action requise)

**Vérification** :
- ✅ Nouvelle ligne dans onglet "Interventions"
- ✅ Événement créé dans Google Calendar à la date/heure fixée
- ✅ Email reçu avec sujet `[Devis] - ...`
- ✅ Email avec zone verte "✅ RDV fixé - Aucune action requise"

---

### Test 4 : Vérifier Statut Client

**Scénario** : Appeler et demander le statut d'un dossier en cours

**Ce qui devrait se passer** :
1. L'agent demande le numéro de téléphone
2. n8n cherche dans Google Sheets (onglet "Leads")
3. L'agent répond : "Votre dossier est en cours de traitement" ou "Aucun dossier trouvé"

**Vérification** :
- ✅ Recherche effectuée dans onglet "Leads"
- ✅ Réponse cohérente avec le statut trouvé

---

## 📊 Visualisation des Données

### Google Sheets : Interventions

| Date | Client | Téléphone | Type | Action | Résumé |
|------|--------|-----------|------|--------|--------|
| 2026-01-22 14:30 | Jean Dupont | +41 79 123 45 67 | Urgence | RAPPELER CLIENT | Fuite d'eau importante... |
| 2026-01-22 15:00 | Sophie Martin | +41 79 888 22 33 | Devis | RDV fixé | Rénovation salle de bain... |

### Google Calendar

```
📅 25 janvier 2026, 14:00-15:00
Sophie Martin - Devis
📍 Chemin des Prés 8, Courtelary
📞 +41 79 888 22 33

Résumé: Rénovation salle de bain...
```

### Email Patron (Mobile)

```
┌─────────────────────────────────┐
│   [Urgence]                     │  ← Violet dégradé
│   Nouvelle intervention ICS     │
├─────────────────────────────────┤
│ ⚠️ ACTION REQUISE               │
│ 🔴 Rappeler le client           │  ← Rouge si urgent
│    IMMÉDIATEMENT                │
├─────────────────────────────────┤
│ 👤 INFORMATIONS CLIENT          │
│ Nom:       Jean Dupont          │
│ Téléphone: +41 79 123 45 67     │  ← Cliquable
│ Ville:     Corgémont            │
│ Adresse:   Rue de la Gare 12    │
├─────────────────────────────────┤
│ 📝 RÉSUMÉ DE L'AGENT            │
│ Fuite d'eau importante...       │  ← Fond gris
└─────────────────────────────────┘
```

---

## 🔧 Dépannage

### Problème : Email HTML affiché comme texte brut

**Solution** :
1. Ouvrir le workflow
2. Cliquer sur "Send Email to Patron"
3. **Email Type** → Changer en **HTML**
4. Sauvegarder

### Problème : "Cannot find sheet 'Interventions'"

**Solution** :
1. Créer l'onglet "Interventions" dans Google Sheets
2. Ajouter les colonnes : `Date | Client | Téléphone | Type | Action | Résumé`

### Problème : Vapi ne trouve pas les fonctions

**Solution** :
1. Vérifier que les 3 fonctions sont bien ajoutées dans Vapi
2. Vérifier que l'URL webhook est correcte
3. Tester le webhook avec curl (voir `test/vapi_test_payloads.json`)

### Problème : Calendar event non créé

**Solution** :
1. Vérifier que le credential "ICS Google Calendar" est bien configuré
2. Vérifier le format de `rdv_date` (YYYY-MM-DD) et `rdv_time` (HH:MM)

---

## 📚 Documentation Complète

- **Workflow JSON** : `workflows/ICS_Vapi_Virtual_Secretary.json`
- **Configuration Gmail** : `docs/vapi_gmail_configuration.md`
- **Payloads de test** : `test/vapi_test_payloads.json`
- **Ce guide** : `docs/vapi_quick_start.md`

---

## 🎉 Félicitations !

Votre secrétaire virtuelle ICS est maintenant opérationnelle ! 🚀

**Flux complet** :
1. Client appelle le numéro Vapi
2. Agent vocal répond et collecte les infos
3. Vapi envoie les données à n8n via webhook
4. n8n enregistre dans Sheets + Calendar + envoie email patron
5. Patron reçoit notification mobile et peut rappeler en 1 clic

**Temps de réponse total** : ~2-5 secondes ⚡

---

**Questions ?** → douvemike@gmail.com
