'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { 
  Sparkles, 
  Calendar, 
  FileText, 
  Image as ImageIcon,
  Video,
  Loader2,
  Save,
  Eye,
  Trash2,
  Copy,
  Download,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';

type ContentType = 'post' | 'script' | 'carousel' | 'email' | 'caption';
type Platform = 'facebook' | 'instagram' | 'tiktok' | 'twitter' | 'linkedin' | 'whatsapp';

interface ContentTemplate {
  id: string;
  name: string;
  type: ContentType;
  platform: Platform;
  description: string;
  icon: any;
}

const templates: ContentTemplate[] = [
  { id: '1', name: 'TikTok Script', type: 'script', platform: 'tiktok', description: 'Script video pou TikTok (15-60s)', icon: Video },
  { id: '2', name: 'Instagram Caption', type: 'caption', platform: 'instagram', description: 'Caption pou Instagram post', icon: ImageIcon },
  { id: '3', name: 'Facebook Post', type: 'post', platform: 'facebook', description: 'Post komplet pou Facebook', icon: FileText },
  { id: '4', name: 'Email Marketing', type: 'email', platform: 'facebook', description: 'Email pou list ou', icon: FileText },
  { id: '5', name: 'LinkedIn Article', type: 'post', platform: 'linkedin', description: 'Professional post pou LinkedIn', icon: FileText },
  { id: '6', name: 'Instagram Carousel', type: 'carousel', platform: 'instagram', description: '5-10 slides pou carousel', icon: ImageIcon },
];

