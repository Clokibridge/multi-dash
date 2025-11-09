import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { shopDomain, accessToken } = req.body;

  if (!shopDomain || !accessToken) {
    return res.status(400).json({ 
      error: 'Shop domain et access token requis' 
    });
  }

  try {
    // Test simple : récupérer les infos de la boutique
    const shopUrl = `https://${shopDomain}/admin/api/2024-01/shop.json`;
    
    const response = await fetch(shopUrl, {
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ 
        success: false,
        error: `Erreur Shopify: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    
    res.status(200).json({
      success: true,
      shop: {
        name: data.shop.name,
        domain: data.shop.domain,
        email: data.shop.email,
        currency: data.shop.currency,
        timezone: data.shop.timezone,
      }
    });
  } catch (error: any) {
    console.error('Erreur test connexion:', error);
    res.status(500).json({ 
      success: false,
      error: 'Erreur lors du test de connexion',
      details: error.message 
    });
  }
}
