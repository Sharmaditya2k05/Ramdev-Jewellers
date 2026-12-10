// Picks the data store: Postgres when DATABASE_URL is set, otherwise the
// in-memory demo catalogue (handy for local design work).
let store;

export async function getStore() {
  if (store) return store;
  const url = process.env.DATABASE_URL;
  if (url) {
    const { PgStore } = await import('./postgres.js');
    store = new PgStore(url);
  } else {
    const { MemoryStore } = await import('./memory.js');
    store = new MemoryStore();
    console.warn('[ramdev] DATABASE_URL not set: using the in-memory demo catalogue.');
  }
  return store;
}
