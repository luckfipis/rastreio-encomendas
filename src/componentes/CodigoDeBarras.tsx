/** Enfeite da etiqueta: as barras mudam com o código, mas não são lidas por leitor de verdade. */
export function CodigoDeBarras({ codigo }: { codigo: string }) {
  const larguras = [...codigo].flatMap((letra) => {
    const n = letra.charCodeAt(0)
    return [1 + (n % 3), 1 + ((n >> 2) % 2), 1 + ((n >> 1) % 3), 1]
  })
  let x = 0
  const barras = larguras.map((largura, i) => {
    const barra = i % 2 === 0 ? <rect key={i} x={x} width={largura} height="40" /> : null
    x += largura
    return barra
  })
  return (
    <svg className="barras" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {barras}
    </svg>
  )
}
