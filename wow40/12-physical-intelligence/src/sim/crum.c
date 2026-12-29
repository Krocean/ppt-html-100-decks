#include "cloth.h"
/* a sheet falls from in front of the camera and lands in a heap. crum seed out frames */
static float rn(int*s){*s=*s*1103515245+12345;return ((*s>>16)&32767)/32767.f;}
static F fz[6],fa[6],fx_[6];static int sd;
static F G0;
static void xf(F t,F dt){ /* invisible hands gather it while it falls */
 F g=ss(.12,.4,t)*(1-ss(.62,.95,t));for(int i=0;i<N;i++){V p=P[i];F r=sqrtf(p.x*p.x+p.y*p.y);F k=0;for(int m=0;m<3;m++)k+=sinf((m+2)*atan2f(p.y,p.x)+fa[m])*fz[m];
  F pull=(r>1.2f?1:r/1.2f)*G0*(1+.75f*k)*g;F sw=fx_[0]*26*g;VV[i].x+=(-p.x/(r+.2f)*pull-p.y/(r+.2f)*sw)*dt;VV[i].y+=(-p.y/(r+.2f)*pull+p.x/(r+.2f)*sw)*dt;
  VV[i].z+=dt*18*g*sinf(p.x*fz[3]*2.2f+fa[3])*cosf(p.y*fz[4]*2.2f+fa[4]);}
}
int main(int c,char**a){sd=atoi(a[1]);int s=sd*7919+3;for(int i=0;i<30;i++)rn(&s);for(int i=0;i<6;i++){fz[i]=.4+.6*rn(&s);fa[i]=rn(&s)*6.28;fx_[i]=rn(&s)*2-1;}
 int n=c>4?atoi(a[4]):132;F L=9.2;G0=c>5?atof(a[5]):62;grid(n,n,L,L);FLOORY=-1e9;THICK=L/(n-1)*.95f;BEND=4e-5;AIR=1.5;FRIC=.7;GRAV=34;DAMP=.3;extraforce=xf;
 for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){F x=((F)i/(NU-1)-.5f)*LX,y=((F)j/(NV-1)-.5f)*LY;P[ID(i,j)]=v3(x,y,11.2f+.22f*sinf(x*fz[0]*1.6f+fa[0])+.2f*sinf(y*fz[1]*1.6f+fa[1])+.12f*sinf((x+y)*1.3f+fa[2]));VV[ID(i,j)]=v3(0,0,-9);}
 normals();FILE*o=fopen(a[2],"wb");int T=atoi(a[3]);int fps=30,sub=24;for(int f=0;f<T;f++){fwrite(P,12,N,o);if(f%4==0||f==T-1){char fn[64];sprintf(fn,"c%d_%03d.ppm",sd,f);render(fn,320,240,v3(0,-6,17),v3(0,0,0),34,v3(-.62,.46,.56));}
  if(f>30)DAMP=6;for(int q=0;q<sub;q++){substep(f/(F)fps+q/(F)fps/sub,1.f/fps/sub,q%2==1);if(q%4==0)normals();}}fclose(o);}
