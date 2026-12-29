// Waterline coordinates are in metres. Reuse the same clock for ripples,
// moving shade, submerged hardware, the mirror camera and floating petals.
export const tide = `
float br(float a,float x){float s=clamp(.79*fwidth(x),.009,.1);return smoothstep(a-s,a+s,x);}
float ripple(vec2 p){
 float a=dot(p,vec2(1.17,2.35))+.35*sin(p.x*2.21-now);
 float h=.008*sin(a-1.6*now)+.006*cos(p.x*3.14-p.y*1.59+now*1.77)+.003*sin(p.y*6.81+now*2.32);
 float s=smoothstep(.86,10.,abs(p.y));
 h+=s*(.027*sin(dot(p,vec2(.82,1.31))-.96*now)+.018*sin(dot(p,vec2(-.357,2.16))+now*1.51));
 return h+.0026*sin(dot(p,vec2(7.7,14.9))+2.81*now+1.84*sin(p.y*2.6-now));
}
float seabed(vec2 uv){return clamp(texture2D(bedZ,uv).r*3.95-.95,.024,2.84);}
float lightweb(vec2 p,float t){
 // Two travelling caustic networks. Keep them tied to the refracted hit.
 vec2 q=p*3.01;
 q+=.53*sin(q.yx*1.15+t*.87)+.35*cos(q.yx*2.16-t*1.116);
 float a=n2(q+vec2(.0,.41)*t)-n2(q*1.13-.271*t+7.3);
 float b=n2(q*.88+22.+.2*t)-n2(q*.768-.39*t);
 float w=.62*(1.-smoothstep(.007,.059,abs(a)))+.38*(1.-smoothstep(.005,.036,abs(b)));
 return w*w+.21*w;
}
float lace(vec2 p,float n,float small,float t){
 // Piers are centred at -22, -18, ... 22; cast a broken collar onto each.
 if(abs(p.x)>23.18)return 0.;
 vec2 local=vec2(mod(p.x,4.)-2.,min(abs(p.y-1.91),abs(p.y-7.03)));
 float radius=length(local)-.3;
 float push=sin(t*2.75+.6*p.x+3.6*n);
 float rim=radius-.076-.077*push-.213*n;
 float flakes=n2(p*20.+.86*t);
 float froth=(1.-smoothstep(.013,.15,abs(rim)))*smoothstep(.32,.64,.66*flakes+.34*small);
 float film=(1.-smoothstep(.01,.32,radius))*(.28+.61*flakes);
 return max(froth,film);
}
vec3 water(vec3 ray,vec3 P,float dist,vec3 raw,float depth,float dz){
 vec2 p=P.xz;
 float t=now;
 float near=1.-smoothstep(7.,69.,dist);
 float far=1.-smoothstep(42.,158.,dist);
 float shore=abs(p.y);
 vec2 w=mat2(.956,-.294,.294,.956)*p;
 float layer=n2(w*vec2(.36,.63)+vec2(.064,.218)*t);
 float fold=n2(w*vec2(.946,2.54)+vec2(-.135,-.49)*t+.9*layer);
 float broken=n2(w*vec2(2.36,6.15)+vec2(-.092,.64)*t+fold*.91);
 float flecks=n2(w*vec2(5.72,16.73)+vec2(.36,-1.017)*t+1.19*broken);
 // Filter capillary wavelengths smaller than the pixel footprint.
 float footprint=max(length(dFdx(p)),length(dFdy(p)));
 float detailed=1.-smoothstep(.019,.206,footprint);
 flecks=mix(.5,flecks,detailed);
 broken=mix(.5,broken,1.-smoothstep(.07,.53,footprint));
 float gust=smoothstep(.27,.94,sin(.84*t-.31*p.y+.12*p.x));
 // Wind lanes form alternating patches of calm and small chop. Fade
 // high spatial frequencies at grazing incidence before reflecting.
 vec2 drift=vec2(.096,-.184)*t;
 float lane=n2(w*vec2(.094,.159)+drift*.27+.124*layer);
 float calm=smoothstep(.32,.73,lane);
 float h=ripple(p);
 vec2 dh=(vec2(ripple(p+vec2(.034,0.)),ripple(p+vec2(0.,.034)))-h)/.034;
 vec2 chop=vec2(.129*(fold-.5)+.071*(broken-.5),.195*(broken-.5)+.068*(flecks-.5));
 vec2 slope=dh*(.48+.52*near)+chop*(.72+.49*gust)*(.18+.82*near);
 slope*=mix(.76,1.09,calm)*mix(.42,1.,smoothstep(.015,.095,-ray.y));
 vec2 bridge=vec2(abs(p.x)-1.499,mod(p.y-5.75,4.5)-2.25);
 float bridgeR=length(bridge);
 float piling=smoothstep(7.,8.,p.y)*(1.-smoothstep(76.,78.,p.y))*(1.-smoothstep(.18,1.36,bridgeR));
 float arcLight=sin(23.*bridgeR+1.7*broken-3.92*t);
 slope+=vec2(sign(p.x),1.)*bridge/max(.02,bridgeR)*.043*piling*arcLight;
 // Short capillary waves radiate from the side of a passing car,
 // breaking up reflections without raising a bow wave on the track.
 float wakeX=front-p.x-.83*shore;
 float wind=breeze*breeze*smoothstep(-2.,2.,wakeX)*(1.-smoothstep(36.,54.,wakeX))*
   smoothstep(.44,1.31,shore)*(1.-smoothstep(2.02,5.81,shore));
 float streaks=sin(shore*17.4-10.62*t+broken*3.1+.48*wakeX);
 slope+=wind*vec2(.033*(flecks-.5),.039*streaks*sign(p.y));
 // Circular diffracted ripples at the stone supports and a narrow
 // wind shadow beside the rail. Both influence the slope used for refraction.
 vec2 quay=vec2(mod(p.x,4.)-2.,p.y-(p.y<4.47?1.91:7.03));
 float distanceToPier=length(quay)-.282;
 float collar=(1.-smoothstep(.048,1.23,distanceToPier))*(1.-smoothstep(22.9,23.4,abs(p.x)));
 float wake=sin(21.*distanceToPier-3.84*t+2.22*broken);
 slope+=quay/max(.034,length(quay))*.062*collar*wake*detailed;
 float rail=abs(shore-.568);
 slope.y+=sign(p.y)*.025*sin(36.*rail-t*4.+1.62*fold)*(1.-smoothstep(.012,.341,rail))*near;
 slope*=1.-.39*(1.-smoothstep(.05,.65,rail));
 vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
 vec3 reflected=reflect(ray,n);
 float fresnel=.024+.976*pow(1.-clamp(dot(-ray,n),0.,1.),5.);
 float shelf=1.-smoothstep(2.1,10.8,shore+(layer-.5)*2.5+.39*(fold-.5));
 float pattern=.43*layer+.335*fold+.167*broken+.068*flecks;
 float light=.54+.222*br(.36,pattern)+.148*br(.502,pattern)+.12*br(.68,pattern)+.238*pattern;
 vec3 deep=mix(vec3(.006,.043,.194),vec3(.005,.179,.378),smoothstep(.26,.76,pattern));
 vec3 jade=mix(vec3(.005,.411,.435),vec3(.035,.873,.827),smoothstep(.21,.83,pattern));
 float sandbar=smoothstep(.524,.794,lane+.092*fold)*(1.-smoothstep(8.,47.,dist));
 deep=mix(deep,vec3(.012,.363,.442),.45*sandbar);
 vec3 c=mix(deep,jade,shelf)*light;
 float shadowCloud=smoothstep(.23,.69,n2((p+drift*2.5)*vec2(.041,.074)+.121*lane));
 c*=mix(vec3(.66,.801,.914),vec3(1.064,1.075,1.),shadowCloud);
 c+=vec3(.024,.113,.112)*sandbar*light;
 // At the track resolve the first crossing against a local depth survey.
 // The last four steps refine thin bolt heads without sampling the moving car.
 float path=max(0.,depth-dz);
 vec3 transmitted=refract(ray,n,.7502);
 // The ballast atlas repeats on 60 complete sleepers (39 metres).
 float repeatX=abs(p.x)>40.?floor((p.x+19.5)/39.)*39.:0.;
 vec2 from=vec2((p.x-repeatX)/88.,-p.y/12.)+.5;
 vec2 direction=transmitted.xz*vec2(1./88.,-1./12.)/max(.3,-transmitted.y);
 if(dist<87.&&shore<5.95){
   float lo=0.,hi=2.7;
   const float taps[8]=float[8](.035,.073,.116,.169,.23,.287,.95,1.04);
   for(int i=0;i<8;i++){float s=taps[i];if(s>=seabed(from+direction*s)){hi=s;break;}lo=s;}
   for(int i=0;i<4;i++){float s=(lo+hi)*.5;if(s>=seabed(from+direction*s))hi=s;else lo=s;}
   vec2 uv=from+direction*hi;
   vec3 bottom=texture2D(bed,uv).rgb;
   vec2 hit=(uv-.5)*vec2(88.,-12.)+vec2(repeatX,0.);
   float web=lightweb(hit,t);
   float sand=sin(hit.y*17.+n2(hit*2.1)*3.4+.5*sin(hit.x*4.));
   bottom*=vec3(.641,.861,.875)*(.975+.079*sand);
   bottom+=vec3(.267,.528,.408)*web*(.15+.85*detailed);
   bottom+=vec3(.131,.221,.158)*smoothstep(.74,.97,sand)*smoothstep(.44,.94,hi)*near;
   float optical=hi/max(.266,-transmitted.y);
   vec3 absorb=exp(-vec3(2.1,.635,.386)*optical);
   float clear=(1.-smoothstep(.27,1.71,hi))*(.73+.27*max(-ray.y,0.))*(1.-smoothstep(39.,86.,dist));
   c=mix(c,bottom,absorb*clear*(1.-.706*fresnel));
 }
 // Changing levels of optical occlusion under the chassis, bogies and platform.
 vec2 trainP=vec2(p.x-front+18.3,p.y);
 float occ=(1.-smoothstep(18.19,19.56,abs(trainP.x-.27)))*(1.-smoothstep(1.35,2.39,abs(trainP.y-.28)));
 float bogie=abs(abs(abs(trainP.x)-9.3)-6.31);
 float contact=(1.-smoothstep(.79,1.65,bogie))*(1.-smoothstep(.6,1.45,abs(trainP.y)));
 float under=(1.-smoothstep(24.,24.79,abs(p.x-.53)))*smoothstep(1.21,1.94,p.y)*(1.-smoothstep(7.26,8.9,p.y));
 float deckShade=smoothstep(7.15,7.74,p.y)*(1.-smoothstep(76.,79.,p.y))*(1.-smoothstep(1.58,2.161,abs(p.x+.936+.087*fold)));
 float shade=max(max(occ,under),max(.68*deckShade,.31*piling));
 c*=mix(vec3(1.),vec3(.21,.334,.54),shade)*(1.-.39*contact);
 // Read the mirrored hit's depth. Near the wheels its lever arm approaches
 // zero and the reflection stays attached instead of floating off the rail.
 vec4 q=mir*vec4(P.x,0.,P.z,1.);
 vec2 ref=q.xy/q.w*.5+.5;
 float depthM=texture2D(mirrorDepth,ref).x;
 float travel=.045*1120./(1120.-depthM*1119.955);
 float arm=clamp((travel-q.w)/max(1.,travel),.0,.87);
 vec3 d=normalize(mix(vec3(ray.x,-ray.y,ray.z),reflected,.67));
 vec4 target=mir*vec4(P+d*max(0.,travel-q.w),1.);
 vec2 offset=target.xy/max(.05,target.w)*.5+.5-ref;
 offset=clamp(offset,vec2(-.066,-.106),vec2(.066,.106));
 offset=offset*vec2(.516,.488)+(.08+.17*arm)*vec2(.158*(fold-.5),.192*(broken-.5));
 offset*=mix(.64,1.,calm)*mix(.57,1.,near)*far*(.37+.63*smoothstep(.027,.41,path))*(.25+.75*smoothstep(.018,.27,arm));
 // A second, depth-tested estimate avoids stretching a far background
 // sample through a foreground wheel at a silhouette.
 vec2 trial=ref+offset;
 float trialDepth=texture2D(mirrorDepth,trial).x;
 float z2=.045*1120./(1120.-trialDepth*1119.955);
 float edge=smoothstep(.22,.82,abs(z2-travel)/max(1.,max(z2,travel)));
 offset*=1.-.48*edge;
 vec2 mUV=ref+offset;
 vec4 mirrorColour=texture2D(refl,clamp(mUV,.001,.999));
 float visible=1.-smoothstep(.483,.498,max(abs(mUV.x-.5),abs(mUV.y-.5)));
 vec3 back=sky(normalize(vec3(reflected.x,abs(reflected.y),reflected.z)));
 back=mix(vec3(.13,.302,.567),back,.57+.29*near);
 c=mix(c,back*vec3(.648,.813,.974),(.073+.561*fresnel)*(1.-.73*shade));
 // Gentle roughness spreads the reflection across the short wind axis.
 vec2 blur=vec2(.49,1.23)*px*(.54+1.26*arm)*(1.-.48*near);
 vec4 spread=texture2D(refl,mUV+blur)+texture2D(refl,mUV-blur);
 mirrorColour=mix(mirrorColour,.5*spread,.29*arm+.12);
 vec3 tint=mirrorColour.rgb/max(.066,mirrorColour.a)*vec3(.836,.982,1.046)+vec3(.001,.016,.032);
 tint=mix(tint,floor(tint*11.+.5)/11.,.154);
 c=mix(c,tint,(.295+.618*fresnel+.077*shade)*visible*mirrorColour.a);
 // A single scattering lobe along the sun path. Filter small crests toward the horizon.
 float sparkle=max(0.,dot(reflected,sun));
 float sunPath=pow(sparkle,64.);
 float grain=.31*broken+.32*fold+.37*flecks;
 float sharp=pow(sparkle,380.+418.*detailed);
 float glints=sharp*(1.18+1.48*detailed)+sunPath*.41*br(.54,grain);
 float spark=br(.757,grain+.126*slope.y)*smoothstep(.23,.61,sparkle)*detailed;
 glints+=spark*(.45+.71*sunPath);
 // Broad, broken silver path from the sun's azimuth, with only a few pin-sharp peaks.
 float streak=pow(max(0.,dot(normalize(reflected.xz),normalize(sun.xz))),36.);
 float facet=smoothstep(.42,.735,grain+.7*slope.x);
 float reach=streak*facet*smoothstep(.02,.28,reflected.y)*(.68+.32*near);
 glints+=reach*(.29+.59*br(.705,grain))*mix(.45,1.,detailed);
 float lit=(1.-.95*shade)*(1.-mirrorColour.a*.74);
 float silver=(1.-smoothstep(.014,.064,abs(.73*fold+.27*broken-.56)))*smoothstep(.51,.79,layer);
 float crest=smoothstep(.698,.84,.24*layer+.54*fold+.22*flecks+.272*slope.y);
 float sheen=.41+.59*shadowCloud;
 c+=vec3(1.12,.901,.65)*glints*lit*far*sheen;
 c+=vec3(.106,.297,.345)*lit*(crest+.32*silver)*near*(.31+.66*detailed)*sheen;
 c+=vec3(.33,.59,.557)*smoothstep(.61,.916,arcLight)*piling*br(.47,grain)*detailed;
 // A few longer warm strokes interrupt the cool reflection on the sunward swells.
 float slash=smoothstep(.69,.815,n2(w*vec2(1.78,12.4)+.85*fold+vec2(.136,-1.017)*t));
 c+=vec3(1.24,1.072,.769)*slash*streak*detailed*lit*br(.48,pattern)*sheen;
 c+=vec3(.47,.94,1.)*lit*(.008+.105*br(.722,grain))*mix(.184,1.,near)*(.4+.6*shelf);
 // Lamp reflections project from the two real headlight positions.
 // Narrow where they reach the rail, broken into warm strokes by short ripples.
 vec2 crossPt=mix(pos.xz,vec2(front+.083,.957),pos.y/(pos.y+1.349));
 float litPath=0.;
 for(int j=0;j<2;j++){
   vec2 rel=p-crossPt;
   vec2 along=normalize(crossPt-pos.xz+vec2(.0001));
   float strip=dot(rel,vec2(along.y,-along.x))+.145*(broken-.5);
   float longWave=dot(rel,along)/clamp(.136*dist,.32,2.59);
   litPath+=exp(-strip*strip*39.-longWave*longWave)*(.26+.74*smoothstep(.39,.612,grain));
   crossPt.y-=1.914*pos.y/(pos.y+1.349);
 }
 c+=vec3(.781,.475,.149)*litPath*near*smoothstep(.72,1.7,pos.y+1.)*smoothstep(.0,1.,pos.x-front);
 float thin=1.-smoothstep(.006,.041,abs(abs(p.y)-.587-.04*(broken-.5)));
 c+=vec3(.176,.389,.437)*wind*smoothstep(.73,.962,streaks)*br(.55,grain)*near;
 float laceEdge=lace(p,fold,flecks,t);
 // The lead yacht displaces the surface on two diverging wake lines.
 vec2 sail=p-vec2(6.04+(t-20.6)*.265,-50.);
 float wakeLine=abs(abs(sail.y+.216*sail.x)-(.467-.21*sail.x+.14*broken));
 float wash=(1.-smoothstep(.011,.187,wakeLine))*smoothstep(-12.,-2.,sail.x)*(1.-smoothstep(-1.,.28,sail.x));
 c+=vec3(.284,.42,.386)*wash*br(.446,pattern);
 c+=vec3(.55,.854,.939)*(thin*br(.67,grain)*.71+laceEdge*.91+.17*collar*smoothstep(.7,.96,wake)*detailed)*far;
 vec2 petal=vec2(25.36+.0021*t,-.142+.093*sin(t*.66));
 // Petal and meniscus ride the same narrow swell.
 float dr=length((p-petal)*vec2(1.,1.09));
 c*=1.-.28*(1.-smoothstep(.019,.062,dr));
 c+=vec3(.17,.29,.27)*(1.-smoothstep(.001,.009,abs(dr-.045)))*smoothstep(.27,.61,fold);
 float radius=fract(t*.487)*.31;
 c+=vec3(.25,.49,.53)*(1.-smoothstep(.001,.005,abs(dr-radius*(1.+.052*(flecks-.5)))))*(1.-radius/.31)*smoothstep(.016,.077,radius);
 return mix(c,vec3(.541,.778,.983),smoothstep(48.,318.,dist)*.89);
}
`;
