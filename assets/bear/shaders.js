/* =========================================================================
   bear/shaders.js — GLSL for the bear tube and for the hero around it.
   Every color arrives as a uniform read from tokens.css (see gl.js).
   ========================================================================= */

export const BEAR_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float u;
uniform vec2 uRes, uBase; uniform float uSize, uYaw, uPitch; out vec3 vN; out float vU;
void main(){
  float c=cos(uYaw), s=sin(uYaw), d=cos(uPitch), e=sin(uPitch);
  mat3 m=mat3(1,0,0, 0,d,e, 0,-e,d)*mat3(c,0,-s, 0,1,0, s,0,c);
  vec3 q=m*(p-vec3(0,.45,0)); q.y+=.45; vN=m*n; vU=u;
  vec2 at=uBase+q.xy*uSize/(1.-q.z*.28);
  gl_Position=vec4(at/uRes*2.-1., -q.z*.5, 1);
}`;

export const BEAR_FS = `#version 300 es
precision highp float; in vec3 vN; in float vU; out vec4 o;
uniform float uDraw; uniform vec3 uG[8]; uniform vec3 uDeep,uSkyC,uSeaC,uSunC;
/* color runs along the line: sea at the back, sand at the ear, sunset at the head and chest */
const float S[8]=float[8](0.,.17,.31,.47,.6,.7,.82,1.);
vec3 run(float u){ vec3 c=uG[0]; for(int i=1;i<8;i++) c=mix(c,uG[i],smoothstep(S[i-1],S[i],u)); return c; }
float box(vec2 p,vec2 c,vec2 h,float r){ vec2 d=abs(p-c)-h; return 1.-smoothstep(-r,r,max(d.x,d.y)); }
void main(){
  if(vU>uDraw) discard;
  vec3 n=normalize(vN), v=vec3(0,0,1), r=reflect(-v,n);
  float fres=pow(1.-max(n.z,0.),3.), wrap=dot(n,normalize(vec3(-.35,.8,.5)))*.5+.5;
  /* the hue slides with the viewing angle, like light on wet paint */
  vec3 b=run(clamp(vU+(n.x*.5-n.y*.5)*.055,0.,1.));
  vec3 c=mix(b*mix(uDeep,b,.45),b,smoothstep(.08,.72,wrap));
  c+=b*b*.24*smoothstep(.5,1.,wrap);
  c=mix(c,mix(uSeaC,uSkyC,n.y*.5+.5),fres*.35);
  c+=uSunC*pow(max(dot(n,normalize(vec3(.75,-.35,.3))),0.),3.)*.38;       /* sun from behind */
  float face=smoothstep(.3,.62,n.z);
  c+=vec3(1)*box(r.xy,vec2(-.15,.66),vec2(.55,.13),.09)*.8*face;   /* long soft box above */
  c+=vec3(1)*box(r.xy,vec2(-.78,.05),vec2(.06,.3),.1)*.22*face;    /* strip on the left */
  o=vec4(min(c,1.),1);
}`;

export const QUAD_VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;

export const SCENE_FS = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uRes,uSun; uniform float uTime,uWater,uShore,uSunR,uNight,uLine,uGrow; uniform vec3 uGrat; uniform vec4 uGrid;
uniform vec3 uSky0,uSky1,uSky2,uSea0,uSea1,uShallow,uFoam,uSand,uWet,uSunC,uSunD;
float h(vec2 p){ p=fract(p*vec2(127.31,311.77)); p+=dot(p,p+34.23); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
/* meridians and parallels: the horizon is the equator, the lines close toward the pole above.
   uGrid = center x, column width, px per unit, half the number of columns */
float hair(float d){ return 1.-smoothstep(uLine*.5-.5,uLine*.5+.5,d); }
/* the last line sits inside the frame, one pixel in, like the page's own */
float rim(float x){ return x-uGrid.x+step((uGrid.w-.5)*uGrid.y,x-uGrid.x)*uLine/uGrid.z; }
float globe(float x,float up,float vy){
  float k=sqrt(max(0.,1.-pow(up*.58,2.))), dx=rim(x), q=dx/(uGrid.y*k);
  float m=hair(abs(fract(q+.5)-.5)*uGrid.y*k*uGrid.z);
  float hgt=up+dx*dx*.075*up, p=hair(abs(fract(hgt*4.+.5)-.5)/4.*uGrid.z*(1.-uWater))*step(.1,hgt);
  return max(m,p)*step(up,uGrow);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y, y=uv.y, x=uv.x*asp, t=uTime; vec3 c;
  if(y>uWater){
    float s=(y-uWater)/(1.-uWater);
    c=mix(uSky2,uSky1,smoothstep(0.,.42,s)); c=mix(c,uSky0,smoothstep(.3,.95,s));
    c=mix(c,uGrat,globe(x,s,y)*mix(.26,.17,uNight));
    float d=distance(vec2(x,y),uSun), aa=1.5/uRes.y;
    c=mix(c,uSunC,exp(-d*3.6)*.5*(1.-uNight)); c+=uSunC*exp(-max(d-uSunR,0.)*9.)*.2*uNight;
    c=mix(c,mix(uSunD,uSunC,clamp((y-uSun.y)/uSunR*.5+.5,0.,1.)),1.-smoothstep(uSunR-aa,uSunR+aa,d));
    vec4 b=texture(uTex,uv); c=c*(1.-b.a)+b.rgb;
  } else {
    float d=uWater-y, z=1./(d+.03), calm=smoothstep(0.,.05,d);
    vec2 w=vec2((x-uSun.x)*z,z);
    float a=ns(vec2(w.x*3.2+t*.12,w.y*2.1+t*.55)), b=ns(vec2(w.x*7.-t*.2,w.y*4.3+t*.8)), r=(a*.65+b*.35);
    c=mix(uSea0,uSea1,smoothstep(0.,uWater*.75,d));
    c=mix(c,uSky2,(r-.35)*.42*calm);
    float glow=exp(-pow((x-uSun.x)/(uSunR*.75+d*.5),2.));
    c=mix(c,uSunC,glow*(.22+smoothstep(.5,.66,r)*.72)*(1.-smoothstep(0.,uWater*1.05,d)));
    vec2 off=vec2((a-.5)*.05,(b-.5)*.06)*calm*(.35+d*3.);
    vec4 m=texture(uTex,vec2(uv.x+off.x/asp,uWater+d*.92+off.y));
    float k=.62*(1.-smoothstep(.02,uWater*.95,d)); c=c*(1.-m.a*k)+mix(m.rgb,uSea1*m.a,.3)*k;
    float mx=(rim(x)+(a-.5)*.022*smoothstep(0.,.2,d)*smoothstep(.02,.1,y-uShore))/uGrid.y; c=mix(c,uGrat,hair(abs(fract(mx+.5)-.5)*uGrid.y*uGrid.z)*mix(.34,.17,uNight)*step(abs(mx),uGrid.w+.4)*smoothstep(0.,.3,uGrow));
    /* shoreline: shallow water, foam and wet sand, washing in and out */
    float wash=sin(t*.42)*.5+.5, sh=uShore+(ns(vec2(x*2.1,3.))-.5)*.055+(ns(vec2(x*7.,t*.12))-.5)*.012;
    float line=sh-wash*.016, e=y-line;
    c=mix(uShallow,c,smoothstep(0.,.13,e));
    float fw=.004+.007*ns(vec2(x*11.,t*.25));
    c=mix(uFoam,c,smoothstep(fw*.6,fw,e));
    float e2=e-.03-.012*ns(vec2(x*5.,9.)); c=mix(c,uFoam,.38*(1.-smoothstep(0.,.0035,abs(e2)))*smoothstep(.35,.6,ns(vec2(x*9.,t*.15+4.))));
    float sand=1.-smoothstep(-.0015,.0015,e);
    c=mix(c,mix(uWet,uSand,smoothstep(0.,.028,sh-.004-y+.0)),sand);
    /* on the sand the two outer lines carry on into the page frame */
    c=mix(c,uGrat,sand*hair(abs(abs(rim(x))-uGrid.w*uGrid.y)*uGrid.z)*mix(.15,.13,uNight));
  }
  c+=(h(gl_FragCoord.xy)-.5)/255.; o=vec4(c,1);
}`;
