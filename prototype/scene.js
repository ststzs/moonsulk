// The moon, its blanket and the sky, drawn in one fragment shader.
// Scene(canvas).draw({w, h, scale, angle, level, cx, cy, r, blink, look, text}) - lengths are CSS pixels, angle is the
// sun-moon angle in degrees (0 new, 180 full), level is the sulk level 0..4 and may be fractional,
// text is where the words start: the quilting fades out there so they stay readable.
const Scene = canvas => {
  const NOISE = `
precision highp float;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  // Pass 1, once: crater relief as a gradient (rg) and stone colour (b) over the visible disc.
  const BAKE = NOISE + `
uniform vec2 R;
float cr(vec3 x,float dens){vec3 i=floor(x),f=fract(x);float h=0.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c),o=h3(i+g);if(o.z>dens)continue;
  float rr=.16+.30*o.x*o.x,d=length(g+.25+o*.5-f)/rr;
  h+=rr*(d<1.?(d*d-1.)*.75:0.)+rr*.30*exp(-(d-1.)*(d-1.)*22.);}
 return h;}
float H(vec2 p){float z=sqrt(max(0.,1.-dot(p,p)));vec3 n=vec3(p,z);
 float face=smoothstep(.72,.34,length((p-vec2(0.,-.05))*vec2(1.,1.1)));      // keep the face area calmer
 return cr(n*2.1+3.4,.46)*.125*(1.-.95*face)+cr(n*4.6+9.,.30)*.055*(1.-.9*face)+(fb(n*5.)-.5)*.014;}
void main(){vec2 p=gl_FragCoord.xy/R*2.-1.;float l=length(p);if(l>.995)p*=.995/l;
 float e=.003,h=H(p);vec2 g=vec2(H(p+vec2(e,0))-h,H(p+vec2(0,e))-h)/e;
 float z=sqrt(max(0.,1.-dot(p,p)));vec3 n=vec3(p,z);
 float m=smoothstep(.46,.62,fb(n*1.7+vec3(2.3,8.1,1.)));                      // dark seas
 float c=.95-.20*m*(1.-.6*smoothstep(.6,.2,length(p)))+(fb(n*6.+3.)-.5)*.09+h*1.2;
 gl_FragColor=vec4(clamp(g*.35+.5,0.,1.),clamp(c,0.,1.),1.);}`;
  const MAIN = NOISE + `
uniform vec2 R;uniform float Q,A,L,B,X,F;uniform vec3 G,S0,S1;uniform sampler2D T;
const vec3 BONE=vec3(.965,.915,.840),RED=vec3(.302,.078,.129);
float gs(float x,float w){x/=w;return exp(-x*x);}
float lv(float a,float b,float c,float d,float e){return L<1.?mix(a,b,L):L<2.?mix(b,c,L-1.):L<3.?mix(c,d,L-2.):mix(d,e,L-3.);}
const vec2 E=vec2(.335,.000);const float ER=.182;
float lid(vec2 q){float o=lv(.20,.38,.50,.53,.46);o=mix(o,.80,B);
 return E.y+ER*(1.-2.*o)+lv(-.08,-.03,.05,.24,.20)*(abs(q.x)-E.x)*(1.-B)-(q.x*q.x-2.*E.x*abs(q.x)+E.x*E.x)*mix(.5,-2.2,B);}
