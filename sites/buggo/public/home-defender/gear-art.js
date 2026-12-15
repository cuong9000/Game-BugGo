// Model space uses +Y up and +Z toward the icon camera. Coordinates are visual only.
const half=Math.PI/2;
export const basicColors=Object.freeze({
 electric:0x059cbb,spray:0x00a580,swatter:0xfa4942,vacuum:0x267ee4,
 zapper:0x8056ee,wind:0x0da9af,trap:0xf16b23,gun:0xf65060
});

export function drawGear(type,kit){
 const {box,ball,rod,ring,band,plate,path,star}=kit;
 const bolt=[[.055,.215],[-.135,-.024],[-.026,-.024],[-.076,-.224],[.142,.045],[.032,.045],[.09,.215]];
 const grip=()=>{
  rod('ink',0,.248,0,.106,.43);
  ball('paint',0,.055,0,.116,.07,.116);
  for(const y of [.106,.162,.218,.274])band('slate',0,y,0,.105,.014);
  rod('gold',0,.35,0,.115,.063);
  rod('cream',0,.46,0,.105,.155);
  ball('paint',0,.54,0,.143,.107,.105);
  ball('light',0,.456,.101,.04,.055,.022);
 };
 if(type==='electric'){
  grip();
  ring('ink',0,1.05,-.045,.405,.477,.072);
  ring('paint',0,1.05,.021,.407,.477,.072);
  ring('gold',0,1.05,.066,.352,.416,.021);
  for(let i=-3;i<=3;i++){
   const f=i*.265,edge=Math.sqrt(1-f*f);
   rod('silver',f*.345,1.05,-.01,.011,.817*edge);
   rod('silver',0,1.05+.407*f,0,.011,.70*edge).rotation.z=half;
  }
  ball('ink',0,1.05,.032,.168,.166,.043);
  plate('gold',bolt,0,1.05,.097,.032);
  for(const s of [-1,1]){
   ball('cream',s*.289,1.378,.067,.067,.053,.031);
   ball('light',s*.364,.834,.063,.034);
  }
 }

 if(type==='swatter'){
  grip();
  const blade=[[-.20,-.411],[-.385,-.20],[-.385,.278],[-.293,.39],[.293,.39],[.385,.278],[.385,-.20],[.20,-.411]];
  plate('ink',blade,0,1.04,-.046,.084,.044);
  plate('paint',blade,0,1.04,.024,.045,.039);
  plate('cream',blade,0,1.04,.075,.017,.013).scale.set(.85,.86,1);
  plate('paint',blade,0,1.04,.1,.024).scale.set(.75,.78,1);
  // Inset spots form a ladybird motif on the paddle.
  for(const x of [-.17,0,.17])for(const y of [.868,1.04,1.212]){
   if(x===0&&y===1.04)continue;
   ball('ink',x,y,.126,.058,.064,.016);
  }
  star('gold',0,1.04,.141,.098);
  for(const s of [-1,1])ball('silver',s*.32,1.368,.082,.025);
 }
 if(type==='spray'){
  // Leaf-shaped label, two-tone enamel and a rounded, fluted bonnet.
  rod('paint',0,.512,0,.296,.775);
  ball('paint',0,.151,0,.296,.122,.296);
  rod('ink',0,.094,0,.28,.092);
  band('gold',0,.139,0,.282,.023);
  ball('cream',0,.907,0,.302,.166,.302);
  rod('cream',0,.88,0,.301,.126);
  band('ink',0,.817,0,.285,.025);
  rod('slate',0,1.055,0,.166,.108);
  box('ink',.054,1.18,0,.408,.212,.328);
  box('paint',-.055,1.296,0,.307,.099,.266).rotation.z=-.11;
  for(let i=0;i<3;i++)box('cream',-.124+i*.061,1.343,0,.023,.023,.19).rotation.z=-.11;
  rod('gold',.264,1.195,0,.109,.134).rotation.z=half;
  rod('light',.337,1.195,0,.055,.028).rotation.z=half;
  ball('cream',0,.48,.27,.195,.211,.054);
  ball('paint',.007,.502,.32,.078,.128,.023).rotation.z=-.65;
  ball('light',-.04,.549,.336,.024,.047,.01).rotation.z=-.67;
  for(const x of [-.062,0,.062])ball('gold',x,.22,.293,.019);
 }
 if(type==='vacuum'){
  // A little wheeled canister with a wide loop for a clear silhouette.
  path('ink',[[.135,.53,0],[.242,.92,0],[.56,1.09,0],[.76,.85,0],[.63,.31,.14]],.093);
  path('slate',[[.31,1.002,.065],[.559,1.09,.065],[.71,1.006,.065]],.049);
  ball('ink',-.243,.466,0,.525,.406,.417);
  ball('paint',-.244,.575,0,.5,.396,.424);
  box('cream',-.264,.91,0,.439,.177,.319);
  box('ink',-.264,.982,0,.368,.125,.2);
  for(const x of [-.575,.049]){
   rod('ink',x,.213,.195,.209,.276).rotation.x=half;
   rod('silver',x,.213,.355,.144,.052).rotation.x=half;
   rod('gold',x,.213,.391,.081,.037).rotation.x=half;
  }
  ball('cream',-.243,.6,.379,.209,.2,.062);
  star('gold',-.243,.6,.453,.143);
  box('silver',.643,.374,.158,.177,.449,.145).rotation.z=-.215;
  box('paint',.604,.177,.244,.521,.178,.386);
  box('ink',.605,.081,.255,.566,.114,.434);
  box('light',.605,.118,.468,.427,.054,.024);
  for(const x of [-.39,-.31,-.23,-.15])box('slate',x,.33,.352,.029,.09,.024);
 }
 if(type==='zapper'){
  // Firefly lantern with a bright centre and an open cage.
  ring('gold',0,1.281,0,.13,.155,.04);
  rod('ink',0,.105,0,.373,.135);
  rod('paint',0,.2,0,.411,.14);
  band('gold',0,.276,0,.36,.029);
  rod('slate',0,.301,0,.34,.046);
  rod('light',0,.635,0,.153,.66);
  for(let i=0;i<6;i++){
   const angle=(i+.5)*Math.PI/3;
   const x=Math.sin(angle),z=Math.cos(angle);
   path('ink',[[x*.303,.31,z*.303],[x*.345,.61,z*.345],[x*.286,.978,z*.286]],.026);
  }
  for(const y of [.41,.623,.836])band('silver',0,y,0,.339,.017);
  rod('ink',0,.99,0,.383,.094);
  ball('paint',0,1.042,0,.412,.18,.412);
  band('cream',0,1.062,0,.394,.026);
  rod('gold',0,1.222,0,.12,.065);
  star('gold',0,.615,.365,.107);
  ball('light',0,.191,.415,.038,.033,.014);
 }
 if(type==='wind'){
  box('ink',0,.108,0,.76,.168,.454);
  box('paint',0,.177,0,.655,.129,.415);
  rod('slate',0,.444,-.075,.11,.564);
  band('gold',0,.32,-.075,.121,.027);
  ball('ink',0,.991,-.126,.506,.506,.175);
  ring('paint',0,.991,0,.473,.473,.082);
  ring('cream',0,.991,.067,.417,.417,.025);
  for(let i=0;i<4;i++){
   const a=i*half;
   const blade=[[.042,.014],[.27,.065],[.36,.006],[.335,-.121],[.25,-.20],[.086,-.113]];
   plate('light',blade,0,.991,.021,.062,.025).rotation.z=a;
  }
  ball('ink',0,.991,.083,.158,.158,.094);
  ball('gold',0,.991,.134,.113,.113,.082);
  star('cream',0,.991,.226,.074);
  for(const x of [-.143,0,.143])ball(x?'silver':'gold',x,.248,.106,.05,.042,.047);
 }
 if(type==='trap'){
  // Sticky honey tray with inset honeycomb tiles and a central jewel.
  box('ink',0,.119,0,1.33,.227,1.046);
  box('paint',0,.244,0,1.30,.166,1.012);
  box('cream',0,.306,0,1.17,.119,.887);
  box('gold',0,.362,0,1.057,.064,.793);
  for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
   const x=i*.205+(j?.088:0);if(x>.46)continue;
   const tile=Array.from({length:6},(_,k)=>[Math.sin(k*Math.PI/3)*.093,Math.cos(k*Math.PI/3)*.093]);
   plate('honey',tile,x,.402,j*.184,.018,.006).rotation.x=-half;
  }
  ball('paint',0,.427,0,.184,.065,.184);
  star('cream',0,.498,0,.138).rotation.x=-half;
  for(const x of [-.53,.53])for(const z of [-.399,.399])ball('silver',x,.389,z,.041,.024,.041);
  for(const x of [-.27,0,.27])box('light',x,.196,.514,.134,.051,.027);
 }
 if(type==='gun'){
  // A whimsical starfish bubble toy. Its back fin and bright cheeks read at HUD size.
  box('ink',-.197,.279,0,.322,.491,.28).rotation.z=-.32;
  box('paint',-.211,.258,.021,.282,.312,.29).rotation.z=-.32;
  box('gold',-.276,.057,0,.374,.11,.295).rotation.z=-.22;
  ball('paint',-.015,.658,0,.58,.37,.345);
  ball('cream',-.019,.536,0,.525,.254,.343);
  plate('gold',[[-.13,.028],[-.334,.265],[-.032,.23],[.157,.013]],-.035,.886,0,.133,.033);
  plate('paint',[[-.06,0],[-.344,.206],[-.302,-.028],[-.349,-.219]],-.43,.658,0,.165,.042);
  for(const s of [-1,1]){
   ball('ink',.215,.747,s*.302,.061,.077,.04);
   ball('cream',.236,.78,s*.335,.018,.025,.014);
   ball('coral',.247,.611,s*.298,.069,.04,.019);
  }
  ball('light',.58,.701,0,.176,.18,.18);
  ring('gold',.5,.683,0,.212,.212,.053).rotation.y=half;
  ball('ink',-.132,.65,.331,.191,.19,.045);
  star('gold',-.132,.65,.397,.145);
 }
}
