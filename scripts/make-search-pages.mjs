import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'

const origin='https://maisondebrah-et.com'
const production=process.env.CF_PAGES==='1' && process.env.CF_PAGES_BRANCH==='main'
const brand='Maison Debrah Ethiopia'
const readJSON=async (f)=>JSON.parse(await readFile(f,'utf8'))
const [template,collections,retired,categoryData,products,publicPages,site]=await Promise.all([
  readFile('dist/index.html','utf8'),
  readJSON('src/data/public-collections.json'),
  readJSON('src/data/retired-collections.json'),
  readJSON('src/data/categories.json'),
  readJSON('dist/data/products.json'),
  readJSON('src/data/public-pages.json'),
  readJSON('src/data/site.json')
])
const {contact}=site
const text=(v)=>String(v??'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()
const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const clip=(s,n)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'')+'…'
const doc=(f,s)=>writeFile(join('dist',f),s)
const absoluteAsset=(path)=> {
  if (!path) return undefined
  try {
    const u=new URL(path,origin)
    return u.origin===origin ? u.href : undefined
  } catch { return undefined }
}
const pages=new Map()
const add=(path,{title,desc,index=true,links=[],image,body='',schema})=>pages.set(path,{title,desc,index,links,image,body,schema})
const general=[['/shop','Explore the collection'],['/projects','View the Addis Ababa showroom'],['/contact','Showroom contact and hours']]
const identity={
 '@context':'https://schema.org','@type':'FurnitureStore','@id':origin+'/#showroom',
 name:brand,url:origin+'/',telephone:contact.phone,image:origin+'/images/projects/page-03-entry-1600.webp',
 address:{'@type':'PostalAddress',streetAddress:'Namibia Street, Bole Sub-City',addressLocality:'Addis Ababa',addressCountry:'ET'},
 openingHoursSpecification:[
  {'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'19:00'},
  {'@type':'OpeningHoursSpecification',dayOfWeek:'Saturday',opens:'09:30',closes:'18:00'}
 ]
}
for(const [path,[title,desc]] of Object.entries(publicPages)){
 const links=general.filter(([href])=>href!==path)
 if(path==='/shop')for(const key of ['meubilair','verlichting','decoratie']){
  const [slug,label]=collections[key]
  links.push(['/collection/'+slug,label])
 }
 const local=['/','/contact'].includes(path)
 const body=local?`<p>${esc(contact.showroom)} · <a href="tel:+${esc(contact.whatsappRaw)}">${esc(contact.phone)}</a></p><p>${esc(contact.hoursWeekday)} · ${esc(contact.hoursSaturday)} · ${esc(contact.hoursSunday)}</p>`:''
 add(path,{title,desc,links,body,schema:local?identity:undefined})
}
for(const [key,[slug,title]] of Object.entries(collections)){
 if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid collection slug')
 const category=categoryData.find(c=>c.slug===key)
 if(!category)throw Error('Unknown collection '+key)
 const ids=new Set([category.id,...categoryData.filter(c=>c.parent===category.id).map(c=>c.id)])
 const matches=products.filter(p=>p.categories.some(c=>ids.has(c.id)))
 const links=matches.slice(0,12).map(p=>['/product/'+p.slug,p.name])
 add('/collection/'+slug,{title,desc:`Explore ${title.toLowerCase()} at ${brand}. Browse designs and contact the Addis Ababa showroom for availability and a quote.`,index:matches.length>0,links:[...links,...general.filter(([p])=>p!=='/projects')]})
}
for(const product of products){
 if(!/^[a-z0-9-]+$/.test(product.slug))throw Error('Invalid product slug')
 const summary=text(product.summary)
 const eligible=summary.length>=30 && !/details are being confirmed/i.test(summary)
 const title=text(product.name)
 const desc=eligible?clip(summary,180):`View ${title} at ${brand} and contact the Addis Ababa showroom for details.`
 const links=[...general]
 const c=product.categories.map(c=>collections[c.slug]).find(Boolean)
 if(c)links.unshift(['/collection/'+c[0],c[1]])
 add('/product/'+product.slug,{title,desc,links,index:eligible,image:absoluteAsset(product.images[0]?.src),body:product.sku?`<p>Reference: ${esc(product.sku)}</p>`:''})
}
for(const [path,title] of Object.entries({'/cart':'Inquiry Cart','/account':'Account','/checkout':'Inquiry Checkout','/shipping':'Delivery Information','/returns':'Returns','/privacy':'Privacy','/terms':'Terms','/404':'Page not found'})){
 add(path,{title,desc:'Contact the Maison Debrah Ethiopia showroom for help.',index:false,links:general})
}
await Promise.all([...pages].map(async ([path,p])=>{
 const canIndex=production&&p.index
 const canonical=origin+path
 const title=path==='/'?p.title:p.title+' | '+brand
 const tags=[
  ...(canIndex?[`<link rel="canonical" href="${esc(canonical)}" />`,`<meta property="og:url" content="${esc(canonical)}" />`]:[]),
  `<meta property="og:title" content="${esc(title)}" />`,
  `<meta property="og:description" content="${esc(p.desc)}" />`,
  `<meta property="og:image" content="${esc(p.image??origin+'/images/projects/page-03-entry-1600.webp')}" />`,
  ...(p.schema?[`<script type="application/ld+json">${JSON.stringify(p.schema).replace(/</g,'\\u003c')}</script>`]:[])
 ].join('\n    ')
 const fallback=`<main id="main-content" style="max-width:68rem;padding:2rem;margin:auto"><h1>${esc(path==='/'?brand:p.title)}</h1><p>${esc(p.desc)}</p>${p.body}<ul>${p.links.map(([href,label])=>`<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul></main>`
 const html=template.replace(/<title>[^<]*<\/title>/,()=>`<title>${esc(title)}</title>\n    ${tags}`)
   .replace(/(<meta name="description" content=")[^"]*(")/,(_m,a,b)=>a+esc(p.desc)+b)
   .replace('noindex, nofollow',canIndex?'index, follow':'noindex, nofollow')
   .replace('<div id="root"></div>',()=>'<div id="root">'+fallback+'</div>')
 const f=path==='/'?'index.html':path.slice(1)+'.html'
 await mkdir(dirname(join('dist',f)),{recursive:true})
 await doc(f,html)
}))
const { slugs: pausedSlugs } = await readJSON('content/catalogue-paused.json')
const redirectRules=[
 ...pausedSlugs.map((slug) => `/product/${slug} /shop 302`),
 ...Object.entries(collections).filter(([old,[slug]])=>old!==slug).map(([old,[slug]])=>`/collection/${old} /collection/${slug} 301`),
 ...Object.entries(retired).map(([old,key])=>`/collection/${old} /collection/${collections[key][0]} 301`)
]
await doc('_redirects',redirectRules.join('\n')+'\n')
const sitemap=[...pages].filter(([,p])=>p.index).map(([path])=>`  <url><loc>${esc(origin+path)}</loc></url>`).join('\n')
await doc('robots.txt',production?
 `User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /cart\nDisallow: /account\nDisallow: /checkout\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${origin}/sitemap.xml\n`:
 'User-agent: *\nDisallow: /\n')
if(production)await doc('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`)
console.log(`Search pages: ${pages.size}; ${production? sitemap.split('\n').length+' public sitemap URLs':'review build, indexing disabled'}`)
