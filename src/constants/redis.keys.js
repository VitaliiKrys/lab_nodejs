export const REDIS_KEYS = {
  COURSE: (id) => `course:${id}`,

  ITEMS_V2: (page, limit) => `items:v2:page:${page}:limit:${limit}`,

  ITEMS_V2_ALL: 'items:v2:*',
};
