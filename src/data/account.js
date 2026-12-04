import { assertUnchanged, decodeAccount, encodeAccount } from './format.js'

export function accountRepository({ readDocument, transact, checkOwner }) {
  return {
    async read() {
      checkOwner()
      const raw = await readDocument()
      checkOwner()
      return decodeAccount(raw)
    },
    async save(expected, next, checkSession) {
      await transact((raw, mergeFields) => {
        // Firestore may execute the callback again after a concurrent write.
        checkSession()
        checkOwner()
        assertUnchanged(decodeAccount(raw), expected)
        mergeFields(encodeAccount(next))
      })
    },
  }
}
