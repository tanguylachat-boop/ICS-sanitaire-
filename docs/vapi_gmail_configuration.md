# Configuration Gmail pour Notifications Patron - Vapi Workflow

## 📧 Format de l'Email Optimisé Mobile

Le workflow **ICS_Vapi_Virtual_Secretary** envoie des emails **HTML formatés** au patron pour une lecture ultra-rapide sur mobile.

---

## 🎨 Structure de l'Email

### SUJET
```
[Type] - Nom Client - Ville
```

**Exemples**:
- `[Urgence] - Jean Dupont - Corgémont`
- `[Devis] - Sophie Martin - Courtelary`
- `[Administratif] - Pierre Gerber - Tramelan`

---

### CORPS (Format HTML)

L'email est structuré en 4 sections visuelles distinctes :

#### 1️⃣ EN-TÊTE (Violet dégradé)
- Type d'intervention en grand
- Badge "Nouvelle intervention ICS"

#### 2️⃣ ACTION REQUISE (Zone d'alerte)
- **Rouge si rappel nécessaire** : 🔴 Rappeler le client IMMÉDIATEMENT
- **Vert si RDV fixé** : ✅ RDV fixé - Aucune action requise

#### 3️⃣ INFORMATIONS CLIENT (Tableau structuré)
```
👤 INFORMATIONS CLIENT
─────────────────────
Nom:        Jean Dupont
Téléphone:  +41 79 123 45 67  [Lien cliquable pour appeler]
Ville:      Corgémont
Adresse:    Rue de la Gare 12, Corgémont
```

**Point clé** : Le numéro de téléphone est un **lien cliquable** (`tel:+41791234567`) permettant d'appeler directement depuis mobile.

#### 4️⃣ RÉSUMÉ DE L'AGENT (Zone grise)
```
📝 RÉSUMÉ DE L'AGENT
─────────────────────
[Résumé complet de l'appel généré par l'IA]
```

#### 5️⃣ PIED DE PAGE
- Horodatage automatique
- Indication "Message généré automatiquement"

---

## ⚙️ Configuration dans n8n

### Étape 1 : Configurer le nœud "Send Email to Patron"

Dans le workflow `ICS_Vapi_Virtual_Secretary.json`, localisez le nœud **"Send Email to Patron"** (ID: `send-email-notification`).

### Paramètres du nœud

| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| **Operation** | Send Email | Action d'envoi |
| **From Email** | `={{ $env.SMTP_FROM_EMAIL }}` | Email de l'expéditeur (ICS) |
| **To Email** | `={{ $env.ICS_EMAIL }}` | Email du patron |
| **Subject** | `={{ $json.email_subject }}` | Sujet dynamique |
| **Email Type** | **HTML** | ⚠️ IMPORTANT : Choisir HTML, pas Text |
| **Message** | [Code HTML fourni] | Template HTML complet |

---

## 🔧 Configuration SMTP (Gmail)

### Prérequis : Créer un mot de passe d'application Gmail

