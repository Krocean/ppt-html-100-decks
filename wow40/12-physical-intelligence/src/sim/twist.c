#include "cloth.h"
/* a flat sheet, one point is taken and turned */
static F CX=4.9f,CY=-1.5f;static V*R0;static int*G,NG;static F S0;
static void drv(F t,F dt){F u=cl(t/1.5f,0,1);u=u*u*(3-2*u);F an=3.6f*u,z=.05f+1.15f*ss(0,.55,u)-.35f*ss(.6,1,u);F mx=CX-1.1f*u,my=CY+.35f*u;for(int q=0;q<NG;q++){int i=G[q];F x=R0[i].x-CX,y=R0[i].y-CY,r=sqrtf(x*x+y*y);F sh=1-.55f*u;P[i]=v3(mx+(x*cosf(an)-y*sinf(an))*sh,my+(x*sinf(an)+y*cosf(an))*sh,z-.5f*r*r*u);}}
int main(int c,char**a){grid(256,160,24.5,17);R0=calloc(N,12);G=malloc(4*N);THICK=.085;AIR=.8;FRIC=.16;GRAV=26;BEND=1.2e-5;DAMP=2.5;
 for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){int k=ID(i,j);F x=((F)i/(NU-1)-.5f)*LX,y=((F)j/(NV-1)-.5f)*LY;R0[k]=P[k]=v3(x,y,.05f+.012f*(sinf(x*2.1+y)*cosf(y*1.7-x*.6)+1));F r=hypotf(x-CX,y-CY);if(r<.5f){IM[k]=0;G[NG++]=k;}}
 for(int j=0;j<NV;j++)for(int i=0;i<NU;i++)if(i<2||j<2||j>NV-3)IM[ID(i,j)]=.02f;
 drive=drv;normals();FILE*o=fopen("twist.f32","wb");int T=50,fps=30,sub=24;for(int f=0;f<T;f++){fwrite(P,12,N,o);if(f%6==0||f==T-1){char fn[64];sprintf(fn,"t_%03d.ppm",f);render(fn,640,360,v3(0,-5.5,16.6),v3(0,-.35,0),34,v3(-.62,.46,.56));}
 for(int q=0;q<sub;q++){substep(f/(F)fps+q/(F)fps/sub,1.f/fps/sub,q%2==1);if(q%4==0)normals();}}fclose(o);}
