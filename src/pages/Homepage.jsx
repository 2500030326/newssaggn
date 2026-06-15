import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bot,
  Clock,
  Newspaper,
  Radio,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
  Bookmark,
  Heart,
} from 'lucide-react';
import { newsAPI } from '../utils/api';
import { formatISTClock, formatISTDateParts, formatISTDateTime, getLatestArticle } from '../utils/dateUtils';
import '../styles/newsHome.css';

const featuredCategories = [
  'Technology',
  'Sports',
  'Business',
  'Health',
  'Entertainment',
  'Science',
  'Politics',
  'Education',
];

const trendingSearches = [
  'Artificial Intelligence',
  'IPL',
  'Stock Market',
  'Climate Change',
  'Elections',
  'Space',
  'Cyber Security',
  'Electric Vehicles',
];

const categoryGradients = {
  Technology: 'from-cyan-500 to-blue-600',
  Sports: 'from-pink-500 to-fuchsia-600',
  Business: 'from-blue-500 to-indigo-600',
  Health: 'from-emerald-400 to-cyan-600',
  Entertainment: 'from-purple-500 to-pink-600',
  Science: 'from-sky-500 to-violet-600',
  Politics: 'from-orange-400 to-rose-600',
  Education: 'from-teal-400 to-blue-600',
  General: 'from-cyan-500 to-purple-600',
};

const categoryFallbackImages = {
  Technology: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
  Business: 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=800',
  Health: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
  Science: 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800',
  Entertainment: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
  Politics: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800',
  Education: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
  General: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
};

const fallbackImages = [
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900',
  'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900',
  'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=900',
  'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=900',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900',
  'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=900',
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900',
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900',
  'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900',
  'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=900',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=900',
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=900',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900',
];

const defaultImagePatterns = [
  '1518770660439-4636190af475',
  '1504711434969-e33886168f5c',
  'newspaper',
  'circuit',
  'placeholder',
  'via.placeholder',
];

const canonicalCategory = (category = 'General') => {
  const normalized = String(category || 'General').trim().toLowerCase();
  return featuredCategories.find((item) => item.toLowerCase() === normalized) || 'General';
};

const containsAny = (text, keywords) => keywords.some((keyword) => text.includes(keyword));

const inferCategory = (item, fallbackCategory = 'General') => {
  const category = canonicalCategory(item.category || fallbackCategory);
  if (category !== 'General') return category;

  const text = `${item.title || ''} ${item.description || ''}`.toLowerCase();
  if (containsAny(text, ['ai', 'technology', 'tech', 'software', 'cyber', 'chip', 'gadget', 'startup'])) return 'Technology';
  if (containsAny(text, ['cricket', 'ipl', 'football', 'world cup', 'match', 'sports', 'tennis', 'hockey'])) return 'Sports';
  if (containsAny(text, ['market', 'stock', 'business', 'economy', 'finance', 'bank', 'trade', 'rupee'])) return 'Business';
  if (containsAny(text, ['health', 'doctor', 'medical', 'hospital', 'disease', 'vaccine', 'wellness'])) return 'Health';
  if (containsAny(text, ['science', 'space', 'nasa', 'research', 'climate', 'isro', 'moon', 'study'])) return 'Science';
  if (containsAny(text, ['movie', 'film', 'entertainment', 'actor', 'music', 'box office', 'ott'])) return 'Entertainment';
  if (containsAny(text, ['election', 'politics', 'government', 'minister', 'parliament', 'court', 'policy'])) return 'Politics';
  if (containsAny(text, ['education', 'exam', 'school', 'college', 'university', 'student', 'admission'])) return 'Education';
  return 'General';
};

const imageForCategory = (category = 'General') =>
  categoryFallbackImages[canonicalCategory(category)] || categoryFallbackImages.General;

const isDefaultOrRepeatedImage = (imageUrl = '') => {
  const normalized = String(imageUrl).toLowerCase();
  return defaultImagePatterns.some((pattern) => normalized.includes(pattern));
};

const normalizeNewsItem = (item, fallbackCategory = 'General') => {
  const category = inferCategory(item, fallbackCategory);

  return {
    id: item.id || item.link || item.title,
    title: item.title || 'Untitled news update',
    description: item.description || 'Read the full story from the original source.',
    link: item.link,
    source: item.source || 'Google News',
    publishedAt: item.publishedAt || '',
    category,
    imageUrl: item.imageUrl || imageForCategory(category),
  };
};

