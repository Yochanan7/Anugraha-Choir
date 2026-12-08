export function readLocalStorage(key) {
  try {
    return globalThis.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeLocalStorage(key, value) {
  try {
    globalThis.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeLocalStorage(key) {
  try {
    globalThis.localStorage.removeItem(key)
  } catch {
    // A stale chart cannot be opened after its song is removed.
  }
}
