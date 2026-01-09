# 5-Minute Demo Script - ICS AI Agent System

**Audience**: 2 sanitary companies via business partner
**Goal**: Show real, working automation from lead to action in under 5 minutes
**Key Message**: "Professional AI automation that works NOW, scales later"

---

## Pre-Demo Setup (Do BEFORE prospects arrive)

### ✅ Checklist - 15 minutes before demo

1. **n8n Workflows**:
   - [ ] All 4 workflows activated (green toggle)
   - [ ] Test webhook URL and copy it
   - [ ] Check n8n executions are empty or cleared

2. **Google Sheets**:
   - [ ] Open `ICS_Leads_DB` in browser
   - [ ] Pin tabs: Leads, Logs, Followups
   - [ ] Clear previous test data OR mark clearly as "old tests"
   - [ ] Add a row separator or different background color for demo rows

3. **Telegram**:
   - [ ] Open Telegram app on phone or desktop
   - [ ] Clear recent test messages or archive them
   - [ ] Keep Telegram visible on screen

4. **Email**:
   - [ ] Open email client (Gmail, etc.)
   - [ ] Ensure douvemike@gmail.com inbox is visible
   - [ ] Mark previous tests as read

5. **HTTP Client**:
   - [ ] Open Postman, Insomnia, or curl terminal
   - [ ] Pre-load Test 3 payload (heating emergency)
   - [ ] Pre-load Test 2 payload (bathroom renovation)
   - [ ] Test payloads are ready to send with ONE CLICK

6. **Screen Layout**:
   - Screen 1 (or left): Google Sheets (Leads tab)
   - Screen 2 (or right top): Telegram
   - Screen 2 (or right bottom): Postman/HTTP client
   - Optional: n8n workflow canvas for visual effect

7. **Backup Plan**:
   - [ ] Have screenshots ready if live demo fails
   - [ ] Have pre-recorded video as fallback

---

## Demo Script (5 minutes)

### 🎬 INTRO (30 seconds)

**[Show Google Sheets with clean/empty Leads tab]**

> "Bonjour ! Je vais vous montrer en 5 minutes comment ICS automatise complètement
> la gestion des demandes clients, de l'arrivée du lead jusqu'à la notification
> du propriétaire, avec classification automatique par IA.
>
> Tout ce que vous allez voir est **réel**, **en direct**, et fonctionne **maintenant**.
> C'est un système production-ready construit avec n8n et OpenAI."

**Key points**:
- Real system, live demo
- From lead to action in 30 seconds
- AI classifies urgency automatically

---

### 🚨 DEMO PART 1: Critical Emergency (2 minutes)

**[Prepare to send Test 3 - Heating emergency]**

> "Imaginons qu'un client avec **panne de chauffage en hiver** envoie une demande
> via votre site web. Famille avec enfants, température à 13°C dans la maison."

**ACTION**: Send Test 3 payload via Postman (one click)

**[Show loading/sending]**

> "La demande arrive via webhook..."

**[Wait 10-15 seconds]**

**[Show Google Sheets - new row appears]**

> "**Et voilà !** La demande apparaît automatiquement dans Google Sheets.
> Regardez les champs remplis :
> - Nom, téléphone, email, adresse ✅
> - Classification : **URGENCE** ✅
> - Score urgence : **10/10** 🔴
> - Description du problème ✅"

**[Point to important columns: classification, urgency_score, description]**

> "L'IA a détecté :
> 1. Mot-clé 'chauffage' + 'panne'
> 2. Contexte hivernal (janvier)
> 3. Enfants mentionnés
> → Score maximum : 10/10"

**[Show Telegram notification arrives - usually within 30 seconds]**

> "**ET regardez Telegram !** Le propriétaire reçoit immédiatement une notification
> avec toutes les infos :"

**[Read notification aloud]**:
- 🔴 Urgence maximale
- Nom et téléphone du client
- Description du problème
- **Action recommandée: APPELER LE CLIENT IMMÉDIATEMENT**

**[Show Email notification in inbox]**

