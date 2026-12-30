import { ShaderMaterial, type Texture } from 'three';
// Opaque stoneware with a crazed glaze and iron freckles at the taste points.
export function glaze(map: Texture, print?: Texture) {
  return new ShaderMaterial({
    uniforms: {
      focusHeight: { value: -1 },
      dim: { value: false },
      kiln: { value: map },
      printMap: { value: print ?? map },
      dish: { value: Boolean(print) },
    },
    vertexShader: `
      attribute float toRidge;
      attribute vec4 toTaste;
      varying float gap;
      varying vec4 taste;
      varying vec3 clay, facing;
      varying vec2 section;
      void main(){
        clay = position;
        gap = toRidge;
        taste = toTaste;
        facing = normalMatrix * normal;
        section = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D kiln, printMap;
      uniform bool dish,dim;uniform float focusHeight;
      varying float gap;
      varying vec4 taste;
      varying vec3 clay, facing;
      varying vec2 section;
      float grain(vec2 at, float period) {
        vec2 p = at/period;
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 uv = i + f*f*(3.-2.*f);
        float tile = 2048./period;
        // Interpolate across the last noise cell at the back of the cylinder.
        float a = textureLod(kiln,(uv+.5)/2048.,0.).g;
        float b = textureLod(kiln,vec2(.5,uv.y+.5)/2048.,0.).g;
        return mix(a,b,max(0.,uv.x-tile+1.))-.5;
      }
      float spot(vec3 r, vec3 axis, float focus) {
        return pow(max(0.,dot(r,normalize(axis))),focus);
      }
      void main(){
        float radial = length(clay.xz);
        float t = dish ? .52 : section.y;
        vec2 cylinder = vec2(atan(clay.x,-clay.z)/6.2831853+.5,clay.y/892.+.1);
        vec2 cap = clay.xz/892.+.28;
        if(dish) cylinder = vec2(2.*cylinder.x,clay.y/892.+.4);
        float lid = dish ? 1.-smoothstep(311.,329.,radial) : smoothstep(.34,.86,section.x);
        vec2 st = fract(cylinder) * 2048.;
        vec2 under = fract(cap) * 2048.;
        float cloud = mix(grain(st,128.)+.58*grain(st,64.)+.33*grain(st,32.)+.24*grain(st,16.)+.13*grain(st,8.),
                          grain(under,128.)+.5*grain(under,64.)+.37*grain(under,32.),lid);
        vec2 warp = vec2(grain(st,32.),grain(st,16.))*.0014;
        vec2 q = cylinder + warp;
        // Stabilize texture derivatives at the branch cut of atan.
        vec2 dx = dFdx(q), dy = dFdy(q);
        dx.x -= round(dx.x);
        dy.x -= round(dy.x);
        vec3 clayMap = mix(textureGrad(kiln,q,dx,dy).rgb,texture(kiln,cap).rgb,lid);
        float grit = mix(grain(st,4.),grain(under,4.),lid);
        float pore = clayMap.b;
        float craze = clayMap.r;
        float heat = cloud + .12*grit + .065*(clayMap.g-.5);
        float bare = 0.;
        float edge;
        float crest = 0.;
        if(dish){
          bare = 1.-smoothstep(-40.,-36.,clay.y);
          edge = .8*smoothstep(310.,332.,radial) + .55*(1.-smoothstep(-36.,-20.,clay.y));
        }else{
          crest = 1.-smoothstep(.7,2.1,gap+2.*cloud+grit*1.35);
          edge = .85*exp(-gap/6.)+.23*smoothstep(.9,1.,t);
        }
        float oxide = smoothstep(.19,.62,heat + edge*.44);
        vec3 milk = vec3(.91,.825,.695);
        vec3 base = mix(milk,vec3(.77,.37,.155),oxide*.85);
        base = mix(base,vec3(.34,.093,.028),smoothstep(.48,.84,heat+.31*edge));
        base *= 1.+.14*cloud+.067*grit+.08*(clayMap.g-.5);
        base = mix(base,vec3(.245,.092,.04)*(1.+.48*grit+.7*cloud+.46*(clayMap.g-.5)),bare);
        float stain = clamp(craze*(1.05+.43*cloud),0.,.94);
        base *= mix(vec3(1.),vec3(.215,.104,.052),stain*(1.-bare));
        base *= mix(vec3(1.),vec3(.39,.192,.094), smoothstep(.028,.71,pore));
        base *= 1.-smoothstep(.38,.85,pore)*.47;
        base=mix(base,vec3(.48,.195,.065),crest*.65);
        float dent = 0.;
        if(!dish && section.x>=0. && taste.w<17.){
          // Use object-space noise so the firing detail stays in the glaze at every angle.
          vec3 center = clay - taste.xyz;
          float seed = sin(dot(center,vec3(.28,.92,.72)));
          vec3 d = taste.xyz;
          float vein = sin(dot(clay,vec3(.77,.49,.35))) * cos(dot(clay,vec3(.32,.68,-.54)));
          float mottling = .52*vein + .65*grit + .37*(clayMap.g-.5);
          float dist = length(d*vec3(1.+.08*seed,1.05-.13*seed,1.));
          float r = dist + mottling + .4*seed;
          float halo = 1.-smoothstep(3.,12.,r);
          float fleck = 1.-smoothstep(3.8,5.8,r+1.6*mottling);
          base = mix(base,vec3(.64,.148,.027),.76*halo);
          base = mix(base,vec3(.055,.014,.006)*(1.+mottling),fleck);
          bare = .7*fleck;
          dent = -.21*fleck;
        }
        if(dish && clay.y>=-.01 && radial<312.){
          vec4 pigment=texture(printMap,vec2(clay.x,-clay.z)/620.+.5);
          float wash = smoothstep(161.,170.,radial)*(1.-smoothstep(307.,311.,radial));
          base=mix(base,pigment.rgb*(1.-.23*craze),pigment.a*wash);
          base*=.26+.74*smoothstep(112.,194.,radial);
        }
        // Slopes in the glaze break up both the softbox and the grazing reflection.
        float relief = dent-.56*pore-.088*craze;
        vec2 slope = vec2(dFdx(relief),dFdy(relief));
        base *= 1. + clamp(slope.x + slope.y,-.32,.42);
        vec2 bumps = vec2(grit,grain(st.yx,4.))*.14 + vec2(grain(st,8.),grain(st.yx,8.))*.09;
        bumps += (textureGrad(kiln,q.yx,dx.yx,dy.yx).gb-vec2(.5,.015))*.082;
        float pixel = max(.22,length(fwidth(clay))*.56);
        vec3 n = normalize(facing + vec3(vec2(-slope.x,slope.y)*.71/pixel+bumps,0.));
        vec3 r = reflect(vec3(0.,0.,-1.),n);
        float key = max(0.,dot(n,normalize(vec3(-.84,.85,.66))));
        float bounce = max(0.,dot(n,normalize(vec3(.76,.19,-.53))));
        vec3 light = vec3(.265,.247,.233) + n.y*.12 + vec3(.66,.68,.69)*key + vec3(.51,.46,.39)*bounce;
        light *= .52+.48*smoothstep(0.,.13,t);
        if(!dish) light *= 1.-.24*(1.-smoothstep(85.,145.,length(clay.xz)))*(1.-lid);
        if(dish) light*=.64+.36*smoothstep(-32.,6.,clay.y);
        if(!dish) light*=.9+.1*smoothstep(0.,6.,gap);
        vec3 color = base * light;
        float fresnel = .045+.69*pow(1.-clamp(n.z,0.,1.),4.);
        float window = smoothstep(.6,.9,-r.x)*smoothstep(-.28,.02,r.y)*(1.-smoothstep(.52,.83,r.y));
        float gloss = 3.7*window + 10.2*spot(r,vec3(-.77,.57,.45),58.)
          + 1.4*spot(r,vec3(-.35,.86,-.4),9.) + 5.7*spot(r,vec3(.77,.48,-.55),31.);
        float strip = smoothstep(.87,.99,dot(normalize(r.xz), normalize(vec2(-.45,.88)))) * smoothstep(-.4,.15,r.y) * (1.-smoothstep(.38,.57,r.y));
        gloss += 2.8*strip;
        color += (1.-.94*bare)*(vec3(.96,.986,1.)*gloss+.24)*fresnel;
        if(!dish && dim) {
          float mute=focusHeight<0.?1.:smoothstep(4.,38.,abs(clay.y-focusHeight));
          color=mix(color,vec3(.62,.54,.43),mute*.35);
        }
        // Negative section.x carries depth inside the turned lip.
        if(!dish && section.x<0.) color *= mix(.028,1.,exp(1.7*section.x));
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }
    `,
  });
}
