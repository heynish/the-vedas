(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,42959,e=>{"use strict";var t=e.i(66065);let r={pitch:8,stars:0,milky:0,rise:0,torch:0,breath:0,heat:0,seed:0,cord:0,ripple:.5,first:0,r:1,g:.6,b:.25,flat:0,fog:0},o={sky:{...r,stars:1,milky:1,rise:1,ripple:.42},dark:{...r,pitch:-7,torch:1,ripple:1},breath:{...r,pitch:-5,breath:1,ripple:.12},heat:{...r,pitch:-31,heat:1,ripple:.95},seed:{...r,pitch:0,seed:1,ripple:.7},cord:{...r,pitch:0,seed:1,cord:16,ripple:.6},stars:{...r,stars:1,milky:1,rise:1,ripple:.42},above:{...r,pitch:46,stars:1,milky:1,rise:1}},i={...r,pitch:46,rise:1},a=[o.dark,{...i,r:1,g:.975,b:.915,flat:1,fog:1},{...i,r:1,g:.6,b:.24,flat:1,fog:.4},{...i,r:.35,g:.05,b:.02},{...i,first:1},o.above],u=`#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`,n=`#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes; uniform float uMid, uTan, uTime, uPix, uWide; uniform mat2 uPitch; uniform vec3 uC;
uniform float uStars, uMilky, uRise, uTorch, uBreath, uHeat, uSeed, uCord, uRipple, uFlat, uFog; uniform vec3 uCol, uLamp;
uniform vec4 uRing[6]; uniform sampler2D uSky, uAll;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.7; a *= .5; } return s; }
vec2 dome(vec3 d){ float z = acos(clamp(d.y, -1., 1.)) / 1.65806; return .5 + .5 * z * d.xz / max(length(d.xz), 1e-5); }
float rise(float y){ return 1. - smoothstep(uRise*1.7-.55, uRise*1.7, y); }
/* how close the ray comes to the seed, or to the cord that grows out of it */
float near2(vec3 ro, vec3 rd, vec3 c, float half_, float end){
  vec3 w = ro - c; float b = rd.x, d = dot(rd, w), e = w.x, den = max(1. - b*b, 1e-4), t = clamp((e - b*d)/den, -half_, half_);
  vec3 q = c + vec3(t, 0., 0.); float grown = smoothstep(.3, 3., half_);
  q.y += grown * (.035*sin(t*.9 + uTime*.8) * sin(uTime*.55 + .6) + .012*sin(t*3.1 - uTime*1.7) + .0016*t*t);
  float s = clamp(dot(q - ro, rd), 0., end); vec3 v = ro + rd*s - q; return dot(v, v);
}
vec3 lights(vec3 ro, vec3 rd, float end){
  vec3 c = vec3(0.);
  if(uSeed > .002){
    float d = near2(ro, rd, uC, uCord, end), thin = 1. - .62*smoothstep(0., 6., uCord);
    c += uSeed * (vec3(1., .74, .3) * .0011*thin/(d + .00022) + vec3(1., .42, .1) * .012*thin/(d + .03) + vec3(.7, .16, .06) * .02*thin/(d + .5));
  }
  if(uBreath > .002){
    float a = .5 + .5*sin(uTime*1.12), d = near2(ro, rd, uC + vec3(0., -.42 + .2*a, 0.), 0., end);
    c += uBreath * (.35 + .65*a) * (vec3(.72, .75, .8) * .012/(d + .022 + .05*a) + vec3(.3, .36, .5) * .045/(d + .5) + vec3(.1, .14, .26) * .16/(d + 4.));
  }
  if(uTorch > .002){
    vec3 w = ro - uLamp; float s = clamp(-dot(w, rd), 0., end); vec3 v = w + rd*s; float d = dot(v, v);
    c += uTorch * (vec3(1., .86, .6) * .00034/(d + .0006) + vec3(.5, .5, .62) * .006/(d + .09));
  }
  return c;
}
vec3 sky(vec3 d, bool mirror, float blur){
  if(uStars < .002) return vec3(0.);
  float y = max(d.y, 0.), m = rise(y); vec3 c = vec3(0.);
  if(mirror){ vec3 a = textureLod(uAll, dome(d), blur).rgb; a = a*a*2.6; c = a*smoothstep(-.12, .75, dot(a, vec3(.33)))*1.05; }
  else { vec3 a = texture(uSky, dome(d)).rgb; a *= a; c = mix(vec3(dot(a, vec3(.33))), a, 1.35)*smoothstep(-.14, .95, dot(a, vec3(.33)))*.62*uMilky; }
  c += vec3(.0022, .0045, .012)*(1. + 1.7*exp(-y*5.)) + vec3(.011, .017, .028)*exp(-y*13.);
  return c * m * uStars;
}
void main(){
  vec2 s = vec2(gl_FragCoord.x - uMid, gl_FragCoord.y - uRes.y*.5) / (uRes.y*.5) * uTan;
  vec3 rd = normalize(vec3(s.x, s.y, 1.)); rd.yz = uPitch * rd.yz; vec3 ro = vec3(0., 1., 0.), col;
  float shade = 1.;
  if(rd.y > -.0006){
    col = sky(rd, false, 0.) + lights(ro, rd, 1e3);
  } else {
    float t = 1. / -rd.y; vec3 p = ro + rd*t; vec2 g = vec2(0.); float foot = uPix*t*t, rough = 0.;
    /* small waves, each one fades where it gets finer than a point of the screen */
    for(int i=0;i<9;i++){
      float k = float(i), f = .55*pow(1.62, k), a = k*2.4 + 1.; vec2 n = vec2(cos(a), sin(a)); float w = exp(-foot*f*foot*f*.5), h = .021*uRipple*pow(.93, k);
      g += n * h * w * cos(dot(n, p.xz)*f + uTime*sqrt(f)*1.5 + k*k); rough += h*h*(1. - w*w);
    }
    if(uBreath > .002){ float d = length(p.xz - uC.xz); g += uBreath * normalize(p.xz - uC.xz + 1e-4) * .12*cos(d*2.1 - uTime*1.12)*exp(-d*.16)*exp(-foot*foot); }
    for(int i=0;i<6;i++){ vec4 q = uRing[i]; if(q.w > 0.){ vec2 v = p.xz - q.xy; float d = length(v) + 1e-4, x = d - q.z*.95, w = exp(-x*x*5.) * exp(-q.z*.85) * q.w / (1. + .5*d) * exp(-foot*foot*60.); g += v/d * w * cos(x*11.); } }
    vec3 n = normalize(vec3(-g.x, 1., -g.y)), r = reflect(rd, n); r.y = abs(r.y);
    float cosT = max(dot(-rd, n), 0.), fr = .05 + .95*pow(1. - cosT, 2.6), blur = clamp(1.2 + log2(1. + sqrt(rough)*90.), 0., 6.);
    col = sky(r, true, blur) * fr * .92;
    col += lights(p, r, 1e3) * fr * (1. - .25*smoothstep(0., .02, rough)) + lights(ro, rd, t);
    if(uTorch > .002){ vec3 l = uLamp - p; float d2 = dot(l, l); col += uTorch * vec3(.05, .062, .1) * max(dot(n, l)/sqrt(d2), 0.) / (1. + 3.*d2) * .5; }
    if(uHeat > .002){
      /* something hot deep under the water. The waves bend the way to it, so it flickers like a lamp in a pool */
      vec3 q = refract(rd, normalize(vec3(-g.x*2.4, 1., -g.y*2.4)), .75), deep = vec3(0., -1.75 + .12*sin(uTime*.5), 3.3) - p; float a = max(dot(deep, q), 0.); vec3 v = q*a - deep; float d = dot(v, v), murk = fbm((p.xz + q.xz*1.3)*.9 + vec2(uTime*.04, -uTime*.07));
      float e = exp(-a*.3) * (.15 + 1.7*murk*murk);
      col += uHeat * e * (vec3(1., .66, .24)*.1/(d + .035) + vec3(1., .16, .03)*.26/(d + .32) + vec3(.6, .025, .012)*.5/(d + 1.5)) * exp(-d*.16);
    }
    if(uSeed > .002){ vec3 l = uC - p; l.x = max(abs(l.x) - uCord, 0.); col += uSeed * vec3(.05, .016, .006) / (.6 + dot(l, l)); }
  }
  /* on wide screens the words stand on the left, so the sky is quieter there */
  shade = mix(1., mix(.3, 1., smoothstep(.2, .52, gl_FragCoord.x/uRes.x)), uWide);
  if(uWide > .5 && uCord > 0.) shade *= mix(1., smoothstep(.36, .5, gl_FragCoord.x/uRes.x), min(1., uCord*.5));
  col = 1. - exp(-col*shade*1.5); col = pow(col, vec3(1./2.2));
  if(uFlat > .001){ float f = fbm(s*1.5 + vec2(uTime*.03, uTime*.012)), h = fbm(s*3.1 - f*1.4 + uTime*.02); vec3 k = uCol * (1. + (f*.6 + h*.4 - .5)*vec3(.1, .22, .4)*(.3 + .55*uFog)); col = mix(col, k, uFlat); }
  o = vec4(col + (hash(gl_FragCoord.xy + fract(uTime)) - .5)/255., 1.);
}`,l=`#version 300 es
in vec3 d; in vec2 m; uniform sampler2D uSky; uniform float uDust; uniform float uMid, uTan, uTime, uDome, uScale, uRise, uFirst, uWide; uniform vec2 uRes; uniform mat2 uUn; out vec3 vc; out float vs;
float rise(float y){ return 1. - smoothstep(uRise*1.7-.55, uRise*1.7, y); }
float rnd(float n){ return fract(sin(n*12.9898)*43758.5453); }
void dust(){
  /* throw points at the sky by chance and keep them where the map of the Milky Way is bright */
  float i = float(gl_VertexID) + 1., a = rnd(i)*6.28319, y = rnd(i + .37), q = sqrt(1. - y*y); vec3 v = vec3(sin(a)*q, y, cos(a)*q);
  vec3 c = textureLod(uSky, .5 + .5*acos(y)/1.65806*v.xz/max(q, 1e-5), 1.).rgb; c *= c; float l = dot(c, vec3(.33)), k = rnd(i + .71);
  gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 0.; vc = vec3(0.); vs = 0.; if(k > l*1.15 - .03) return;
  float w = v.y; v.yz = uUn * v.yz; if(v.z < .05) return; float mid = (uMid/uRes.x)*2. - 1., b = rnd(i + .13);
  gl_Position = vec4(mid + v.x/v.z/uTan/(uRes.x/uRes.y), v.y/v.z/uTan, 0., 1.); gl_PointSize = (1.7 + 1.3*b*b)*uScale;
  vc = mix(vec3(.8, .87, 1.), c/max(l, .02), .55) * (.34 + 1.1*b*b*b) * rise(w) * mix(1., mix(.25, 1., smoothstep(.2, .52, gl_Position.x*.5 + .5)), uWide);
}
void main(){
  if(uDust > .5){ dust(); return; }
  float mag = m.x*8.4 - 1.6, bv = m.y*2.4 - .4, flux = pow(10., -.4*(mag - 2.6));
  vec3 cool = vec3(.66, .78, 1.), warm = vec3(1., .74, .46); vc = mix(cool, vec3(1., .97, .93), smoothstep(-.2, .5, bv)); vc = mix(vc, warm, smoothstep(.6, 1.7, bv));
  float size = clamp(1.7 + 2.7*pow(flux, .38), 1.8, 12.) * uScale, light = clamp(pow(flux, .55)*1.25, .2, 1.8);
  if(uDome > .5){
    float z = acos(clamp(d.y, -1., 1.)) / 1.65806; gl_Position = vec4(z * d.xz / max(length(d.xz), 1e-5), 0., 1.); gl_PointSize = clamp(2. + 1.7*pow(flux, .4), 2., 9.); vc *= light*1.2; vs = 1.; return;
  }
  vec3 v = d; v.yz = uUn * v.yz; float mid = (uMid/uRes.x)*2. - 1., asp = uRes.x/uRes.y;
  if(v.z < .05){ gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 0.; return; }
  gl_Position = vec4(mid + v.x/v.z/uTan/asp, v.y/v.z/uTan, 0., 1.);
  float tw = 1. + .3*exp(-d.y*2.2)*sin(uTime*(3. + fract(d.x*91.7)*4.) + d.z*417.);
  if(uFirst > .5){ size *= 14.; light = clamp(light, .35, 1.4); tw = 1.; }
  vs = uFirst; gl_PointSize = size; vc *= light * tw * rise(d.y) * mix(1., mix(.25, 1., smoothstep(.2, .52, gl_Position.x*.5 + .5)), uWide);
}`,f=`#version 300 es
precision highp float; in vec3 vc; in float vs; uniform float uOn; out vec4 o;
void main(){ vec2 p = gl_PointCoord*2. - 1.; float r = dot(p, p); if(r > 1.) discard; float a = vs > .5 ? exp(-r*420.)*2.2 + exp(-r*46.)*.5 + exp(-r*6.)*.13*(1. - r) : exp(-r*3.4)*(1. - r*.6); o = vec4(vc*a*uOn, 0.); }`;async function s(e,r,i={}){let c,d=e.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!d)return null;let[m,h]=await Promise.all([(c=(0,t.file)("/hymn/milky.webp"),new Promise((e,t)=>{let r=new Image;r.onload=()=>e(r),r.onerror=t,r.src=c})),fetch((0,t.file)("/hymn/stars.bin")).then(e=>e.arrayBuffer())]),v=(e,t)=>{let r=d.createProgram();for(let[o,i]of[[d.VERTEX_SHADER,e],[d.FRAGMENT_SHADER,t]]){let e=d.createShader(o);d.shaderSource(e,i),d.compileShader(e),d.attachShader(r,e)}if(d.linkProgram(r),!d.getProgramParameter(r,d.LINK_STATUS))throw Error("shader "+d.getProgramInfoLog(r)+(d.getAttachedShaders(r)||[]).map(e=>d.getShaderInfoLog(e)).join(" "));let o={},i=d.getProgramParameter(r,d.ACTIVE_UNIFORMS);for(let e=0;e<i;e++){let t=d.getActiveUniform(r,e).name;o[t.replace("[0]","")]=d.getUniformLocation(r,t)}return{p:r,u:o}},p=v(u,n),x=v(l,f),g=d.createVertexArray();d.bindVertexArray(g),d.bindBuffer(d.ARRAY_BUFFER,d.createBuffer()),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),d.STATIC_DRAW),d.enableVertexAttribArray(d.getAttribLocation(p.p,"p")),d.vertexAttribPointer(d.getAttribLocation(p.p,"p"),2,d.FLOAT,!1,0,0);let y=e=>{let t=d.createVertexArray(),r=d.getAttribLocation(x.p,"d"),o=d.getAttribLocation(x.p,"m");return d.bindVertexArray(t),d.bindBuffer(d.ARRAY_BUFFER,d.createBuffer()),d.bufferData(d.ARRAY_BUFFER,e,d.STATIC_DRAW),d.enableVertexAttribArray(r),d.vertexAttribPointer(r,3,d.SHORT,!0,8,0),d.enableVertexAttribArray(o),d.vertexAttribPointer(o,2,d.UNSIGNED_BYTE,!0,8,6),{v:t,n:e.byteLength/8}},b=y(h),T=d.createVertexArray(),R=new DataView(new ArrayBuffer(512)),A=7,E=()=>(A=16807*A%0x7fffffff)/0x7fffffff;for(let e=0;e<64;e++){let t=e/64*Math.PI*26.8+.5*E(),r=.22+.618*e%1*.76,o=Math.sqrt(1-r*r);[Math.sin(t)*o,r,Math.cos(t)*o].forEach((t,r)=>R.setInt16(8*e+2*r,Math.round(32767*t),!0)),R.setUint8(8*e+6,Math.round((.2+3.4*Math.pow(E(),.6)+1.6)/8.4*255)),R.setUint8(8*e+7,14)}let w=y(R.buffer),M=e=>{let t=d.createTexture();for(let r of(d.activeTexture(d.TEXTURE0+e),d.bindTexture(d.TEXTURE_2D,t),[d.TEXTURE_WRAP_S,d.TEXTURE_WRAP_T]))d.texParameteri(d.TEXTURE_2D,r,d.CLAMP_TO_EDGE);return d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR_MIPMAP_LINEAR),t};M(0),d.pixelStorei(d.UNPACK_FLIP_Y_WEBGL,!0),d.texImage2D(d.TEXTURE_2D,0,d.RGB8,d.RGB,d.UNSIGNED_BYTE,m),d.generateMipmap(d.TEXTURE_2D);let _=M(1);d.texImage2D(d.TEXTURE_2D,0,d.RGBA8,1024,1024,0,d.RGBA,d.UNSIGNED_BYTE,null);{let e=d.createFramebuffer();d.bindFramebuffer(d.FRAMEBUFFER,e),d.framebufferTexture2D(d.FRAMEBUFFER,d.COLOR_ATTACHMENT0,d.TEXTURE_2D,_,0),d.viewport(0,0,1024,1024),d.clearColor(0,0,0,1),d.clear(d.COLOR_BUFFER_BIT);let t=v(u,`#version 300 es
precision highp float; uniform sampler2D t; out vec4 o; void main(){ o = vec4(texture(t, gl_FragCoord.xy/1024.).rgb*.62, 1.); }`);d.useProgram(t.p),d.uniform1i(t.u.t,0),d.bindVertexArray(g),d.drawArrays(d.TRIANGLES,0,3),d.deleteProgram(t.p),d.enable(d.BLEND),d.blendFunc(d.ONE,d.ONE),d.useProgram(x.p),d.uniform1f(x.u.uDome,1),d.uniform1f(x.u.uOn,1),d.uniform1f(x.u.uScale,1),d.bindVertexArray(b.v),d.drawArrays(d.POINTS,0,b.n),d.bindFramebuffer(d.FRAMEBUFFER,null),d.deleteFramebuffer(e),d.bindTexture(d.TEXTURE_2D,_),d.generateMipmap(d.TEXTURE_2D)}let P=1,F=1,S=!1,k=1,z=0,D=matchMedia("(max-width: 860px)"),C=()=>{let t=e.getBoundingClientRect();P=t.width||1,F=t.height||1;let r=Math.min(devicePixelRatio||1,(S=!D.matches)?1.5:2)*k;e.width=Math.round(P*r),e.height=Math.round(F*r),i.still&&en(0)},B="sky",U=5,L={...o.sky},I=2.1,N=0,q=!1,O=!0,V=()=>"time"===B?a[U]:o[B],X=.5,W=.55,G=.5,Y=.55,H=-9,j=0,K=new Float32Array(24),$=0,J=Math.tan(56*Math.PI/360),Q=()=>S?.68:.5,Z=(e,t)=>{let r=(e-Q())*P/(F/2)*J,o=(.5-t)*2*J,i=L.pitch*Math.PI/180,a=Math.hypot(r,o,1);return[r/a,(o*Math.cos(i)+Math.sin(i))/a,(Math.cos(i)-o*Math.sin(i))/a]},ee=(e,t,r)=>{let o=Z(e,t);if(o[1]>-.02)return;let a=-1/o[1];K.set([o[0]*a,o[2]*a,0,r],4*$),$=($+1)%6,i.still&&en(0)},et=t=>{let r=e.getBoundingClientRect();X=(t.clientX-r.left)/r.width,W=(t.clientY-r.top)/r.height,H=I},er=e=>{et(e),I-j>.32&&(j=I,ee(X,W,.1))},eo=e=>{et(e),j=I,ee(X,W,.3)};e.addEventListener("pointermove",er),e.addEventListener("pointerdown",eo);let ei=new ResizeObserver(C),ea=new IntersectionObserver(e=>{O=e[0].isIntersecting});ei.observe(e),ea.observe(e);let eu=[...r.querySelectorAll("[data-l]")];function en(t){if(q||!d)return;let r=V(),o=0===t?1:1-Math.exp(-(2.6*t));for(let e of(I+=t,Object.keys(L))){let i=0===t?1:"cord"===e&&r.cord>L.cord?1-Math.exp(-(1.3*t)):"rise"===e&&r.rise>L.rise?Math.min(1,.75*t/Math.max(1e-4,r.rise-L.rise)):r[e]<L[e]&&"pitch"!==e?1-Math.exp(-(4*t)):o;L[e]+=(r[e]-L[e])*i}(L.flat<.02||0===t)&&(L.r=r.r,L.g=r.g,L.b=r.b),I-H>5&&(X=Q()+Math.sin(.31*I)*(S?.13:.26),W=.62+.12*Math.sin(.47*I+1));let a=0===t?1:1-Math.exp(-(5*t));G+=(X-G)*a,Y+=(W-Y)*a;let u=Z(G,Y),n=u[1]<-.02?Math.min(-.84/u[1],9):9,l=[u[0]*n,Math.max(1+u[1]*n,.16),u[2]*n];for(let e=0;e<6;e++)K[4*e+3]&&(K[4*e+2]+=t||.6*!!i.still,K[4*e+2]>7&&(K[4*e+3]=0));let f=e.width,s=e.height,c=L.pitch*Math.PI/180,m=Math.cos(c),h=Math.sin(c),v=p.u,y=f*Q(),R=+!!S;d.viewport(0,0,f,s),d.disable(d.BLEND),d.useProgram(p.p),d.bindVertexArray(g),d.uniform2f(v.uRes,f,s),d.uniform1f(v.uMid,y),d.uniform1f(v.uTan,J),d.uniform1f(v.uTime,I),d.uniform1f(v.uPix,2*J/s),d.uniform1f(v.uWide,R),d.uniformMatrix2fv(v.uPitch,!1,[m,-h,h,m]),d.uniform3f(v.uC,0,1+(L.seed>.01?.18*(1-Math.min(1,L.cord/6)):0),6.2),d.uniform3f(v.uCol,L.r,L.g,L.b),d.uniform3f(v.uLamp,l[0],l[1],l[2]),d.uniform4fv(v.uRing,K),d.uniform1i(v.uSky,0),d.uniform1i(v.uAll,1),d.uniform1f(v.uStars,L.stars),d.uniform1f(v.uMilky,L.milky),d.uniform1f(v.uRise,L.rise),d.uniform1f(v.uTorch,L.torch),d.uniform1f(v.uBreath,L.breath),d.uniform1f(v.uHeat,L.heat),d.uniform1f(v.uSeed,L.seed),d.uniform1f(v.uCord,L.cord),d.uniform1f(v.uRipple,L.ripple),d.uniform1f(v.uFlat,L.flat),d.uniform1f(v.uFog,L.fog),d.drawArrays(d.TRIANGLES,0,3);let A=(e,t,r)=>{if(t<.004)return;let o=x.u;d.enable(d.BLEND),d.blendFunc(d.ONE,d.ONE),d.useProgram(x.p),d.bindVertexArray(e.v),d.uniform1f(o.uDome,0),d.uniform1f(o.uOn,t*(1-L.flat)),d.uniform1f(o.uScale,Math.max(1,s/900)),d.uniform1f(o.uRise,r?9:L.rise),d.uniform1f(o.uFirst,r),d.uniform1f(o.uWide,R),d.uniform1f(o.uTime,I),d.uniform1f(o.uMid,y),d.uniform1f(o.uTan,J),d.uniform2f(o.uRes,f,s),d.uniformMatrix2fv(o.uUn,!1,[m,h,-h,m]),d.drawArrays(d.POINTS,0,e.n)};if(L.milky>.004){let e=x.u;d.enable(d.BLEND),d.blendFunc(d.ONE,d.ONE),d.useProgram(x.p),d.uniform1i(e.uSky,0),d.uniform1f(e.uDust,1),d.bindVertexArray(T),A({v:T,n:S?9e4:5e4},L.stars,0),d.useProgram(x.p),d.uniform1f(e.uDust,0)}A(b,L.stars,0),A(w,L.first,1);let E=.5-(0*m-6.2*h)/(6.2*m)/J/2;for(let e of eu){let t="cord"===B&&L.cord>9;e.style.opacity=t?"1":"0",e.style.transform=`translate(-50%,-50%) translate(${P*(S?.74:.5)}px,${F*(E+("above"===e.dataset.l?-.13:.13))}px)`}}C(),en(0);let el=e=>{if(q)return;let t=(e-N)/1e3;N=e,O&&(en(Math.min(.05,t)||.001),t>.034&&t<.3?z++:z>0&&(z-=.5),z>40&&k>.5&&(k*=.75,z=0,C())),requestAnimationFrame(el)};return i.still||requestAnimationFrame(el),{pose(e){if(e===B)return;let t=B;B=e,"stars"===e&&"above"!==t&&(L.rise=0),i.still&&en(0)},when(e){U=e,i.still&&en(0)},settle(){en(0)},calm:()=>{let e=V();return Object.keys(L).every(t=>"r"===t||"g"===t||"b"===t||Math.abs(L[t]-e[t])<.02*Math.max(1,Math.abs(e[t])))},dispose(){q=!0,ei.disconnect(),ea.disconnect(),e.removeEventListener("pointermove",er),e.removeEventListener("pointerdown",eo)}}}e.s(["createNight",0,s])}]);