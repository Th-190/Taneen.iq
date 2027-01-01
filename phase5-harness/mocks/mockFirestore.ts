/* Isolated in-memory Firestore mock with product-rule validation for Phase 5 verification only. */

export class MockTimestamp {
  __kind = 'timestamp';
  __requestTime: boolean;
  seconds: number;

  constructor(seconds: number, requestTime = false) {
    this.seconds = seconds;
    this.__requestTime = requestTime;
  }

  toDate(): Date {
    return new Date(this.seconds * 1000);
  }
}

type Data = Record<string, any>;

const collections = new Map<string, Map<string, Data>>();
let adminSession = false;
let signedInSession = false;
let failProductsReads = false;
let delayProductsMs = 0;
let readLog: Array<Record<string, unknown>> = [];

function store(name: string): Map<string, Data> {
  let s = collections.get(name);
  if (!s) {
    s = new Map();
    collections.set(name, s);
  }
  return s;
}

function makeError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

function permissionDenied(detail: string): Error {
  console.warn('[mock firestore] permission-denied:', detail);
  return makeError('permission-denied', 'Missing or insufficient permissions.');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cloneValue(value: any): any {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (value instanceof MockTimestamp) {
    return new MockTimestamp(value.seconds, value.__requestTime);
  }
  if (value && typeof value === 'object') {
    if (typeof value.toDate === 'function') return value;
    const out: Data = {};
    for (const key of Object.keys(value)) out[key] = cloneValue(value[key]);
    return out;
  }
  return value;
}

function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a instanceof MockTimestamp && b instanceof MockTimestamp) {
    return a.seconds === b.seconds && a.__requestTime === b.__requestTime;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    if (aKeys.length !== bKeys.length) return false;
    return aKeys.every((key) => deepEqual(a[key], b[key]));
  }
  return false;
}

function resolveWriteValue(value: any): any {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (value.__kind === 'serverTimestamp') {
      return new MockTimestamp(Math.floor(Date.now() / 1000), true);
    }
    const out: Data = {};
    for (const key of Object.keys(value)) out[key] = resolveWriteValue(value[key]);
    return out;
  }
  if (Array.isArray(value)) return value.map(resolveWriteValue);
  return value;
}

function getFieldValue(data: Data, field: string): any {
  if (field.includes('.')) {
    return field.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), data);
  }
  return data[field];
}

function isPlainMap(value: any): boolean {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) && !(value instanceof MockTimestamp);
}

function hasExactKeys(obj: Data, required: string[], allowed: string[], label: string): string | null {
  if (!isPlainMap(obj)) return `${label} must be a map`;
  const keys = Object.keys(obj);
  for (const key of required) {
    if (!keys.includes(key)) return `${label} missing key "${key}"`;
  }
  for (const key of keys) {
    if (!allowed.includes(key)) return `${label} has unexpected key "${key}"`;
  }
  return null;
}

function isBoundedString(value: any, min: number, max: number): boolean {
  return typeof value === 'string' && value.length >= min && value.length <= max;
}

function validateTranslation(t: any, label: string): string | null {
  const keyErr = hasExactKeys(
    t,
    ['name', 'subtitle', 'summary', 'sections', 'scientificNote'],
    ['name', 'subtitle', 'summary', 'sections', 'scientificNote'],
    label
  );
  if (keyErr) return keyErr;
  if (!isBoundedString(t.name, 1, 150)) return `${label}.name must be 1-150 chars`;
  if (!isBoundedString(t.subtitle, 0, 250)) return `${label}.subtitle must be <=250 chars`;
  if (!isBoundedString(t.summary, 0, 1000)) return `${label}.summary must be <=1000 chars`;
  if (!isBoundedString(t.scientificNote, 0, 1000)) return `${label}.scientificNote must be <=1000 chars`;
  if (!Array.isArray(t.sections)) return `${label}.sections must be a list`;
  if (t.sections.length > 12) return `${label}.sections must be <=12`;
  for (let i = 0; i < t.sections.length; i += 1) {
    const section = t.sections[i];
    const secKeyErr = hasExactKeys(section, ['heading', 'body'], ['heading', 'body'], `${label}.sections[${i}]`);
    if (secKeyErr) return secKeyErr;
    if (!isBoundedString(section.heading, 1, 200)) return `${label}.sections[${i}].heading must be 1-200 chars`;
    if (!isBoundedString(section.body, 0, 5000)) return `${label}.sections[${i}].body must be <=5000 chars`;
  }
  return null;
}

