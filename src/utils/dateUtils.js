const IST_TIME_ZONE = 'Asia/Kolkata';

export const getLatestArticle = (articles = []) =>
  [...articles]
    .filter((article) => article?.publishedAt && !Number.isNaN(new Date(article.publishedAt).getTime()))
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))[0] || null;

export const formatISTDateTime = (value) => {
  if (!value) return 'Live Updates Available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Live Updates Available';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date).replace(/\b(am|pm)\b/i, (match) => match.toUpperCase()) + ' IST';
};

export const formatISTDateParts = (value) => {
  const formatted = formatISTDateTime(value);
  if (formatted === 'Live Updates Available') {
    return { dateLabel: formatted, timeLabel: '' };
  }

  const [dateLabel, timeLabel] = formatted.split(', ');
  return {
    dateLabel,
    timeLabel,
  };
};

export const formatISTClock = (value = new Date()) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(value).replace(/\b(am|pm)\b/i, (match) => match.toUpperCase()) + ' IST';
