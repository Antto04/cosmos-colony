/* Vuelo de prueba: pilotar en primera persona desde tu planeta hasta los que se ven en su cielo. Página aparte: no lee ni toca la partida.
   Una sola pasada a pantalla completa dibuja nebulosa, sol, planetas, anillos, nubes y suelo cortando cada rayo con esferas; las texturas se calculan una vez, al entrar.
   Distancias en unidades propias: el radio de tu planeta son 100. Todo es inventado salvo los colores, que son los de PLANETAS en escena.js */
{
  const $ = s => document.querySelector(s), mar = (a, b, x) => Math.min(b, Math.max(a, x)), sua = (a, b, x) => { const k = mar(0, 1, (x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const V = { mas: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], men: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], por: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l: a => Math.hypot(...a), u: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let semilla = 77; const az = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  // clase: 0, el tuyo; 1, gaseoso con bandas; 2, luna; 3, rocoso. eje: hacia dónde mira el anillo. c: tres colores de la superficie y el del anillo
  const MUNDOS = [
    { n: "Tu planeta", ic: "🏠", clase: 0, p: [0, 0, 0], r: 100, c: ["#4f7f4a", "#a5754c", "#3f74ad", "#9fc4ff"] },
    { n: "Luna", ic: "🌙", clase: 2, p: [-210, 430, 330], r: 30, c: ["#8d8796", "#d8d2dc", "#5f5a6b", "#cfc8e6"] },
    { n: "Jade", ic: "🟢", clase: 3, p: [980, 760, 1150], r: 92, c: ["#2f6659", "#7cc290", "#d5f2c0", "#b5dba6"], eje: [0.5, 0.82, -0.2] },
    { n: "Violeta", ic: "🟣", clase: 1, p: [-1500, 900, 1500], r: 150, c: ["#8f6cc0", "#e9dcfb", "#5b4590", "#c9b2ea"], eje: [-0.38, 0.9, -0.1] },
    { n: "Ámbar", ic: "🟠", clase: 1, p: [350, 1650, 2700], r: 260, c: ["#d96a68", "#ffe3c4", "#8c3f5b", "#ffd3ad"], eje: [0.28, 0.9, -0.45] }
  ];
  const SOL = V.u([0.35, 0.45, -0.82]), BASE = 0.07, NUBES = 1.3, ABRE = 1.2, RAPIDO = 46, IMPULSO = 170;
  const mes = new Date().getMonth(), NIEVE = mes === 11 || mes < 2 ? 1 : 0; if (mes > 7 && mes < 11) MUNDOS[0].c[0] = "#b0672f";

  // ---------- Gráficos ----------
  const lienzo = $("#lienzo"), gl = lienzo.getContext("webgl", { alpha: false, antialias: false, depth: true, powerPreference: "high-performance" });
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: n => n in u ? u[n] : u[n] = gl.getUniformLocation(p, n), a: n => gl.getAttribLocation(p, n) }; };
  const TODO = "attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=vec4(q,.99999,1.);}";
  const AZAR = `precision highp float;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*ru(p);p=p*2.03+17.1;a*=.5;}return s;}`;
  // Cubos: el de relieve (continentes, detalle, nubes, cráteres) y el de la nebulosa. Un cubo no tiene costuras ni polos
  const HORNO = AZAR + `varying vec2 v;uniform mat3 cara;uniform float cual;void main(){vec3 d=normalize(cara*vec3(v,1.));
if(cual<.5){float w=fb(d*3.+40.);float cr=0.;for(int i=0;i<3;i++){float e=5.+float(i)*6.;vec3 p=d*e+float(i)*9.,c=floor(p);float m=1.;for(int k=0;k<8;k++){vec3 o=vec3(mod(float(k),2.),mod(floor(float(k)/2.),2.),floor(float(k)/4.))+floor(p-.5)-0.;vec3 q=o+.25+.5*vec3(h3(o),h3(o+7.),h3(o+13.));m=min(m,length(p-q)/(.22+.25*h3(o+3.)));}cr+=(smoothstep(.0,.8,m)-.35*smoothstep(.75,.95,m)*(1.-smoothstep(.95,1.25,m))*-1.)*(.5-.13*float(i));}
gl_FragColor=vec4(fb(d*2.2+w*1.3),fb(d*9.+3.),smoothstep(.42,.72,fb(d*vec3(5.,9.,5.)+w*2.4+60.)),clamp(cr*.75,0.,1.));}
else{float a=fb(d*1.6+5.),b=fb(d*2.6+a*2.2+20.),c=fb(d*3.1+b*1.7+50.);float banda=exp(-pow(dot(d,normalize(vec3(.35,.5,-.75)))*2.1,2.));
vec3 k=vec3(.36,.16,.52)*pow(b,2.4)*2.3+vec3(.78,.28,.34)*pow(c*a*1.7,3.)*1.5+vec3(.1,.36,.56)*pow(1.-b,3.)*a*1.3;gl_FragColor=vec4(k*(.16+.95*banda),1.);}}`;
  const ESCENA = `precision highp float;varying vec2 v;uniform vec2 asp;uniform mat3 cam;uniform vec4 P[5];uniform vec4 K[5];uniform vec3 A[5],c0[5],c1[5],c2[5],c3[5];uniform vec3 sol;uniform float alt,t,nieve,esp,px;uniform samplerCube rel,neb;uniform sampler2D gr;
vec3 det(vec3 p,float e){vec3 w=abs(normalize(p));w=w*w*w;w/=w.x+w.y+w.z;return texture2D(gr,p.yz*e).rgb*w.x+texture2D(gr,p.xz*e).rgb*w.y+texture2D(gr,p.xy*e).rgb*w.z;}
void main(){vec3 d=normalize(cam*vec3(v*asp,1.));float al=0.,T=1e9;vec3 col=textureCube(neb,d).rgb*esp;
float s=dot(d,sol);vec3 brillo=vec3(1.,.93,.8)*smoothstep(.99955,.99972,s)*3.+vec3(1.,.75,.5)*(pow(max(s,0.),900.)*.9+pow(max(s,0.),60.)*.22+pow(max(s,0.),8.)*.07);col+=brillo;
vec3 C0,C1,C2,C3,N;float k=-1.,R=1.,bor=1.;vec3 detras=col;vec3 halo=vec3(0.);
for(int i=0;i<5;i++){vec3 o=P[i].xyz;float r=P[i].w,b=dot(o,d),D=b*b-K[i].x;
 if(D>0.&&b<0.){float q=-b-sqrt(D);if(q>0.&&q<T){T=q;k=K[i].y;R=r;C0=c0[i];C1=c1[i];C2=c2[i];C3=c3[i];N=(o+d*q)/r;bor=i==0&&alt<3.?1.:clamp(D/(2.*r*px*-b),0.,1.);}}
 else if(b<0.&&K[i].y!=2.){float m=sqrt(max(dot(o,o)-b*b,0.));vec3 n=(o-d*b)/m;halo+=c3[i]*exp(-(m-r)/(r*.022))*.75*smoothstep(-.35,.5,dot(n,sol))*(i==0?smoothstep(1.,6.,alt):1.);}}
if(k>=0.){al=bor;vec3 n=N;vec4 x=textureCube(rel,n);float luz=dot(n,sol),dia=smoothstep(-.12,.35,luz);vec3 b;
 if(k<.5){float tierra=x.r+.22*smoothstep(.985,.999,n.y),m=smoothstep(.485,.5,tierra);b=mix(C2*(.55+.5*x.g),mix(C0,C1,smoothstep(.4,.62,x.g)),m);float hi=max(smoothstep(.72,.86,abs(n.x)+.16*x.g),nieve*smoothstep(.3,.75,n.y+.3*x.g)*m);b=mix(b,vec3(.95,.96,1.),hi*.93);
  float f=exp(-T*.16);vec3 g=det(N*R,.11);b*=1.+(g.r-.5)*.3*exp(-T*.03);if(f>.01){vec3 g2=det(N*R,.7),g3=det(N*R,3.);b=mix(b,mix(C0,C1,g3.b),smoothstep(.56,.72,g2.g)*.38*f*m);b*=1.+(g3.r-.5)*.22*f;vec3 s3=N*R;if(n.y>.99){float an=abs(s3.x),z=s3.z;float pi=(1.-smoothstep(.15,.155,an))*step(-.6,z)*(1.-smoothstep(2.45,2.46,z));vec3 as=vec3(.3,.25,.33)*(1.+(g3.g-.5)*.25);as=mix(as,vec3(.95,.9,.86),(1.-smoothstep(.006,.008,an))*step(.5,fract(z*5.))*.9+(1.-smoothstep(.004,.006,abs(an-.138)))*.7);b=mix(b,as,pi);}}
  if(m<.5)b+=vec3(1.,.85,.6)*pow(max(dot(reflect(d,n),sol),0.),40.)*.6;
  float noche=(1.-smoothstep(-.1,.08,luz))*m;b*=vec3(.13,.15,.22)+1.*dia;b+=vec3(1.,.72,.35)*noche*smoothstep(.62,.7,det(N*R,.06).g)*x.g*.9;}
 else if(k<1.5){vec3 e=n;float y=e.y*7.+x.r*1.5+(x.g-.5)*1.1,z=.5+.5*sin(y*2.1),w=.5+.5*sin(y*5.3+x.g*3.);b=mix(mix(C0,C1,z),C2,w*.38);b*=.86+.28*x.g;b*=.07+1.05*dia;}
 else if(k<2.5){b=mix(C2,C1,x.a)*(.72+.5*x.g);b*=1.+(det(N*R,.35).r-.5)*.55*exp(-T*.03);b*=.06+1.1*smoothstep(-.03,.4,luz);}
 else{float h=x.r*.65+x.g*.35;b=mix(C0,C1,smoothstep(.38,.56,h));b=mix(b,C2,smoothstep(.56,.68,h));b*=1.+(det(N*R,.12).g-.5)*.5*exp(-T*.02);b=mix(b,vec3(.95,1.,.95),x.b*.5);b*=.07+1.05*dia;}
 float bo=pow(1.-max(dot(n,-d),0.),3.);if(k!=2.)b=mix(b,C3*(.15+dia),bo*.65*(k<.5?smoothstep(.5,8.,alt):1.));col=mix(detras,b,bor);halo*=1.-bor;if(k!=2.)halo+=C3*.75*(1.-bor)*smoothstep(-.35,.5,luz);}
// Anillos: plano cortado por el rayo, con la sombra del planeta
float ani=0.;for(int i=2;i<5;i++){vec3 o=P[i].xyz,n=A[i];float r=P[i].w,q=-dot(o,n)/dot(d,n);if(q>0.&&q<T){vec3 p=o+d*q;float m=length(p)/r;if(m>1.35&&m<2.25){float y=texture2D(gr,vec2(m*1.7,.37)).r*.6+texture2D(gr,vec2(m*6.1,.71)).g*.4;float a=smoothstep(1.35,1.42,m)*(1.-smoothstep(2.12,2.25,m))*smoothstep(.3,.62,y)*.85*(.2+.8*smoothstep(.0,.02,abs(m-1.83)));
 float bs=dot(p,sol),ds=bs*bs-dot(p,p)+r*r;float so=(ds>0.&&bs<0.)?.12:1.;col=mix(col,c3[i]*so*(.75+.35*y),a);al=max(al,a);ani=max(ani,a);}}}
col+=halo;
// Tu planeta de cerca: montes en el horizonte, cielo y nubes
if(alt<40.){vec3 u=normalize(P[0].xyz);float e=dot(d,u),dia=smoothstep(-.15,.3,dot(u,sol)),cae=sqrt(2.*alt/100.);
 if(alt<2.5&&T>1e8){vec3 lx=normalize(cross(u,vec3(.01,0.,1.))),lz=cross(lx,u);float a=atan(dot(d,lx),dot(d,lz));float z=exp(-alt*1.6);
  for(int i=0;i<3;i++){float j=float(i);float h=(texture2D(gr,vec2(a*(.16+.07*j)+j*.31,.13+.2*j)).r-.3)*(.34-.07*j)+.02*texture2D(gr,vec2(a*1.9+j*.7,.5)).g;h=h*z-cae*(1.-.1*j);
   if(e<h){vec3 mo=mix(mix(c1[0],c0[0],.35*j),vec3(.93,.94,1.),nieve*(.55+.4*smoothstep(h-.05,h,e)));mo*=.5+.6*dia;vec3 ai=mix(vec3(1.,.79,.66),vec3(.42,.55,.82),.35);col=mix(mo,ai*(.1+dia),.62-.2*j);al=1.;ani=0.;}}}
 float q=exp(-alt/3.2);vec3 cz=vec3(.25,.41,.72),ch=vec3(1.,.8,.66);float ho=pow(1.-clamp(e+cae*.7,0.,1.),5.);vec3 ci=mix(cz,ch,ho)*(.05+dia);
 if(al<.5){float w=clamp(q*(1.+.6*ho),0.,1.);col=mix(col,ci,w)+brillo*w*.5;al=max(al,w);}else if(T<1e8||ani>0.){float w=(1.-exp(-min(T,1e4)*.05))*q*.85;col=mix(col,ci,w);al=max(al,w);}
 float rn=100.+${NUBES.toFixed(1)},h=alt-${NUBES.toFixed(1)},b=dot(P[0].xyz,d),cc=h*(rn*2.+h),D=b*b-cc;if(D>0.){float s2=sqrt(D),qn=h<0.?-b+s2:-b-s2;if(qn>0.&&qn<T){vec3 p=(P[0].xyz+d*qn);vec3 n=p/rn;float de=textureCube(rel,n).b;vec3 g=det(p+vec3(t*.01,0.,0.),.045),g2=det(p,.22);float a=smoothstep(.42,.78,de*.55+g.r*.55+(g2.g-.5)*.35);a*=.92*exp(-qn*.012*q)*smoothstep(.0,.25,abs(h));float dn=smoothstep(-.1,.35,dot(n,sol));col=mix(col,mix(vec3(.62,.6,.72),vec3(1.,.97,.94),.35+.65*g.r)*(.04+dn),a);al=max(al,a);}}
 float ni=exp(-h*h*26.)*.93;col=mix(col,vec3(.93,.9,.92)*(.1+dia),ni);al=max(al,ni);}
col=col/(1.+.12*col);gl_FragColor=vec4(col,al);}`;
  // Estrellas, balizas, polvo estelar y asteroides: puntos. s.y: 0, luz; de 1 a 2, roca, y sus decimales dan su forma, siempre la misma (si dependiera de su posición, cambiaría en cada imagen y temblaría)
  const PUNTO_V = "attribute vec3 p;attribute vec4 c;attribute vec2 s;uniform mat3 cam;uniform vec2 asp;uniform float alto,lejos;varying vec4 k;varying vec2 m;void main(){vec3 r=p*cam;k=c;m=vec2(s.y,fract(s.y)*.97);gl_Position=r.z>.0?vec4(r.xy/asp,lejos>.5?r.z*.99998:min(r.z*1.0001-.16,r.z*.9999),r.z):vec4(2.,2.,2.,1.);gl_PointSize=lejos>.5?s.x:min(480.,s.x*alto/r.z);}";
  const PUNTO_F = "precision mediump float;varying vec4 k;varying vec2 m;uniform vec3 solv;uniform vec2 rol;uniform sampler2D gr;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=length(q);if(m.x>2.5){float a=(1.-smoothstep(.1,1.,r))*k.a;gl_FragColor=vec4(k.rgb*a,a);return;}if(m.x<.5){float a=exp(-r*r*5.)*.75+1.-smoothstep(.0,.3,r);a*=1.-smoothstep(.8,1.,r);gl_FragColor=vec4(k.rgb*a*k.a,0.);return;}mat2 gi=mat2(rol.x,rol.y,-rol.y,rol.x);vec2 an=gi*q/max(r,.001);float b=.74+.2*(texture2D(gr,an*.09+vec2(m.y*3.,m.y),-20.).r*2.-1.);if(r>b)discard;vec2 e=q/b;vec3 n=vec3(e,-sqrt(max(0.,1.-dot(e,e))));vec3 g=texture2D(gr,gi*e*.16+m.y*5.).rgb;n=normalize(n+vec3((g.rg-.5)*gi,0.)*1.5);float l=max(dot(n,solv),0.);gl_FragColor=vec4(k.rgb*(.05+1.2*l)*(.6+.8*g.b),1.)*k.a;}";
  const RAYA_V = "attribute vec3 p;attribute float a;uniform mat3 cam;uniform vec2 asp;uniform vec3 est;varying float k;void main(){vec3 r=(p-est*a)*cam;k=(1.-a)*(1.-smoothstep(6.,30.,length(p)));gl_Position=vec4(r.xy/asp,0.,r.z);}", RAYA_F = "precision mediump float;varying float k;uniform float f;void main(){gl_FragColor=vec4(vec3(.8,.86,1.)*k*f,0.);}";
  let pe, pp, pr, cubo, cielo, grano, tri, bufe, bufp, bufr;
  const CARAS = [[[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
  function hornear(cual, lado) {
    const t = gl.createTexture(), f = gl.createFramebuffer(), p = hornear.p = hornear.p || prog(TODO, HORNO); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); CARAS.forEach((_, i) => gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, lado, lado, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, lado, lado); gl.useProgram(p.p); gl.disable(gl.BLEND); gl.uniform1f(p.u("cual"), cual); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(p.a("q"), 2, gl.FLOAT, false, 0, 0);
    CARAS.forEach((c, i) => { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0); gl.uniformMatrix3fv(p.u("cara"), false, c.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
  }
  function granular(n = 256) {   // ruido suave que se repite sin juntas
    const d = new Uint8Array(n * n * 4), capa = (g, k) => { const r = Array.from({ length: g * g }, az), s = x => x * x * (3 - 2 * x); return (x, y) => { const u = x * g / n, w = y * g / n, i = Math.floor(u), j = Math.floor(w), a = s(u - i), b = s(w - j), v = (p, q) => r[(q % g) * g + p % g]; return k * ((v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b); }; };
    for (let c = 0; c < 3; c++) { const l = [capa(8, 0.45), capa(16, 0.27), capa(32, 0.16), capa(64, 0.12)]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[(y * n + x) * 4 + c] = 255 * mar(0, 1, (l.reduce((a, f) => a + f(x, y), 0) - 0.5) * 1.7 + 0.5); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
  }
  const estrellas = new Float32Array(2200 * 9); for (let i = 0; i < 2200; i++) { const z = az() * 2 - 1, a = az() * 6.2832, r = Math.sqrt(1 - z * z), m = az() ** 7, c = [[1, 1, 1], [1, .95, .91], [1, .88, .48], [1, .7, .36], [.53, .74, 1], [.52, .91, .66], [1, .51, .47], [.76, .61, 1]][az() < 0.55 ? 0 : Math.floor(az() * 8)]; estrellas.set([r * Math.cos(a), z, r * Math.sin(a), ...c, 0.35 + 0.65 * az(), 1.6 + 5.5 * m, 0], i * 9); }
  const polvillo = Array.from({ length: 200 }, () => [az() * 60, az() * 60, az() * 60]);
  // Dos campos de asteroides en las rutas y motas de polvo estelar repartidas por los caminos
  const rocas = [[[490, 385, 585], 120, 110], [[-760, 470, 760], 130, 110], [[170, 830, 1340], 150, 100]].flatMap(([c, e, n]) => Array.from({ length: n }, () => ({ p: V.mas(c, [az() + az() - 1, (az() + az() - 1) * 0.6, az() + az() - 1], e), r: 0.8 + 9 * az() ** 3, f: 1 + 0.98 * az(), c: 0.55 + 0.45 * az() })));
  const motas = []; MUNDOS.slice(1).forEach(m => { const d = V.u(m.p), n = m.r < 50 ? 4 : 7; for (let i = 0; i < n; i++) motas.push({ p: V.mas(V.mas([0, 0, 0], d, 150 + (V.l(m.p) - m.r - 220) * (i + 0.5) / n), V.u([az() - 0.5, az() - 0.5, az() - 0.5]), 4 + 20 * az()) }); });

  // ---------- Nave ----------
  // p: posición; d, a, f: derecha, arriba y frente; v: velocidad; fase: espera, despegue, vuelo
  const nave = { p: [0, 100 + BASE, 0], d: [1, 0, 0], a: [0, 1, 0], f: [0, 0, 1], v: 0, fase: "espera", s: 0, gx: 0, gy: 0, ladeo: 0, rol: 0, tiembla: 0 };
  const mando = { x: 0, y: 0, dedo: null, imp: false, fre: false, tecla: {} };
  let destino = 0, auto = false, pausa = true, visto = new Set(), lejos = 0, total = 0, cogidas = 0, escala = 1, t = 0, camino = 0, W = 1, H = 1, dpr = 1, avisoT = 0; const ritmo = { n: 0, s: 0, N: 0, S: 0 }, quieto = matchMedia("(prefers-reduced-motion:reduce)");
  const gira = (eje, g) => { const c = Math.cos(g), s = Math.sin(g), r = v => V.mas(V.mas([v[0] * c, v[1] * c, v[2] * c], V.x(eje, v), s), eje, V.por(eje, v) * (1 - c)); nave.d = r(nave.d); nave.a = r(nave.a); nave.f = r(nave.f); };
  const recta = () => { nave.f = V.u(nave.f); nave.d = V.u(V.x(nave.a, nave.f)); nave.a = V.x(nave.f, nave.d); };
  const altura = (i, p = nave.p) => V.l(V.men(p, MUNDOS[i].p)) - MUNDOS[i].r;
  const avisar = (x, s = 4) => { const e = $("#aviso"); e.innerHTML = x; e.classList.add("on"); avisoT = s; };
  // Hacia el destino, rodeando los mundos que tapen el camino
  function hacia() {
    const m = MUNDOS[destino]; let q = m.p; const D = V.men(q, nave.p), L = V.l(D), u = V.u(D);
    MUNDOS.forEach((o, i) => { if (i === destino) return; const w = V.men(o.p, nave.p), k = V.por(w, u); if (k < 0 || k > L) return; const c = V.men(V.mas(nave.p, u, k), o.p), x = V.l(c), R = o.r * 1.5; if (x < R) q = V.mas(o.p, V.u(x < 0.01 ? nave.a : c), R * 1.15); });
    return V.u(V.men(q, nave.p));
  }
  function paso(dt) {
    t += dt; if (suelo) { total += dt; pasoLuna(dt); }
    if (avisoT > 0 && (avisoT -= dt) <= 0) $("#aviso").classList.remove("on");
    nave.tiembla = Math.max(0, nave.tiembla - dt * 1.6); if (suelo || nave.fase === "espera") return;
    nave.s += dt; total += dt; const h0 = altura(0);
    if (nave.fase === "despegue") {
      const s = nave.s, sube = 0.7 * sua(2.2, 6.5, s), u = V.u(nave.p), act = Math.asin(mar(-1, 1, V.por(nave.f, u)));
      gira(nave.d, -(sube - act) * Math.min(1, dt * 1.5)); recta(); nave.p = V.mas(nave.p, u, 0.09 * sua(0.2, 1.6, s) * (1 - sua(2.6, 4.5, s)) * dt);
      nave.v = s < 2.2 ? 0 : 0.05 * Math.exp(0.43 * (s - 2.2)); nave.p = V.mas(nave.p, nave.f, nave.v * dt); nave.tiembla = Math.max(nave.tiembla, 0.35 * sua(0, 1, s) * (1 - sua(2, 8, h0)));
      if (h0 > 9) { nave.fase = "vuelo"; avisar("<b>Los mandos son tuyos, capitán.</b><br>Arrastra el dedo para girar."); document.body.classList.remove("quieto"); }
      return;
    }
    const k = mando.tecla, tx = mar(-1, 1, mando.x + (k.ArrowRight || k.d ? 1 : 0) - (k.ArrowLeft || k.a ? 1 : 0)), ty = mar(-1, 1, mando.y + (k.ArrowUp || k.w ? 1 : 0) - (k.ArrowDown || k.s ? 1 : 0));
    let gx = tx * Math.abs(tx) ** 0.4, gy = ty * Math.abs(ty) ** 0.4; if (auto && (tx || ty)) { auto = false; rotular(); }
    if (auto) { const d = hacia(), x = V.por(d, nave.d), y = V.por(d, nave.a), z = V.por(d, nave.f), e = Math.hypot(x, y) || 1, g = Math.min(1, Math.atan2(e, z) * 1.6); gx = x / e * g; gy = y / e * g; if (z < -0.999) gx = 1; }
    const ag = 1 - Math.exp(-dt * 4.5); nave.gx += (gx - nave.gx) * ag; nave.gy += (gy - nave.gy) * ag; gira(nave.a, nave.gx * 1.05 * dt); gira(nave.d, -nave.gy * 0.95 * dt);
    let cerca = 0, h = 1e9; MUNDOS.forEach((_, i) => { const x = altura(i); if (x < h) { h = x; cerca = i; } }); const M = MUNDOS[cerca], u = V.u(V.men(nave.p, M.p));
    // Cerca de un mundo, el horizonte se nivela solo
    const ni = (1 - sua(M.r * 0.25, M.r * 1.1, h)) * (1 - Math.abs(V.por(nave.f, u)) ** 3); if (ni > 0) { const g = -Math.atan2(V.por(u, nave.d), V.por(u, nave.a)) * ni * Math.min(1, dt * 0.9); gira(nave.f, g); nave.rol -= g; } recta();
    nave.ladeo += (-nave.gx * 0.32 - nave.ladeo) * (1 - Math.exp(-dt * 3));
    // Cuanto más cerca de un mundo, más despacio: así se llega sin chocar y crece con calma
    const imp = mando.imp || k[" "], fre = mando.fre || k.Shift, tope = mar(1.5, RAPIDO, 2.5 + Math.max(0, h) * 0.34), va = fre ? 0 : imp ? Math.min(IMPULSO, tope * 3.4) : tope; nave.v += (va - nave.v) * (1 - Math.exp(-dt * (va > nave.v ? 1.1 : 2.2)));
    nave.p = V.mas(nave.p, nave.f, nave.v * dt); camino += nave.v * dt; if (imp) nave.tiembla = Math.max(nave.tiembla, 0.1);
    const min = cerca ? M.r * 0.05 : 3.2, hh = altura(cerca); if (hh < min) nave.p = V.mas(nave.p, V.u(V.men(nave.p, M.p)), min - hh);
    for (const r of rocas) { const w = V.men(nave.p, r.p), D = V.l(w), x = r.r * 0.8 + 0.7; if (D < x) { nave.p = V.mas(r.p, V.u(w), x + 0.1); nave.v *= 0.35; if (nave.tiembla < 0.7) { nave.tiembla = 1; avisar("☄️ ¡Roce con un asteroide! La nave aguanta.", 2.5); } } }
    for (const m of motas) if (!m.ya) { const w = V.men(nave.p, m.p), D = V.l(w); if (D < 14) m.p = V.mas(m.p, V.u(w), Math.min(D, dt * (nave.v + 26))); if (D < 2.5) { m.ya = 1; cogidas++; const e = $("#polvo"); e.hidden = false; e.textContent = "✨ " + cogidas; if (cogidas === 1) avisar("✨ <b>Polvo estelar.</b> Acércate a las luces doradas para recogerlo."); } }
    if (h0 > lejos) lejos = h0;
    if (cerca && h < M.r * 0.55 && !visto.has(cerca)) { visto.add(cerca); avisar(`${M.ic} <b>Has llegado a ${M.n}.</b><br>${visto.size === MUNDOS.length - 1 ? "¡Ya los conoces todos! Cuando quieras, vuelve a casa." : "Rodéalo con calma o fija otro rumbo."}`, 7); if (destino === cerca) { auto = false; rotular(); } }
    $("#aterriza").hidden = cerca !== 1 || h > M.r * 1.5 || !!nave.sale; if (nave.sale && (cerca !== 1 || h > M.r * 1.3)) nave.sale = 0;
    if (!cerca && h0 < 14 && lejos > 150) fin();
  }

  // ---------- La Luna a pie (luna.js) ----------
  // suelo: "", volando por el espacio; baja, sube o pie. El lugar se elige para que tu planeta y el sol queden bajos, a unos 21 grados, y haya otro mundo a la vista
  const CASA = V.u(V.men(MUNDOS[0].p, MUNDOS[1].p)); let suelo = "", luna = null, fotos = 0, ultima = ""; const mochila = [];
  const LUGAR = (() => { const k = V.por(CASA, SOL), s = Math.sin(0.36), a = s / (1 + k), q = V.mas(CASA.map(v => v * a), SOL, a), n = V.u(V.x(CASA, SOL)), c = Math.sqrt(1 - V.por(q, q)), L = [1, -1].map(g => V.mas(q, n, c * g)), v = u => MUNDOS.slice(2).reduce((t, m) => t + sua(0.05, 0.3, V.por(u, V.u(V.men(m.p, MUNDOS[1].p)))), 0); return v(L[0]) >= v(L[1]) ? L[0] : L[1]; })();
  const velo = f => { pausa = true; const e = $("#velo"); e.classList.add("on"); setTimeout(() => { f(); pausa = false; setTimeout(() => e.classList.remove("on"), 120); }, velo.ya ? 0 : 650); };
  const modo = m => { suelo = m; document.body.classList.toggle("luna", m === "pie"); document.body.classList.toggle("quieto", m === "baja" || m === "sube"); $("#aterriza").hidden = true; $("#freno").innerHTML = m === "pie" ? "<span>🦘</span>Saltar" : "<span>✋</span>Frenar"; $("#impulso").innerHTML = m === "pie" ? "<span>🚶</span>Caminar" : "<span>🔥</span>Impulso"; mando.imp = mando.fre = false; mando.x = mando.y = 0; mando.dedo = null; $("#vel").nextElementSibling.textContent = m === "pie" ? "m a la nave" : m ? "m de altura" : "km/s"; instrumentos.v = -1; medir(); if (!m) rotular(); };
  function aterrizar() { auto = false; velo(() => { luna = luna || CrearLuna({ gl, prog, V, mar, sua, puntos, foco, mando, avisar, grano, quieto, sol: SOL, casa: CASA, arriba: LUGAR, sky: (cam, asp) => firmamento(cam, asp, altura(0), 1, 1) }); Object.assign(nave, { p: V.mas(MUNDOS[1].p, LUGAR, MUNDOS[1].r), fase: "vuelo", v: 0, gx: 0, gy: 0, ladeo: 0, tiembla: 0 }); visto.add(1); lejos = Math.max(lejos, altura(0)); luna.entrar("baja"); modo("baja"); avisar("🌙 Descendiendo a la Luna…", 4); }); }
  function pasoLuna(dt) {
    const r = luna.paso(dt, mando.tecla); nave.tiembla = suelo === "pie" ? 0 : luna.E.tiembla; if (r !== "fin") return;
    if (suelo === "baja") velo(() => { luna.entrar("pie"); modo("pie"); avisar("👨‍🚀 <b>Estás en la Luna.</b><br>Mantén <b>Caminar</b> y arrastra el dedo para mirar.", 7); });
    else velo(() => { const f = V.u(V.mas(CASA, LUGAR, 0.12)), d = V.u(V.x(LUGAR, f)); Object.assign(nave, { p: V.mas(MUNDOS[1].p, LUGAR, MUNDOS[1].r * 1.3), sale: 1, f, d, a: V.x(f, d), v: 4, gx: 0, gy: 0, ladeo: 0 }); modo(""); avisar("🚀 De nuevo en el espacio. Los mandos son tuyos.", 4); });
  }
  const accion = () => luna.cerca() || (luna.dist(luna.nave) < 6.5 ? "subir" : null);
  function actua() {
    const a = accion(); if (!a) return luna.girar(luna.nave); if (a === "subir") return velo(() => { luna.entrar("sube"); modo("sube"); });
    a.ya = 1; mochila.push(a); const n = mochila.length; avisar(`${a.ic} <b>${a.nom}</b><br>${a.ic === "🛰️" ? "Alguien llegó aquí mucho antes que tú." : n === luna.tesoros.length ? "¡Has encontrado todo lo que había!" : "Guardado en tu mochila."}`, 4); $("#polvo").hidden = false; $("#polvo").textContent = "🎒 " + n;
  }
  function foto() {
    pinta(); const o = document.createElement("canvas"), w = lienzo.width, h = lienzo.height, m = Math.round(Math.min(w, h) * 0.045), b = Math.round(m * 3.1), g = o.getContext("2d"); o.width = w + 2 * m; o.height = h + m + b; g.fillStyle = "#fff8f0"; g.fillRect(0, 0, o.width, o.height); g.drawImage(lienzo, m, m); g.fillStyle = "#33202f"; g.textBaseline = "middle"; g.font = `600 ${Math.round(m * 1.35)}px Saira,system-ui,sans-serif`; g.fillText("🌙 La Luna", m * 1.2, h + m + b / 2); g.textAlign = "right"; g.font = `500 ${Math.round(m * 0.95)}px Saira,system-ui,sans-serif`; g.fillText(new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }), w + m * 0.8, h + m + b / 2);
    fotos++; ultima = o.toDataURL("image/jpeg", 0.9); const d = $("#flash"); d.classList.remove("on"); void d.offsetWidth; d.classList.add("on"); const B = atob(ultima.split(",")[1]), f = new File([Uint8Array.from(B, c => c.charCodeAt(0))], "luna.jpg", { type: "image/jpeg" }), puede = navigator.canShare && navigator.canShare({ files: [f] });
    carta(`<h1>📷 Foto ${fotos}</h1><img class="foto" alt="Tu foto de la Luna" src="${ultima}"><p><small>Mantén el dedo sobre la foto para guardarla.</small></p>`, ["Seguir paseando", () => {}], ...(puede ? [["Guardar o compartir", () => { navigator.share({ files: [f] }).catch(() => {}); }]] : []));
  }

  // ---------- Dibujo ----------
  function medir() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); lienzo.width = Math.max(1, Math.round(W * dpr * escala)); lienzo.height = Math.max(1, Math.round(H * dpr * escala));
    const tab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tablero")), y = 100 - (tab + 20) / (H + 28) * 100 - 1, s = W > H ? 4 : 2.6;
    $("#salpi").setAttribute("d", `M-1 101V${y + s}Q50 ${y - s * 1.4} 101 ${y + s}V101Z`); $("#borde").setAttribute("d", `M-1 ${y + s}Q50 ${y - s * 1.4} 101 ${y + s}`); const a = W > H ? 9 : 15, m = `M${50 - a} ${y + 1}Q${50 - a * 0.3} ${y - s * 2.6} 50 ${y - s * 3}Q${50 + a * 0.3} ${y - s * 2.6} ${50 + a} ${y + 1}`; $("#morro").setAttribute("d", m + "Z"); $("#filo").setAttribute("d", m);
    // el hueco del casco, en píxeles: muy redondo por arriba y más plano por la barbilla
    const M = 30, iz = W > H ? Math.max(20, W * 0.035) : 7, de = W - iz, su = W > H ? 5 : 10, ba = H - $("#mandos").offsetHeight - 2, al = (ba - su) * (W > H ? 0.62 : 0.34), bj = (ba - su) * (W > H ? 0.3 : 0.16), cx = W / 2, hue = `M${cx} ${su}C${iz + (cx - iz) * 0.28} ${su} ${iz} ${su + al * 0.3} ${iz} ${su + al}V${ba - bj}C${iz} ${ba - bj * 0.25} ${iz + (cx - iz) * 0.35} ${ba} ${cx} ${ba}C${de - (cx - iz) * 0.35} ${ba} ${de} ${ba - bj * 0.25} ${de} ${ba - bj}V${su + al}C${de} ${su + al * 0.3} ${de - (cx - iz) * 0.28} ${su} ${cx} ${su}Z`; $("#casco svg").setAttribute("viewBox", `${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`); $("#marco").setAttribute("d", `M${-M} ${-M}H${W + M}V${H + M}H${-M}Z` + hue); document.querySelectorAll("#casco .hueco").forEach(e => e.setAttribute("d", hue)); $("#brillo").setAttribute("d", `M${iz + 14} ${su + al * 1.25}C${iz + 14} ${su + al * 0.5} ${iz + (cx - iz) * 0.4} ${su + 18} ${cx * 0.94} ${su + 16}C${iz + (cx - iz) * 0.55} ${su + 34} ${iz + 34} ${su + al * 0.62} ${iz + 14} ${su + al * 1.25}Z`); $("#visor").style.top = `${W > H ? su + 16 : su + al * 0.42}px`;
  }
  const foco = () => { const k = ABRE * (1 + 0.16 * sua(60, IMPULSO, nave.v)) / Math.max(W, H); return [W * k, H * k]; };
  const puntos = (b, n, lej, asp, cam, luz = SOL) => { const p = pp; gl.useProgram(p.p); gl.uniformMatrix3fv(p.u("cam"), false, cam); gl.uniform2fv(p.u("asp"), asp); gl.uniform1f(p.u("lejos"), lej); gl.uniform1f(p.u("alto"), lienzo.height / asp[1]); gl.uniform1i(p.u("gr"), 2); gl.uniform2f(p.u("rol"), Math.cos(nave.ladeo + nave.rol), Math.sin(nave.ladeo + nave.rol)); const q = [cam.slice(0, 3), cam.slice(3, 6), cam.slice(6)].map(x => V.por(x, luz)); gl.uniform3f(p.u("solv"), q[0], q[1], q[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); [["p", 3, 0], ["c", 4, 12], ["s", 2, 28]].forEach(([a, k, o]) => { const i = p.a(a); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 36, o); }); gl.drawArrays(gl.POINTS, 0, n); ["p", "c", "s"].forEach(a => gl.disableVertexAttribArray(p.a(a))); };
  const tapado = (w, D) => MUNDOS.some(o => { const q = V.men(o.p, nave.p), k = V.por(q, w) / D; if (k < 0 || k > D) return false; return V.por(q, q) - k * k < o.r * o.r; });
  // El cielo completo (estrellas, nebulosa, sol y mundos). En la Luna se pinta detrás del suelo y sin la propia Luna
  function firmamento(cam, asp, alt, es, sin = -1) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cubo); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cielo);
    if (es > 0) { if (pinta.e !== dpr * escala) { pinta.e = dpr * escala; const x = estrellas.slice(); for (let i = 7; i < x.length; i += 9) x[i] *= pinta.e; gl.bindBuffer(gl.ARRAY_BUFFER, bufe); gl.bufferData(gl.ARRAY_BUFFER, x, gl.STATIC_DRAW); } puntos(bufe, 2200, 1, asp, cam); }
    const p = pe; gl.useProgram(p.p); gl.uniform2fv(p.u("asp"), asp); gl.uniformMatrix3fv(p.u("cam"), false, cam); gl.uniform1i(p.u("rel"), 0); gl.uniform1i(p.u("neb"), 1); gl.uniform1i(p.u("gr"), 2); gl.uniform3fv(p.u("sol"), SOL); gl.uniform1f(p.u("alt"), alt); gl.uniform1f(p.u("t"), t); gl.uniform1f(p.u("nieve"), NIEVE); gl.uniform1f(p.u("esp"), es); gl.uniform1f(p.u("px"), 2.2 * asp[1] / lienzo.height);
    const P = [], K = []; MUNDOS.forEach((m, i) => { const o = V.men(nave.p, m.p), h = altura(i); P.push(...(i === sin ? [0, 0, 1] : o), m.r); K.push(i === sin ? 1e12 : h * (2 * m.r + h), m.clase, 0, 0); }); gl.uniform4fv(p.u("P[0]"), P); gl.uniform4fv(p.u("K[0]"), K); if (!pinta.fijo) { pinta.fijo = 1; gl.uniform3fv(p.u("A[0]"), MUNDOS.flatMap(m => V.u(m.eje || [0, 1, 0]))); [0, 1, 2, 3].forEach(j => gl.uniform3fv(p.u(`c${j}[0]`), MUNDOS.flatMap(m => rgb(m.c[j])))); }
    gl.bindBuffer(gl.ARRAY_BUFFER, tri); const q = p.a("q"); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(q);
  }
  function pinta() {
    if (suelo) { gl.viewport(0, 0, lienzo.width, lienzo.height); luna.pinta(t); instrumentosLuna(); return; }
    const asp = foco(), l = nave.ladeo, tm = quieto.matches ? 0 : nave.tiembla * 0.012, c = Math.cos(l), s = Math.sin(l); let d = V.mas([nave.d[0] * c, nave.d[1] * c, nave.d[2] * c], nave.a, s), a = V.mas([nave.a[0] * c, nave.a[1] * c, nave.a[2] * c], nave.d, -s), f = V.u(V.mas(V.mas(nave.f, d, tm * Math.sin(t * 47)), a, tm * Math.sin(t * 61 + 1))); d = V.u(V.x(a, f)); a = V.x(f, d);
    const cam = [...d, ...a, ...f], alt = altura(0), es = sua(1.5, 9, alt); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, grano); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cubo); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cielo);
    firmamento(cam, asp, alt, es);
    const l2 = []; if (alt < 1.5) for (let i = 0; i < 26; i++) { const z = 0.14 + 0.16 * (i >> 1), x = i % 2 ? 0.16 : -0.16, w = V.men([x, Math.sqrt(1e4 - x * x - z * z) + 0.004, z], nave.p); l2.push({ w, D: V.l(w), v: [...w, 1, 0.72, 0.4, (0.65 + 0.35 * Math.sin(t * 5 - (i >> 1) * 0.7)) * (1 - sua(0.4, 1.5, alt)), 0.045, 0] }); }
    if (alt > 30) { for (const r of rocas) { const w = V.men(r.p, nave.p), D = V.l(w); if (D > 420 || V.por(w, f) < 0) continue; const k = 1 - sua(300, 420, D); l2.push({ w, D, v: [...w, 0.72 * r.c, 0.6 * r.c, 0.62 * r.c, k, r.r * 1.35, r.f] }); } for (const m of motas) if (!m.ya) { const w = V.men(m.p, nave.p), D = V.l(w); if (D > 900 || V.por(w, f) < 0) continue; l2.push({ w, D, v: [...w, 1, 0.8, 0.42, (0.75 + 0.25 * Math.sin(t * 3 + m.p[0])) * (1 - sua(600, 900, D)), Math.max(3.4, D * 0.024), 0] }); } }
    const vis = l2.filter(x => alt < 1.5 || !tapado(x.w, x.D)).sort((x, y) => y.D - x.D); if (vis.length) { gl.bindBuffer(gl.ARRAY_BUFFER, bufp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vis.flatMap(x => x.v)), gl.DYNAMIC_DRAW); puntos(bufp, vis.length, 0, asp, cam); }
    // Polvillo que pasa junto a la cabina: es lo que da sensación de velocidad
    const fu = es * sua(1, 30, nave.v) * (0.35 + 0.5 * sua(30, IMPULSO, nave.v)); if (fu > 0.01) { const A = []; for (const x of polvillo) { const w = [0, 1, 2].map(i => ((x[i] - nave.p[i]) % 60 + 90) % 60 - 30); A.push(...w, 0, ...w, 1); } gl.useProgram(pr.p); gl.uniformMatrix3fv(pr.u("cam"), false, cam); gl.uniform2fv(pr.u("asp"), asp); gl.uniform1f(pr.u("f"), fu); const e = mar(0.05, 7, nave.v * 0.045); gl.uniform3f(pr.u("est"), -nave.f[0] * e, -nave.f[1] * e, -nave.f[2] * e); gl.bindBuffer(gl.ARRAY_BUFFER, bufr); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.DYNAMIC_DRAW); const i = pr.a("p"), j = pr.a("a"); gl.enableVertexAttribArray(i); gl.enableVertexAttribArray(j); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(j, 1, gl.FLOAT, false, 16, 12); gl.drawArrays(gl.LINES, 0, A.length / 4); gl.disableVertexAttribArray(i); gl.disableVertexAttribArray(j); }
    instrumentos(asp, d, a, f);
  }
  // Dentro de la escafandra: el casco acompaña la mirada con un poco de retraso
  function instrumentosLuna() {
    const E = luna.E, pie = suelo === "pie", i = instrumentosLuna, v = Math.round(pie ? luna.dist(luna.nave) : Math.max(0, E.h || 0)); if (instrumentos.v !== v) $("#vel").textContent = instrumentos.v = v; const q = quieto.matches ? 0 : 1;
    if (!pie) { const k = nave.tiembla * 3 * q; $("#cabina").style.transform = `translate(${(k * Math.sin(t * 53)).toFixed(1)}px,${(k * Math.sin(t * 67)).toFixed(1)}px) rotate(${(E.l * 20).toFixed(2)}deg)`; $("#golpe").style.opacity = 0; $("#rumbo").textContent = "🌙 Luna"; return; }
    const dg = Math.atan2(Math.sin(E.g - (i.g ?? E.g)), Math.cos(E.g - (i.g ?? E.g))), dc = E.c - (i.c ?? E.c); i.g = E.g; i.c = E.c; i.x = mar(-9, 9, (i.x || 0) * 0.88 - dg * 26); i.y = mar(-8, 8, (i.y || 0) * 0.88 + dc * 26); const sa = (E.ojo[1] - luna.yo.p[1] - 1.72) * 16 * q; $("#casco").style.transform = `translate(${(i.x * q).toFixed(1)}px,${(i.y * q + sa).toFixed(1)}px)`;
    const s = V.por(E.f, luna.S), D = $("#sol"); D.style.opacity = sua(0.45, 0.98, s).toFixed(2); if (s > 0.3) { const a = foco(), z = V.por(E.f, luna.S), x = V.por(E.d, luna.S) / z / a[0], y = V.por(E.a, luna.S) / z / a[1]; D.style.transform = `translate(${(-x * W * 0.32).toFixed(1)}px,${(y * H * 0.28).toFixed(1)}px)`; }
    $("#vaho").style.opacity = (0.16 + 0.5 * Math.max(0, Math.sin(t * (1.25 + 0.3 * Math.abs(luna.yo.v) / 3.7))) ** 3).toFixed(2);
    const a = accion(), b = $("#rumbo"), n = a === "subir" ? "🚀 Subir a la nave" : a ? `${a.ic} Recoger` : `🚀 Tu nave ${luna.flecha(luna.nave)}`; if (b.textContent !== n) b.textContent = n; b.classList.toggle("on", !!a);
    const l = luna.tesoros.filter(x => !x.ya).sort((x, y) => luna.dist(x.p) - luna.dist(y.p))[0], m = l ? `✨ Algo brilla a ${Math.round(luna.dist(l.p))} m ${luna.flecha(l.p)}` : "✨ Lo has encontrado todo", e = $("#visor b"); if (e.textContent !== m) e.textContent = m;
  }
  const km = x => x >= 1000 ? (x / 1000).toFixed(1).replace(".", ",") + " mil km" : Math.round(x) + " km", marcas = MUNDOS.map((m, i) => { const b = document.createElement("button"); b.className = "marca"; b.innerHTML = `<i></i>${m.n}<small></small>`; b.addEventListener("click", () => fijar(i)); $("#marcas").append(b); return b; });
  function instrumentos(asp, d, a, f) {
    const q = nave.tiembla * (quieto.matches ? 0 : 3); $("#cabina").style.transform = `translate(${(-nave.gx * 7 + q * Math.sin(t * 53)).toFixed(1)}px,${(nave.gy * 6 + q * Math.sin(t * 67)).toFixed(1)}px) rotate(${(nave.ladeo * 2.2).toFixed(2)}deg)`; $("#golpe").style.opacity = nave.tiembla > 0.4 ? (nave.tiembla - 0.4).toFixed(2) : 0;
    const v = Math.round(nave.v * 10); if (instrumentos.v !== v) $("#vel").textContent = instrumentos.v = v; if (nave.fase !== "vuelo") return;
    $("#mira").style.transform = `translate(${W / 2 + (mando.x || nave.gx) * 46}px,${H / 2 - (mando.y || nave.gy) * 46}px)`; const tab = H - $("#mandos").offsetHeight - 50;
    MUNDOS.forEach((m, i) => {
      const e = marcas[i], w = V.men(m.p, nave.p), z = V.por(w, f), L = V.l(w), D = L - m.r; let x = V.por(w, d), y = V.por(w, a); const on = i === destino && destino_fijo, dentro = z > 0 && Math.abs(x / z) < asp[0] * 0.97 && Math.abs(y / z) < asp[1]; if (D < m.r * 0.62 || !on && (!dentro || tapado(w, L - m.r * 1.01))) { e.style.display = "none"; return; }
      e.style.display = ""; e.classList.toggle("on", on); let X, Y; const g = Math.hypot(x, y) || 1; if (dentro) { X = W / 2 * (1 + x / z / asp[0]); Y = H / 2 * (1 - (y / z + m.r * 1.04 / z) / asp[1]) - 50; } else { X = W / 2 + x / g * W; Y = H / 2 - y / g * H; }
      const fuera = !dentro; e.classList.toggle("fuera", fuera); if (fuera) { const k = Math.min((W / 2 - 62) / Math.abs(X - W / 2 || 1e-6), (H / 2 - 150) / Math.abs(Y - H / 2 || 1e-6)); X = W / 2 + (X - W / 2) * k; Y = H / 2 + (Y - H / 2) * k - 20; const n = Math.round(Math.atan2(-y, x) / (Math.PI / 4)); e.firstChild.textContent = ["➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️", "⬆️", "↗️"][(n + 8) % 8]; }
      e.style.transform = `translate(${mar(54, W - 54, X).toFixed(1)}px,${mar(66, tab, Y).toFixed(1)}px) translateX(-50%)`; const k = km(D * 10), c = e.lastChild; if (c.textContent !== k) c.textContent = k;
    });
  }

  // ---------- Mandos y cartas ----------
  let destino_fijo = false;
  const rotular = () => { const b = $("#rumbo"); b.classList.toggle("on", auto); b.textContent = !destino_fijo ? "🧭 Fijar rumbo" : auto ? `🧭 Piloto: ${MUNDOS[destino].n}` : `🧭 Ir a ${MUNDOS[destino].n}`; };
  function fijar(i) { const mismo = destino_fijo && destino === i; destino = i; destino_fijo = true; auto = mismo ? !auto : true; rotular(); if (auto) avisar(`🧭 Rumbo a ${MUNDOS[i].n}. Toca la pantalla para volver a pilotar tú.`, 3); }
  const carta = (h, ...b) => { const c = $("#carta"); pausa = true; c.hidden = false; c.innerHTML = `<div>${h}${b.map(([x], i) => `<button class="${i ? "otro" : "ir"}" data-i="${i}">${x}</button>`).join("")}</div>`; c.onclick = e => { const k = e.target.closest("button"); if (k) { c.hidden = true; pausa = false; b[+k.dataset.i][1](); } }; };
  const tiempo = s => `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s`, fluido = () => ritmo.N ? Math.round(ritmo.N / ritmo.S) : 0;
  const casa = () => { location.href = "index.html"; };
  function destinos() { carta(`<h1>🧭 ¿Adónde vamos?</h1><p>El piloto automático te lleva. Puedes recuperar los mandos cuando quieras.</p><div>${MUNDOS.map((m, i) => `<button class="otro" style="background:var(--pan2);border-radius:10px;color:var(--ink);margin-top:8px" data-i="${i + 1}">${m.ic} ${m.n} · ${km(Math.max(0, altura(i)) * 10)}${visto.has(i) ? " ✓" : ""}</button>`).join("")}</div>`, ["Seguir pilotando", () => {}]); const c = $("#carta"); c.onclick = e => { const k = e.target.closest("button"); if (!k) return; c.hidden = true; pausa = false; if (+k.dataset.i) { auto = false; destino_fijo = false; fijar(k.dataset.i - 1); } }; }
  function fin() { const v = visto.size; lejos = 0; auto = false; rotular(); carta(`<h1>🏠 De vuelta en casa</h1><ul><li>Tiempo de vuelo: <b>${tiempo(total)}</b></li><li>Mundos visitados: <b>${v} de ${MUNDOS.length - 1}</b></li><li>Polvo estelar: <b>${cogidas}</b> ✨</li>${mochila.length ? `<li>Recuerdos: <b>${mochila.map(x => x.ic + " " + x.nom).join(", ")}</b></li>` : ""}${fotos ? `<li>Fotos: <b>${fotos}</b> 📷</li>` : ""}<li>Fluidez: <b>${fluido()} imágenes por segundo</b></li></ul>`, ["Volver a la base", () => { document.body.classList.add("quieto"); Object.assign(nave, { p: [0, 100 + BASE, 0], d: [1, 0, 0], a: [0, 1, 0], f: [0, 0, 1], v: 0, fase: "espera", s: 0, gx: 0, gy: 0, ladeo: 0 }); auto = destino_fijo = false; visto.clear(); mochila.length = fotos = 0; if (luna) luna.olvida(); total = camino = cogidas = 0; motas.forEach(m => { m.ya = 0; }); $("#polvo").hidden = true; rotular(); inicio(); }], ["Seguir volando", () => {}]); }
  function inicio() { carta(`<h1>👨‍🚀 Vuelo de prueba</h1><p>Tu caza espera en la pista. Allá arriba están la Luna y tus tres vecinos: <b>Jade</b>, <b>Violeta</b> y <b>Ámbar</b>.</p><ul><li><b>Arrastra el dedo</b> para girar.</li><li>Mantén <b>🔥 Impulso</b> para correr y <b>✋ Frenar</b> para pararte a mirar.</li><li><b>🧭 Fijar rumbo</b>, o tocar un planeta, te lleva solo.</li><li>Las <b>luces doradas</b> se recogen al pasar cerca.</li></ul><p>Al llegar a la Luna, podrás <b>aterrizar y caminar</b>. No hay prisa ni enemigos. Y no toca tu partida.</p>`, ["🚀 Despegar", () => { nave.fase = "despegue"; nave.s = 0; avisar("Despegando…", 3); }], ["🌙 Ir directamente a la Luna", () => { total = 0; aterrizar(); }], ["Ahora no", casa]); pausa = false; }
  // Un toque corto en un planeta o su nombre fija el rumbo; si el dedo se mueve, pilota. Los nombres no reciben el dedo: taparían el giro
  const tactil = $("#lienzo"); let ox = 0, oy = 0, desde = 0, movido = false;
  const tocado = (x, y) => { const asp = foco(); let mejor = -1, c = 1e9; MUNDOS.forEach((m, i) => { const w = V.men(m.p, nave.p), z = V.por(w, nave.f); if (z <= 0 || tapado(w, V.l(w) - m.r * 1.01)) return; const X = W / 2 * (1 + V.por(w, nave.d) / z / asp[0]), Y = H / 2 * (1 - V.por(w, nave.a) / z / asp[1]), R = m.r / z * H / 2 / asp[1], d = Math.min(Math.hypot(x - X, y - Y) - R, Math.hypot((x - X) * 0.7, y - (Y - R - 32)) - 12); if (d < 26 && d < c) { c = d; mejor = i; } }); return mejor; };
  tactil.addEventListener("pointerdown", e => { if (mando.dedo !== null || nave.fase !== "vuelo") return; mando.dedo = e.pointerId; ox = e.clientX; oy = e.clientY; desde = e.timeStamp; movido = false; tactil.setPointerCapture(e.pointerId); });
  tactil.addEventListener("pointermove", e => { if (e.pointerId !== mando.dedo || !movido && Math.hypot(e.clientX - ox, e.clientY - oy) < 8) return; if (suelo) { if (!movido) { ox = e.clientX; oy = e.clientY; movido = true; } const k = 3.1 * foco()[1] / H; luna.mirar((e.clientX - ox) * k, (oy - e.clientY) * k); ox = e.clientX; oy = e.clientY; return; } movido = true; const r = Math.min(W, H) * 0.24; mando.x = mar(-1, 1, (e.clientX - ox) / r); mando.y = mar(-1, 1, (oy - e.clientY) / r); });
  tactil.addEventListener("pointerup", e => { if (e.pointerId !== mando.dedo || movido || suelo || e.timeStamp - desde > 400) return; const i = tocado(ox, oy); if (i >= 0) fijar(i); else if (auto) { auto = false; rotular(); } });
  const suelta = e => { if (e.pointerId === mando.dedo) { mando.dedo = null; mando.x = mando.y = 0; } }; ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => tactil.addEventListener(n, suelta));
  [["#impulso", "imp"], ["#freno", "fre"]].forEach(([q, k]) => { const b = $(q), pon = x => { mando[k] = x; b.classList.toggle("on", x); }; b.addEventListener("pointerdown", e => { b.setPointerCapture(e.pointerId); pon(true); }); ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach(n => b.addEventListener(n, () => pon(false))); });
  $("#foto").addEventListener("click", () => { if (suelo === "pie" && !pausa) foto(); }); $("#aterriza").addEventListener("click", aterrizar);
  $("#rumbo").addEventListener("click", () => { if (suelo) { if (suelo === "pie" && !pausa) actua(); return; } if (nave.fase !== "vuelo") return; if (auto) { auto = false; rotular(); } else destinos(); });
  $("#salir").addEventListener("click", () => { if (nave.fase === "espera") return casa(); carta(`<h1>¿Dejamos el vuelo?</h1><p>Llevas ${tiempo(total)}, ${visto.size} de ${MUNDOS.length - 1} mundos y ${cogidas} ✨.</p><p><small>Fluidez: ${fluido()} imágenes por segundo.</small></p>`, ["Seguir volando", () => {}], ["Salir al juego", casa]); });
  addEventListener("keydown", e => { mando.tecla[e.key] = true; if (e.key === " " && !pausa && document.activeElement === document.body) e.preventDefault(); }); addEventListener("keyup", e => { delete mando.tecla[e.key]; });
  ["contextmenu", "gesturestart", "dblclick"].forEach(n => document.addEventListener(n, e => e.preventDefault())); document.addEventListener("touchmove", e => { if (!e.target.closest("#carta")) e.preventDefault(); }, { passive: false });
  addEventListener("resize", medir); const calma = () => { mando.tecla = {}; mando.x = mando.y = 0; mando.dedo = null; }; addEventListener("blur", calma);

  let antes = 0;
  function bucle(ms) {
    requestAnimationFrame(bucle); const dt = (ms - antes) / 1000; antes = ms; if (document.hidden || dt > 0.5 || dt <= 0) return;
    if (!pausa) paso(Math.min(dt, 0.05)); pinta();
    // Si el móvil no llega, se dibuja con menos puntos; si va sobrado, con más
    ritmo.n++; ritmo.s += dt; if (nave.fase === "vuelo" && !pausa) { ritmo.N++; ritmo.S += dt; } if (ritmo.s > 1.2) { const m = ritmo.s / ritmo.n, e = m > 1 / 45 ? Math.max(0.4, escala * 0.84) : m < 1 / 57 && escala < 1 && !ritmo.baja ? Math.min(1, escala * 1.08) : escala; if (e < escala) ritmo.baja = 12; else if (ritmo.baja) ritmo.baja--; if (Math.abs(e - escala) > 0.01) { escala = e; medir(); } ritmo.n = ritmo.s = 0; }
  }
  try {
    if (!gl) throw new Error("sin WebGL"); tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); [bufe, bufp, bufr] = [0, 0, 0].map(() => gl.createBuffer());
    cubo = hornear(0, 512); cielo = hornear(1, 512); grano = granular(); pe = prog(TODO, ESCENA); pp = prog(PUNTO_V, PUNTO_F); pr = prog(RAYA_V, RAYA_F); gl.disableVertexAttribArray(0); medir(); rotular(); inicio(); requestAnimationFrame(bucle);
    lienzo.addEventListener("webglcontextlost", () => location.reload());
  } catch (e) { console.error(e); carta(`<h1>No se puede volar aquí</h1><p>Este dispositivo no ha podido preparar los gráficos.</p><p><small>${String(e.message).slice(0, 160)}</small></p>`, ["Volver al juego", casa]); }
  window.Vuelo = { nave, MUNDOS, paso, pinta, fijar, mando, rocas, motas, ver: () => ({ auto, destino, visto: [...visto], cogidas, escala, fps: fluido(), total, h: altura(0) }), parar: x => { pausa = x; }, velo, luna: () => luna, suelo: () => suelo, mochila, aterrizar };
}