export default function ContentGenerationPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [loading, setLoading] = useState(false);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'quick' | 'planner' | 'history'>('quick');
  
  // Quick Generator State
  const [selectedTemplate, setSelectedTemplate] = useState<ContentTemplate | null>(null);
  const [productContext, setProductContext] = useState('');
  const [tone, setTone] = useState<'professional' | 'casual' | 'funny' | 'inspirational'>('casual');
  const [language, setLanguage] = useState<'HT' | 'EN' | 'ES'>('HT');
  const [generatedContent, setGeneratedContent] = useState('');
  
  // Content History
  const [contentHistory, setContentHistory] = useState<any[]>([]);

  useEffect(() => {
    loadUserData();
  }, []);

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
          loadContentHistory(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadContentHistory = async (wsId: string) => {
    try {
      const { data, error } = await supabase
        .from('content_library')
        .select('*')
        .eq('workspace_id', wsId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setContentHistory(data || []);
    } catch (error) {
      console.error('Error loading content history:', error);
    }
  };

  const handleGenerateContent = async () => {
    if (!selectedTemplate || !productContext) {
      alert('Tanpri chwazi yon template ak bay enfòmasyon pwodwi/topic');
      return;
    }

    setLoading(true);
    setGeneratedContent('');

    try {
      // Call AI generation API
      const response = await fetch('/api/content-ai/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedTemplate.type,
          platform: selectedTemplate.platform,
          product_info: productContext,
          tone: tone,
          language: language,
          workspace_id: workspaceId,
        }),
      });

      if (!response.ok) {
        throw new Error('Generation failed');
      }

      const data = await response.json();
      setGeneratedContent(data.content || data.text || 'Content generated successfully!');
    } catch (error: any) {
      console.error('Error generating content:', error);
      // Fallback to mock content for demo
      const mockContent = generateMockContent(selectedTemplate.type, productContext, tone);
      setGeneratedContent(mockContent);
    } finally {
      setLoading(false);
    }
  };

  const generateMockContent = (type: ContentType, context: string, tone: string): string => {
    const toneIntro = {
      professional: 'Bon jounen! 👔',
      casual: 'Salut zanmi! 👋',
      funny: 'Haha! Gade sa! 😂',
      inspirational: '✨ Lavi se bèl! ✨',
    }[tone];

    switch (type) {
      case 'script':
        return `${toneIntro}

🎬 SCRIPT TIKTOK (30s)

[0-3s] HOOK: "Ou pa pral kwè sa! 😱"
[4-10s] PROBLEM: Gen moun ki pa konnen ${context}...
[11-20s] SOLUTION: Men kijan pou ou fè l! [Montre pwodwi a]
[21-28s] CALL TO ACTION: Swiv mwen pou plis tips! 
[29-30s] OUTRO: Klike lyen nan bio! 🔥

#${context.split(' ')[0]} #trending #viral`;

      case 'caption':
        return `${toneIntro}

Mwen telman kontan pou pataje sa avèk ou! 🌟

${context} se yon bagay ki chanje lavi mwen TOTAL! Epi m vle ou benefisye tou! 💪

✨ 3 Rezon pou w eseye:
1️⃣ Rapid & fasil
2️⃣ Garanti satisfaction
3️⃣ Support 24/7

Klike sou lyen nan bio pou kòmanse! 🚀

#${context.split(' ')[0]} #motivation #success`;

      case 'post':
        return `${toneIntro}

📢 GADE NOUVO SA A! 📢

Mwen eksitew pou anons ${context}! 

Sa ap chanje fason ou wè bagay yo! Gen kèk semèn mwen ap travay sou sa, epi kounye a li prèt! 🎉

Kisa l ap bay ou:
✅ Rezilta rapid
✅ Facile a itilize  
✅ Sipò konplè

Premye 100 moun ki klike sou lyen an ap jwenn yon BONUS espesyal! 🎁

Pa rate sa! Klike isit la ⬇️
[LEN AN]

#${context.split(' ')[0]} #newproduct #exclusive`;

      case 'email':
        return `Suje: ${context} - Yon bagay ou pa ka rate! 🌟

Bonjou [NON],

Mwen espere w ap pase yon bon jou!

Mwen gen yon nouvo ekleran pou w: ${context} finalman disponib! 🎉

Sa vle di:
→ Pi rapid pase anvan
→ Pi bon kalite
→ Pi bon pri

Epi sa pa tout! Si w aji jodya, w ap jwenn:
🎁 20% rabè
🎁 Livrezon gratis
🎁 Bonus ekstra

Men sa w bezwen fè:
1. Klike sou boton anba a
2. Chwazi pakèt ou
3. Antre kòd: SPECIAL20

[BOTON: Profite Ofrè a Kounye a!]

Ofrè sa a fini nan 48 èdtan! ⏰

A pita!
[TON NON]

P.S. Si w gen kesyon, reponn email sa, m ap reponn nan 24 èdtan!`;

      case 'carousel':
        return `🎨 INSTAGRAM CAROUSEL (5 Slides)

SLIDE 1 (COVER):
${context} 
Swipe pou w aprann plis! 👉

SLIDE 2:
Kisa ${context} ye? 🤔
[Eksplikasyon kout]

SLIDE 3:
3 Rezon pou w eseye:
1️⃣ Rapid
2️⃣ Efikas
3️⃣ Abòdab

SLIDE 4:
Kijan pou w kòmanse? 📝
• Etap 1: [...]
• Etap 2: [...]
• Etap 3: [...]

SLIDE 5 (CALL TO ACTION):
Prèt pou kòmanse? 🚀
Klike lyen nan bio!
#${context.split(' ')[0]} #tutorial`;

      default:
        return 'Content generated!';
    }
  };

  const handleSaveContent = async () => {
    if (!generatedContent || !workspaceId) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('content_library')
        .insert({
          workspace_id: workspaceId,
          user_id: user?.id,
          type: selectedTemplate?.type || 'post',
          content_data: { text: generatedContent, platform: selectedTemplate?.platform },
          language: language,
          status: 'draft',
        });

      if (error) throw error;

      alert('✅ Kontni anrejistre!');
      loadContentHistory(workspaceId);
    } catch (error) {
      console.error('Error saving content:', error);
      alert('❌ Èrè: Pa ka anrejistre kontni a');
    }
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(generatedContent);
    alert('✅ Kopye nan clipboard!');
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-400" />
          Jenere Kontni AI
        </h1>
        <p className="text-sm text-slate-400 mt-1">Kreye kontni pwofesyonèl an yon klik!</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('quick')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'quick'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-4 h-4 inline mr-2" />
          Quick Generator
        </button>
        <button
          onClick={() => setActiveTab('planner')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'planner'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4 inline mr-2" />
          30-Day Planner
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'history'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4 inline mr-2" />
          Istwa ({contentHistory.length})
        </button>
      </div>

      {/* Content Area */}
      {activeTab === 'quick' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Generator */}
          <div className="space-y-6">
            {/* Template Selection */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-sm font-semibold text-slate-50 mb-4">1. Chwazi yon Template</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {templates.map((template) => {
                  const Icon = template.icon;
                  return (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                        selectedTemplate?.id === template.id
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        selectedTemplate?.id === template.id
                          ? 'bg-emerald-500/20'
                          : 'bg-slate-800'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          selectedTemplate?.id === template.id ? 'text-emerald-400' : 'text-slate-400'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${
                          selectedTemplate?.id === template.id ? 'text-emerald-400' : 'text-slate-200'
                        }`}>
                          {template.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{template.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Form */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-sm font-semibold text-slate-50 mb-4">2. Bay enfòmasyon</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-2">Pwodwi / Topic / Sèvis</label>
                  <textarea
                    value={productContext}
                    onChange={(e) => setProductContext(e.target.value)}
                    placeholder="Ekri enfòmasyon sou pwodwi ou, sèvis ou, oswa topic ou vle pale de..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20 resize-none"
                    rows={4}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-2">Ton / Style</label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value as any)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                    >
                      <option value="casual">Casual / Zanmitay</option>
                      <option value="professional">Professional / Seryez</option>
                      <option value="funny">Funny / Komik</option>
                      <option value="inspirational">Inspirational / Motivasyonèl</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-2">Lang</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as any)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                    >
                      <option value="HT">🇭🇹 Kreyòl Ayisyen</option>
                      <option value="EN">🇺🇸 English</option>
                      <option value="ES">🇪🇸 Español</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleGenerateContent}
                  disabled={loading || !selectedTemplate || !productContext}
                  className="w-full rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Ap jenere...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Jenere Kontni AI
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Preview */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-400" />
                Preview
              </h2>
              {generatedContent && (
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyContent}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-emerald-400 transition-colors"
                    title="Kopye"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSaveContent}
                    className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                    title="Anrejistre"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="min-h-[400px] rounded-lg border border-slate-800 bg-slate-950/80 p-4">
              {loading ? (
                <div className="flex items-center justify-center h-[400px]">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-3" />
                    <p className="text-sm text-slate-400">AI ap travay sou kontni ou...</p>
                  </div>
                </div>
              ) : generatedContent ? (
                <div className="prose prose-invert prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-slate-200 text-sm font-sans leading-relaxed">
                    {generatedContent}
                  </pre>
                </div>
              ) : (
                <div className="flex items-center justify-center h-[400px]">
                  <div className="text-center">
                    <Sparkles className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-400">Chwazi template & bay enfòmasyon</p>
                    <p className="text-xs text-slate-500 mt-1">Kontni w ap parèt isit la</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'planner' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center">
          <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-50 mb-2">30-Day Content Planner</h2>
          <p className="text-sm text-slate-400 mb-4">
            Jenere yon plan kontni konplè pou 30 jou! (Coming soon...)
          </p>
          <button className="px-6 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors">
            Kòmanse Planner
          </button>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4">
          {contentHistory.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-slate-50 mb-2">Pa gen kontni ankò</h2>
              <p className="text-sm text-slate-400">
                Kòmanse jenere kontni pou w wè istwa ou isit la
              </p>
            </div>
          ) : (
            contentHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {item.type}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.language}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(item.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {item.content_data?.text?.substring(0, 150) || 'No content'}...
                    </p>
                  </div>
                  <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-emerald-400 transition-colors ml-4">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
