require('dotenv').config();
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

const apiKey = process.env.ALCHEMY_API_KEY;
const webhookId = process.env.WEBHOOK_ID;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function getNewOwnerAddresses() {
  const { data, error } = await supabase
    .from('switchboxes')
    .select('owner_address', { distinct: true });
  if (error) throw error;
  return data.map(row => row.owner_address);
}

async function addAddressesToWebhook(addresses) {
  const response = await axios.put(
    `https://dashboard.alchemy.com/api/update-webhook-addresses`,
    {
      webhook_id: webhookId,
      addresses_to_add: addresses,
      addresses_to_remove: []
    },
    {
      headers: {
        'X-API-Key': apiKey
      }
    }
  );
  console.log('Addresses added:', response.data);
}

(async () => {
  try {
    const newAddresses = await getNewOwnerAddresses();
    await addAddressesToWebhook(newAddresses);
  } catch (error) {
    console.error('Error:', error);
  }
})();