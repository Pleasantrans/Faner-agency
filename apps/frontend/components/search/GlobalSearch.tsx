'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { Search, X, FileText, Package, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  type: 'content' | 'product' | 'lead';
  id: string;
  title: string;
  subtitle: string;
  url: string;
  icon: any;
}

export function GlobalSearch() {
  const router = useRouter();
  const supabase = createClient();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Keyboard shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userData } = await supabase
        .from('users')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!userData?.workspace_id) return;

      const wsId = userData.workspace_id;
      const searchResults: SearchResult[] = [];

      // Search content
      const { data: content } = await supabase
        .from('content_library')
        .select('id, type, content_data')
        .eq('workspace_id', wsId)
        .ilike('content_data->>text', `%${searchQuery}%`)
        .limit(5);

      if (content) {
        content.forEach((item: any) => {
          searchResults.push({
            type: 'content',
            id: item.id,
            title: item.content_data?.text?.substring(0, 60) || 'Content',
            subtitle: `Type: ${item.type}`,
            url: '/ht/client/content',
            icon: FileText,
          });
        });
      }

      // Search products
      const { data: products } = await supabase
        .from('products')
        .select('id, name, category, platform')
        .eq('workspace_id', wsId)
        .ilike('name', `%${searchQuery}%`)
        .limit(5);

      if (products) {
        products.forEach((item: any) => {
          searchResults.push({
            type: 'product',
            id: item.id,
            title: item.name,
            subtitle: `${item.platform} - ${item.category}`,
            url: '/ht/client/products',
            icon: Package,
          });
        });
      }

      // Search leads
      const { data: leads } = await supabase
        .from('leads')
        .select('id, full_name, email, source')
        .eq('workspace_id', wsId)
        .or(`full_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`)
        .limit(5);

      if (leads) {
        leads.forEach((item: any) => {
          searchResults.push({
            type: 'lead',
            id: item.id,
            title: item.full_name,
            subtitle: `${item.email} - ${item.source}`,
            url: '/ht/client/leads',
            icon: Users,
          });
        });
      }

      setResults(searchResults);
      setSelectedIndex(0);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  // Navigate to result
  const navigateToResult = (result: SearchResult) => {
    router.push(result.url);
    setIsOpen(false);
    setQuery('');
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        navigateToResult(results[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300 transition-all text-sm"
      >
        <Search className="w-4 h-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-800 text-xs text-slate-500">
          ⌘K
        </kbd>
      </button>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50"
        onClick={() => setIsOpen(false)}
      />

      {/* Search Modal */}
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
        <div className="w-full max-w-2xl mx-4 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 p-4 border-b border-slate-800">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche kontni, pwodwi, leads..."
              className="flex-1 bg-transparent text-slate-100 outline-none placeholder-slate-500"
              autoFocus
            />
            <button
              onClick={() => {
                setIsOpen(false);
                setQuery('');
              }}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-sm text-slate-400 mt-2">Ap chèche...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="p-8 text-center">
                {query.length === 0 ? (
                  <>
                    <Search className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-400">Tape pou kòmanse chèche</p>
                    <div className="flex items-center justify-center gap-4 mt-4 text-xs text-slate-500">
                      <kbd className="px-2 py-1 rounded bg-slate-800">↑↓</kbd> navigate
                      <kbd className="px-2 py-1 rounded bg-slate-800">↵</kbd> select
                      <kbd className="px-2 py-1 rounded bg-slate-800">esc</kbd> close
                    </div>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-400">Pa gen rezilta pou "{query}"</p>
                  </>
                )}
              </div>
            ) : (
              <div className="p-2">
                {results.map((result, index) => {
                  const Icon = result.icon;
                  const isSelected = index === selectedIndex;
                  
                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => navigateToResult(result)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                        isSelected
                          ? 'bg-emerald-500/10 border border-emerald-500/30'
                          : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-emerald-500/20' : 'bg-slate-800'
                      }`}>
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          isSelected ? 'text-emerald-300' : 'text-slate-200'
                        }`}>
                          {result.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{result.subtitle}</p>
                      </div>
                      {isSelected && (
                        <ArrowRight className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {results.length > 0 && (
            <div className="flex items-center justify-between p-3 border-t border-slate-800 text-xs text-slate-500">
              <span>{results.length} rezilta</span>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 rounded bg-slate-800">⌘K</kbd>
                <span>to search</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