float face(vec2 q){float ax=abs(q.x),h=0.;vec2 d=vec2(ax,q.y)-E;
 float r=length(d)/(ER*1.55);h+=.075*pow(max(0.,1.-r*r),1.5);     // lid dome
 float k=length(d*vec2(.92,1.));h-=.010*gs(k-ER*1.22,.030)*smoothstep(-.02,-.14,d.y)*lv(.2,.8,1.,1.,1.);              // tired crease
 float bs=lv(-.16,-.06,.08,.28,.24),by=lv(.315,.285,.262,.235,.240)+bs*(ax-.30)-.30*(ax-.30)*(ax-.30);
 h+=lv(.008,.012,.024,.034,.032)*gs(q.y-by,.058)*smoothstep(.08,.20,ax)*smoothstep(.60,.42,ax);                           // brow
 h+=.040*gs(length(vec2(ax-.56,q.y+.27)),.19);                                                   // cheek
 h+=.012*gs(length(vec2(q.x*.8,q.y+.150)),.045);                                                // nose
 float mk=lv(2.4,1.0,-.8,-4.2,-4.2),mw=lv(.110,.100,.085,.085,.085),my=-.330+mk*q.x*q.x+lv(.12,.10,0.,0.,0.)*q.x*.5,
  dy=q.y-my,mm=smoothstep(mw,mw*.72,ax);
 h-=.040*gs(dy,.0145)*mm;h+=.014*gs(dy+.050,.036)*smoothstep(mw,.02,ax);
  return h;}
float hem(float x){float u=(x-G.x)/G.z;
 return G.y+G.z*(lv(1.20,.86,.60,.42,.205)+.030*sin(u*3.1+.6)+.020*sin(u*7.3+2.)+.130*u*u*lv(0.,.45,1.,1.,1.));}
// quilt: s is the distance in from the edge, t runs along it
float puff(vec2 c){c+=(vec2(ns(vec3(c/70.,1.)),ns(vec3(c/70.,6.)))-.5)*20.;float k=G.z*.40;vec2 u=vec2(c.x+c.y,c.x-c.y)/k;
 vec2 a=abs(sin(u*3.14159));float m=a.x*a.y;return pow(m,.50)*k*.19+(fb(vec3(c/52.,2.))-.5)*k*.11;}
