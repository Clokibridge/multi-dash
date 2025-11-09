import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { shopDomain, accessToken, startDate, endDate } = req.body;

  if (!shopDomain || !accessToken) {
    return res.status(400).json({ 
      error: 'Shop domain et access token requis' 
    });
  }

  try {
    // Calculer les dates pour la période actuelle et précédente
    const now = new Date();
    const currentStart = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const currentEnd = endDate ? new Date(endDate) : now;
    
    // Période précédente (même durée)
    const periodDuration = currentEnd.getTime() - currentStart.getTime();
    const previousStart = new Date(currentStart.getTime() - periodDuration);
    const previousEnd = new Date(currentStart.getTime() - 1);

    // Appel à l'API Shopify pour la période actuelle
    const currentOrdersUrl = `https://${shopDomain}/admin/api/2024-01/orders.json?status=any&created_at_min=${currentStart.toISOString()}&created_at_max=${currentEnd.toISOString()}&limit=250`;
    
    const currentResponse = await fetch(currentOrdersUrl, {
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    });

    if (!currentResponse.ok) {
      const errorText = await currentResponse.text();
      throw new Error(`Shopify API error: ${currentResponse.status} - ${errorText}`);
    }

    const currentData = await currentResponse.json();
    
    // Appel pour la période précédente
    const previousOrdersUrl = `https://${shopDomain}/admin/api/2024-01/orders.json?status=any&created_at_min=${previousStart.toISOString()}&created_at_max=${previousEnd.toISOString()}&limit=250`;
    
    const previousResponse = await fetch(previousOrdersUrl, {
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    });

    const previousData = previousResponse.ok ? await previousResponse.json() : { orders: [] };

    // Calculer les ventes totales
    const currentTotal = currentData.orders.reduce((sum: number, order: any) => {
      return sum + parseFloat(order.total_price || 0);
    }, 0);

    const previousTotal = previousData.orders.reduce((sum: number, order: any) => {
      return sum + parseFloat(order.total_price || 0);
    }, 0);

    // Calculer le pourcentage de croissance
    const growthPercentage = previousTotal > 0 
      ? ((currentTotal - previousTotal) / previousTotal) * 100 
      : 0;

    // Grouper les commandes par jour
    const dailySales: { [key: string]: { total: number; count: number } } = {};
    
    currentData.orders.forEach((order: any) => {
      const date = new Date(order.created_at).toISOString().split('T')[0];
      if (!dailySales[date]) {
        dailySales[date] = { total: 0, count: 0 };
      }
      dailySales[date].total += parseFloat(order.total_price || 0);
      dailySales[date].count += 1;
    });

    // Convertir en array pour le graphique
    const chartData = Object.entries(dailySales)
      .map(([date, data]) => ({
        date,
        sales: data.total,
        orders: data.count,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Même chose pour la période précédente
    const previousDailySales: { [key: string]: { total: number; count: number } } = {};
    
    previousData.orders.forEach((order: any) => {
      const date = new Date(order.created_at).toISOString().split('T')[0];
      if (!previousDailySales[date]) {
        previousDailySales[date] = { total: 0, count: 0 };
      }
      previousDailySales[date].total += parseFloat(order.total_price || 0);
      previousDailySales[date].count += 1;
    });

    const previousChartData = Object.entries(previousDailySales)
      .map(([date, data]) => ({
        date,
        sales: data.total,
        orders: data.count,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    res.status(200).json({
      currentPeriod: {
        total: currentTotal,
        orders: currentData.orders.length,
        chartData,
      },
      previousPeriod: {
        total: previousTotal,
        orders: previousData.orders.length,
        chartData: previousChartData,
      },
      growthPercentage: Math.round(growthPercentage),
      currency: currentData.orders[0]?.currency || 'EUR',
    });
  } catch (error: any) {
    console.error('Erreur API Shopify:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la récupération des données Shopify',
      details: error.message 
    });
  }
}