function validateProduct(data: Data, requireRequestTime: boolean): string | null {
  const topErr = hasExactKeys(
    data,
    ['slug', 'order', 'coverImage', 'isPublished', 'ar', 'ku', 'en', 'updatedAt'],
    ['slug', 'order', 'coverImage', 'isPublished', 'ar', 'ku', 'en', 'updatedAt'],
    'product'
  );
  if (topErr) return topErr;
  if (typeof data.slug !== 'string' || !/^[a-z0-9-]{2,80}$/.test(data.slug)) {
    return 'product.slug invalid';
  }
  if (typeof data.order !== 'number' || !Number.isFinite(data.order)) return 'product.order must be number';
  if (
    typeof data.coverImage !== 'string' ||
    data.coverImage.length > 500 ||
    !(
      data.coverImage.length === 0 ||
      data.coverImage.startsWith('https://') ||
      data.coverImage.startsWith('/src/assets/')
    )
  ) {
    return 'product.coverImage invalid';
  }
  if (typeof data.isPublished !== 'boolean') return 'product.isPublished must be bool';
  for (const locale of ['ar', 'ku', 'en'] as const) {
    const trErr = validateTranslation(data[locale], `product.${locale}`);
    if (trErr) return trErr;
  }
  if (!(data.updatedAt instanceof MockTimestamp)) return 'product.updatedAt must be timestamp';
  if (requireRequestTime && !data.updatedAt.__requestTime) {
    return 'product.updatedAt must equal request.time (serverTimestamp())';
  }
  return null;
}

const PRODUCT_UPDATE_KEYS = ['slug', 'order', 'coverImage', 'isPublished', 'ar', 'ku', 'en', 'updatedAt'];

function makeDocSnapshot(id: string, data: Data | undefined) {
  const snap: Data = {
    id,
    exists: () => data !== undefined,
    data: () => (data === undefined ? undefined : cloneValue(data)),
  };
  return snap;
}

function makeQuerySnapshot(entries: Array<{ id: string; data: Data }>) {
  const docs = entries.map(({ id, data }) => {
    const snap: Data = {
      id,
      exists: () => true,
      data: () => cloneValue(data),
    };
    return snap;
  });
  return {
    docs,
    empty: docs.length === 0,
    size: docs.length,
    forEach: (cb: (doc: any) => void) => docs.forEach(cb),
  };
}

function describeConstraints(constraints: any[]): Array<Record<string, unknown>> {
  return constraints.map((c) => {
    if (c.__kind === 'where') return { type: 'where', field: c.field, op: c.op, value: c.value };
    if (c.__kind === 'limit') return { type: 'limit', n: c.n };
    if (c.__kind === 'orderBy') {
      return {
        type: 'orderBy',
        field: c.field && c.field.__documentId ? '__documentId' : c.field,
        direction: c.direction,
      };
    }
    return { type: c.__kind };
  });
}

/* ---------- Public API for test harness ---------- */

export function __configureFirestore(options: {
  isAdmin?: boolean;
  signedIn?: boolean;
  failProductsReads?: boolean;
  delayProductsMs?: number;
}): void {
  if (typeof options.isAdmin === 'boolean') adminSession = options.isAdmin;
  if (typeof options.signedIn === 'boolean') signedInSession = options.signedIn;
  if (typeof options.failProductsReads === 'boolean') failProductsReads = options.failProductsReads;
  if (typeof options.delayProductsMs === 'number') delayProductsMs = options.delayProductsMs;
}

export function __resetFirestore(): void {
  collections.clear();
  readLog = [];
  adminSession = false;
  signedInSession = false;
  failProductsReads = false;
  delayProductsMs = 0;
}

export function __seed(collectionName: string, id: string, data: Data): void {
  store(collectionName).set(id, cloneValue(data));
}

export function __timestamp(secondsAgo = 0): MockTimestamp {
  return new MockTimestamp(Math.floor(Date.now() / 1000) - secondsAgo, false);
}