1. **Aller sur** : [Google App Passwords](https://myaccount.google.com/apppasswords)
2. **Se connecter** avec le compte Gmail ICS (`douvemike@gmail.com`)
3. **Sélectionner** :
   - App: "Mail"
   - Device: "Other (n8n)"
4. **Générer** → Copier le mot de passe (format: `xxxx xxxx xxxx xxxx`)

### Configuration du credential SMTP dans n8n

1. **Aller sur** : n8n UI → **Credentials** → **Add Credential**
2. **Chercher** : "SMTP"
3. **Remplir** :

| Champ | Valeur |
|-------|--------|
| **Credential Name** | `ICS SMTP` |
| **Host** | `smtp.gmail.com` |
| **Port** | `587` |
| **SSL/TLS** | Activé (STARTTLS) |
| **User** | `douvemike@gmail.com` |
| **Password** | [Mot de passe d'application généré] |

4. **Tester** la connexion
5. **Sauvegarder**

---

## 📱 Optimisation Mobile

### Pourquoi HTML et pas texte brut ?

Le format **HTML** permet :

1. **Mise en forme visuelle** :
   - Titres, gras, couleurs
   - Sections bien délimitées
   - Lisibilité accrue sur petit écran

2. **Liens cliquables** :
   - Téléphone : `<a href="tel:+41791234567">+41 79 123 45 67</a>`
   - Le patron peut appeler en 1 clic depuis son mobile

3. **Code couleur** :
   - Rouge = Action urgente
   - Vert = RDV déjà fixé, rien à faire

4. **Responsive design** :
   - `max-width: 600px` pour s'adapter aux écrans
   - Font système (`-apple-system, BlinkMacSystemFont`) pour iOS/Android

---

## 🧪 Test de l'Email

### Méthode 1 : Test direct dans n8n

1. **Activer** le workflow `ICS_Vapi_Virtual_Secretary`
2. **Aller sur** le nœud "Webhook Vapi Trigger"
3. **Copier** l'URL du webhook de test
4. **Envoyer** un payload de test (voir `test/vapi_test_payloads.json`)
5. **Vérifier** :
   - Email reçu dans la boîte `douvemike@gmail.com`
   - Formatage HTML correct (pas de code source visible)
   - Lien téléphone cliquable sur mobile
   - Couleurs visibles

### Méthode 2 : Test manuel du nœud email

1. **Ouvrir** le workflow
2. **Clic droit** sur "Send Email to Patron"
3. **Run Node** (avec des données de test)
4. **Vérifier** l'email reçu

---

## 🔍 Vérification du Formatage

### ✅ Email correctement formaté

Vous devriez voir :
- **En-tête violet** avec dégradé
- **Sections bien distinctes** avec bordures
- **Tableau** des infos client propre
- **Numéro de téléphone en bleu et cliquable**
- **Zone de résumé** en fond gris

### ❌ Problèmes courants

| Problème | Cause | Solution |
|----------|-------|----------|
| Code HTML affiché brut | Email Type = Text | Changer en **HTML** dans le nœud |
| Pas de couleurs | Client email bloque HTML | Tester avec Gmail/Outlook |
| Lien téléphone pas cliquable | Format incorrect | Vérifier `tel:+41791234567` (sans espaces) |
| Sauts de ligne ignorés | Utilisation de `\n` en HTML | Utiliser `<br>` ou `<p>` |

---

## 🎯 Exemple d'Email Rendu

### Vue Mobile (iPhone/Android)

```
┌─────────────────────────────────┐
│   [Urgence]                     │
│   Nouvelle intervention ICS     │ ← En-tête violet
├─────────────────────────────────┤
│ ⚠️ ACTION REQUISE               │
│ 🔴 Rappeler le client           │ ← Zone rouge si urgent
│    IMMÉDIATEMENT                │
├─────────────────────────────────┤
│ 👤 INFORMATIONS CLIENT          │
│                                 │
│ Nom:       Jean Dupont          │
│ Téléphone: +41 79 123 45 67     │ ← Lien bleu cliquable
│ Ville:     Corgémont            │
│ Adresse:   Rue de la Gare 12    │
├─────────────────────────────────┤
│ 📝 RÉSUMÉ DE L'AGENT            │
│                                 │
│ Fuite d'eau importante dans la  │
│ salle de bain. Client a coupé   │ ← Zone grise
│ l'arrivée d'eau principale.     │
│ Intervention urgente requise.   │
├─────────────────────────────────┤
│ 🤖 Message généré automatique-  │
│ ment par l'agent vocal ICS      │
│ 22/01/2026 à 14:35             │ ← Footer gris
└─────────────────────────────────┘
```

---

## 🚀 Variables Dynamiques Disponibles

Le template email utilise ces variables injectées par le nœud "Prepare Intervention Data" :

| Variable | Exemple | Usage |
|----------|---------|-------|
| `$json.email_subject` | `[Urgence] - Jean Dupont - Corgémont` | Sujet |
| `$json.type` | `Urgence` | Type d'intervention |
| `$json.rappel_necessaire` | `Oui` / `Non` | Détermine couleur alerte |
| `$json.client` | `Jean Dupont` | Nom du client |
| `$json.telephone` | `+41 79 123 45 67` | Téléphone (affiché) |
| `$json.phone_link` | `tel:+41791234567` | Lien cliquable (sans espaces) |
| `$json.ville` | `Corgémont` | Ville |
| `$json.full_address` | `Rue de la Gare 12, Corgémont` | Adresse complète |
| `$json.resume` | `[Texte long]` | Résumé de l'appel |
| `$now.toFormat('dd/MM/yyyy à HH:mm')` | `22/01/2026 à 14:35` | Horodatage |

---

## 🔐 Sécurité et Bonnes Pratiques

### ✅ À FAIRE

- Utiliser un **mot de passe d'application Gmail** (jamais le mot de passe principal)
- Stocker les credentials dans **variables d'environnement n8n** (`$env.SMTP_FROM_EMAIL`)
- Tester avec un **email de test** avant la prod
- Activer **l'authentification 2FA** sur le compte Gmail

### ❌ À NE PAS FAIRE

- Ne jamais hardcoder le mot de passe dans le workflow JSON
- Ne jamais partager le fichier `.env` ou les credentials
- Ne pas utiliser le mot de passe Gmail principal
- Ne pas envoyer d'informations sensibles (IBAN, mots de passe client) par email

---

## 📋 Checklist de Configuration

- [ ] Mot de passe d'application Gmail créé
- [ ] Credential SMTP "ICS SMTP" configuré dans n8n
- [ ] Credential testé avec succès
- [ ] Nœud "Send Email to Patron" configuré
- [ ] **Email Type = HTML** (PAS Text)
- [ ] Variables d'environnement `SMTP_FROM_EMAIL` et `ICS_EMAIL` définies
- [ ] Test d'envoi effectué
- [ ] Email reçu et formatage HTML correct
- [ ] Lien téléphone cliquable sur mobile
- [ ] Couleurs visibles (rouge/vert selon urgence)

---

## 🆘 Dépannage

### Erreur : "Authentication failed"

**Cause** : Mot de passe incorrect ou 2FA non activé

**Solution** :
1. Vérifier que vous utilisez un **mot de passe d'application**, pas le mot de passe principal
2. Activer l'authentification 2FA sur le compte Gmail
3. Regénérer un nouveau mot de passe d'application

### Erreur : "Connection timeout"

**Cause** : Port SMTP bloqué

**Solution** :
1. Vérifier le port : `587` (recommandé)
2. Essayer le port `465` (SSL)
3. Vérifier pare-feu/antivirus

### Email arrive en spam

**Cause** : SPF/DKIM non configuré

**Solution** :
1. Ajouter n8n aux expéditeurs autorisés dans Gmail
2. (Avancé) Configurer SPF/DKIM pour le domaine `sanitaire-jura.ch`

### HTML affiché comme texte brut

**Cause** : Email Type = Text au lieu de HTML

**Solution** :
1. Ouvrir le nœud "Send Email to Patron"
2. **Email Type** → Changer en **HTML**
3. Sauvegarder et tester

---

## 📞 Contact Support

Pour toute question sur la configuration Gmail :
- **Email** : douvemike@gmail.com
- **Workflow** : `ICS_Vapi_Virtual_Secretary.json`
- **Node ID** : `send-email-notification`

---

**Dernière mise à jour** : 22 janvier 2026
