// The radio and the invitation from a gamepad: A says yes, or goes on to the
// next words; B says no; the arrows go from one button to another.
const USA=[0,1,12,13,14,15]
export function controle(){
  let antes=-1,sel=0,dono=null
  return (raiz,segue=()=>{})=>{
    let b=0;for(const g of navigator.getGamepads?.()??[])if(g?.connected)for(const i of USA)if(g.buttons[i]?.pressed)b|=1<<i
    // Whatever was held already when it opened is not an answer.
    if(antes<0){antes=b;return}
    const novo=b&~antes;antes=b;if(!novo)return
    const l=[...raiz.querySelectorAll('.botoes button')];if(dono!==l[0]){dono=l[0];sel=0}
    if(!l.length){if(novo&1)segue();return}
    if(novo&(1<<12|1<<14))sel=(sel+l.length-1)%l.length
    if(novo&(1<<13|1<<15))sel=(sel+1)%l.length
    l.forEach((e,i)=>e.classList.toggle('foco',i===sel))
    if(novo&1)l[sel].click();else if(novo&2)l.find(e=>e.classList.contains('fraco'))?.click()
  }
}