> "Il reçoit aussi un email avec le même contenu. Double notification pour ne rien manquer."

**Key points**:
- ⏱️ 30 seconds from webhook to notification
- 🤖 AI classified correctly as max urgency
- 📱 Owner has all info to call client immediately
- ✅ Everything logged in Sheets

**Pause for questions (15 seconds)**

---

### 📋 DEMO PART 2: Quote Request with Automation (2 minutes)

**[Prepare Test 2 - Bathroom renovation]**

> "Maintenant, un scénario différent : **demande de devis** pour rénovation de salle de bain.
> Pas d'urgence, mais il faut gérer le suivi automatiquement."

**ACTION**: Send Test 2 payload

**[Wait 10-15 seconds]**

**[Show Google Sheets - new row appears]**

> "Nouvelle demande arrive.
> Classification : **DEVIS**
> Score urgence : **3/10** 🟡
> → Pas d'urgence, mais nécessite un suivi structuré."

**[Show Telegram/Email notification]**

> "Le propriétaire reçoit la notification avec l'action recommandée :
> **Préparer un devis / demander photos**"

**[Show Followups tab in Google Sheets]**

> "**Magie de l'automation** : le système a déjà planifié des rappels automatiques !"

**[Point to Followups tab rows]**:
- Rappel T+1 jour : demain 9h
- Rappel T+3 jours : dans 3 jours

> "Si le client ne répond pas, le système envoie automatiquement des relances.
> Le propriétaire n'a rien à faire !"

**[Optional: Show Email sent to client requesting photos]**

> "Le client a déjà reçu un email automatique lui demandant :
> - Photos de la salle de bain
> - Dimensions
> - Style souhaité
>
> Tout ça, **automatisé**, en français professionnel suisse, généré par l'IA."

**Key points**:
- 🤖 AI detects it's a quote request
- 📧 Automated follow-up email to client
- ⏰ Reminders scheduled automatically
- 👤 Owner only acts when client responds

**Pause for questions (15 seconds)**

---

### 💡 DEMO PART 3: Observability & Control (30 seconds)

**[Show Logs tab]**

> "Tout est tracé. Chaque action, chaque notification, chaque erreur → dans l'onglet **Logs**."

**[Point to log entries]**:
- lead_received: success
- dispatched: success
- quote_sent: success

> "Si un problème survient (API OpenAI en panne, email qui fail), le propriétaire
> reçoit une alerte immédiate par Telegram + Email."

**[Show status column in Leads tab]**

> "Le propriétaire peut aussi mettre à jour le statut manuellement :
> NEW → IN_PROGRESS → COMPLETED
>
> Quand il marque COMPLETED, le système envoie automatiquement une demande d'avis Google.
> (Uniquement si le client a consenti)"

**Key points**:
- 📊 Full observability: Logs tab
- 🚨 Error alerts automatic
- ✅ Manual control when needed
- ⭐ Satisfaction survey automated

---

### 🎯 WRAP-UP & BENEFITS (1 minute)

**[Show all 3 tabs: Leads, Logs, Followups]**

> "**Récapitulatif : qu'est-ce que vous venez de voir ?**
>
> 1. **Automatisation complète** : du lead à la notification en 30 secondes
> 2. **IA intelligente** : classification automatique + score d'urgence adapté au contexte (hiver, enfants, etc.)
> 3. **Suivi automatisé** : relances pour les devis, demandes de satisfaction
> 4. **Multi-canal** : Telegram + Email, facile de passer à WhatsApp
> 5. **Traçabilité totale** : tout dans Google Sheets, exportable, sauvegardé
> 6. **Prêt production** : confidentialité (LPD suisse), idempotence, gestion d'erreurs
>
> **Et le meilleur ?**
> - Setup en 2-3 heures
> - Coûts : ~30-50 CHF/mois (OpenAI + n8n hébergement)
> - Scalable : Google Sheets → Airtable → Database si besoin
> - Pas de code : tout configurable dans l'interface n8n"

**[Optional: Show n8n workflow canvas for visual wow effect]**

