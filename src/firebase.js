import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, runTransaction } from 'firebase/firestore'
import { accountRepository } from './data/account.js'
import { firebaseSettings } from './data/firebaseSettings.js'

const { config, emulator } = firebaseSettings(import.meta.env, window.location.hostname)
const app = emulator ? initializeApp(config, 'local-emulators') : initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)
if (emulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:19099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 18080)
}

export function repositoryFor(user) {
  const reference = doc(db, 'users', user.uid)
  return accountRepository({
    checkOwner() {
      if (auth.currentUser?.uid !== user.uid) throw new Error('The signed-in account has changed.')
    },
    async readDocument() {
      const snapshot = await getDocFromServer(reference)
      return snapshot.exists() ? snapshot.data() : null
    },
    transact(check) {
      return runTransaction(db, async transaction => {
        const snapshot = await transaction.get(reference)
        check(snapshot.exists() ? snapshot.data() : null,
          fields => transaction.set(reference, fields, { merge: true }))
      })
    },
  })
}

export const observeAuth = (onUser, onError) => onAuthStateChanged(auth, onUser, onError)
export const logIn = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password)
export const logOut = () => signOut(auth)

export async function createAccount(username, email, password) {
  const displayName = username.trim()
  if (!displayName) throw new Error('Enter a name for your account.')
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
  try {
    await updateProfile(user, { displayName })
  } catch {
    throw new Error('Your account was created. The account name could not be saved to your profile.')
  }
  return user
}
