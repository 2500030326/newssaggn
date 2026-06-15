import { bookmarksAPI } from './api';
import { toNewsCardArticle } from './articleMapper';

const LOCAL_BOOKMARKS_KEY = 'newsphere_local_bookmarks';

const readLocalBookmarks = () => {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeLocalBookmarks = (bookmarks) => {
  localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(bookmarks));
  window.dispatchEvent(new Event('newsphere-bookmarks-changed'));
};

export const getLocalBookmarks = () => readLocalBookmarks();

export const isLocalBookmarked = (articleId) =>
  readLocalBookmarks().some((article) => String(article.id) === String(articleId));

export const saveLocalBookmark = (article) => {
  const bookmarks = readLocalBookmarks();
  if (!bookmarks.some((item) => String(item.id) === String(article.id))) {
    writeLocalBookmarks([{ ...article, savedAt: new Date().toISOString() }, ...bookmarks]);
  }
};

export const removeLocalBookmark = (articleId) => {
  writeLocalBookmarks(readLocalBookmarks().filter((article) => String(article.id) !== String(articleId)));
};

export const toSavedArticle = (bookmark) => {
  if (bookmark.article) {
    return toNewsCardArticle(bookmark.article);
  }
  return bookmark;
};

export const loadSavedArticles = async () => {
  const [remoteBookmarks, localBookmarks] = await Promise.all([
    bookmarksAPI.list().catch(() => []),
    Promise.resolve(getLocalBookmarks()),
  ]);
  const remoteArticles = Array.isArray(remoteBookmarks) ? remoteBookmarks.map(toSavedArticle) : [];
  const remoteIds = new Set(remoteArticles.map((article) => String(article.id)));
  return [
    ...remoteArticles,
    ...localBookmarks.filter((article) => !remoteIds.has(String(article.id))),
  ];
};