export function __readLog(): Array<Record<string, unknown>> {
  return cloneValue(readLog);
}

export function __clearReadLog(): void {
  readLog = [];
}

export function __storeSnapshot(): Record<string, Record<string, Data>> {
  const out: Record<string, Record<string, Data>> = {};
  for (const [name, map] of collections.entries()) {
    out[name] = {};
    for (const [id, data] of map.entries()) {
      out[name][id] = cloneValue(data);
    }
  }
  return out;
}

/* ---------- Firebase Firestore SDK surface ---------- */

export function getFirestore(_app?: unknown, _databaseId?: string): { mock: true } {
  return { mock: true };
}

export function collection(_db: unknown, name: string): { __type: 'collection'; name: string } {
  return { __type: 'collection', name };
}

export function doc(dbOrCollection: any, collectionName?: string, id?: string): any {
  if (dbOrCollection && dbOrCollection.__type === 'collection') {
    const generatedId = `auto-${Math.random().toString(36).slice(2, 10)}`;
    return { __type: 'doc', collection: dbOrCollection.name, id: generatedId, path: `${dbOrCollection.name}/${generatedId}` };
  }
  return {
    __type: 'doc',
    collection: collectionName,
    id,
    path: `${collectionName}/${id}`,
  };
}

export function query(reference: any, ...constraints: any[]): any {
  const name = reference.__type === 'query' ? reference.collection : reference.name;
  const existing = reference.__type === 'query' ? reference.constraints : [];
  return { __type: 'query', collection: name, constraints: [...existing, ...constraints] };
}

export function where(field: string, op: string, value: any): any {
  return { __kind: 'where', field, op, value };
}

export function limit(n: number): any {
  return { __kind: 'limit', n };
}

export function orderBy(field: any, direction: 'asc' | 'desc' = 'asc'): any {
  return { __kind: 'orderBy', field, direction };
}

export function startAfter(cursor: any): any {
  return { __kind: 'startAfter', cursor };
}

export function documentId(): { __documentId: true } {
  return { __documentId: true };
}

export function serverTimestamp(): { __kind: 'serverTimestamp' } {
  return { __kind: 'serverTimestamp' };
}

export async function getDocs(reference: any): Promise<any> {
  const name: string = reference.collection;
  const constraints: any[] = reference.constraints || [];

  if (name === 'products') {
    if (delayProductsMs > 0) await sleep(delayProductsMs);
    readLog.push({
      operation: 'list',
      collection: name,
      constraints: describeConstraints(constraints),
      isAdmin: adminSession,
      at: Date.now(),
    });
    if (failProductsReads) {
      throw makeError('unavailable', 'Service temporarily unavailable.');
    }
    const hasPublishedFilter = constraints.some(
      (c) => c.__kind === 'where' && c.field === 'isPublished' && c.op === '==' && c.value === true
    );
    if (!adminSession && !hasPublishedFilter) {
      throw permissionDenied('products list without isPublished filter by non-admin');
    }
  } else {
    readLog.push({
      operation: 'list',
      collection: name,
      constraints: describeConstraints(constraints),
      isAdmin: adminSession,
      at: Date.now(),
    });
  }

  let entries = Array.from(store(name).entries()).map(([id, data]) => ({ id, data }));

  for (const c of constraints) {
    if (c.__kind === 'where') {
      entries = entries.filter(({ id, data }) => {
        const left = c.field && c.field.__documentId ? id : getFieldValue(data, c.field);
        if (c.op === '==') return left === c.value;
        if (c.op === '!=') return left !== c.value;
        if (c.op === 'in') return Array.isArray(c.value) && c.value.includes(left);
        if (c.op === 'array-contains') return Array.isArray(left) && left.includes(c.value);
        return false;
      });
    }
  }

  for (const c of constraints) {
    if (c.__kind === 'orderBy') {
      const field = c.field && c.field.__documentId ? '__documentId' : c.field;
      const dir = c.direction === 'desc' ? -1 : 1;
      entries.sort((a, b) => {
        const av = field === '__documentId' ? a.id : getFieldValue(a.data, field);
        const bv = field === '__documentId' ? b.id : getFieldValue(b.data, field);
        if (av === bv) return 0;
        if (av === undefined || av === null) return 1;
        if (bv === undefined || bv === null) return -1;
        if (av < bv) return -1 * dir;
        if (av > bv) return 1 * dir;
        return 0;
      });
    }
  }

  for (const c of constraints) {
    if (c.__kind === 'startAfter' && c.cursor) {
      const cursorId = c.cursor.id;
      const idx = entries.findIndex((e) => e.id === cursorId);
      if (idx >= 0) entries = entries.slice(idx + 1);
    }
  }

  for (const c of constraints) {
    if (c.__kind === 'limit') {
      entries = entries.slice(0, c.n);
    }
  }

  return makeQuerySnapshot(entries);
}

