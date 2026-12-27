function s(t,f=.6,r=2){const e=t.renderer?.capabilities?.reversedDepthBuffer?1:-1;return{polygonOffset:!0,polygonOffsetFactor:f*e,polygonOffsetUnits:r*e}}export{s};