vec3 wool(vec2 c,float s,vec2 gr,float calm,float glow,vec3 body){
 float w=G.z*.088,hx=s/w;vec2 tg=vec2(-gr.y,gr.x);
 float am=calm*smoothstep(1.02,1.35,hx),e=.8,p0=puff(c);vec2 f=vec2(puff(c+vec2(e,0.))-p0,puff(c+vec2(0.,e))-p0)/e;
 vec2 g=(tg*f.x+gr*f.y)*am;
 g+=gr*(hx<1.?cos(hx*3.14159)*.85+tg.x*0.:0.)+tg*(hx<1.?(fb(vec3(c.x/16.,hx*.6,8.))-.5)*.9:0.);     // satin binding
 g-=gr*.9*gs(hx-1.05,.09);
 vec3 n=normalize(vec3(-g.x,g.y,1.)+body);
 float di=max(0.,dot(n,normalize(vec3(-.45,.62,.64)))),sp=pow(max(0.,dot(n,normalize(vec3(-.25,.38,.89)))),hx<1.?26.:12.);
 float st=1.-am*.42*(1.-smoothstep(0.,.30,p0/(G.z*.40*.19)));                                      // stitched valleys
 vec3 col=RED*(.34+di*1.00)*st+vec3(.62,.30,.30)*sp*(hx<1.?.34:.17)*(.35+.65*max(calm,step(hx,1.)))+vec3(.9,.62,.5)*glow*di*.07;
 col*=1.-.35*gs(hx-1.05,.10);return hx<1.?col*1.16:col;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Q;vec2 wh=R/Q,p=(px-G.xy)/G.z,q=vec2(p.x,-p.y);float d=length(p);
 float hy=hem(px.x),s=px.y-hy,aa=1./Q,lit=.5-.5*cos(A);
 // sky
 float v=clamp(px.y/(G.y+G.z*1.15),0.,1.);vec3 c=mix(S0,S1,v*v*(1.4-.4*v));
 c+=S1*(fb(vec3(px.x/190.,px.y/46.,3.))-.5)*.42*v;
 vec2 st=px/15.,si=floor(st);vec3 sr=h3(vec3(si,2.));if(sr.z>.86){float m=pow(sr.x,4.);
  c+=BONE*(.34+.66*m)*smoothstep(.62+.95*m,.1,length((fract(st)-.25-.5*sr.xy)*15.))*(1.-.75*v);}
 c+=mix(S1,BONE,.55)*exp(-max(0.,d-1.)*3.1)*(.05+.27*lit);
 // moon
 if(d<1.02){vec4 b=texture2D(T,q*.5+.5);float z=sqrt(max(0.,1.-min(1.,d*d)));vec3 n=vec3(q,z);
  float e=.004,f0=face(q);vec2 fg=vec2(face(q+vec2(e,0.))-f0,face(q+vec2(0.,e))-f0)/e;
  vec2 rl=(b.rg-.5)/.35*.80*smoothstep(.04,.42,z)+fg*.88;
  vec3 ld=normalize(vec3(sin(A),.10,-cos(A)));float geo=dot(n,ld);
  float day=smoothstep(-.10,.42,geo)*(.62+.38*smoothstep(0.,.95,geo));                           // the real phase
  vec3 key=normalize(vec3(mix(-.55,sign(sin(A))*.75,smoothstep(.95,.35,abs(cos(A)))),.62,.62));
  vec3 bn=normalize(vec3(-rl,1.));float relief=dot(bn,key)/max(.001,key.z);
  float sh=clamp(.36+.64*relief,.0,1.35),ao=clamp(1.+min(0.,f0)*18.,.30,1.);
  vec3 al=mix(vec3(.66,.60,.57),BONE,b.b)*ao*(b.b*.45+.58);
  vec3 m=al*(day*sh*1.06+(.17+.15*z)*sh*(mix(S1,vec3(.75,.70,.72),.45)+.18)*(1.-day));
  // eye
  vec2 ed=vec2(abs(q.x),q.y)-E;float er=length(ed),ly=lid(q),w=aa/G.z*1.2;
  float op=smoothstep(ER+w,ER-w,er)*smoothstep(ly+w,ly-w,q.y)*smoothstep(-ER*.80-w,-ER*.80+w,ed.y-.16*ed.x*ed.x)*(1.-smoothstep(.80,.97,B));
  if(op>0.){vec2 g=vec2(q.x-sign(q.x)*E.x,ed.y)-vec2(X*.060,lv(.0,-.03,-.045,-.05,-.02));
   float pr=length(g);vec3 ec=mix(vec3(.97,.94,.90),vec3(.80,.74,.70),er/ER)*(.18+.86*max(day,.26));
   ec=mix(ec,vec3(.105,.060,.060),smoothstep(.122+w,.122-w,pr));
   ec=mix(ec,vec3(.42,.27,.20),smoothstep(.112,.085,pr)*smoothstep(.05,-.11,g.y)*.70*(.35+.65*day));
   ec=mix(ec,vec3(.045,.022,.026),smoothstep(.070+w*3.,.070-w,pr));
   ec*=mix(.34,1.,smoothstep(0.,.050,ly-q.y));
   ec+=vec3(1.,.96,.90)*(smoothstep(.026+w,.026-w,length(g-vec2(-.045,.030)))*.95+smoothstep(.012+w,.012-w,length(g-vec2(.042,-.045)))*.45);
   m=mix(m,ec*1.12,op);}
  float le=(1.-smoothstep(ER*.98,ER*1.10,er))*gs(q.y-ly-.004,.0100)*smoothstep(-ER*.9,-ER*.6,ed.y);m*=1.-mix(.72,.86,B)*le;      // lash line
  m*=mix(.42,1.,smoothstep(0.,G.z*.20,-s+G.z*.012));
  m=1.06*(1.-exp(-1.55*m));c=mix(c,m,smoothstep(1.+aa/G.z,1.-aa/G.z,d));}
 // hood, pulled over from behind between levels 3 and 4
 float k=smoothstep(3.02,4.,L);if(k>0.){float gz=mix(1.62,1.,k),an=atan(q.x,q.y);vec2 oc=q-vec2(0.,-.16),o=oc/vec2(.835,.800)/gz;float ol=length(o);
  float low=smoothstep(.55,-.55,q.y),out_=mix(.96,1.135,k)+.012*sin(an*4.+.8)+.17*low*k+.030*gs(an+.12,.30);
  float in_=(ol-1.)*.81*G.z*gz+3.*sin(an*6.);vec2 gr=normalize(o*vec2(1.,-1.));
  float al=smoothstep(-aa,aa,in_)*smoothstep(out_+aa/G.z,out_-aa/G.z,d);
  c*=1.-.66*(1.-smoothstep(0.,G.z*.20,-in_))*step(d,1.)*k;
  if(al>0.){float ed=clamp((out_-d)/.30,0.,1.);
   vec3 h=wool(vec2(an*G.z*.95,in_),in_,vec2(gr.x,gr.y),.85,lit*.6,vec3(q*1.15*(1.-.35*ed),0.));
   h*=.45+.55*smoothstep(0.,.55,ed);h*=1.-.5*smoothstep(G.z*.22,0.,-s);c=mix(c,h,al);}}
 // blanket
 float al=smoothstep(-aa,aa,s);if(al>0.){float dn=clamp((px.y-hy)/max(F+34.-hy,G.z*.62),0.,1.),calm=pow(1.-dn,1.6);
  float dh=(hem(px.x+1.)-hem(px.x-1.))*.5,ins=smoothstep(1.25,.5,d)*(1.-dn);
  vec3 w=wool(vec2(px.x-G.x,s*.94),s,normalize(vec2(-dh,1.)),calm,lit*(1.-dn),vec3(q*.75*ins,0.));
  w*=1.-.30*calm*smoothstep(.70,1.30,abs(p.x));
  w=mix(w,RED,smoothstep(.22,.92,dn));c=mix(c,w,al);}
 c+=(h1(vec3(px*Q,7.))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  // sky by sulk level: clear morning blue sinking to garnet night
  const SKY = [['#122a3b', '#5b8391'], ['#17263a', '#79717c'], ['#1b1826', '#8a4f49'], ['#130f17', '#5b2a30'], ['#0e070a', '#43151d']]
    .map(a => a.map(x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255)));
  const sky = (l, i) => { const a = Math.min(3, Math.floor(l)), t = l - a; return SKY[a][i].map((v, j) => v + (SKY[a + 1][i][j] - v) * t); };
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision) return null;
  const N = 1024; let main, U, tex;
  const prog = frag => { const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p; };
  const init = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const bake = prog(BAKE), fb = gl.createFramebuffer(); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, N, N); gl.useProgram(bake); gl.uniform2f(gl.getUniformLocation(bake, 'R'), N, N); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); main = prog(MAIN); gl.useProgram(main);
    U = Object.fromEntries(['R', 'Q', 'A', 'L', 'B', 'X', 'F', 'G', 'S0', 'S1'].map(n => [n, gl.getUniformLocation(main, n)]));
  };
  init(); let last;
  const draw = o => { last = o; if (gl.isContextLost()) return; const { w, h, scale: q, angle, level, cx, cy, r, blink = 0, look = 0, text = cy + r * 1.7 } = o, W = Math.round(w * q), H = Math.round(h * q);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform2f(U.R, W, H); gl.uniform1f(U.Q, q); gl.uniform1f(U.A, angle * Math.PI / 180); gl.uniform1f(U.L, level);
    gl.uniform1f(U.B, blink); gl.uniform1f(U.X, look); gl.uniform1f(U.F, text); gl.uniform3f(U.G, cx, cy, r); gl.uniform3fv(U.S0, sky(level, 0)); gl.uniform3fv(U.S1, sky(level, 1)); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { init(); if (last) draw(last); });
  return { draw };
};
// The same hem line as in the shader, so other things can sit on the blanket. Returns y for x, in CSS pixels.
Scene.hem = (o, x) => { const u = (x - o.cx) / o.r, L = Math.max(0, Math.min(3.999, o.level)), i = Math.floor(L), v = a => a[i] + (a[i + 1] - a[i]) * (L - i);
  return o.cy + o.r * (v([1.2, .86, .6, .42, .205]) + .03 * Math.sin(u * 3.1 + .6) + .02 * Math.sin(u * 7.3 + 2) + .13 * u * u * v([0, .45, 1, 1, 1])); };
