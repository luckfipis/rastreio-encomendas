import { useSyncExternalStore } from 'react'

function observar(aoMudar: () => void) {
  addEventListener('hashchange', aoMudar)
  return () => removeEventListener('hashchange', aoMudar)
}

/** O código fica no endereço (#/TJ48210001), então dá para mandar o link para alguém. */
export function useCodigoDoEndereco(): string | null {
  const hash = useSyncExternalStore(observar, () => location.hash)
  const codigo = decodeURIComponent(hash.replace(/^#\/?/, ''))
  return codigo || null
}

export const irPara = (codigo: string | null) => {
  location.hash = codigo ? `/${codigo}` : ''
}
