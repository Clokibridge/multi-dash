import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, RefreshCw, ArrowLeft, Calendar, ShoppingBag, DollarSign } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getShopById, Shop } from '@/lib/shopStorage';

interface SalesData {
  currentPeriod: {
    total: number;
    orders: number;
    chartData: Array<{ date: string; sales: number; orders: number }>;
  };
  previousPeriod: {
    total: number;
    orders: number;
    chartData: Array<{ date: string; sales: number; orders: number }>;
  };
  growthPercentage: number;
  currency: string;
}

export default function ShopDashboard() {
  const router = useRouter();
  const { shopId } = router.query;
  
  const [shop, setShop] = useState<Shop | null>(null);
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 30),
    end: new Date(),
  });

  useEffect(() => {
    if (shopId && typeof shopId === 'string') {
      const foundShop = getShopById(shopId);
      if (foundShop) {
        setShop(foundShop);
      } else {
        setError('Boutique non trouvée');
        setLoading(false);
      }
    }
  }, [shopId]);

  useEffect(() => {
    if (shop) {
      fetchSalesData();
    }
  }, [shop, dateRange]);

  const fetchSalesData = async () => {
    if (!shop) return;

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/shopify/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopDomain: shop.domain,
          accessToken: shop.accessToken,
          startDate: dateRange.start.toISOString(),
          endDate: dateRange.end.toISOString(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des données');
      }
      
      const data = await response.json();
      setSalesData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: salesData?.currency || shop?.currency || 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatChartData = () => {
    if (!salesData) return [];
    
    const currentData = salesData.currentPeriod.chartData;
    const previousData = salesData.previousPeriod.chartData;
    
    return currentData.map((current, index) => ({
      date: format(new Date(current.date), 'MMM d', { locale: fr }),
      currentSales: current.sales,
      previousSales: previousData[index]?.sales || 0,
    }));
  };

  if (loading && !salesData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error && !shop) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Erreur</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
          >
            Retour aux boutiques
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{shop?.name}</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">{shop?.domain}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded">
              {shop?.currency}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filtres de date */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6 flex items-center gap-4 flex-wrap transition-colors border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Période :</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={dateRange.start ? format(dateRange.start, 'yyyy-MM-dd') : ''}
              onChange={(e) => {
                const newDate = new Date(e.target.value);
                if (!isNaN(newDate.getTime())) {
                  setDateRange({ ...dateRange, start: newDate });
                }
              }}
              className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <span className="text-gray-500 dark:text-gray-400">→</span>
            <input
              type="date"
              value={dateRange.end ? format(dateRange.end, 'yyyy-MM-dd') : ''}
              onChange={(e) => {
                const newDate = new Date(e.target.value);
                if (!isNaN(newDate.getTime())) {
                  setDateRange({ ...dateRange, end: newDate });
                }
              }}
              className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <button
            onClick={fetchSalesData}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
            <h3 className="text-red-900 dark:text-red-400 font-semibold mb-2">Erreur</h3>
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        ) : salesData ? (
          <>
            {/* Carte principale des ventes */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700 transition-colors">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-2">Ventes totales</h2>
                  <div className="flex items-baseline gap-3">
                    <span className="text-5xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(salesData.currentPeriod.total)}
                    </span>
                    <span className={`flex items-center gap-1 text-xl font-semibold ${
                      salesData.growthPercentage >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {salesData.growthPercentage >= 0 ? (
                        <TrendingUp className="w-6 h-6" />
                      ) : (
                        <TrendingDown className="w-6 h-6" />
                      )}
                      {Math.abs(salesData.growthPercentage)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Graphique */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={formatChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-600" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#6b7280"
                      className="dark:stroke-gray-400"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      className="dark:stroke-gray-400"
                      style={{ fontSize: '12px' }}
                      tickFormatter={(value) => {
                        if (value >= 1000) return `${value / 1000}k`;
                        return value;
                      }}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '12px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="currentSales" 
                      stroke="#0ea5e9" 
                      strokeWidth={3}
                      name="Période actuelle"
                      dot={{ fill: '#0ea5e9', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="previousSales" 
                      stroke="#cbd5e1" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Période précédente"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Stats en grille */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Commandes période actuelle */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                    <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Commandes</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {salesData.currentPeriod.orders}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Période actuelle</p>
              </div>
              
              {/* Panier moyen */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Panier moyen</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(
                    salesData.currentPeriod.total / (salesData.currentPeriod.orders || 1)
                  )}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Par commande</p>
              </div>
              
              {/* Période précédente - CA */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  </div>
                  <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">CA Précédent</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(salesData.previousPeriod.total)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Période précédente</p>
              </div>
              
              {/* Période précédente - Commandes */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
                    <ShoppingBag className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Cmd Précédentes</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {salesData.previousPeriod.orders}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Période précédente</p>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
