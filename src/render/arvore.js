// The scene's tree, which the renderer walks at the start of every picture to
// work out where each thing stands. As it comes it walks all of it: the parts
// of robots nobody is fighting, the inside of a house nobody is in, and the
// hundreds of pieces of the city that never move. Here what is hidden is left
// alone until it shows, and what stands still with nothing under it is not
// asked. The picture is the same.
import {Object3D} from 'three'

export function poda(proto=Object3D.prototype){
  if(proto.updateMatrixWorld.poda)return
  proto.updateMatrixWorld=function(force){
    if(this.matrixAutoUpdate)this.updateMatrix()
    if(this.matrixWorldNeedsUpdate||force){
      if(this.matrixWorldAutoUpdate===true){
        if(this.parent===null)this.matrixWorld.copy(this.matrix)
        else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)
      }
      this.matrixWorldNeedsUpdate=false
      force=true
    }
    const list=this.children
    for(let i=0;i<list.length;i++){
      const o=list[i]
      if(o.visible===false){
        // What it stands on has moved: worked out when it shows again.
        if(force)o.matrixWorldNeedsUpdate=true
        continue
      }
      if(!force&&o.matrixAutoUpdate===false&&o.matrixWorldNeedsUpdate===false&&o.children.length===0)continue
      o.updateMatrixWorld(force)
    }
  }
  proto.updateMatrixWorld.poda=true
}
