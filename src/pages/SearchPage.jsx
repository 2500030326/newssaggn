import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Search, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { newsAPI } from '../utils/api';

const fallbackImagePools = {
  Technology: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900',
    'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=900',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900',
  ],
  Sports: [
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900',
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=900',
    'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?w=900',
    'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=900',
    'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=900',
  ],
  Business: [
    'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=900',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900',
    'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900',
  ],
  Health: [
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900',
    'https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900',
    'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=900',
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900',
    'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=900',
  ],
  Science: [
    'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=900',
    'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900',
    'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=900',
    'https://images.unsplash.com/photo-1564325724739-bae0bd08762c?w=900',
  ],
  Entertainment: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900',
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900',
    'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900',
  ],
  Politics: [
    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=900',
    'https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=900',
    'https://images.unsplash.com/photo-1523292562811-8fa7962a78c8?w=900',
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=900',
    'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=900',
  ],
  Education: [
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900',
    'https://images.unsplash.com/photo-1513258496099-48168024aec0?w=900',
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=900',
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=900',
  ],
  General: [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900',
    'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900',
    'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900',
  ],
};

const backendFallbackImageIds = [
  '1518770660439-4636190af475',
  '1461896836934-ffe607ba8211',
  '1520607162513-77705c0f0d4a',
  '1576091160399-112ba8d25d1d',
  '1532187643603-ba119ca4109e',
  '1489599849927-2ee91cede3ba',
  '1529107386315-e1a2ed48a620',
  '1503676260728-1c00da094a0b',
  '1504711434969-e33886168f5c',
];

const suggestedSearches = [
  'Technology',
  'Sports',
  'Business',
  'Health',
  'Politics',
  'Science',
  'Education',
  'Artificial Intelligence',
];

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

