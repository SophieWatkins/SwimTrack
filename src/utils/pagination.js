const parsePagination = (query) => {
  const perPage = Math.min(Math.max(parseInt(query.per_page, 10) || 20, 1), 100);
  const cursor = query.cursor || null;
  return { perPage, cursor };
};

const buildPaginationMeta = (results, perPage, total) => {
  const hasMore = results.length === perPage;
  const lastItem = results[results.length - 1];
  const nextCursor = hasMore && lastItem
    ? Buffer.from(JSON.stringify({ id: lastItem.id })).toString('base64')
    : null;

  return {
    cursor: nextCursor,
    has_more: hasMore,
    total: total || null,
    per_page: perPage,
  };
};

const applyCursor = (query, cursor, idColumn = 'id') => {
  if (!cursor) return query;
  try {
    const decoded = JSON.parse(Buffer.from(cursor, 'base64').toString());
    return query.where(idColumn, '<', decoded.id);
  } catch {
    return query;
  }
};

module.exports = { parsePagination, buildPaginationMeta, applyCursor };
