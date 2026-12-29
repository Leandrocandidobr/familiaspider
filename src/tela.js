// The window's size, read when it changes and never in a frame. On a phone,
// asking for innerWidth, innerHeight or an element's clientWidth has the
// browser lay the whole page out again there and then, and with the compass
// and the buttons over the picture that came to milliseconds a frame.
export const tela={w:0,h:0}
if(typeof innerWidth==='number'&&typeof addEventListener==='function'){
  const le=()=>{tela.w=innerWidth;tela.h=innerHeight}
  le()
  addEventListener('resize',le)
  // Some phones turn first and tell the new size a moment later.
  addEventListener('orientationchange',()=>{le();setTimeout(le,350)})
  addEventListener('pageshow',le)
}
// An element's own size, the same way: the browser tells it after it has laid
// the page out. {w,h}, 0 until the first time it is told.
export function medida(el){
  const m={w:0,h:0}
  if(typeof ResizeObserver==='function')new ResizeObserver(l=>{const r=l.at(-1).contentRect;m.w=r.width;m.h=r.height}).observe(el)
  else Object.defineProperties(m,{w:{get:()=>el.clientWidth},h:{get:()=>el.clientHeight}})
  return m
}
