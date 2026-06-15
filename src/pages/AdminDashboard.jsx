import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CalendarDays, Edit3, Eye, Trash2, LogOut } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminNav from '../components/AdminNav';
import ArticleManagement from './ArticleManagement';
import AdminCategories from './admin/AdminCategories';
import AdminSources from './admin/AdminSources';
import UserManagement from './UserManagement';
import { useAuth } from '../context/AuthContext';
import { articlesAPI, adminAPI } from '../utils/api';
import './Dashboard.css';

const COLORS = ['#8b5cf6', '#00d4ff', '#14b8a6', '#f59e0b', '#ff006e', '#60a5fa', '#ef4444', '#6366f1'];

const Card = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-white/10 bg-dark-800/80 p-4 ${className}`}>{children}</div>
);

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ articles: 0, categories: 0, sources: 0, users: 0 });
  const [chartData, setChartData] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  const tabRoutes = {
    dashboard: '/admin',
    articles: '/admin/articles',
    categories: '/admin/categories',
    sources: '/admin/sources',
    users: '/admin/users',
  };

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '');
    const tabFromPath = Object.entries(tabRoutes).find(([, route]) => route === path)?.[0] || 'dashboard';
    setActiveTab(tabFromPath);
  }, [location.pathname]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [articlesRes, sourcesRes, usersRes] = await Promise.all([
          articlesAPI.getAll(),
          adminAPI.listSources(),
          adminAPI.listUsers(),
        ]);

        const articles = Array.isArray(articlesRes) ? articlesRes : (articlesRes.articles || []);
        const sources = Array.isArray(sourcesRes) ? sourcesRes : (sourcesRes.sources || sourcesRes || []);
        const users = Array.isArray(usersRes) ? usersRes : (usersRes.users || usersRes || []);

        // categories count: try endpoint, otherwise derive
        let categoriesCount = 0;
        try {
          const cats = await adminAPI.listCategories();
          categoriesCount = Array.isArray(cats) ? cats.length : (cats.total || (cats.categories && cats.categories.length) || 0);
        } catch (e) {
          categoriesCount = new Set(articles.map((a) => a.category).filter(Boolean)).size;
        }

        setCounts({ articles: articles.length, categories: categoriesCount, sources: sources.length || 0, users: users.length || 0 });

        const byCat = articles.reduce((acc, art) => {
          const key = art.category || 'Uncategorized';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});
        const chart = Object.keys(byCat).map((k, i) => ({ name: k, value: byCat[k], color: COLORS[i % COLORS.length] }));
        setChartData(chart);

        const recentSorted = [...articles].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 10);
        setRecent(recentSorted);
      } catch (err) {
        console.error('Dashboard load error', err);
        setError('Failed to load dashboard data from backend.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article permanently?')) return;
    try {
      await articlesAPI.deleteArticle(id);
      setRecent((r) => r.filter((x) => x.id !== id));
      setCounts((c) => ({ ...c, articles: Math.max(0, c.articles - 1) }));
    } catch (err) {
      console.error(err);
      alert('Failed to delete article.');
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(tabRoutes[tab] || '/admin');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-900 text-white">
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 xl:block">
        <AdminNav layout="sidebar" activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      <div className="xl:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-dark-900/90 px-4 py-4 backdrop-blur-2xl md:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-sm font-black">NS</div>
              <div>
                <h1 className="text-lg font-bold">NewsSphere Admin</h1>
                <p className="text-xs text-gray-400">College project dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-200 inline-flex items-center gap-2"><CalendarDays /> Today</button>
              <button onClick={() => { logout(); navigate('/login', { replace: true }); }} className="rounded-lg border border-neon-pink/30 bg-neon-pink/10 p-2 text-neon-pink"><LogOut /></button>
            </div>
          </div>
        </header>

        <main className="space-y-6 px-4 py-6 md:px-8">
          {activeTab === 'dashboard' && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <p className="text-sm text-gray-400">Total Articles</p>
                  <p className="text-3xl font-bold mt-2">{loading ? '...' : counts.articles}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-400">Total Categories</p>
                  <p className="text-3xl font-bold mt-2">{loading ? '...' : counts.categories}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-400">Total Sources</p>
                  <p className="text-3xl font-bold mt-2">{loading ? '...' : counts.sources}</p>
                </Card>
                <Card>
                  <p className="text-sm text-gray-400">Total Users</p>
                  <p className="text-3xl font-bold mt-2">{loading ? '...' : counts.users}</p>
                </Card>
              </section>

              <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold">Articles By Category</h2>
                    <div className="text-xs text-gray-400">Live</div>
                  </div>
                  <div style={{ height: 320 }}>
                    {loading ? (
                      <div className="flex items-center justify-center h-full text-gray-400">Loading...</div>
                    ) : chartData.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={64} outerRadius={120} paddingAngle={2}>
                            {chartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </Card>

                <aside className="space-y-4">
                  <Card>
                    <h3 className="font-bold">Quick Actions</h3>
                    <div className="mt-3 flex flex-col gap-2">
                      <button onClick={() => navigate('/admin/articles')} className="rounded-md bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-2 font-semibold text-black">Add Article</button>
                      <button onClick={() => navigate('/admin/categories')} className="rounded-md border border-white/10 px-3 py-2">Add Category</button>
                      <button onClick={() => navigate('/admin/sources')} className="rounded-md border border-white/10 px-3 py-2">Add Source</button>
                      <button onClick={() => navigate('/admin/users')} className="rounded-md border border-white/10 px-3 py-2">Manage Users</button>
                    </div>
                  </Card>

                  <Card>
                    <h3 className="font-bold">Export</h3>
                    <p className="text-sm text-gray-400 mt-2">Export summary CSV of current counts.</p>
                    <div className="mt-3">
                      <button onClick={() => {
                        const rows = [['Metric','Value'], ['Articles', counts.articles], ['Categories', counts.categories], ['Sources', counts.sources], ['Users', counts.users]];
                        const csv = rows.map(r => r.join(',')).join('\n');
                        const blob = new Blob([csv], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a'); a.href = url; a.download = 'dashboard-summary.csv'; a.click(); URL.revokeObjectURL(url);
                      }} className="rounded-md bg-white/5 px-3 py-2">Export CSV</button>
                    </div>
                  </Card>
                </aside>
              </section>

              <section>
                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-bold">Recent Articles</h2>
                    <button onClick={() => navigate('/admin/articles')} className="text-sm text-gray-400">View all</button>
                  </div>
                  <div className="overflow-hidden rounded-md border border-white/10 bg-dark-900/80">
                    <div className="grid grid-cols-[3fr_1fr_1fr_1fr_1fr] gap-4 border-b border-white/10 bg-[#091730] px-4 py-3 text-xs uppercase text-gray-400">
                      <span>Title</span>
                      <span>Category</span>
                      <span>Author</span>
                      <span>Status</span>
                      <span className="text-right">Actions</span>
                    </div>
                    {loading ? (
                      <div className="px-4 py-8 text-center text-gray-400">Loading articles...</div>
                    ) : recent.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-400">No recent articles</div>
                    ) : (
                      recent.map((a) => (
                        <div key={a.id} className="grid grid-cols-[3fr_1fr_1fr_1fr_1fr] gap-4 border-b border-white/10 px-4 py-3 text-sm text-gray-300 items-center">
                          <div className="truncate">{a.title}</div>
                          <div>{a.category || 'General'}</div>
                          <div>{a.author || '—'}</div>
                          <div>{a.status}</div>
                          <div className="flex justify-end gap-2">
                            <button onClick={() => navigate(`/article/${a.id}`)} className="p-2 bg-white/5 rounded"> <Eye size={16} /> </button>
                            <button onClick={() => navigate('/admin/articles')} className="p-2 bg-white/5 rounded"> <Edit3 size={16} /> </button>
                            <button onClick={() => handleDelete(a.id)} className="p-2 bg-red-600/10 rounded text-red-400"> <Trash2 size={16} /> </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </section>
            </>
          )}

          {activeTab === 'articles' && <ArticleManagement showNav={false} />}
          {activeTab === 'categories' && <AdminCategories showNav={false} />}
          {activeTab === 'sources' && <AdminSources showNav={false} />}
          {activeTab === 'users' && <UserManagement showNav={false} />}

          {error && <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">{error}</div>}
        </main>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
