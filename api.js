// Small client for the ft_bok corpus engine at the National Library of Norway.
// No dependencies and no build step: import it as an ES module from a plain HTML page.
//
//   import { loadCorpus, count, concordance } from './api.js';
//   const corpus = await loadCorpus();               // reads corpus.token.json
//   const res = await concordance(['fascis*', 'frykt'], { corpus, window: 5 });
//
// Every function returns the parsed JSON from the server. See README.md for the fields.

export const BASE_URL = 'https://api.nb.no/dhlab/imag/ft_bok';

/** POST a JSON body to an endpoint and return the JSON answer. Throws with the server's message. */
export async function post(path, body, { signal } = {}) {
  const res = await fetch(BASE_URL + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Server answered ${res.status} with non-JSON: ${text.slice(0, 200)}`);
  }
  if (!res.ok) {
    const detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    throw new Error(`Server answered ${res.status}: ${detail}`);
  }
  return data;
}

/**
 * Reads the corpus the app was set up with. Returns { label, size, corpusToken }, or null when
 * the file is missing (then searches run over the whole book collection).
 */
export async function loadCorpus(url = './corpus.token.json') {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const c = await res.json();
    return typeof c.corpusToken === 'string' ? c : null;
  } catch {
    return null;
  }
}

/** Builds a corpus from metadata. Example: corpusFromMetadata({ and: [{ k: 'year', from: 1850, to: 1900 }] }). */
export function corpusFromMetadata(query) {
  return post('/corpus', { query });
}

/** Valid values for a metadata field (authors, subjects, ddc), for autocomplete. */
export function facets(k, prefix = '', limit = 20) {
  return post('/corpus/facets', { k, prefix, limit });
}

// Shared search fields. `terms` is a list of words; each may use * as a wildcard ("fascis*").
// For OR inside one position use termGroups: [["krig", "krigen"], ["frykt"]].
function searchBody(terms, { corpus, window, sequence, symmetric } = {}) {
  const body = {};
  if (terms.some(Array.isArray)) body.termGroups = terms.map((t) => (Array.isArray(t) ? t : [t]));
  else body.terms = terms;
  if (sequence) body.matchMode = 'sequence';
  else if (terms.length >= 2) {
    body.window = window ?? 5;
    if (symmetric === false) body.symmetric = false;
  }
  if (corpus?.corpusToken) body.corpusToken = corpus.corpusToken;
  return body;
}

/** Total count. Returns { total, docs, countMode }. */
export function count(terms, opts = {}) {
  return post('/near_query', searchBody(terms, opts));
}

/** Counts per year. Returns { rows: [{ year, total, docs, books, tokens, perMillion }] }; years without books are missing. */
export function yearCounts(terms, opts = {}) {
  return post('/near_query', {
    ...searchBody(terms, opts),
    mode: 'year-count',
    startYear: opts.startYear ?? 1450,
    endYear: opts.endYear ?? 2026,
  });
}

/**
 * KWIC lines, at most one per book. Returns { rows: [{ dhlabid, left, hit, right, anchor, marks }], lines, books }.
 * before + hit + after must be <= 25 tokens; limit is 1..2000.
 */
export function concordance(terms, opts = {}) {
  return post('/concordance_public', {
    ...searchBody(terms, { ...opts, window: Math.min(opts.window ?? 5, 24) }),
    before: opts.before ?? 10,
    after: opts.after ?? 10,
    limit: opts.limit ?? 200,
  });
}

/** Collocations with distance. Rows with fewer than 5 hits have dist/sd/z = null (by design). */
export function collocations(terms, opts = {}) {
  return post('/collocations_dist', {
    ...searchBody(terms, opts),
    before: opts.before ?? 5,
    after: opts.after ?? 5,
    fold: opts.fold ?? true,
    sampleSize: opts.sampleSize ?? 5000,
    limit: opts.limit ?? 200,
  });
}

/**
 * Title, authors, year and URN for up to 1000 books.
 * Returns { rows: [{ dhlabid, urn, title, authors, year }], missing: [...] }.
 */
export function metadata(dhlabids, fields = ['urn', 'title', 'authors', 'year']) {
  return post('/metadata', { dhlabids, fields });
}

/** Metadata for any number of books, fetched in chunks of 1000. Returns a Map dhlabid → row. */
export async function metadataMap(dhlabids) {
  const ids = [...new Set(dhlabids)];
  const map = new Map();
  for (let i = 0; i < ids.length; i += 1000) {
    const { rows } = await metadata(ids.slice(i, i + 1000));
    for (const r of rows) map.set(r.dhlabid, r);
  }
  return map;
}

/** Some author names have a space before the comma ("Fosse , Jon"). */
export function normalizeAuthor(name = '') {
  return name.replace(/\s+,/g, ',').trim();
}

/** Link to the book in the National Library's online library, optionally opened at a search. */
export function bookUrl(urn, searchText) {
  const base = `https://www.nb.no/items/${encodeURIComponent(urn)}`;
  return searchText ? `${base}?searchText=${encodeURIComponent(searchText)}` : base;
}
