import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Store, DollarSign, ShoppingBag, ArrowLeft, RefreshCw, Award } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getShops, Shop } from '@/lib/shopStorage';

interface ShopSalesData {
  shop: Shop;
  currentPeriod: {
    total: number;
    orders: number;
  };
  previousPeriod: {
    total: number;
    orders: number;
  };
  growthPercentage: number;
  currency: string;
}

export default function GeneralDashboard() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopsData, setShopsData] = useState<ShopSalesData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 30),
    end: new Date(),
  });

  useEffect(() => {
    const allShops = getShops();
    if (allShops.length === 0) {
      setError('Aucune boutique configurée');
      setLoading(false);
    } else {
      setShops(allShops);
      fetchAllShopsData(allShops);
    }
  }, [dateRange]);

  const fetchAllShopsData = async (shopsList: Shop[]) => {
    setLoading(true);
    setError(null);

    try {
      const promises = shopsList.map(async (shop) => {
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
          throw new Error(`Erreur pour ${shop.name}`);
        }

        const data = await response.json();
        return {
          shop,
          currentPeriod: data.currentPeriod,
          previousPeriod: data.previousPeriod,
          growthPercentage: data.growthPercentage,
          currency: data.currency,
        };
      });

      const results = await Promise.all(promises);
      setShopsData(results);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getTotalStats = () => {
    const total = {
      currentSales: 0,
      previousSales: 0,
      currentOrders: 0,
      previousOrders: 0,
    };

    shopsData.forEach(data => {
      total.currentSales += data.currentPeriod.total;
      total.previousSales += data.previousPeriod.total;
      total.currentOrders += data.currentPeriod.orders;
      total.previousOrders += data.previousPeriod.orders;
    });

    const growthPercentage = total.previousSales > 0
      ? ((total.currentSales - total.previousSales) / total.previousSales) * 100
      : 0;

    return { ...total, growthPercentage };
  };

  const formatCurrency = (value: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getTopShops = () => {
    return [...shopsData]
      .sort((a, b) => b.currentPeriod.total - a.currentPeriod.total)
      .slice(0, 5);
  };

  const getChartData = () => {
    return shopsData.map(data => ({
      name: data.shop.name,
      sales: data.currentPeriod.total,
      orders: data.currentPeriod.orders,
    }));
  };

  const getPieChartData = () => {
    return shopsData.map(data => ({
      name: data.shop.name,
      value: data.currentPeriod.total,
    }));
  };

  const COLORS = ['#0ea5e9', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1', '#ef4444'];

  if (loading && shopsData.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error && shops.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">Erreur</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  const totalStats = getTotalStats();
  const topShops = getTopShops();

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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Général</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Vue d'ensemble de toutes vos boutiques</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded">
              <Store className="w-4 h-4" />
              {shops.length} boutique{shops.length > 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filtres de date */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6 flex items-center gap-4 flex-wrap transition-colors">
          <div className="flex items-center gap-2">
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
              className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded px-3 py-2 text-sm"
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
              className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={() => fetchAllShopsData(shops)}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>

        {/* Stats globales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">CA Total</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalStats.currentSales)}
            </p>
            <p className={`text-sm font-semibold mt-2 flex items-center gap-1 ${
              totalStats.growthPercentage >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              <TrendingUp className="w-4 h-4" />
              {Math.abs(Math.round(totalStats.growthPercentage))}% vs période précédente
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                <ShoppingBag className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Commandes</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {totalStats.currentOrders}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Toutes boutiques confondues
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
                <Store className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Panier Moyen</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalStats.currentOrders > 0 ? totalStats.currentSales / totalStats.currentOrders : 0)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Par commande
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-orange-100 dark:bg-orange-900 p-3 rounded-lg">
                <Award className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium">Top Boutique</h3>
            </div>
            <p className="text-xl font-bold text-gray-900 dark:text-white truncate">
              {topShops[0]?.shop.name || 'N/A'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {topShops[0] ? formatCurrency(topShops[0].currentPeriod.total, topShops[0].currency) : ''}
            </p>
          </div>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Bar chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">CA par boutique</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-600" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#6b7280"
                    className="dark:stroke-gray-400"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    className="dark:stroke-gray-400"
                    style={{ fontSize: '12px' }}
                    tickFormatter={(value) => value >= 1000 ? `${value / 1000}k` : value}
                  />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                    labelStyle={{ color: '#111827', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="sales" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Répartition des ventes</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={getPieChartData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getPieChartData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top boutiques */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow transition-colors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500" />
            Top 5 Boutiques
          </h3>
          <div className="space-y-4">
            {topShops.map((data, index) => (
              <div 
                key={data.shop.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition cursor-pointer"
                onClick={() => router.push(`/dashboard/${data.shop.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{data.shop.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{data.shop.domain}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(data.currentPeriod.total, data.currency)}
                  </p>
                  <p className={`text-sm font-semibold flex items-center justify-end gap-1 ${
                    data.growthPercentage >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    <TrendingUp className="w-4 h-4" />
                    {Math.abs(data.growthPercentage)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
