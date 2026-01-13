/**
 * Exemple d'utilisation des templates de devis avec APITemplate.io
 *
 * Installation:
 * npm install node-fetch
 *
 * Configuration:
 * - Creer un compte sur APITemplate.io
 * - Obtenir votre API Key
 * - Creer un template et noter son ID
 * - Configurer les variables d'environnement
 */

// Configuration
const APITEMPLATE_API_KEY = process.env.APITEMPLATE_API_KEY || 'your-api-key-here';
const TEMPLATE_ID = process.env.TEMPLATE_ID || 'your-template-id-here';
const API_URL = 'https://api.apitemplate.io/v2/create-pdf';

/**
 * Calcule les totaux a partir d'une liste d'articles
 */
function calculateTotals(items, tvaRate = 7.7) {
  const subtotalHT = items.reduce((sum, item) => {
    const itemTotal = parseFloat(item.quantity) * parseFloat(item.unit_price);
    return sum + itemTotal;
  }, 0);

  const tvaAmount = subtotalHT * (tvaRate / 100);
  const totalTTC = subtotalHT + tvaAmount;

  return {
    subtotal_ht: subtotalHT.toFixed(2),
    tva_rate: tvaRate.toFixed(1),
    tva_amount: tvaAmount.toFixed(2),
    total_ttc: totalTTC.toFixed(2)
  };
}

/**
 * Calcule le total d'un article
 */
function calculateItemTotal(quantity, unitPrice) {
  return (parseFloat(quantity) * parseFloat(unitPrice)).toFixed(2);
}

/**
 * Genere un numero de devis unique
 */
function generateQuoteNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `DEVIS-${year}${month}${day}-${random}`;
}

/**
 * Formate une date au format suisse (DD.MM.YYYY)
 */
function formatDateSwiss(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

/**
 * Prepare les donnees pour le template de devis
 */
function prepareQuoteData(clientInfo, items, options = {}) {
  // Calculer les totaux des articles
  const itemsWithTotals = items.map(item => ({
    ...item,
    total_price: calculateItemTotal(item.quantity, item.unit_price)
  }));

  // Calculer les totaux globaux
  const totals = calculateTotals(itemsWithTotals, options.tvaRate || 7.7);

  // Donnees completes
  return {
    // Informations du devis
    quote_number: options.quoteNumber || generateQuoteNumber(),
    quote_date: options.quoteDate || formatDateSwiss(),
    validity_days: options.validityDays || '30',

    // Informations client
    client_name: clientInfo.name,
    client_company: clientInfo.company || '',
    client_address: clientInfo.address,
    client_postal_code: clientInfo.postalCode,
    client_city: clientInfo.city,
    client_phone: clientInfo.phone || '',
    client_email: clientInfo.email || '',

    // Articles
    items: itemsWithTotals,

    // Totaux
    ...totals,

    // Informations complementaires
    execution_delay: options.executionDelay || '2 a 3 semaines apres acceptation du devis',
    notes: options.notes || ''
  };
}

/**
 * Genere un PDF via APITemplate.io
 */
async function generatePDF(data) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'X-API-KEY': APITEMPLATE_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        template_id: TEMPLATE_ID,
        data: data
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`APITemplate error: ${response.status} - ${error}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erreur lors de la generation du PDF:', error);
    throw error;
  }
}

// ========================================
// EXEMPLE D'UTILISATION
// ========================================

async function main() {
  console.log('Generation d\'un devis PDF...\n');

  // 1. Informations client
  const clientInfo = {
    name: 'Jean Dupont',
    company: 'Dupont SA',
    address: 'Rue de la Gare 15',
    postalCode: '2735',
    city: 'Malleray',
    phone: '+41 32 123 45 67',
    email: 'jean.dupont@example.com'
  };

  // 2. Liste des articles
  const items = [
    {
      name: 'Renovation complete salle de bain',
      description: 'Demontage existant, pose carrelage mur et sol, installation sanitaires',
      quantity: '1',
      unit: 'forfait',
      unit_price: '12500.00'
    },
    {
      name: 'Robinetterie premium Grohe',
      description: 'Mitigeur lavabo + mitigeur douche thermostatique',
      quantity: '2',
      unit: 'pc',
      unit_price: '450.00'
    },
    {
      name: 'Receveur de douche extra-plat',
      description: '120x80cm en resine, blanc, avec bonde',
      quantity: '1',
      unit: 'pc',
      unit_price: '650.00'
    }
  ];

  // 3. Options supplementaires
  const options = {
    validityDays: '30',
    executionDelay: '3 a 4 semaines apres acceptation du devis',
    tvaRate: 7.7,
    notes: 'Les travaux necessitent un acces permanent a l\'eau et a l\'electricite. Prevoir une salle de bain de secours pendant la duree des travaux.'
  };

  // 4. Preparer les donnees
  const quoteData = prepareQuoteData(clientInfo, items, options);

  console.log('Donnees du devis:');
  console.log(JSON.stringify(quoteData, null, 2));
  console.log('\n---\n');

  // 5. Generer le PDF
  try {
    const result = await generatePDF(quoteData);

    console.log('PDF genere avec succes !');
    console.log('Download URL:', result.download_url);
    console.log('Transaction ID:', result.transaction_ref);

    return result;
  } catch (error) {
    console.error('Echec de la generation:', error.message);
    throw error;
  }
}

// Executer si lance directement
if (require.main === module) {
  main()
    .then(() => {
      console.log('\nTermine !');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\nErreur:', error);
      process.exit(1);
    });
}

// Exporter les fonctions pour utilisation externe
module.exports = {
  calculateTotals,
  calculateItemTotal,
  generateQuoteNumber,
  formatDateSwiss,
  prepareQuoteData,
  generatePDF
};
