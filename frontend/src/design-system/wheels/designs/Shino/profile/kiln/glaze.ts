import { glazeSpan } from '@/design-system/wheels/designs/Shino/profile/glaze';
import { ShaderMaterial, Vector2, Vector4, type Texture } from 'three';
// Opaque stoneware with a crazed glaze and iron freckles at the taste points.
export function glaze(map: Texture, print?: Texture, pairCapacity = 0) {
  return new ShaderMaterial({
    uniforms: {
      ironSpans: { value: Array.from({ length: Math.max(1, pairCapacity) }, () => new Vector4()) },
      ironCount: { value: 0 },
      aromaBearing: { value: new Vector2() },
      focusHeight: { value: -1 },
      dim: { value: false },
      kiln: { value: map },
      hasGlaze: { value: !!map.image },
      span: { value: glazeSpan },
      printMap: { value: print ?? map },
      dish: { value: Boolean(print) },
      cupShadow: { value: true },
    },
    vertexShader: `
      attribute float toRidge;
      attribute vec4 toTaste;
      varying float gap;
      varying vec4 taste;
      varying vec3 clay, facing, axis;
      varying vec2 section;
      void main(){
        clay = position;
        axis = normal;
        gap = toRidge;
        taste = toTaste;
        facing = normalMatrix * normal;
        section = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform vec4 ironSpans[${Math.max(1, pairCapacity)}];
      uniform int ironCount;
      uniform vec2 aromaBearing;
      uniform sampler2D kiln, printMap;
      uniform bool dish, dim, hasGlaze, cupShadow;
      uniform float focusHeight, span;
      varying float gap;
      varying vec4 taste;
      varying vec3 clay, facing, axis;
      varying vec2 section;
      // Project in object space. Blend at bends in the wall and over the rolled lip.
      vec3 enamel(){
        if(!hasGlaze) return vec3(.76,.58,.41);
        vec3 weight = pow(abs(axis), vec3(8.));
        weight /= max(.0001, weight.x + weight.y + weight.z);
        vec3 p = clay / span;
        return texture(kiln, p.zy + .5).rgb * weight.x
             + texture(kiln, vec2(p.x, -p.z) + .5).rgb * weight.y
             + texture(kiln, p.xy + .5).rgb * weight.z;
      }
      float spot(vec3 r, vec3 axis, float focus) {
        return pow(max(0.,dot(r,normalize(axis))),focus);
      }
      // Distance across the selected bearing, clipped to each measured height interval.
      vec4 exteriorStain(){
        vec4 stain = taste;
        for(int i=0; i<ironCount; i++){
          vec4 run = ironSpans[i];
          if(clay.y < run.z || clay.y > run.w || dot(clay.xz,run.xy) <= 0.) continue;
          float across = dot(clay.xz,vec2(-run.y,run.x));
          float distanceToSeam = abs(across - sin(clay.y*.14)*.55)*2.8;
          if(distanceToSeam < stain.w) stain = vec4(distanceToSeam,0.,0.,distanceToSeam);
        }
        return stain;
      }
      void main(){
        float radial = length(clay.xz);
        float t = dish ? .52 : section.y;
        vec3 base = enamel();
        float grit = clamp((base.g-.58)*3.,-.65,.55);
        float bare = 0.;
        if(dish){
          bare = 1.-smoothstep(-40.,-36.,clay.y);
          base = mix(base,vec3(.245,.092,.04)*(1.+.45*grit),bare);
        }else{
          float crest = 1.-smoothstep(.65,1.95,gap+grit*.85);
          base = mix(base,vec3(.35,.135,.052),crest*.62);
        }
        float dent = 0.;
        vec4 stain = !dish && section.x>=0. ? exteriorStain() : taste;
        if(!dish && section.x>=0. && stain.w<17.){
          // Use object-space noise so the firing detail stays in the glaze at every angle.
          vec3 center = clay - stain.xyz;
          float seed = sin(dot(center,vec3(.28,.92,.72)));
          vec3 d = stain.xyz;
          float vein = sin(dot(clay,vec3(.77,.49,.35))) * cos(dot(clay,vec3(.32,.68,-.54)));
          float mottling = .52*vein + .88*grit;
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
          base=mix(base,pigment.rgb*(1.+.2*grit),pigment.a*wash);
          if(cupShadow) base*=.26+.74*smoothstep(112.,194.,radial);
        }
        // Slopes in the glaze break up both the softbox and the grazing reflection.
        float relief = dent + .12*grit;
        vec2 slope = vec2(dFdx(relief),dFdy(relief));
        float pixel = max(.22,length(fwidth(clay))*.56);
        vec3 n = normalize(facing + vec3(vec2(-slope.x,slope.y)*.71/pixel,0.));
        vec3 r = reflect(vec3(0.,0.,-1.),n);
        float key = max(0.,dot(n,normalize(vec3(-.84,.85,.66))));
        float bounce = max(0.,dot(n,normalize(vec3(.76,.19,-.53))));
        float light = .65 + .08*n.y + .46*key + .24*bounce;
        light *= .64+.36*smoothstep(0.,.13,t);
        if(!dish) light *= 1.-.20*(1.-smoothstep(85.,145.,radial));
        if(dish) light*=.66+.34*smoothstep(-32.,6.,clay.y);
        if(!dish) light*=.9+.1*smoothstep(0.,6.,gap);
        vec3 color = base * light;
        float fresnel = .026+.29*pow(1.-clamp(n.z,0.,1.),4.);
        float window = smoothstep(.6,.9,-r.x)*smoothstep(-.28,.02,r.y)*(1.-smoothstep(.52,.83,r.y));
        float gloss = 3.7*window + 10.2*spot(r,vec3(-.77,.57,.45),58.)
          + 1.4*spot(r,vec3(-.35,.86,-.4),9.) + 5.7*spot(r,vec3(.77,.48,-.55),31.);
        float strip = smoothstep(.87,.99,dot(normalize(r.xz), normalize(vec2(-.45,.88)))) * smoothstep(-.4,.15,r.y) * (1.-smoothstep(.38,.57,r.y));
        gloss += 2.8*strip;
        color += (1.-.94*bare)*(vec3(.96,.986,1.)*gloss+.10)*fresnel;
        if(!dish && dim) {
          float mute=focusHeight<0.?1.:smoothstep(4.,38.,abs(clay.y-focusHeight));
          // During aroma inspection, soften neighboring freckles while leaving the fired seam intact.
          if(dot(aromaBearing,aromaBearing)>.5){
            vec2 center = (clay - taste.xyz).xz;
            float offset = abs(dot(center,vec2(-aromaBearing.y,aromaBearing.x)));
            bool selected = offset < .5 && dot(center,aromaBearing)>0.;
            mute = selected || stain.w < taste.w ? 0. : 1.-smoothstep(5.,12.,taste.w);
          }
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