const formatDate = (value) => {
  if (!value) return 'Live now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const initials = (value) =>
  (value || 'NS')
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const NewsCard = ({ article, index, imageUrl }) => {
  const fallbackImage = fallbackImages[index % fallbackImages.length];

  return (
    <motion.a
      href={article.link}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="story-card group overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.055] shadow-glass-lg backdrop-blur-2xl transition-all hover:-translate-y-1 hover:border-neon-cyan/40 hover:shadow-neon-cyan"
    >
      <div className="story-media relative h-52 overflow-hidden">
        <img
          src={imageUrl}
          alt={article.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/85 via-[#020617]/10 to-transparent" />
        <div className="story-badges absolute left-4 top-4 flex flex-wrap gap-2">
          <span>{article.category}</span>
          <span>Breaking</span>
        </div>
        <div className="story-score absolute right-4 top-4 flex flex-col gap-2 text-right">
          <span>92% AI Score</span>
          <span>Positive</span>
        </div>
      </div>
      <div className="story-body space-y-4 p-5">
        <div className="story-meta flex items-center justify-between gap-3 text-xs text-gray-400">
          <div className="flex min-w-0 items-center gap-2">
            <span className="source-avatar">{initials(article.source)}</span>
            <span className="truncate">{article.source}</span>
          </div>
          <span>{formatDate(article.publishedAt)}</span>
        </div>
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-white group-hover:text-neon-cyan">{article.title}</h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-gray-300">{article.description}</p>
        <div className="story-stats flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
          <span className="flex items-center gap-1"><Clock size={14} />3 min read</span>
          <span className="flex items-center gap-1"><TrendingUp size={14} />94%</span>
          <span className="flex items-center gap-1"><BarChart3 size={14} />Positive Trend</span>
        </div>
        <div className="story-actions flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span><Heart size={16} /></span>
            <span><Bookmark size={16} /></span>
          </div>
          <span><Share2 size={16} /></span>
        </div>
      </div>
    </motion.a>
  );
};

const StatCard = ({ icon: Icon, label, value, hint, detail }) => (
  <div className="stat-card rounded-[1.5rem] border border-white/10 bg-white/[0.055] p-5 shadow-glass-md backdrop-blur-2xl">
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <div className="mt-2 text-3xl font-black text-white">{value}</div>
      </div>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neon-cyan/15 text-neon-cyan">
        <Icon size={22} />
      </span>
    </div>
    <p className="mt-4 text-xs text-gray-500">{hint}</p>
    {detail && <div className="mt-3 text-xs leading-relaxed text-gray-400">{detail}</div>}
  </div>
);

const Homepage = () => {
  const [liveNews, setLiveNews] = useState([]);
  const [categoryNews, setCategoryNews] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [currentISTTime, setCurrentISTTime] = useState(() => new Date());
  const [lastRefreshedAt, setLastRefreshedAt] = useState(null);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      setError('');

      const requests = [
        newsAPI.live(),
        ...featuredCategories.map((category) => newsAPI.category(category.toLowerCase())),
      ];

      const results = await Promise.allSettled(requests);
      const liveResult = results[0];
      const categoryResults = results.slice(1);

      if (liveResult.status === 'fulfilled' && Array.isArray(liveResult.value)) {
        setLiveNews(liveResult.value.map((item) => normalizeNewsItem(item, 'General')));
      } else {
        setLiveNews([]);
      }

      const nextCategoryNews = {};
      categoryResults.forEach((result, index) => {
        const category = featuredCategories[index];
        nextCategoryNews[category] = result.status === 'fulfilled' && Array.isArray(result.value)
          ? result.value.map((item) => normalizeNewsItem(item, category))
          : [];
      });
      setCategoryNews(nextCategoryNews);

      if (results.every((result) => result.status === 'rejected')) {
        setError('Live news temporarily unavailable');
      }

      setLastRefreshedAt(new Date());
      setLoading(false);
    };

    loadNews();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentISTTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const allArticles = useMemo(() => {
    const merged = [
      ...liveNews,
      ...featuredCategories.flatMap((category) => categoryNews[category] || []),
    ];
    const seen = new Set();
    return merged.filter((article) => {
      const key = article.link || article.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [categoryNews, liveNews]);

  const filteredStories = useMemo(() => {
    if (!query.trim()) return allArticles;
    const term = query.toLowerCase();
    return allArticles.filter((article) =>
      `${article.title} ${article.description} ${article.source} ${article.category}`.toLowerCase().includes(term)
    );
  }, [allArticles, query]);

  const topStories = filteredStories.slice(0, 9);
  const tickerItems = liveNews.slice(0, 5);
  const topSources = useMemo(() => {
    const counts = new Map();
    allArticles.forEach((article) => counts.set(article.source, (counts.get(article.source) || 0) + 1));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));
  }, [allArticles]);

  const latestArticle = useMemo(() => getLatestArticle(liveNews), [liveNews]);
  const latestUpdateParts = formatISTDateParts(latestArticle?.publishedAt);
  const latestUpdateValue = latestArticle ? (
    <span className="latest-update-value">
      <span>{latestUpdateParts.dateLabel}</span>
      <span>{latestUpdateParts.timeLabel}</span>
    </span>
  ) : (
    <span className="latest-update-value">
      <span>Live Updates Available</span>
    </span>
  );
  const latestUpdateDetail = (
    <div className="latest-update-detail">
      <p>Current IST: {formatISTClock(currentISTTime)}</p>
      <p>Last Refreshed: {lastRefreshedAt ? formatISTDateTime(lastRefreshedAt) : 'Live Updates Available'}</p>
    </div>
  );
  const usedImages = new Set();
  const getArticleImage = (article, index) => {
    const original = article.imageUrl;
    if (original && !usedImages.has(original) && !isDefaultOrRepeatedImage(original)) {
      usedImages.add(original);
      return original;
    }
    return fallbackImages[index % fallbackImages.length];
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }} className="news-home w-full pb-20 text-white">
      <section className="hero-section relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#07111f]/90 p-6 shadow-glass-lg backdrop-blur-2xl md:p-8 xl:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(184,51,255,0.22),transparent_28%),radial-gradient(circle_at_82%_70%,rgba(0,212,255,0.2),transparent_32%)]" />
        <div className="hero-content relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-cyan/25 bg-neon-cyan/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">
            <Sparkles size={16} /> NewsSphere AI
          </div>
          <div>
            <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              Welcome to <span className="gradient-text">NewsSphere AI</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-300">
              AI-powered gateway to global news and real-time insights.
            </p>
          </div>

          <label className="home-search flex max-w-3xl items-center gap-3 rounded-3xl border border-white/10 bg-dark-900/80 px-5 py-4 shadow-glass-md">
            <Search size={20} className="text-neon-cyan" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search live headlines, sources, categories..."
              className="w-full bg-transparent text-white outline-none placeholder:text-gray-500"
            />
          </label>

          <div className="hero-stats grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Newspaper} label="Live Articles" value={allArticles.length || '...'} hint="Live updates" />
            <StatCard icon={Radio} label="Sources Tracked" value={topSources.length || '...'} hint="Live updates" />
            <StatCard icon={BarChart3} label="Categories" value={featuredCategories.length} hint="Live updates" />
            <StatCard icon={Clock} label="Latest Updates" value={latestUpdateValue} hint="Most recent RSS publish time" detail={latestUpdateDetail} />
          </div>
        </div>
      </section>

      {error && (
        <div className="mt-6 rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-100">
          {error}
        </div>
      )}

      <section className="breaking-ticker mt-6 overflow-hidden rounded-[1.5rem] border border-neon-pink/30 bg-gradient-to-r from-neon-pink via-neon-purple to-neon-blue p-4 shadow-neon-purple">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex shrink-0 items-center gap-2 font-black uppercase tracking-[0.15em]">
            <Zap size={20} /> Breaking News
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="animate-marquee whitespace-nowrap text-sm font-semibold md:text-base">
              {tickerItems.length > 0
                ? tickerItems.map((item) => item.title).join('   |   ')
                : loading ? 'Loading live headlines...' : 'Live news temporarily unavailable'}
            </div>
          </div>
        </div>
      </section>

      <div className="home-content-grid mt-8 grid gap-8 xl:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section className="featured-categories rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="section-heading mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Featured Categories</p>
                <h2 className="mt-2 text-3xl font-black">Explore live category feeds</h2>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {featuredCategories.map((category) => (
                <div key={category} className="category-card rounded-3xl border border-white/10 bg-dark-800/80 p-5 transition-colors hover:border-neon-cyan/40">
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${categoryGradients[category]} text-sm font-black`}>
                    {initials(category)}
                  </div>
                  <p className="font-bold">{category}</p>
                  <p className="mt-2 text-sm text-gray-400">{categoryNews[category]?.length || 0} live articles</p>
                </div>
              ))}
            </div>
          </section>

          <section className="top-stories">
            <div className="section-heading mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Top Stories</p>
                <h2 className="mt-2 text-3xl font-black">Latest RSS articles</h2>
              </div>
              <p className="text-sm text-gray-400">{loading ? 'Loading feeds...' : `${topStories.length} stories shown`}</p>
            </div>

            {loading ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-8 text-center text-gray-400">Loading live news...</div>
            ) : topStories.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-8 text-center text-gray-400">Live news temporarily unavailable</div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {topStories.map((article, index) => (
                  <NewsCard
                    key={`${article.id}-${index}`}
                    article={article}
                    index={index}
                    imageUrl={getArticleImage(article, index)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="trending-searches rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass-lg backdrop-blur-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Trending Searches</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {trendingSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => setQuery(search)}
                  className="rounded-full border border-white/10 bg-dark-800/80 px-4 py-3 text-sm text-gray-200 hover:border-neon-cyan/40 hover:text-neon-cyan"
                >
                  {search}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="right-sidebar space-y-6">
          <section className="ai-assistant-card rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-neon shadow-neon-cyan">
                <Bot size={23} />
              </span>
              <div>
                <p className="text-sm text-gray-400">AI News Assistant</p>
                <h3 className="text-xl font-black">Briefing console</h3>
              </div>
            </div>
            <div className="space-y-3">
              {tickerItems.slice(0, 4).map((item) => (
                <a key={item.id} href={item.link} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 bg-dark-800/80 p-4 text-sm text-gray-300 hover:border-neon-cyan/40 hover:text-white">
                  {item.title}
                </a>
              ))}
            </div>
          </section>

          <section className="live-stats-card rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="mb-5 flex items-center gap-3">
              <Activity size={22} className="text-neon-cyan" />
              <h3 className="text-xl font-black">Live Stats</h3>
            </div>
            <div className="grid gap-3">
              <div className="flex items-center justify-between rounded-2xl bg-dark-800/80 p-4">
                <span className="text-gray-400">Articles indexed</span>
                <span className="font-black text-neon-cyan">{allArticles.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-dark-800/80 p-4">
                <span className="text-gray-400">Active categories</span>
                <span className="font-black text-neon-cyan">{featuredCategories.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-dark-800/80 p-4">
                <span className="text-gray-400">Sources</span>
                <span className="font-black text-neon-cyan">{topSources.length}</span>
              </div>
            </div>
          </section>

          <section className="analytics-card rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Users size={22} className="text-neon-cyan" />
                <h3 className="text-xl font-black">Readers Analytics</h3>
              </div>
              <span className="rounded-full bg-neon-purple/15 px-3 py-1 text-xs font-semibold text-neon-purple">Platform Preview</span>
            </div>
            <div className="space-y-4">
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[72%] rounded-full bg-gradient-neon" />
              </div>
              <p className="text-sm leading-relaxed text-gray-400">Engagement analytics preview for saved stories, searches, and source activity.</p>
            </div>
          </section>

          <section className="top-sources rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="mb-5 flex items-center gap-3">
              <ShieldCheck size={22} className="text-neon-cyan" />
              <h3 className="text-xl font-black">Top Sources</h3>
            </div>
            <div className="space-y-3">
              {topSources.length > 0 ? topSources.map((source) => (
                <div key={source.name} className="flex items-center justify-between rounded-2xl bg-dark-800/80 p-4">
                  <span className="text-sm text-gray-200">{source.name}</span>
                  <span className="text-xs text-neon-cyan">{source.count}</span>
                </div>
              )) : (
                <p className="text-sm text-gray-400">Sources will appear when RSS feeds load.</p>
              )}
            </div>
          </section>

          <section className="world-coverage-card overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-glass-lg backdrop-blur-2xl">
            <div className="mb-5 flex items-center gap-3">
              <Radio size={22} className="text-neon-cyan" />
              <h3 className="text-xl font-black">World Coverage</h3>
            </div>
            <div className="coverage-list">
              {featuredCategories.slice(0, 5).map((category, index) => (
                <div className="coverage-row" key={category}>
                  <div className="coverage-label">
                    <span />
                    <p>{category}</p>
                  </div>
                  <div className="coverage-track">
                    <span style={{ width: `${Math.max(18, 72 - index * 9)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </motion.main>
  );
};

export default Homepage;
