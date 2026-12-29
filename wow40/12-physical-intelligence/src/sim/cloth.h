#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F; typedef struct{F x,y,z;}V;
static inline V v3(F x,F y,F z){V a={x,y,z};return a;}
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,F s){return v3(a.x*s,a.y*s,a.z*s);} static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline F len(V a){return sqrtf(dot(a,a));}
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;} static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);} static inline F mix(F a,F b,F u){return a+(b-a)*u;}
static int NU,NV,N; static V *P,*Q,*VV,*NN; static F *IM; /* inverse mass */ static F LX,LY;
#define ID(i,j) ((j)*NU+(i))
typedef struct{int a,b;F l,c;}Con; static F SOFT=1; static Con*C;static int NC;
static F THICK=.08; static F GRAV=25,FRIC=.5,AIR=1.2,DAMP=.15; static V WIND={0,0,0};
static int SELF=1; static F FLOORY=-1e9;
/* sdf of digits */
static F*SD;static int SW,SH;static F SPX=64; static F DH=1.35,DR=.2,DOFF=-.03;static int DIGITS=0;
static void edt1(F*f,int n,int st){static F d[4096],z[4097];static int v[4096];int k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(int q=1;q<n;q++){F s;do{int r=v[k];s=((f[q*st]+(F)q*q)-(f[r*st]+(F)r*r))/(2*q-2*r);}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20;}k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(F)(q-v[k])*(q-v[k])+f[v[k]*st];}for(int q=0;q<n;q++)f[q*st]=d[q];}
static void loadmask(const char*fn,int w,int h){SW=w;SH=h;unsigned char*m=malloc(w*h);FILE*f=fopen(fn,"rb");if(fread(m,1,w*h,f)<1)exit(1);fclose(f);F*a=malloc(4*w*h),*b=malloc(4*w*h);for(int i=0;i<w*h;i++){int in=m[i]>127;a[i]=in?0:1e10;b[i]=in?1e10:0;}
 for(int x=0;x<w;x++){edt1(a+x,h,w);edt1(b+x,h,w);}for(int y=0;y<h;y++){edt1(a+y*w,w,1);edt1(b+y*w,w,1);}SD=malloc(4*w*h);for(int i=0;i<w*h;i++)SD[i]=(sqrtf(a[i])-sqrtf(b[i]))/SPX;}
