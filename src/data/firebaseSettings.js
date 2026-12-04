export function firebaseMode(env) {
  if (env.MODE === 'guest' || env.VITE_GUEST_ONLY === 'true') return 'guest'
  if (env.MODE === 'emulator' || env.VITE_FIREBASE_EMULATORS === 'true') return 'emulator'
  return env.VITE_API_KEY && env.VITE_AUTH_DOMAIN && env.VITE_PROJECT_ID && env.VITE_APP_ID
    ? 'account' : 'guest'
}

export function firebaseSettings(env, hostname) {
  const mode = firebaseMode(env)
  if (mode === 'guest') throw new Error('Firebase is disabled in the guest workspace.')
  if (mode === 'emulator') {
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(hostname)) {
      throw new Error('The Firebase emulator workspace requires a loopback address.')
    }
    return { emulator: true, config: {
      projectId: 'demo-tuh-doo-qa', apiKey: 'demo-tuh-doo-qa-key',
      authDomain: 'localhost', appId: '1:100000000001:web:0000000000000000000000',
    } }
  }
  return { emulator: false, config: {
    apiKey: env.VITE_API_KEY, authDomain: env.VITE_AUTH_DOMAIN,
    projectId: env.VITE_PROJECT_ID, storageBucket: env.VITE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_MESSAGING_SENDER_ID, appId: env.VITE_APP_ID,
  } }
}
