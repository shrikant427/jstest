/**
 * RACEKON: shared Firebase settings for the production app, warranty pages and contact form.
 * These values identify the project; they are not secrets. Access is controlled by
 * firebase/firestore.rules and by the `staff` collection.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyBYylAn4ufdVXB5q6eH6C8szYGuJKERh8w',
  authDomain: 'racekon-web.firebaseapp.com',
  projectId: 'racekon-web',
  appId: '1:628214330668:web:4b0e1e2a7be4c5e5abe889'
};

export const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';

// Local testing only: on localhost, run localStorage.rk_emu = '1' to use the emulators.
export const useEmulators =
  ['localhost', '127.0.0.1'].includes(location.hostname) && localStorage.getItem('rk_emu') === '1';

export const config = useEmulators
  ? { apiKey: 'demo', authDomain: 'localhost', projectId: 'demo-racekon', appId: 'demo' }
  : firebaseConfig;

export const isConfigured = config.apiKey !== 'REPLACE_ME';

/** Document id for a serial number. Encoded because ids cannot contain "/". */
export const serialId = s => encodeURIComponent(String(s).trim().toUpperCase());

/** Small Firestore client for public pages (no login, no live updates). */
export async function openPublicDb() {
  if (!isConfigured) throw new Error('Firebase is not configured');
  const [app, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore-lite.js')]);
  const db = fs.getFirestore(app.initializeApp(config));
  if (useEmulators) fs.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  return { db, fs };
}

/** Full client with login, for staff pages. `offline` keeps data on the device between visits. */
export async function openStaffDb({ offline = false } = {}) {
  if (!isConfigured) throw new Error('Firebase is not configured');
  const [app, fs, au] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js'), import(SDK + 'firebase-auth.js')]);
  const a = app.initializeApp(config);
  const db = offline
    ? fs.initializeFirestore(a, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) })
    : fs.getFirestore(a);
  const auth = au.getAuth(a);
  if (useEmulators) {
    fs.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    au.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }
  return { db, fs, auth, au };
}

/** Returns the active staff profile {name, role, active}, or null if this login has no access. */
export async function staffProfile({ db, fs }, uid) {
  try {
    const s = await fs.getDoc(fs.doc(db, 'staff', uid));
    return s.exists() && s.data().active === true ? s.data() : null;
  } catch (e) {
    if (e.code === 'permission-denied') return null;
    throw e;
  }
}