static F sd2(F x,F y){F u=(x+SW/SPX/2)*SPX-.5f,v=(SH/SPX/2-y)*SPX-.5f;F ex=0;if(u<0){ex+=-u;u=0;}if(v<0){ex+=-v;v=0;}if(u>SW-1.01f){ex+=u-SW+1.01f;u=SW-1.01f;}if(v>SH-1.01f){ex+=v-SH+1.01f;v=SH-1.01f;}int i=u,j=v;F a=u-i,b=v-j;F*s=SD+j*SW+i;return (s[0]*(1-a)+s[1]*a)*(1-b)+(s[SW]*(1-a)+s[SW+1]*a)*b+ex/SPX;}
static F sd3(V p){F q=sd2(p.x,p.y)-DOFF+DR, w=p.z-DH+DR;F a=q>0?q:0,b=w>0?w:0;F m=q>w?q:w;return sqrtf(a*a+b*b)+(m<0?m:0)-DR;}
static F BEND=2e-5;
static void grid(int nu,int nv,F lx,F ly){NU=nu;NV=nv;N=nu*nv;LX=lx;LY=ly;P=calloc(N,12);Q=calloc(N,12);VV=calloc(N,12);NN=calloc(N,12);IM=malloc(4*N);for(int i=0;i<N;i++)IM[i]=1;C=malloc(sizeof(Con)*N*8);NC=0;F hx=lx/(nu-1),hy=ly/(nv-1),hd=sqrtf(hx*hx+hy*hy);
 F cs=1e-7,cd=6e-6;
#define AC(i,j,k,m,L,cc) if((k)>=0&&(k)<nu&&(m)<nv){C[NC++]=(Con){ID(i,j),ID(k,m),L,cc};}
 for(int c=0;c<2;c++)for(int j=0;j<nv;j++)for(int i=c;i<nu;i+=2)AC(i,j,i+1,j,hx,cs)
 for(int c=0;c<2;c++)for(int j=c;j<nv;j+=2)for(int i=0;i<nu;i++)AC(i,j,i,j+1,hy,cs)
 for(int c=0;c<2;c++)for(int j=c;j<nv;j+=2)for(int i=0;i<nu;i++){AC(i,j,i+1,j+1,hd,cd)AC(i,j,i-1,j+1,hd,cd)}
 for(int c=0;c<2;c++)for(int j=0;j<nv;j++)for(int i=0;i<nu;i++)if((i/2)%2==c)AC(i,j,i+2,j,2*hx,BEND)
 for(int c=0;c<2;c++)for(int j=0;j<nv;j++)if((j/2)%2==c)for(int i=0;i<nu;i++)AC(i,j,i,j+2,2*hy,BEND)
}
static void normals(){for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){V a=sub(P[ID(i<NU-1?i+1:i,j)],P[ID(i?i-1:i,j)]),b=sub(P[ID(i,j<NV-1?j+1:j)],P[ID(i,j?j-1:j)]);V n=cross(a,b);F l=len(n);NN[ID(i,j)]=l>1e-9?mul(n,1/l):v3(0,0,1);}}
/* self collision */
#define HS (1<<17)
static int *hhead,*hnext;
static inline int hsh(int x,int y,int z){return ((x*73856093)^(y*19349663)^(z*83492791))&(HS-1);}
static void selfcol(){if(!hhead){hhead=malloc(4*HS);}hnext=realloc(hnext,4*N);F cs=THICK;memset(hhead,-1,4*HS);for(int i=0;i<N;i++){int h=hsh(floorf(P[i].x/cs),floorf(P[i].y/cs),floorf(P[i].z/cs));hnext[i]=hhead[h];hhead[h]=i;}
 F t2=THICK*THICK;for(int i=0;i<N;i++){int cx=floorf(P[i].x/cs),cy=floorf(P[i].y/cs),cz=floorf(P[i].z/cs);int iu=i%NU,iv=i/NU;for(int dz=-1;dz<=1;dz++)for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++)for(int k=hhead[hsh(cx+dx,cy+dy,cz+dz)];k>=0;k=hnext[k]){if(k<=i)continue;int ku=k%NU-iu,kv=k/NU-iv;if(ku>-3&&ku<3&&kv>-3&&kv<3)continue;V d=sub(P[i],P[k]);F r2=dot(d,d);if(r2>=t2||r2<1e-12)continue;F w=IM[i]+IM[k];if(w==0)continue;F r=sqrtf(r2);V c=mul(d,(THICK-r)/r/w*.9f);
   P[i]=add(P[i],mul(c,IM[i]));P[k]=sub(P[k],mul(c,IM[k]));/*friction*/V vi=sub(P[i],Q[i]),vk=sub(P[k],Q[k]),av=mul(add(vi,vk),.5f);F fr=.25f;if(IM[i]>0)P[i]=add(P[i],mul(sub(av,vi),fr));if(IM[k]>0)P[k]=add(P[k],mul(sub(av,vk),fr));}}}
