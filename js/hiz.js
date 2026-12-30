// Perdeyi bozmadan hız değiştirir (WSOLA)
export function hizlandir(x,oran,hz){
 const N=2*Math.round(hz*.015),H=N/2,S=Math.round(hz*.008);if(oran===1||x.length<N*2)return x;
 const boy=Math.round(x.length/oran),y=new Float32Array(boy+N),w=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));let onceki=0;
 for(let k=0;k*H<boy;k++){const hedef=Math.min(Math.round(k*H*oran),x.length-N);let iyi=hedef;
  if(k){const devam=onceki+H;let skor=-Infinity;
   for(let p=Math.max(0,hedef-S);p<=Math.min(x.length-N,hedef+S);p+=2){let c=0;for(let i=0;i<H;i+=4)c+=x[p+i]*(x[devam+i]||0);if(c>skor){skor=c;iyi=p}}}
  for(let i=0;i<N;i++)y[k*H+i]+=x[iyi+i]*(k===0&&i<H?1:w[i]);onceki=iyi}
 return y.subarray(0,boy)}
