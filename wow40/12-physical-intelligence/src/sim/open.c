#include "cloth.h"
#include <time.h>
/* leading edge = j NV-1 */
static F bz(F a,F b,F c,F d,F u){F v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;}
static F T_REL=.95f; static V *LQ;
static void row(int j,V*lq,F t,F dt,F rel,F y,F z,F arc){for(int i=0;i<NU;i++){int k=ID(i,j);if(t<rel){F s=(F)i/(NU-1);P[k]=v3((s-.5f)*LX*(1-.015f*ss(.3,.9,t)),y,z+arc*(.35f*sinf(s*11+t*5)+.2f*sinf(s*23-t*3)));IM[k]=0;}else if(IM[k]==0){IM[k]=1;V v=mul(sub(P[k],lq[i]),1/dt);VV[k]=mul(v,.3f);}lq[i]=P[k];}}
static F T_LAY=1.72f,T_PIN=1.74f;
static void drv(F t,F dt){ static V*L2;if(!L2)L2=calloc(NU,12);
  F u=cl(t/T_REL,0,1);F e=u*u*(3-2*u);e=mix(e,1-(1-u)*(1-u),.35f);F q=ss(T_REL-.12f,T_LAY,t),q2=ss(T_REL-.02f,T_LAY,t);
  F y=bz(-9.4f,-9.6f,.5f,7.3f,e),z=bz(-.4f,9.f,12.f,7.f,e);y=mix(y,7.4f,q);z=mix(z,.12f,q);
  row(NV-1,LQ,t,dt,T_PIN,y,z,ss(0,.5,u)*(1-q*.9f));
  F w=ss(.18,1,u);y=bz(-9.45f,-9.6f,-9.f,-7.4f,w);z=bz(-17.4f,-9.f,3.f,5.f,w);y=mix(y,-7.6f,q2);z=mix(z,.12f,q2);row(0,L2,t,dt,T_PIN,y,z,ss(.5,1,u)*(1-q2*.9f));
}
static F SF=120,D0=.1,D1=.85; static F SUK=400, T_LIFT=2.5f,T_WH=3.02f,T_OFF=3.68f;
static void xf(F t,F dt){ F s=ss(1.5,1.8,t)*(1-ss(2.95,3.1,t));SOFT=1+SF*ss(1.5,1.8,t)*(1-ss(2.95,3.1,t));if(t>T_WH)SOFT=1;for(int i=0;i<N;i++)if(IM[i]>0){F d=sd2(P[i].x,P[i].y);F w=1-ss(D0,D1,d);w=mix(.012f,1,w)*mix(1,.35f,ss(0,.12f,-d));if(s>0)VV[i].z-=SUK*s*w*dt;}}
static void drv2(F t,F dt){drv(t,dt);if(t>T_LAY){ static V*L3;if(!L3)L3=calloc(N,12);
  if(t>=T_LIFT){DIGITS=t<T_WH+.03f;F a=(t-T_LIFT)/(T_WH-T_LIFT);a=cl(a,0,1);a=a*a*(3-2*a);F b=cl((t-T_WH)/(T_OFF-T_WH),0,2.2f);b=b*b*(1+.5f*b)/1.5f;
   V c=v3(mix(12.05f,8.4f,a)-46*b,mix(-7.2f,-4.9f,a)+19*b,mix(.1f,4.2f,a)+7.f*sinf(cl(b,0,1)*2.2f));
   for(int j=0;j<9;j++)for(int i=0;i<9-j/2;i++){int k=ID(NU-1-i,j);IM[k]=0;F r=mix(0,1.9f,a);F ox=-i*LX/(NU-1),oy=j*LY/(NV-1);P[k]=v3(c.x+ox*cosf(r),c.y+oy*cosf(r*.8f),c.z+ox*sinf(r)*1.f-oy*sinf(r*.8f));}
  }}}
int main(int c,char**a){if(c>3)SUK=atof(a[3]);if(c>4)SF=atof(a[4]);if(c>5)D1=atof(a[5]);if(c>6)DH=atof(a[6]);loadmask("mask.raw",1024,576);DIGITS=1;grid(256,160,24.5,17);LQ=calloc(NU,12);FLOORY=-9.3;
 for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){F s=(F)i/(NU-1);P[ID(i,j)]=v3((s-.5f)*LX,-9.45f-.02f*sinf(j*.3+i*.05),-.4f-(NV-1-j)*LY/(NV-1));}
 drive=drv2;extraforce=xf;THICK=.082;AIR=2.2;F T=c>1?atof(a[1]):3.2;int fps=30,sub=20;int fr=0;normals();clock_t t0=clock();
 FILE*o=fopen(c>8?a[8]:"open.f32","wb");
 for(int f=0;f<=T*fps;f++){fwrite(P,12,N,o);if(f%(c>2?atoi(a[2]):4)==0){char fn[64];sprintf(fn,"%s_%03d.ppm",c>7?a[7]:"o",f);render(fn,640,360,v3(0,-5.5,16.6),v3(0,-.35,0),34,v3(-.55,.35,.62));}
  WIND.z=f<24?7:0;for(int s=0;s<sub;s++){substep(f/(F)fps+s/(F)fps/sub,1.f/fps/sub,s%4==3);if(s%5==0)normals();}}
 fclose(o);fprintf(stderr,"%.1fs\n",(double)(clock()-t0)/CLOCKS_PER_SEC);}
