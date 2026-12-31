// Which city the page builds: the player's last, kept in this browser, else
// Manhattan, which is also what a browser that keeps nothing gets. The
// address names it only in a link to a course a player made, whose city it
// is (#c=..., game/courses/code.js), or in an invite to a room of a city
// (#room=..., crowd/rooms.js). A capture build alone takes ?map= (its
// tools and the film pick a city with it), and with ?proof and no map keeps
// Sunset City, the city its tools were made for. Changing city reloads the
// page, so only one city is ever in memory.
import { invited } from './crowd/rooms.js'

const key = 'swing-map'
export const cities = [
  {name:'manhattan',label:'Manhattan'},
  {name:'sunset',label:'Cidade do Pôr do Sol'}
]
// Smaller places reached through a portal or over the city's edge. A visit
// lasts as long as the tab: the city played last is still the one kept.
export const places = [
  {name:'bistro',label:'Arena do Bistrô'},
  {name:'goiania',label:'Goiânia'},
  {name:'shibuya',label:'Shibuya'}
]
const visit = 'swing-visit', from = 'swing-from'
const visiting = () => { try { return sessionStorage.getItem(visit) } catch { return null } }
const names = cities.map(c=>c.name)
const capture = () => typeof __CAPTURE__ !== 'undefined' && !!__CAPTURE__
const here = () => typeof location === 'undefined' ? '' : location.search
const fragment = () => typeof location === 'undefined' ? '' : location.hash
// The city of a course in a link: its first letters, `#c=1m.` or `#c=1s.`.
const course = /^#c=1([ms])\./
export const linkedMap = (hash=fragment()) => ({m:'manhattan',s:'sunset'})[course.exec(hash)?.[1]] ?? null

export function chosenMap(search=here(),hash=fragment()) {
  try {
    const asked = capture() ? new URLSearchParams(search) : null
    if (names.includes(asked?.get('map'))) return asked.get('map')
    if (linkedMap(hash)) return linkedMap(hash)
    if (places.some(p=>p.name === visiting())) return visiting()
    const room = invited(hash,names)
    if (room) return room.city
    const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
    if (names.includes(stored)) return stored
    return asked?.has('proof') ? 'sunset' : 'manhattan'
  } catch {
    return 'manhattan'
  }
}

// Keep the city the page was opened in as the player's last.
export function remember(name=mapName) {
  if (!names.includes(name)) return
  try { localStorage.setItem(key,name) } catch {}
}

// The address to reload into a city: this page's own, with no city in it,
// nor a course from a link, which belongs to its own city. A capture page
// that was given ?map= has it changed to the new city.
export function cityAddress(name,href=location.href) {
  const url = new URL(href)
  if (capture() && url.searchParams.has('map')) url.searchParams.set('map',name)
  else url.searchParams.delete('map')
  if (course.test(url.hash) || invited(url.hash,names)) url.hash = ''
  return url.href
}

export function chooseMap(name) {
  if (!names.includes(name) || name === mapName) return
  try { sessionStorage.removeItem(visit) } catch {}
  remember(name)
  const next = cityAddress(name)
  if (next === location.href) location.reload()
  else location.replace(next)
}

// To a place or back, by a reload like any change of city. `back`: where the
// player comes out on return, {position,yaw}. `href`: the game's own address,
// for a page of it that is another (nave.html).
export function travelTo(name,back = null,href = location.href) {
  try {
    if (places.some(p=>p.name === name)) sessionStorage.setItem(visit,name)
    else { sessionStorage.removeItem(visit); if (names.includes(name)) remember(name) }
    if (back) sessionStorage.setItem(from,JSON.stringify(back))
    // The opening (abertura.js) is for coming in, not for every trip.
    sessionStorage.setItem('abertura','pula')
  } catch {}
  const next = new URL(cityAddress(names.includes(name) ? name : 'manhattan',href))
  if (next.href === location.href) location.reload()
  else location.replace(next.href)
}
// Where the last trip left from, once.
export function arrival() {
  try {
    const at = JSON.parse(sessionStorage.getItem(from) ?? 'null')
    if (!places.some(p=>p.name === mapName)) sessionStorage.removeItem(from)
    return at
  } catch { return null }
}

export const mapName = chosenMap()
export const place = places.some(p=>p.name === mapName)
export const island = mapName === 'manhattan'
export const cityName = (name=mapName)=>[...cities,...places].find(c=>c.name === name)?.label ?? ''
