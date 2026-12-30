const TITLES: Record<string, string> = {
  '/': 'Descubrir',
  '/mapa': 'Mapa',
  '/pool': 'Pool de mérito',
  '/dashboard': 'Mi panel',
  '/new': 'Nueva recomendación',
}

/** Título de la pestaña según la ruta. */
export function documentTitle(pathname: string, places: { id: string; name: string }[]): string {
  const placeId = pathname.match(/^\/place\/([^/]+)/)?.[1]
  const section = placeId
    ? (places.find((p) => p.id === placeId)?.name ?? 'Lugar no encontrado')
    : TITLES[pathname]
  return section ? `${section} · nomad` : 'nomad'
}
