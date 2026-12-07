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
