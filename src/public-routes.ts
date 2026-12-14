import collections from './data/public-collections.json'
import retired from './data/retired-collections.json'

const slugs: Record<string, string[]> = collections
const removed: Record<string, string> = retired
const fromPublic = new Map(Object.entries(slugs).map(([key, [slug]]) => [slug, key]))
export function collectionKey(slug: string) {
  return fromPublic.get(slug) ?? removed[slug] ?? slug
}
export function collectionPath(slug: string) {
  const entry = slugs[collectionKey(slug)]
  return entry ? '/collection/' + entry[0] : '/shop'
}
export function publicPath(pathname: string) {
  const match = /^\/collection\/([a-z0-9-]+)\/?$/.exec(pathname)
  return match && slugs[collectionKey(match[1])] ? collectionPath(match[1]) : pathname
}