export async function getDoc(reference: any): Promise<any> {
  const { collection: name, id } = reference;
  readLog.push({
    operation: 'get',
    collection: name,
    id,
    isAdmin: adminSession,
    at: Date.now(),
  });
  if (name === 'admins') {
    return makeDocSnapshot(id, store(name).get(id));
  }
  const data = store(name).get(id);
  if (name === 'products' && !adminSession) {
    if (data && data.isPublished !== true) {
      throw permissionDenied(`non-admin get of draft product ${id}`);
    }
    return makeDocSnapshot(id, data);
  }
  return makeDocSnapshot(id, data);
}

export async function setDoc(reference: any, data: Data): Promise<void> {
  const { collection: name, id } = reference;
  if (name === 'products') {
    if (!adminSession) throw permissionDenied('non-admin setDoc product');
    const existing = store(name).get(id);
    const resolved = resolveWriteValue(data);
    if (existing === undefined) {
      const err = validateProduct(resolved, true);
      if (err) throw permissionDenied(`setDoc create product/${id}: ${err}`);
    } else {
      const err = validateProduct(resolved, true);
      if (err) throw permissionDenied(`setDoc update product/${id}: ${err}`);
      const affected = Object.keys(resolved).filter((key) => !deepEqual(existing[key], resolved[key]));
      const disallowed = affected.filter((key) => !PRODUCT_UPDATE_KEYS.includes(key));
      if (disallowed.length > 0) {
        throw permissionDenied(`setDoc update product/${id}: disallowed affected keys ${disallowed.join(',')}`);
      }
    }
    store(name).set(id, resolved);
    return;
  }
  if (!signedInSession && !adminSession) throw permissionDenied(`unauthenticated setDoc ${name}/${id}`);
  store(name).set(id, resolveWriteValue(data));
}

export async function updateDoc(reference: any, partial: Data): Promise<void> {
  const { collection: name, id } = reference;
  const existing = store(name).get(id);
  if (existing === undefined) {
    throw makeError('not-found', `No document to update: ${name}/${id}`);
  }
  if (name === 'products') {
    if (!adminSession) throw permissionDenied('non-admin updateDoc product');
    const resolvedPartial = resolveWriteValue(partial);
    const merged: Data = { ...cloneValue(existing), ...resolvedPartial };
    const err = validateProduct(merged, true);
    if (err) throw permissionDenied(`updateDoc product/${id}: ${err}`);
    const affected = Object.keys(resolvedPartial).filter((key) => !deepEqual(existing[key], merged[key]));
    const disallowed = affected.filter((key) => !PRODUCT_UPDATE_KEYS.includes(key));
    if (disallowed.length > 0) {
      throw permissionDenied(`updateDoc product/${id}: disallowed affected keys ${disallowed.join(',')}`);
    }
    store(name).set(id, merged);
    return;
  }
  if (!signedInSession && !adminSession) throw permissionDenied(`unauthenticated updateDoc ${name}/${id}`);
  store(name).set(id, { ...cloneValue(existing), ...resolveWriteValue(partial) });
}

export async function deleteDoc(reference: any): Promise<void> {
  const { collection: name, id } = reference;
  if (name === 'products') {
    if (!adminSession) throw permissionDenied('non-admin delete product');
  } else if (!signedInSession && !adminSession) {
    throw permissionDenied(`unauthenticated deleteDoc ${name}/${id}`);
  }
  store(name).delete(id);
}
