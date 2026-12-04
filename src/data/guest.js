import { assertUnchanged, decodeAccount, encodeAccount, guestBoard } from './format.js'

export const guestKey = 'tuh-doo:guest:v1'

export function guestRepository(storage, locks) {
  function read() {
    const value = storage.getItem(guestKey)
    if (value === null) return guestBoard()
    let raw
    try {
      raw = JSON.parse(value)
    } catch {
      throw new Error('The saved guest board could not be read. Its original data is still on this device.')
    }
    if (!raw?.enchantedBoard) throw new Error('This guest board uses an unknown format. Its saved data is intact.')
    return decodeAccount(raw)
  }

  async function save(expected, next, checkSession = () => {}) {
    function write() {
      checkSession()
      assertUnchanged(read(), expected)
      storage.setItem(guestKey, JSON.stringify(encodeAccount(next)))
    }
    // Web Locks serialize competing read/check/write sequences across tabs.
    if (locks) await locks.request(guestKey, write)
    else write()
  }
  return { read, save }
}
