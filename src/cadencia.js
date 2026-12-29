// A steady beat for a phone that cannot keep up with its screen. Left to
// itself it draws a frame whenever one is ready: one screen beat after the
// last, then two, then three, and the street goes by in jerks, though the
// count of frames is no worse than many. Held to thirty a second, each frame
// stays as long as the one before, the hand's own movement reads evenly, and
// the phone runs cooler, which keeps it from slowing down further.
//
// The beat is only held once the picture has shed all it may and the rate
// has stayed short of the screen's for some time; now and then it is let go
// for a few seconds, to see whether the phone can do better by now.
//
// And a phone whose screen beats a hundred times a second and more, and that
// does keep up, draws at every other beat: the eye gains little past sixty,
// and the heat of twice the frames is what slows it down after some minutes.
export const TETO=30
const RAPIDA=9.6,MINIMO=12 // ms between the beats of a fast screen, and the least between its frames
const PRECISA=48      // frames a second a phone must keep to be left alone
const JANELA=6,FALHAS=2 // seconds a rate is measured over, and how many short ones hold the beat
const PROVA=4         // seconds a beat let go is given to show itself
const ESPERA=[30,300] // seconds between two tries, doubling from the first to the last

// ligado: false leaves every frame as it comes. presa: the beat is held from
// the first frame, for a phone known to be a weak one (leve.js); it is let go
// as any other, once there is room.
export function cadencia({ligado=true,presa:desde=false}={}){
  let presa=!!(ligado&&desde),ultimo=-Infinity,batida=-Infinity,curtas=0,tempo=0,quadros=0,cpu=0,falhas=0,espera=ESPERA[0],falta=presa?ESPERA[0]:0,prova=0
  const zera=()=>{tempo=quadros=cpu=0}
  function prende(){presa=true;prova=0;falhas=0;falta=espera;espera=Math.min(ESPERA[1],espera*2);zera()}
  return {
    get presa(){return presa},
    // Whether the screen's beat at `now` (ms) is one to draw in.
    pode(now){
      const d=now-batida;batida=now
      if(d>0&&d<50)curtas+=((d<RAPIDA?1:0)-curtas)*.06
      if(now<ultimo)return true
      if(!presa)return !(ligado&&curtas>.6&&now-ultimo<MINIMO)
      // Half a beat of a fast screen of grace: its marks are not exact.
      return now-ultimo>=1000/TETO-4
    },
    // After a frame drawn at `now`: seconds since the one before, the main
    // thread's milliseconds in it, and whether there is nothing left to shed.
    // Returns true when the beat was taken or let go.
    fez(now,segundos,ms,minimo){
      ultimo=now
      if(!ligado||!(segundos>0)||segundos>.5)return false
      tempo+=segundos;quadros++;cpu+=ms
      if(prova>0){
        prova-=segundos
        if(prova>0)return false
        const bom=quadros/tempo>=PRECISA+2;zera();prova=0
        if(bom){espera=ESPERA[0];return false}
        prende();return true
      }
      if(presa){
        falta-=segundos
        if(falta>0||tempo<JANELA)return false
        // Only one whose own thread is idle for half of the beat may do better.
        const folga=cpu/quadros<.42*1000/TETO&&quadros/tempo>=TETO-1.5;zera()
        if(!folga)return false
        presa=false;prova=PROVA;return true
      }
      if(tempo<JANELA)return false
      const taxa=quadros/tempo;zera()
      if(taxa>=PRECISA||!minimo){falhas=0;return false}
      if(++falhas<FALHAS)return false
      prende();return true
    },
    // The page was away, or the picture changed size: measured afresh.
    zera(){zera();ultimo=-Infinity}
  }
}
