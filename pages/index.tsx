import { useState, useEffect } from 'react';
import { Store, Plus, Settings, BarChart3, Trash2, Eye, CheckCircle, XCircle, Moon, Sun, TrendingUp } from 'lucide-react';
import { getShops, saveShop, deleteShop, Shop } from '@/lib/shopStorage';
import { useRouter } from 'next/router';
import { useTheme } from '@/contexts/ThemeContext';

type Tab = 'shops' | 'config' | 'general';

export default function Home() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('shops');
  const [shops, setShops] = useState<Shop[]>([]);
  
  // État du formulaire de configuration
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    accessToken: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    setShops(getShops());
  }, []);

  const handleTestConnection = async () => {
    if (!formData.domain || !formData.accessToken) {
      setTestResult({ success: false, message: 'Remplis tous les champs' });
      return;
    }

    setIsLoading(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/shopify/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopDomain: formData.domain,
          accessToken: formData.accessToken,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setTestResult({ 
          success: true, 
          message: `✓ Connexion réussie à ${data.shop.name}!` 
        });
      } else {
        setTestResult({ 
          success: false, 
          message: `✗ ${data.error || 'Erreur de connexion'}` 
        });
      }
    } catch (error) {
      setTestResult({ 
        success: false, 
        message: '✗ Erreur réseau' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveShop = async () => {
    if (!formData.name || !formData.domain || !formData.accessToken) {
      alert('Tous les champs sont requis');
      return;
    }

    setIsLoading(true);

    try {
      // Test de connexion avant de sauvegarder
      const response = await fetch('/api/shopify/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopDomain: formData.domain,
          accessToken: formData.accessToken,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        alert('Impossible de se connecter à cette boutique. Vérifie tes credentials.');
        setIsLoading(false);
        return;
      }

      // Sauvegarder la boutique
      const newShop = saveShop({
        name: formData.name,
        domain: formData.domain,
        accessToken: formData.accessToken,
        currency: data.shop.currency,
        email: data.shop.email,
      });

      setShops(getShops());
      setFormData({ name: '', domain: '', accessToken: '' });
      setTestResult({ success: true, message: '✓ Boutique ajoutée avec succès!' });
      
      // Passer automatiquement à l'onglet boutiques
      setTimeout(() => {
        setActiveTab('shops');
      }, 1500);
    } catch (error) {
      alert('Erreur lors de l\'ajout de la boutique');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteShop = (id: string) => {
    if (confirm('Supprimer cette boutique ?')) {
      deleteShop(id);
      setShops(getShops());
    }
  };

  const handleViewDashboard = (shopId: string) => {
    router.push(`/dashboard/${shopId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Shopify Multi-Boutiques</h1>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-6 mt-6">
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('shops')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
              activeTab === 'shops'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            Mes Boutiques {shops.length > 0 && `(${shops.length})`}
          </button>
          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
              activeTab === 'general'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
            disabled={shops.length === 0}
          >
            <TrendingUp className="w-5 h-5" />
            Dashboard Général
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
              activeTab === 'config'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Settings className="w-5 h-5" />
            Configuration
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'general' && (
          <div>
            {shops.length === 0 ? (
              <div className="text-center py-16">
                <TrendingUp className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Aucune boutique</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">Ajoute au moins une boutique pour voir le dashboard général</p>
                <button
                  onClick={() => setActiveTab('config')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Ajouter une boutique
                </button>
              </div>
            ) : (
              <div className="text-center py-8">
                <button
                  onClick={() => router.push('/dashboard/general')}
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-3 text-lg font-semibold shadow-lg"
                >
                  <TrendingUp className="w-6 h-6" />
                  Voir le Dashboard Général
                </button>
                <p className="text-gray-600 dark:text-gray-400 mt-4">
                  Vue d'ensemble de toutes vos {shops.length} boutique{shops.length > 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'shops' && (
          <div>
            {shops.length === 0 ? (
              <div className="text-center py-16">
                <Store className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Aucune boutique configurée</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">Commence par ajouter ta première boutique Shopify</p>
                <button
                  onClick={() => setActiveTab('config')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Ajouter une boutique
                </button>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Mes boutiques Shopify</h2>
                  <button
                    onClick={() => setActiveTab('config')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Nouvelle boutique
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shops.map((shop) => (
                    <div key={shop.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition border border-gray-200 dark:border-gray-700">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{shop.name}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{shop.domain}</p>
                          {shop.email && (
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{shop.email}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {shop.currency}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDashboard(shop.id)}
                          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition inline-flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Voir Dashboard
                        </button>
                        <button
                          onClick={() => handleDeleteShop(shop.id)}
                          className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-2 rounded hover:bg-red-100 dark:hover:bg-red-900/40 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 text-xs text-gray-500 dark:text-gray-500">
                        Ajoutée le {new Date(shop.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'config' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 border border-gray-200 dark:border-gray-700 transition-colors">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Ajouter une boutique Shopify</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">Configure les accès à ta boutique Shopify</p>

              <div className="space-y-6">
                {/* Nom de la boutique */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nom de la boutique
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ma boutique"
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Un nom pour identifier ta boutique</p>
                </div>

                {/* Shop Domain */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Shop Domain
                  </label>
                  <input
                    type="text"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    placeholder="ton-store.myshopify.com"
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Format : ton-store.myshopify.com</p>
                </div>

                {/* Access Token */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Admin API Access Token
                  </label>
                  <input
                    type="password"
                    value={formData.accessToken}
                    onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
                    placeholder="shpat_xxxxxxxxxxxxx"
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Token de l'Admin API de Shopify</p>
                </div>

                {/* Test Result */}
                {testResult && (
                  <div className={`p-4 rounded-lg flex items-center gap-3 ${
                    testResult.success 
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800' 
                      : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'
                  }`}>
                    {testResult.success ? (
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 flex-shrink-0" />
                    )}
                    <span className="text-sm font-medium">{testResult.message}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleTestConnection}
                    disabled={isLoading}
                    className="flex-1 border-2 border-blue-600 dark:border-blue-500 text-blue-600 dark:text-blue-400 px-6 py-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition font-medium disabled:opacity-50"
                  >
                    {isLoading ? 'Test en cours...' : 'Tester la connexion'}
                  </button>
                  <button
                    onClick={handleSaveShop}
                    disabled={isLoading || !testResult?.success}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-blue-900 dark:text-blue-400 mb-2">📝 Comment obtenir ton Access Token ?</h3>
                <ol className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-decimal list-inside">
                  <li>Va dans ton admin Shopify → Settings</li>
                  <li>Apps and sales channels → Develop apps</li>
                  <li>Create an app</li>
                  <li>Configure Admin API avec permission "read_orders"</li>
                  <li>Install app et copie l'Admin API access token</li>
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
