// 360-degree gouache cloud study for Shiomachi. Output is a binary PPM on stdout.
// clang++ -std=c++17 -O3 source/sky.cpp -o /tmp/shiocloud && /tmp/shiocloud | ffmpeg -loglevel error -f image2pipe -vcodec ppm -i - -frames:v 1 -y assets/sky.png
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdint>
#include <vector>
using namespace std;
using F=float;
constexpr int W=8192,H=1920;
uint32_t state=19337;
F rnd(F a=0,F b=1){state=1664525u*state+1013904223u;return a+(b-a)*(state>>8)/16777216.f;}
F sat(F x){return clamp(x,0.f,1.f);}
F smooth(F a,F b,F x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
struct Col{
 F r,g,b;
 Col operator +(Col z)const{return {r+z.r,g+z.g,b+z.b};}
 Col operator *(F z)const{return {r*z,g*z,b*z};}
};
template<class T>T lerp(T a,T b,F t){return a*(1-t)+b*t;}
F cloud[W*H],mass[W*H],lut[512*512];
Col out[W*H];
int here(int x,int y){return clamp(y,0,H-1)*W+(x+W)%W;}
F noises(F x,F y,F cells,F ratio=1){
 x=x*cells/W; y=y*cells/W*ratio;
 int a=floorf(x),b=floorf(y);
 F u=smooth(0,1,x-a),v=smooth(0,1,y-b);
 auto s=[&](int i,int j){return lut[(((i+(int)cells)%(int)cells)&511)+512*(j&511)];};
 return lerp(lerp(s(a,b),s(a+1,b),u),lerp(s(a,b+1),s(a+1,b+1),u),v);
}

// All distances below are angular coordinates on a cylindrical painting.
constexpr float S=W/6144.f;
void tuft(float x,float y,float w,float h,float depth,int order){
 const float rad=sqrtf(w*h);
 for(int j=max(0,int(y-h));j<min(H,int(y+h+1));j++){
    float a=(j-y)/h,m=1-a*a;
    if(m<=0)continue;
    float reach=sqrtf(m)*w;
    for(int i=ceilf(x-reach);i<=x+reach;i++){
      float b=(i-x)/w;
      auto& value=mass[here(i,j)];
      float k=depth+rad*sqrtf(max(0.f,m-b*b));
      float f=max(.0f,1-fabsf(value-k)/(rad*.45f));
      value=max(value,k)+.095f*rad*f*f;
    }
 }
 if(order==0 || w<5) return;
 for(int n=0;n<(order==3?10:6);n++){
    float theta=rnd(-.62f,3.875f),s=rnd(.16,.47),q=rnd(.62,.949);
    float b=sinf(theta);
    tuft(x+q*w*cosf(theta),y+b*h*q,w*s,h*s*rnd(.74,1.16),depth+rad*rnd(-.05,.46),order-1);
 }
}
void cloudscape(float x,float base,float span,float height,float opacity,float tilt){
 x*=S;base*=S;span*=S;height*=S;
 int a=int(x-1.68*span)-49,b=int(x+1.68*span)+50,low=max(0,int(base-height*.52-36)),high=min(H,int(base+height*1.95)+55);
 fill(cloud,cloud+W*H,0);fill(mass,mass+W*H,0);
 auto make=[&](float u,float y,float w,float h,float z,int level){
   tuft(x+span*(u+tilt*y),base+height*y,span*w,height*h,height*z,level);
 };
 // Swept shelf, windward shoulder, and subsidiary turrets on the lee side.
 for(int i=0;i<27;i++){
   float u=(i/13.f-1),q=1-u*u;
   make(u,rnd(-.014,.056)+.041*q,rnd(.075,.27),rnd(.024,.066)*(.5+q),rnd(-.008,.07),1);
 }
 float an=rnd(-.22,.16);
 for(int i=0;i<12;i++){
   float u=rnd(-.84,.74),q=expf(-3.7*(u-an)*(u-an)),size=rnd(.081,.26)*q+.026;
   make(u,.073+size*.56,rnd(.082,.222),size,rnd(.04,.21),2);
 }
 // Vary the tower's bulk and the length of its sunlit anvil.
 float shear=.5f+.5f*sinf(x*.031f),loft=.68f+.31f*sinf(x*.005f-.6);
 make(an,.316,.31+.053*shear,.281,.037,3);
 make(an+.124*shear,.44+.208*loft,.192+.067*shear,.235+.07*loft,.064,3);
 make(an-.181,.424,.193,.159+.064*shear,.18,2);
 make(an+.246,.337,.199,.17,.224,2);
 make(an-.23,.172,.227,.141,.24,2);
 if(height>220){
   const auto save=state;
   make(an+.43,.242+.176*shear,.139,.126+.058*loft,.163,2);
   make(an+.262,.135,.245,.121,.32,2);
   make(an-.413,.165,.147,.156,.16,2);
   for(int q=0;q<18;q++){
     float a=rnd(-.79,.77);
     make(a,.076+rnd(.023,.14)*(1-fabsf(a)),rnd(.034,.11),rnd(.031,.081),rnd(.24,.42),2);
   }
   state=save;
 }
 for(int j=low;j<high;j++)for(int i=a;i<b;i++){
    float u=i+W,v=j;
    float dx=10*noises(u,v,85)+6*noises(u+22,v,223)+2*noises(u+133,v,575)+1.1*noises(u,v,1285);
    float dy=9*noises(u+264,v,92)+4.8*noises(u,v,246)+2.7*noises(u+70,v+416,589)+.98*noises(u,v+137,1438);
    float amp=.38+.68*smooth(0,180,height);
    float f=smooth(base-height*.102,base+height*.1,j);
    float h=mass[here(roundf(i+dx*amp),roundf(j+dy*amp*(.24+.76*f)))];
    if(h>0)cloud[here(i,j)]=max(.1f,h+dx*.48f+dy*.51f+5*noises(u,v,101));
 }
 for(int j=low;j<high;j++)for(int i=a;i<b;i++){
    int k=here(i,j); float z=cloud[k]; if(z<=.04)continue;
    auto d=[&](int x,int y){return cloud[here(i+x,j+y)];};
    float relative=(i-W*.515f)*6.283185f/W;
    float light=-sinf(relative)*1.43-.23;
    float vertical=sat((j-base)/height);
    float value=.184+.302*vertical;
    float depth=0;
    for(int stride:{6,17,33,62,114}){
      float dif=(z-d(stride*light,stride))/(stride+2.f);
      value+=.068f*clamp(dif,-.97f,1.f);
      depth+=sat(-dif*.65)*.2;
    }
    float p=noises(i+W,j,181,1.6)*.56+noises(i+W,j,476,1.45)*.31+noises(i+W,j,1239,1.78)*.13;
    value+=.104*p+.094*smooth(0,.109,vertical)-.104*depth+.093*noises(i+W,j,68);
    float halo=1-smooth(0,24,min(d(light*3,4),d(light*6,8)));
    float v=sat(.42*value+.137*smooth(.13,.2,value)+.161*smooth(.33,.405,value)+.15*smooth(.56,.64,value)+.118*smooth(.72,.8,value));
    Col c=lerp(Col{91,134,193},Col{169,183,222},smooth(-.22,.54,v));
    c=lerp(c,Col{242,226,226},smooth(.32,.776,v));
    c=lerp(c,Col{255,252,240},smooth(.64,.94,v));
    c=lerp(c,Col{255,251,220},halo*smooth(.11,.41,value)*.94f);
    float face=smooth(.51,.9,v)*(1.-smooth(.72,.95,v));
    float scumble=noises(i+W,j,123,2.7)+.6f*noises(i+W,j,289,3.4);
    c=c+Col{12,10,5}*(face*scumble)+Col{13,8,1}*(halo*smooth(.2,.51,v));
    float horizon=smooth(12,147,j);
    c=lerp(Col{211,231,245},c,.25f+.75f*horizon);
    float edge=.18f+.82f*smooth(1,14,z);
    out[k]=lerp(out[k],c+Col{3,4,5}*p,opacity*edge*smooth(base-height*.163,base+height*.03,j));
 }
}
int main(){
 for(F& n:lut)n=rnd(-1,1);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    float sun=powf((1+cosf((i-W*.515)*6.283185f/W))*.5f,4.f);
    float y=j/S;
    Col blue=lerp(Col{113,210,249},Col{26,70,171},1-expf(-y/487.f));
    blue=lerp(Col{239,246,242},blue,smooth(-66,166,y));
    float wind=noises(i,j,13,3.3)+.19*noises(i,j,41,6);
    float yy=j+37*wind+54*sin(i*25.13274f/W);
    float cirrus=.54*noises(i,yy,16,14)+.29*noises(i,yy,53,18)+.17*noises(i,yy,112,17);
    float weight=smooth(.126,.74,cirrus)*smooth(86,360,y)*(1-smooth(704,1173,y));
    out[here(i,j)]=lerp(blue,Col{228,242,249},weight*.45f)+Col{28,16,5}*(sun*(.46f+.52f*expf(-y/390)))+Col{5,5,5}*wind;
 }
 for(int i=0;i<15;i++)cloudscape(418*i+10,rnd(11,34),rnd(213,424),rnd(50,172),.61,rnd(-.45,.3));
 cloudscape(26,52,443,242,.93,-.08);
 cloudscape(653,76,422,445,.95,-.34);
 cloudscape(1175,64,331,154,.78,.11);
 cloudscape(1874,51,353,313,.96,-.07);
 cloudscape(2265,142,422,229,.92,.11);
 cloudscape(2802,48,292,192,.8,-.09);
 cloudscape(3198,44,245,231,.96,.11);
 cloudscape(3968,48,426,309,.99,.04);
 cloudscape(3480,32,198,81,.8,.06);
 cloudscape(4537,78,537,436,1.,.14);
 cloudscape(4924,32,272,93,.76,.21);
 cloudscape(5541,45,511,372,1.,-.34);
 // Slips of illuminated vapour taper towards their ends.
 for(int q=0;q<78;q++){
   F x=rnd(0,W),y=rnd(38,558),w=rnd(40,327),h=rnd(1,6),s=rnd(-.08,.09);
   for(int k=0;k<11;k++){
     F a=rnd(-.93,.93),r=w*rnd(.1,.6),b=y+a*s*w+rnd(-h*1.6,h*1.6);
     for(int j=-h;j<h;j++)for(int i=-r;i<=r;i++){
       int n=here(x+a*w+i,b+j+i*s);
       out[n]=lerp(out[n],Col{255,249,236},.149f*sat(1-j*j/(h*h)-i*i/(r*r)));
     }
   }
 }
 printf("P6\n%d %d\n255\n",W,H);
 for(int j=H-1;j>=0;j--)for(int i=0;i<W;i++){
   Col c=out[here(i,j)];
   for(F a:{c.r,c.g,c.b})putchar(clamp(int(a+.5),0,255));
 }
}
