import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import NewsCard from '../../components/NewsCard';
import { loadSavedArticles } from '../../utils/bookmarks';

const SavedArticlesPage = () => {
  const [savedArticles, setSavedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const articles = await loadSavedArticles();
      setSavedArticles(articles);
    } catch {
      setError('Unable to load bookmarked articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    window.addEventListener('newsphere-bookmarks-changed', load);
    return () => window.removeEventListener('newsphere-bookmarks-changed', load);
  }, []);

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto mt-8 max-w-7xl pb-24">
      <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-glass-lg backdrop-blur-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Saved Library</p>
        <h1 className="mt-3 text-4xl font-black text-white">Your Bookmarked Articles</h1>
        <p className="mt-3 max-w-2xl text-gray-400">Stories you save from NewsSphere AI appear here for quick reading later.</p>
      </section>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">Loading saved articles...</div>
      ) : savedArticles.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
          No bookmarks yet. Tap the bookmark icon on any article to save it here.
        </div>
      ) : (
        <section className="grid gap-6 md:grid-cols-2">
          {savedArticles.map((article, index) => <NewsCard key={article.id} article={article} index={index} />)}
        </section>
      )}
    </motion.main>
  );
};

export default SavedArticlesPage;