const cleanText = (value) =>
  String(value || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const normalizeCategory = (category) => {
  const normalized = String(category || '').trim().toLowerCase();
  return Object.keys(fallbackImagePools).find((item) => item.toLowerCase() === normalized) || 'General';
};

const isBackendFallbackImage = (url = '') =>
  backendFallbackImageIds.some((id) => String(url).includes(id));

const getFallbackImage = (article, index) => {
  const category = normalizeCategory(article.category);
  const pool = fallbackImagePools[category] || fallbackImagePools.General;
  return pool[index % pool.length];
};

const getArticleImage = (article, index) => {
  if (article.imageUrl && !isBackendFallbackImage(article.imageUrl)) {
    return article.imageUrl;
  }
  return getFallbackImage(article, index);
};

const SearchResultCard = ({ article, index }) => {
  const fallbackImage = getFallbackImage(article, index);
  const imageUrl = getArticleImage(article, index);

  return (
    <motion.a
      href={article.link}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#132234]/90 shadow-glass-lg backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-neon-cyan/50 hover:shadow-neon-cyan"
    >
      <div className="relative h-60 overflow-hidden">
        <img
          src={imageUrl}
          alt={article.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/90 via-[#020617]/15 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-neon-cyan/50 bg-neon-cyan/15 px-3 py-1 text-xs font-bold uppercase text-neon-cyan backdrop-blur-md">
          {article.category || 'News'}
        </span>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-4 text-xs text-gray-400">
          <span className="truncate">{article.source || 'Google News'}</span>
          <span className="shrink-0">{formatDate(article.publishedAt)}</span>
        </div>
        <h3 className="line-clamp-2 text-xl font-black leading-snug text-white group-hover:text-neon-cyan">
          {cleanText(article.title)}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-gray-300">
          {cleanText(article.description) || 'Open the original article to read the full story.'}
        </p>
        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-xs font-semibold text-neon-cyan">Open article</span>
          <ExternalLink size={16} className="text-neon-cyan" />
        </div>
      </div>
    </motion.a>
  );
};

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedKeyword, setSearchedKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = async (keyword = searchQuery) => {
    const trimmedKeyword = keyword.trim();
    if (!trimmedKeyword) return;

    setSearchQuery(trimmedKeyword);
    setSearchedKeyword(trimmedKeyword);
    setIsSearching(true);
    setError('');
    setHasSearched(true);

    try {
      const data = await newsAPI.search(trimmedKeyword);
      setResults(Array.isArray(data) ? data : []);
    } catch {
      setResults([]);
      setError('Unable to load search results');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full px-4 py-12 text-white md:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#07111f]/90 p-6 shadow-glass-lg backdrop-blur-2xl md:p-10">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.22em] text-neon-cyan">
              <Sparkles size={16} /> AI Search
            </div>
            <h1 className="text-4xl font-black leading-tight md:text-6xl">
              Search <span className="gradient-text">live news</span>
            </h1>
            <p className="mt-4 text-lg text-gray-300">
              Find related real news articles from Google News RSS.
            </p>

            <div className="mt-8 flex flex-col gap-3 rounded-3xl border border-white/10 bg-dark-900/80 p-3 shadow-glass-md focus-within:border-neon-cyan/50 md:flex-row md:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search className="shrink-0 text-neon-cyan" size={22} />
                <input
                  type="text"
                  placeholder="Search technology, cricket, elections, business..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && runSearch()}
                  className="w-full bg-transparent py-3 text-white outline-none placeholder:text-gray-500"
                />
              </div>
              <button
                onClick={() => runSearch()}
                disabled={isSearching || !searchQuery.trim()}
                className="rounded-2xl bg-gradient-neon px-7 py-3 font-bold text-white shadow-neon-cyan transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass-lg backdrop-blur-2xl">
          <div className="mb-5 flex items-center gap-2">
            <Zap size={18} className="text-neon-cyan" />
            <h2 className="text-lg font-black">Suggested Searches</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {suggestedSearches.map((keyword) => (
              <button
                key={keyword}
                onClick={() => runSearch(keyword)}
                className="rounded-full border border-white/10 bg-dark-800/80 px-4 py-3 text-sm text-gray-200 transition-all hover:-translate-y-0.5 hover:border-neon-cyan/40 hover:text-neon-cyan"
              >
                {keyword}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Search Results</p>
              <h2 className="mt-2 text-3xl font-black">
                {searchedKeyword ? `Related news for "${searchedKeyword}"` : 'Start a live news search'}
              </h2>
            </div>
            {hasSearched && !isSearching && !error && (
              <p className="text-sm text-gray-400">{results.length} articles found</p>
            )}
          </div>

          {isSearching && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-10 text-center text-neon-cyan">
              Searching live news...
            </div>
          )}

          {!isSearching && error && (
            <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-10 text-center text-red-100">
              {error}
            </div>
          )}

          {!isSearching && !error && hasSearched && results.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-10 text-center text-gray-300">
              No related news found
            </div>
          )}

          {!isSearching && !error && results.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((article, index) => (
                <SearchResultCard key={`${article.id || article.link}-${index}`} article={article} index={index} />
              ))}
            </div>
          )}

          {!hasSearched && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-10 text-center text-gray-400">
              Type a keyword or choose a suggested search to load real news articles.
            </div>
          )}
        </section>

        <section className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-6 shadow-glass-lg backdrop-blur-2xl">
          <div className="mb-5 flex items-center gap-2">
            <TrendingUp size={18} className="text-neon-cyan" />
            <h2 className="text-lg font-black">Popular Topics</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {['IPL', 'Stock Market', 'Climate Change', 'Space'].map((keyword) => (
              <button
                key={keyword}
                onClick={() => runSearch(keyword)}
                className="rounded-2xl border border-white/10 bg-dark-800/80 p-4 text-left text-sm font-semibold text-white transition-all hover:-translate-y-1 hover:border-neon-cyan/40 hover:text-neon-cyan"
              >
                {keyword}
              </button>
            ))}
          </div>
        </section>
      </div>
    </motion.main>
  );
};

export default SearchPage;
