import webMediaIndex from './showroom-web-index.json'

import videoUrls from './showroom-video-urls.json'

const films: Record<string,string> = videoUrls

type PhotoVariant = {file:string;width:number}
const webIndex: Record<string,PhotoVariant[]> = webMediaIndex
const webAssets = import.meta.glob<string>('./showroom-web-media/*.webp',{eager:true,query:'?url',import:'default'})
function webAsset(file:string) {
 const url = webAssets['./showroom-web-media/'+file]
 if(!url)throw new Error('Missing bundled showroom asset: '+file)
 return url
}
export function original(id:string) {
 const film = films[id]
 if(film)return film
 const entry=webIndex[id]
 if(entry?.length)return webAsset(entry[Math.min(1,entry.length-1)].file)
 throw new Error('Unknown showroom asset: '+id)
}
export function showroomPhoto(id:string,sizes:string) {
 const entry=webIndex[id]
 if(!entry?.length)throw new Error('Unknown showroom photograph: '+id)
 const unique=[...new Map(entry.map(v=>[v.width,v])).values()].sort((a,b)=>a.width-b.width)
 return {src:original(id),srcSet:unique.map(v=>webAsset(v.file)+' '+v.width+'w').join(', '),sizes}
}
export const photoMeta = {"living-wide": {"name": "living-wide", "alt": "Curved sofa, mirrors and chandelier", "original": "living-wide"}, "living-chandeliers": {"name": "living-chandeliers", "alt": "Pale seating beneath sculptural chandeliers", "original": "living-chandeliers"}, "living-dark": {"name": "living-dark", "alt": "Symmetrical lounge with dark shelves", "original": "living-dark"}, "living-detail": {"name": "living-detail", "alt": "Green flowers on a showroom coffee table", "original": "living-detail"}, "living-lamp": {"name": "living-lamp", "alt": "Lamp and textured wall behind an upholstered chair", "original": "living-lamp"}, "living-sofa": {"name": "living-sofa", "alt": "Curved sofa against tall curtains", "original": "living-sofa"}, "dining-wide": {"name": "dining-wide", "alt": "Sculptural table and upholstered dining chairs", "original": "dining-wide"}, "dining-ring": {"name": "dining-ring", "alt": "Dining table beneath ring lights", "original": "dining-ring"}, "dining-sideboard": {"name": "dining-sideboard", "alt": "Wood sideboard and sculptural planters", "original": "dining-sideboard"}, "bedroom-wide": {"name": "bedroom-wide", "alt": "Centered bed with pendant lights", "original": "bedroom-wide"}, "bedroom-screen": {"name": "bedroom-screen", "alt": "Bed with a curved screen and pale upholstery", "original": "bedroom-screen"}, "bedroom-detail": {"name": "bedroom-detail", "alt": "Bedside pendant lighting and screen", "original": "bedroom-detail"}, "materials-wide": {"name": "materials-wide", "alt": "Materials room with walnut-toned displays", "original": "materials-wide"}, "materials-timber": {"name": "materials-timber", "alt": "Timber finish samples and drawers", "original": "materials-timber"}, "materials-stone": {"name": "materials-stone", "alt": "Close-up of red veined stone", "original": "materials-stone"}, "living-glass": {"name": "living-glass", "alt": "Close-up of a sculptural glass pendant", "original": "living-glass"}, "dining-chair-detail": {"name": "dining-chair-detail", "alt": "Curved timber joinery on a dining chair", "original": "dining-chair-detail"}, "bedroom-pendants": {"name": "bedroom-pendants", "alt": "A cluster of bedside pendant lights", "original": "bedroom-pendants"}, "materials-wall": {"name": "materials-wall", "alt": "Detail of the raised geometric wall finish", "original": "materials-wall"}} as const
