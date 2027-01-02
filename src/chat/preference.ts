// Bump the cloud value if the provider, data sent or consent terms change.
export const preferenceKey = 'al-azhar.chat.mode'
const consent = 'cloud-v1'
export type Mode = 'standard' | 'confirm' | 'ready' | 'temporary' | 'failed'

export function openingMode(): Mode {
  try {
    const value = window.localStorage.getItem(preferenceKey)
    if (value === consent) return 'ready'
    if (value === 'guided') return 'standard'
  } catch {
    // Private browsers can deny even read access.
  }
  return 'confirm'
}

export function chooseMode(cloud: boolean): Mode {
  try {
    const storage = window.localStorage
    // Revoke first so a quota error while saving the guided choice is safe.
    if (!cloud) storage.removeItem(preferenceKey)
    storage.setItem(preferenceKey, cloud ? consent : 'guided')
    if (cloud && openingMode() === 'ready') return 'ready'
  } catch {
    // An explicit opt-in still applies to the current open conversation.
  }
  return cloud ? 'temporary' : 'standard'
}

export function cloudEnabled(mode: Mode) {
  // Recheck on every send in case a different tab revoked access.
  return mode === 'temporary' || (mode === 'ready' && openingMode() === 'ready')
}
