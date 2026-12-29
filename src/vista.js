// Where the city of "Baixa" (leve.js) ends. Kept apart from the choice itself,
// for a page that has no city (ps.html) reads that one too.
import {mapName} from './map.js'

// Where the city ends in the haze: `fim` metres off for an eye at the level
// of the street, and `sobe` more for each metre it stands over it, for from
// a roof more of it is looked over than looked along; and from over the
// roofs, on the way up to the clouds, much more still.
export const vista=({manhattan:{fim:620,sobe:1.9},goiania:{fim:520,sobe:2.2},shibuya:{fim:430,sobe:2.2},bistro:{fim:420,sobe:2}})[mapName]??{fim:620,sobe:2}
const RUA=-19.2
export const ALTO=mapName==='manhattan'?560:250,CEU=6
export const alcance=y=>{const h=Math.max(0,y-RUA);return vista.fim+vista.sobe*h+CEU*Math.max(0,h-ALTO)}
