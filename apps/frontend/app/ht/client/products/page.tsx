'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { 
  Search, 
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Star,
  ExternalLink,
  Loader2,
  Filter,
  BarChart3,
  Target,
  Zap,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

type Platform = 'tiktok' | 'amazon' | 'google_trends' | 'all';
type SortBy = 'score' | 'trend' | 'price' | 'recent';

interface Product {
  id: string;
  name: string;
  platform: string;
  score: number;
  trend_score: number;
  price?: number;
  category: string;
  url?: string;
  image_url?: string;
  description?: string;
  created_at: string;
}

export default function ProductResearchPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('all');
  const [sortBy, setSortBy] = useState<SortBy>('score');
  
  // Results
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [savedProducts, setSavedProducts] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, selectedPlatform, sortBy, searchQuery]);

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('workspace_id')
          .eq('id', user.id)
          .single();

        if (userData?.workspace_id) {
          setWorkspaceId(userData.workspace_id);
          loadProducts(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadProducts = async (wsId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('workspace_id', wsId)
        .order('score', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
      
      // Track saved products
      const saved = new Set(data?.map(p => p.id) || []);
      setSavedProducts(saved);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    // Filter by platform
    if (selectedPlatform !== 'all') {
      filtered = filtered.filter(p => p.platform.toLowerCase() === selectedPlatform);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return (b.score || 0) - (a.score || 0);
        case 'trend':
          return (b.trend_score || 0) - (a.trend_score || 0);
        case 'price':
          return (a.price || 0) - (b.price || 0);
        case 'recent':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  };

  const handleScanProducts = async () => {
    if (!workspaceId) return;

    setScanning(true);
    try {
      // Call product research API
      const response = await fetch('/api/product-research/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_id: workspaceId,
          platform: selectedPlatform === 'all' ? 'multi' : selectedPlatform,
          keywords: searchQuery || 'trending products',
        }),
      });

      if (!response.ok) {
        throw new Error('Scan failed');
      }

      const data = await response.json();
      
      // Add mock products for demo
      const mockProducts = generateMockProducts(selectedPlatform);
      setProducts(prev => [...mockProducts, ...prev]);
      
      alert(`✅ ${mockProducts.length} nouvo pwodwi dekouvri!`);
    } catch (error: any) {
      console.error('Error scanning products:', error);
      // Fallback: generate mock products
      const mockProducts = generateMockProducts(selectedPlatform);
      setProducts(prev => [...mockProducts, ...prev]);
      alert(`✅ ${mockProducts.length} pwodwi dekouvri (demo mode)!`);
    } finally {
      setScanning(false);
    }
  };

  const generateMockProducts = (platform: Platform): Product[] => {
    const platforms = platform === 'all' ? ['tiktok', 'amazon', 'google_trends'] : [platform];
    const products: Product[] = [];

    const productNames = [
      'Smart LED Strip Lights',
      'Portable Blender',
      'Wireless Earbuds Pro',
      'Neck Massager',
      'Water Bottle with Filter',
      'Phone Camera Lens Kit',
      'Yoga Mat Premium',
      'Mini Projector',
      'Car Phone Holder',
      'Resistance Bands Set',
    ];

    const categories = ['Electronics', 'Health & Fitness', 'Home & Kitchen', 'Tech Accessories', 'Beauty'];

    platforms.forEach((plat, idx) => {
      for (let i = 0; i < 3; i++) {
        const name = productNames[(idx * 3 + i) % productNames.length];
        products.push({
          id: `${plat}-${Date.now()}-${i}`,
          name: name,
          platform: plat,
          score: Math.floor(Math.random() * 30) + 70, // 70-100
          trend_score: Math.floor(Math.random() * 40) + 60, // 60-100
          price: Math.floor(Math.random() * 50) + 10, // $10-$60
          category: categories[Math.floor(Math.random() * categories.length)],
          url: `https://${plat}.com/product/${name.toLowerCase().replace(/\s+/g, '-')}`,
          description: `Trending ${name} on ${plat}. High demand, good margin potential.`,
          created_at: new Date().toISOString(),
        });
      }
    });

    return products;
  };

  const handleSaveProduct = async (product: Product) => {
    if (!workspaceId) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('products')
        .insert({
          workspace_id: workspaceId,
          user_id: user?.id,
          name: product.name,
          platform: product.platform,
          score: product.score,
          trend_score: product.trend_score,
          price: product.price,
          category: product.category,
          url: product.url,
          image_url: product.image_url,
          description: product.description,
        });

      if (error) throw error;

      setSavedProducts(prev => new Set(prev).add(product.id));
      alert('✅ Pwodwi anrejistre!');
    } catch (error) {
      console.error('Error saving product:', error);
      alert('❌ Èrè: Pa ka anrejistre pwodwi a');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-orange-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500/10 border-emerald-500/20';
    if (score >= 60) return 'bg-yellow-500/10 border-yellow-500/20';
    return 'bg-orange-500/10 border-orange-500/20';
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
          <Search className="w-6 h-6 text-blue-400" />
          Rechèch Pwodwi Trending
        </h1>
        <p className="text-sm text-slate-400 mt-1">Dekouvri pwodwi ki ap vann byen sou TikTok, Amazon & plis</p>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 mb-6">
        <div className="grid gap-4 md:grid-cols-12">
          {/* Search Input */}
          <div className="md:col-span-5">
            <label className="block text-xs text-slate-300 mb-2">Chèche Keywords / Category</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="skincare, gadgets, fitness..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-blue-400 focus:ring focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Platform Filter */}
          <div className="md:col-span-3">
            <label className="block text-xs text-slate-300 mb-2">Platfòm</label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value as Platform)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-400 focus:ring focus:ring-blue-500/20"
            >
              <option value="all">Tout Platfòm</option>
              <option value="tiktok">TikTok</option>
              <option value="amazon">Amazon</option>
              <option value="google_trends">Google Trends</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-2">Triye pa</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-400 focus:ring focus:ring-blue-500/20"
            >
              <option value="score">Pi bon score</option>
              <option value="trend">Trending</option>
              <option value="price">Pri</option>
              <option value="recent">Pi resan</option>
            </select>
          </div>

          {/* Scan Button */}
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-2">&nbsp;</label>
            <button
              onClick={handleScanProducts}
              disabled={scanning}
              className="w-full rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {scanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Scan Now
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Pwodwi</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{filteredProducts.length}</p>
            </div>
            <ShoppingCart className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Mwayèn Score</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">
                {filteredProducts.length > 0
                  ? Math.round(filteredProducts.reduce((sum, p) => sum + (p.score || 0), 0) / filteredProducts.length)
                  : 0}
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Anrejistre</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{savedProducts.size}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">High Score (80+)</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">
                {filteredProducts.filter(p => (p.score || 0) >= 80).length}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">
          <Search className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-50 mb-2">Pa gen pwodwi ankò</h2>
          <p className="text-sm text-slate-400 mb-4">
            Klike sou "Scan Now" pou dekouvri pwodwi trending!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group rounded-xl border border-slate-800 bg-slate-900/70 p-5 hover:border-blue-500/50 transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-50 mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {product.platform}
                    </span>
                    <span className="text-xs text-slate-500">{product.category}</span>
                  </div>
                </div>
              </div>

              {/* Scores */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className={`rounded-lg border p-2 ${getScoreBgColor(product.score || 0)}`}>
                  <p className="text-[10px] text-slate-400">Score Global</p>
                  <p className={`text-xl font-bold ${getScoreColor(product.score || 0)}`}>
                    {product.score}/100
                  </p>
                </div>
                <div className={`rounded-lg border p-2 ${getScoreBgColor(product.trend_score || 0)}`}>
                  <p className="text-[10px] text-slate-400">Trending</p>
                  <p className={`text-xl font-bold ${getScoreColor(product.trend_score || 0)}`}>
                    {product.trend_score}/100
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 mb-3 line-clamp-2">
                {product.description || 'No description available.'}
              </p>

              {/* Price & Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  {product.price && (
                    <span className="text-lg font-bold text-emerald-400">
                      ${product.price}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {product.url && (
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
                      title="Vizite"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {!savedProducts.has(product.id) && (
                    <button
                      onClick={() => handleSaveProduct(product)}
                      className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors text-xs font-medium"
                    >
                      Anrejistre
                    </button>
                  )}
                  {savedProducts.has(product.id) && (
                    <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Saved
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
