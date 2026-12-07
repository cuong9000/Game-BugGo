export function createMapQuality({mobile=false,constrained=false}={}){
 let tier=constrained?0:mobile?1:2,average=mobile?1/45:1/60,elapsed=0,sampled=0,stable=0;
 return {get tier(){return tier;},get average(){return average;},
  sample(dt){
   if(!(dt>0&&dt<.2))return false;
   elapsed+=dt;if(elapsed<1.5)return false;
   average+=(dt-average)*.045;sampled+=dt;
   if(sampled<2)return false;sampled=0;
   if(average>(mobile?1/31:1/45)&&tier>0){tier--;stable=0;return true;}
   if(average<(mobile?1/48:1/57))stable+=2;else stable=0;
   if(stable>=10&&tier<2){tier++;stable=0;return true;}
   return false;
  }
 };
}