typedef void(*Drv)(F t,F dt); static Drv drive; static void(*extraforce)(F t,F dt);
static void substep(F t,F dt,int doself){
 for(int i=0;i<N;i++){Q[i]=P[i];if(IM[i]==0)continue;V v=VV[i];v.z-=GRAV*dt;V rel=sub(v,WIND);F vn=dot(rel,NN[i]);F k=AIR*dt*(1+.25f*fabsf(vn));if(k>.6f)k=.6f;v=sub(v,mul(NN[i],vn*k));v=mul(v,1-DAMP*dt);VV[i]=v;}
 if(extraforce)extraforce(t,dt);
 for(int i=0;i<N;i++)if(IM[i]>0)P[i]=add(P[i],mul(VV[i],dt));
 if(drive)drive(t,dt);
 F id2=1/(dt*dt);for(int k=0;k<NC;k++){Con*c=C+k;F wa=IM[c->a],wb=IM[c->b],w=wa+wb;if(w==0)continue;V d=sub(P[c->a],P[c->b]);F l=len(d);if(l<1e-9)continue;F s=(l-c->l)/(w+c->c*SOFT*id2)/l;P[c->a]=sub(P[c->a],mul(d,s*wa));P[c->b]=add(P[c->b],mul(d,s*wb));}
 if(doself&&SELF)selfcol();
 for(int i=0;i<N;i++){if(IM[i]==0)continue;V*p=P+i;if(p->z<.04f&&p->y>FLOORY){F pen=.04f-p->z;p->z=.04f;V m=sub(*p,Q[i]);m.z=0;F l=len(m);if(l>1e-9){F mx=FRIC*(pen+GRAV*dt*dt);F s=l<mx?1:mx/l;*p=sub(*p,mul(m,s));}}
  if(DIGITS&&p->z<DH+.1f){F d=sd3(*p)-.03f;if(d<0){F e=.03f;V n=v3(sd3(v3(p->x+e,p->y,p->z))-d-.03f,sd3(v3(p->x,p->y+e,p->z))-d-.03f,sd3(v3(p->x,p->y,p->z+e))-d-.03f);F l=len(n);if(l>1e-7){n=mul(n,1/l);*p=sub(*p,mul(n,d));V m=sub(*p,Q[i]);m=sub(m,mul(n,dot(m,n)));F ml=len(m);if(ml>1e-9){F mx=FRIC*.6f*(-d+GRAV*dt*dt*.5f);F s=ml<mx?1:mx/ml;*p=sub(*p,mul(m,s));}}}}}
 for(int i=0;i<N;i++)if(IM[i]>0)VV[i]=mul(sub(P[i],Q[i]),1/dt);}
/* preview raster */
static void render(const char*fn,int W,int H,V eye,V at,F fov,V sun){float*zb=malloc(4*W*H);unsigned char*im=malloc(3*W*H);for(int i=0;i<W*H;i++){zb[i]=1e9;im[i*3]=216;im[i*3+1]=209;im[i*3+2]=197;}
 V f=sub(at,eye);f=mul(f,1/len(f));V up=fabsf(f.z)>.999f?v3(0,1,0):v3(0,0,1);V r=cross(f,up);r=mul(r,1/len(r));V u=cross(r,f);F k=H/2/tanf(fov/2*3.14159f/180);normals();sun=mul(sun,1/len(sun));V*S=malloc(12*N);for(int i=0;i<N;i++){V d=sub(P[i],eye);F z=dot(d,f);S[i]=v3(W/2+dot(d,r)/z*k,H/2-dot(d,u)/z*k,z);}
 for(int j=0;j<NV-1;j++)for(int i=0;i<NU-1;i++)for(int t=0;t<2;t++){int a=ID(i,j),b=t?ID(i+1,j+1):ID(i+1,j),c=t?ID(i,j+1):ID(i+1,j+1);V A=S[a],B=S[b],CC=S[c];if(A.z<.2f||B.z<.2f||CC.z<.2f)continue;F ar=(B.x-A.x)*(CC.y-A.y)-(B.y-A.y)*(CC.x-A.x);if(fabsf(ar)<1e-6)continue;int x0=cl(floorf(fminf(A.x,fminf(B.x,CC.x))),0,W-1),x1=cl(ceilf(fmaxf(A.x,fmaxf(B.x,CC.x))),0,W-1),y0=cl(floorf(fminf(A.y,fminf(B.y,CC.y))),0,H-1),y1=cl(ceilf(fmaxf(A.y,fmaxf(B.y,CC.y))),0,H-1);
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){F w1=((x+.5f-A.x)*(CC.y-A.y)-(y+.5f-A.y)*(CC.x-A.x))/ar,w2=((B.x-A.x)*(y+.5f-A.y)-(B.y-A.y)*(x+.5f-A.x))/ar,w0=1-w1-w2;if(w0<0||w1<0||w2<0)continue;F z=w0*A.z+w1*B.z+w2*CC.z;int q=y*W+x;if(z<zb[q]){zb[q]=z;V n=add(add(mul(NN[a],w0),mul(NN[b],w1)),mul(NN[c],w2));F l=dot(n,sun)/len(n);if(dot(n,f)>0)l=-l;l=l>0?l:0;l=.12f+.95f*l;im[q*3]=cl(40*l,0,255);im[q*3+1]=cl(80*l,0,255);im[q*3+2]=cl(250*l,0,255);}}}
 FILE*o=fopen(fn,"wb");fprintf(o,"P6 %d %d 255\n",W,H);fwrite(im,1,3*W*H,o);fclose(o);free(zb);free(im);free(S);}