> "Voilà les workflows n8n. Tout est modulaire, vous pouvez adapter à vos besoins."

**CALL TO ACTION**:

> "**Questions ?**
>
> Si vous voulez tester pour votre entreprise, je peux vous installer le système
> en 1 journée. Vous commencez avec Google Sheets (gratuit jusqu'à 1000 leads/mois),
> et on scale ensuite si besoin.
>
> C'est **production-ready maintenant**, pas un concept."

---

## Handling Questions (Buffer time)

### Common Questions & Answers

**Q: "Ça marche vraiment en temps réel ?"**
A: "Oui, comme vous venez de le voir. Webhook → Sheets → IA → Notification en ~30 secondes."

**Q: "Qu'est-ce qui se passe si l'IA se trompe ?"**
A: "Le propriétaire voit tout dans Sheets et peut corriger. Mais avec les prompts qu'on a testés, le taux de précision est >95%. Et ça s'améliore avec le temps."

**Q: "C'est cher ?"**
A: "Coût mensuel : ~30-50 CHF. OpenAI: ~0.01 CHF par lead traité. n8n self-hosted: gratuit ou 20€/mois hébergé. ROI immédiat si ça fait gagner 1-2h/semaine."

**Q: "Peut-on l'adapter à nos services (plomberie, électricité, etc.) ?"**
A: "Oui, 100%. Les prompts sont modifiables. Il suffit de changer les mots-clés, les services, les règles d'urgence. Configuration en 30 min."

**Q: "Qu'est-ce qui se passe avec les données clients (RGPD) ?"**
A: "Conforme LPD suisse : on collecte le minimum, on demande consentement pour messaging, on peut anonymiser/supprimer sur demande. Tout reste en Suisse (Google Sheets hébergé EU/CH)."

**Q: "Peut-on intégrer à notre CRM ?"**
A: "Oui. n8n peut se connecter à presque tous les CRM (Pipedrive, HubSpot, etc.). Ou on exporte depuis Sheets."

**Q: "Et si on a 100 demandes par jour ?"**
A: "Google Sheets tient jusqu'à 1000-5000 leads sans problème. Au-delà, on migre vers Airtable ou PostgreSQL. C'est prévu dans l'architecture."

**Q: "Combien de temps pour installer chez nous ?"**
A: "1 journée pour setup complet + formation. 2-3h si vous avez déjà n8n et OpenAI. Je vous fournis tout : workflows, prompts, documentation."

---

## Demo Success Checklist

After demo, validate these outcomes:

✅ **Technical**:
- [ ] Both test leads appeared in Sheets within 30 seconds
- [ ] Telegram notifications received
- [ ] Email notifications received (or shown in inbox)
- [ ] Classifications correct (URGENCE=10, DEVIS=3)
- [ ] Followups scheduled for Test 2
- [ ] Logs show all successful actions

✅ **Engagement**:
- [ ] Prospects asked questions
- [ ] Prospects showed interest ("wow" moments)
- [ ] Prospects asked about pricing/setup
- [ ] Prospects asked about customization

✅ **Next Steps**:
- [ ] Collected prospect contact info
- [ ] Scheduled follow-up meeting
- [ ] Sent demo documentation link
- [ ] Discussed pilot project

---

## Backup Plans

### If Live Demo Fails

**Plan A - Recent Test**:
> "Je viens de tester avant, voici ce qui s'est passé..."
[Show recent test results in Sheets/Telegram]

**Plan B - Recorded Video**:
> "Voici une vidéo du système en action..."
[Play pre-recorded demo video]

**Plan C - Screenshots Walkthrough**:
> "Laissez-moi vous montrer avec des captures d'écran..."
[Walk through screenshots of each step]

### Common Technical Issues

1. **Webhook timeout**:
   - Check n8n is running
   - Verify webhook URL
   - Send via Postman test if web form fails

2. **No Telegram notification**:
   - Check bot token valid
   - Verify chat ID correct
   - Show email notification instead

3. **Sheets not updating**:
   - Check Google credentials
   - Verify Sheet ID in workflows
   - Show n8n execution history as proof of processing

4. **OpenAI error**:
   - Check API key and quota
   - Show pre-generated AI response as example
   - Explain fallback mechanism

---

## Post-Demo Actions

### Immediate (Before prospects leave)

1. **Collect feedback**:
   - What did they like most?
   - What concerns do they have?
   - What would they change for their business?

2. **Qualify interest**:
   - Are they ready to pilot?
   - What's their timeline?
   - What's their budget?

3. **Share materials**:
   - Email them link to GitHub/documentation
   - Send test payloads for them to review
   - Share pricing breakdown

### Follow-Up (Within 24h)

1. **Email summary**:
   - Recap key points
   - Attach documentation
   - Propose next steps (pilot project)

2. **Customize proposal**:
   - Adapt prompts to their services
   - Estimate setup time for their needs
   - Provide concrete pricing

3. **Schedule pilot**:
   - 1-day setup workshop
   - 2-week trial period
   - Review & optimization session

---

## Demo Tips & Tricks

### Maximize Impact

1. **Start with the WOW moment**: Send emergency test first (max urgency, instant notification)
2. **Keep it visual**: Sheets + Telegram side-by-side shows end-to-end flow
3. **Talk benefits, not features**: "Saves 10h/week" vs "Uses OpenAI GPT-4"
4. **Show, don't tell**: Live demo > screenshots > talking
5. **Be confident**: You've tested it, it works, own it

### Handle Skepticism

- "Is it really AI?" → Show OpenAI classification logic in prompt
- "It's too complex" → Show simple Sheets interface, no code visible
- "It will break" → Show error handling, logs, alerts
- "It's too expensive" → Break down costs (~0.50 CHF per lead processed)
- "We're not ready" → Emphasize fast setup, low risk, pilot project

### Read the Room

- **If they're engaged**: Dive deeper, show workflows, discuss customization
- **If they're skeptical**: Keep it high-level, focus on ROI, show social proof
- **If they're rushed**: Cut to 3 minutes, just show Test 3 + notification + Sheets
- **If they're excited**: Book pilot project on the spot, discuss timeline

---

## Equipment Checklist

### Required

- [ ] Laptop with 2 screens OR external monitor
- [ ] Stable internet connection (test beforehand!)
- [ ] n8n instance running and accessible
- [ ] Google Sheets open and ready
- [ ] Telegram app open
- [ ] Postman/HTTP client with payloads loaded

### Nice to Have

- [ ] HDMI/USB-C adapter (for prospect's projector)
- [ ] Backup laptop (in case of hardware failure)
- [ ] Phone with mobile hotspot (internet backup)
- [ ] Printed screenshots (if all tech fails)
- [ ] Business cards
- [ ] Pricing sheet (1-pager)

---

## Success Metrics

**Demo is successful if**:
- ✅ Both test leads processed successfully
- ✅ Notifications visible within 1 minute
- ✅ Prospects engaged and asked questions
- ✅ Next meeting/pilot project scheduled

**Demo is a FAILURE if**:
- ❌ Technical issues prevented showing live system
- ❌ Prospects looked confused or disinterested
- ❌ No follow-up actions agreed

**If failure**: Use backup plan, collect feedback, improve for next demo.

---

## Final Checklist Before Presenting

**30 minutes before**:
- [ ] Test end-to-end flow with dummy payload
- [ ] Clear previous test data or mark clearly
- [ ] Check all credentials valid
- [ ] Verify internet connection stable

**10 minutes before**:
- [ ] Open all required apps/tabs
- [ ] Load test payloads in HTTP client
- [ ] Silence phone notifications (except Telegram)
- [ ] Close unnecessary browser tabs

**Ready to present**:
- [ ] Deep breath
- [ ] Confident mindset: "This works, I've tested it"
- [ ] Focus on value: "Save time, never miss urgent clients"
- [ ] Let's go! 🚀

---

**Good luck with the demo! Show them what real AI automation looks like.** 💪
