// Geometry is in the coordinate system of the portrait atlas. Y points down,
// Z points towards the camera. Each row describes a horizontal cross-section.
window.createScene = function createScene(){
  'use strict'
  const get = id=>document.getElementById(id)
  const model=get('model'), portrait=get('portrait')
  const sky=get('sky'), dust=get('particles')
  const ctx=sky.getContext('2d'), fx=dust.getContext('2d')
  const {sin,cos,sqrt,abs,min,max,PI}=Math
  const mix=(a,b,t)=>a+(b-a)*t
  function smooth(a,b,t){const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  let seed=193
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const W=1086,H=1448
  let w,h,view,ratio,render,source,light,dirty=true,last=0
  let lookX=0,lookY=0,frown=0,pointer=null,touchEnd=0
  // [height, left, right, sagittal radius, depth of spine]
  const skull=[
    [0,453,513,16,30],[23,394,621,104,40],[56,353,678,165,42],
    [115,311,711,192,46],[190,314,738,192,49],[260,362,710,158,51],
    [283,371,711,145,43],[319,365,715,146,46],[373,380,699,149,49],
    [404,390,680,147,48],[445,417,664,134,55],[470,437,639,114,67],
    [490,461,617,91,80],[506,491,588,61,94],[516,524,558,25,104],[519,539,541,2,100]]
  const neck=[[378,448,637,94,0],[459,436,653,110,0],[533,442,659,110,0],[562,442,663,110,0],[635,421,690,127,0],[673,412,700,110,0]]
  const coat=[[488,450,647,85,-9],[511,424,677,102,-6],[557,374,731,125,-2],
    [584,320,789,138,0],[626,211,896,163,0],[664,134,977,181,0],[729,143,953,197,0],
    [845,202,909,195,0],[939,231,870,192,0],[1075,247,858,181,0],[1213,239,842,172,0],
    [1310,208,869,176,0],[1379,185,902,177,0],[1448,182,905,180,0]]
  const leftArm=[[650,167,188,12,-5],[670,129,213,55,-5],[767,98,231,84,-1],
    [858,73,249,97,5],[954,66,252,101,11],[1067,43,254,112,8],[1170,17,237,113,3],
    [1257,11,213,101,3],[1350,13,201,98,2],[1448,34,200,95,2]]
  const rightArm=[[650,909,937,12,-5],[669,890,984,55,-5],[767,877,1008,82,-1],
    [858,862,1033,95,5],[944,839,1040,103,11],[1070,843,1054,113,8],[1199,874,1075,110,4],
    [1268,883,1086,103,3],[1350,897,1078,97,2],[1448,887,1062,94,2]]
  const parts=[skull,neck,coat,leftArm,rightArm]
  function section(profile,y){
    let k=1
    while(k<profile.length-1 && y>profile[k][0])k++
    const a=profile[k-1],b=profile[k]
    const row=a.map((v,i)=>mix(v,b[i],(y-a[0])/(b[0]-a[0])))
    // Anchor fabric seams to the opaque silhouette, including folds at the elbows.
    if(source && y<H && (profile===leftArm||profile===rightArm||profile===coat&&y<670)){
      const base=Math.floor(y)*W
      for(const side of [1,2]){
        if(profile===leftArm&&side===2 || profile===rightArm&&side===1)continue
        const inc=side===1?1:-1
        let x=Math.round(row[side])-inc*(profile===coat?55:20)
        const limit=x+inc*(profile===coat?115:55)
        for(;x!==limit;x+=inc){
          if(x<0||x>=W-3||source[4*(base+x)+3]<222||source[4*(base+x+inc*2)+3]<222||source[4*(base+x+inc*8)+3]<200)continue
          row[side]=x+inc*2
          break
        }
      }
    }
    return row
  }
  // The nose, brow ridge, eye sockets, cheekbones and chin have their own relief.
  function relief(x,y){
    const d=abs(x-538)
    const bump=(a,b,rx,ry)=>Math.exp(-(((d-a)/rx)**2+((y-b)/ry)**2))
    return 39*bump(0,370,32,24)+24*bump(0,336,21,57)
      +11*bump(65,268,52,14)-14*bump(65,302,44,22)
      +12*bump(87,348,44,26)+15*bump(0,426,63,22)+28*bump(0,488,49,28)
      -30*bump(147,335,17,57)
  }
  function geometry(){
    const vertices=[],indices=[]
    for(const [id,profile] of parts.entries()){
      const start=vertices.length/6
      const rows=id===0?172:84, sides=id===0?216:132
      for(let j=0;j<=rows;j++){
        const y=mix(profile[0][0],profile.at(-1)[0],j/rows)
        const [,l,r,depth,center]=section(profile,y)
        for(let k=0;k<=sides;k++){
          const theta=2*PI*k/sides-PI/2,front=cos(theta)
          const x=mix(l,r,(1+sin(theta))/2)
          let z=center+depth*front
          if(id===0 && front>0)z+=relief(x,y)*front
          if(id===2 && front>0)z+=front*18*Math.exp(-(((abs(x-548)-164)/72)**2))
          // Continue the fabric around the sides, with a separate UV seam at the back.
          const u=front<0 ? (x<(l+r)*.5?l+2:r-2) : x
          vertices.push(x,y,z,u,y,id)
          if(j<rows&&k<sides){
            const a=start+j*(sides+1)+k, b=a+sides+1
            indices.push(a,b,a+1,a+1,b,b+1)
          }
        }
      }
    }
    return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
  }

  const vertex=`
    precision highp float;
    attribute vec3 xyz;
    attribute vec3 uvPart;
    varying vec2 uv;
    varying float shade;
    uniform vec4 action;
    void main(){
      uv=uvPart.xy;
      float part=uvPart.z;
      float turn=action.x, wind=action.y, mood=action.z, breath=action.w;
      vec3 p=xyz;
      p.x-=543.;
      if(part<0.5){
        float hair=(1.-smoothstep(125.,217.,p.y));
        float curl=sin(uv.x*.037+uv.y*.01+wind*.52);
        p.x+=hair*(wind*6.+wind*curl*3.3);
        p.y+=hair*(curl*wind*3.4+abs(wind)*1.6);
        p.z+=hair*curl*wind*8.;
        float d=abs(p.x);
        float brow=exp(-pow(abs((p.y-(272.-.105*p.x))/20.),2.))*(1.-smoothstep(87.,122.,d));
        p.y+=brow*mood*(15.-.21*d);
        p.x-=brow*mood*sign(p.x)*3.;
        float lid=exp(-pow(abs((p.y-294.+.08*p.x)/10.),2.))*(1.-smoothstep(78.,102.,d));
        p.y+=lid*mood*4.;
      }
      float body=smoothstep(498.,677.,p.y);
      float theta=mix(.128,.47,body)*turn;
      // The cranium, neck and shoulders rotate about a shared vertical skeleton.
      mat2 yaw=mat2(cos(theta),-sin(theta),sin(theta),cos(theta));
      p.xz=yaw*p.xz;
      p.x-=turn*mix(7.,26.,body);
      p.y+=turn*smoothstep(505.,751.,p.y)*.033*p.x;
      p.y+=breath*(1.-smoothstep(550.,1110.,p.y));
      shade=1.+turn*(.12*p.x/543.+.09*p.z/210.-.05);
      gl_Position=vec4(p.x/(543.*1.16),(724.-p.y)/(724.*1.02),-p.z/620.,1.);
    }`
  const fragment=`
    precision highp float;
    varying vec2 uv;
    varying float shade;
    uniform sampler2D portrait;
    uniform vec2 gaze;
    uniform float theme;
    vec4 readAt(vec2 xy){return texture2D(portrait,xy/vec2(1086.,1448.));}
    vec3 wardrobe(vec3 c){
      float value=dot(c,vec3(.25,.61,.14));
      float center=abs(uv.x-551.);
      // Keep the neck out of the jacket and T-shirt materials.
      float skin=smoothstep(.07,.16,c.r-c.b)*(1.-smoothstep(625.,645.,uv.y))*(1.-smoothstep(107.,122.,center));
      skin=max(skin,(1.-smoothstep(93.,109.,center))*(1.-smoothstep(575.,587.,uv.y)));
      float clothes=smoothstep(492.,510.,uv.y)*(1.-skin);
      float tee=(1.-smoothstep(.22,.43,value))*(1.-smoothstep(148.,207.,center))
        *smoothstep(563.,597.,uv.y)*(1.-smoothstep(1374.,1395.,uv.y));
      float v=.015+.148*pow(value,3.)+.055*pow(value,14.);
      vec3 dark=vec3(.9,.93,1.09)*v+(c-value)*.51;
      vec3 white=vec3(.63+value*2.65,.64+value*2.65,.67+value*2.65);
      return mix(c,mix(dark,white,tee),clothes);
    }
    void main(){
      vec4 s=readAt(uv);
      if(s.a<.23) discard;
      vec2 eye=uv.x<538.?vec2(473.5,303.):vec2(599.,293.);
      vec2 d=uv-eye;
      // Only the iris and pupil are sampled at the gaze offset. The lids stay fixed.
      if(abs(d.x)<29. && abs(d.y)<15.){
        float lid=1.-smoothstep(8.,11.,abs(d.y+d.x*.045-1.)+.008*d.x*d.x);
        float iris=1.-smoothstep(15.,24.,abs(d.x));
        vec2 q=d-gaze;
        vec3 moved=readAt(eye+q).rgb;
        s.rgb=mix(s.rgb,moved,lid*iris);
      }
      if(theme>.0)s.rgb=mix(s.rgb,wardrobe(s.rgb),theme);
      gl_FragColor=vec4(s.rgb*shade,s.a);
    }`
  function renderer(){
    const gl=model.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'})
    if(!gl||!gl.getExtension('OES_element_index_uint')) return null
    const program=gl.createProgram()
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const {vertices,indices}=geometry()
    function upload(target,data){
      gl.bindBuffer(target,gl.createBuffer())
      gl.bufferData(target,data,gl.STATIC_DRAW)
    }
    upload(gl.ARRAY_BUFFER,vertices)
    upload(gl.ELEMENT_ARRAY_BUFFER,indices)
    for(const [offset,name] of ['xyz','uvPart'].entries()){
      const loc=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset*12)
    }
    const uniform=name=>gl.getUniformLocation(program,name)
    const action=uniform('action'),gaze=uniform('gaze'),theme=uniform('theme')
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,portrait)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    return function draw(turn,wind,mood,breath,x,y,day){
      const width=min(1370,Math.ceil(view.size*1.16*ratio))
      if(width!==model.width){
        model.width=width;model.height=Math.ceil(width/1.16*4/3*1.02)
        gl.viewport(0,0,model.width,model.height)
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(action,turn,wind,mood,breath)
      gl.uniform2f(gaze,x,y)
      gl.uniform1f(theme,day)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
    }
  }

  // Preserve the portrait, gaze and wardrobe on machines with WebGL disabled.
  function fallback(){
    const c=source.slice()
    for(let j=4*W*490;j<c.length;j+=4){
      if(c[j+3]<2)continue
      const x=(j/4)%W, y=j/(W*4), d=abs(x-551)
      const value=(c[j]*.25+c[j+1]*.61+c[j+2]*.14)/255
      const skin=max(smooth(.07,.16,(c[j]-c[j+2])/255)*(1-smooth(625,645,y)),(1-smooth(94,110,d))*(1-smooth(575,586,y)))*(1-smooth(107,122,d))
      const mask=(1-skin)*smooth(485,510,y)
      const tee=(1-smooth(.22,.43,value))*(1-smooth(148,207,d))*smooth(563,597,y)*(1-smooth(1374,1395,y))
      const v=.015+.148*value**3+.055*value**14
      for(let k=0;k<3;k++) c[j+k]=mix(c[j+k],255*mix([.9,.93,1.09][k]*v+(c[j+k]/255-value)*.51,[.63,.64,.67][k]+value*2.65,tee),mask)
    }
    // Rasterize the same volumes in software. A horizontal slice through each
    // mesh is a closed ring, so we can project one row at a time with a Z buffer.
    const output=document.createElement('canvas')
    output.id='model';output.width=W;output.height=H
    output.style.cssText='width:100%;height:100%;left:0;top:0'
    model.replaceWith(output)
    const out=output.getContext('2d')
    const image=out.createImageData(W,H)
    const rgba=new Uint32Array(image.data.buffer)
    const night=new Uint32Array(source.buffer),daylight=new Uint32Array(c.buffer)
    const depthBuffer=new Float32Array(W)
    const profiles=parts.map((profile,id)=>{
      const slices=[]
      const count=id===0?96:44
      for(let y=profile[0][0];y<=min(H-1,profile.at(-1)[0]);y++){
        const [,l,r,radius,z0]=section(profile,y)
        const ring=new Float32Array(3*(count+1))
        for(let k=0;k<=count;k++){
          const angle=2*PI*k/count-PI/2,front=cos(angle)
          const x=mix(l,r,(1+sin(angle))/2)
          ring[k*3]=x-543
          ring[k*3+1]=z0+radius*front+(id===0&&front>0?relief(x,y)*front:0)
          ring[k*3+2]=front>=0?x:x<(l+r)/2?l+2:r-2
        }
        slices[y]=ring
      }
      return slices
    })
    let previous=-1,theme=-1
    function line(y,turn,wind,tex){
      const body=smooth(498,677,y)
      const yaw=mix(.128,.47,body)*turn
      const co=cos(yaw),si=sin(yaw),origin=543-turn*(7+19*body)
      const gust=(1-smooth(125,217,y))*wind
      const base=y*W
      depthBuffer.fill(-1000)
      rgba.fill(0,base,base+W)
      for(let layer=0;layer<profiles.length;layer++){
        const ring=profiles[layer][y]
        if(!ring)continue
        let px=0,pz=0,pu=0
        for(let k=0;k<ring.length;k+=3){
          const u=ring[k+2], curl=gust?gust*sin(u*.037+y*.01+wind*.52):0
          const rx=ring[k]+gust*6+curl*3.3,rz=ring[k+1]+curl*8
          const X=origin+rx*co+rz*si,Z=rz*co-rx*si
          if(k&&X>px){
            const inv=1/(X-px), end=min(X,W)
            for(let i=max(0,Math.ceil(px));i<end;i++){
              const f=(i-px)*inv,z=pz+f*(Z-pz)
              if(z<=depthBuffer[i])continue
              const j=base+min(W-1,Math.round(pu+(u-pu)*f))
              const value=tex[j]
              if((value>>>24)<50)continue
              rgba[base+i]=value
              depthBuffer[i]=z
            }
          }
          px=X;pz=Z;pu=u
        }
      }
    }
    return (turn,wind,mood,breath,x,y,day)=>{
      const tex=day?daylight:night
      const full=previous!==turn||theme!==day
      if(full||abs(wind)>.005){
        const rows=full?H:219
        for(let j=0;j<rows;j++)line(j,turn,wind,tex)
        out.putImageData(image,0,0,0,0,W,rows)
      }
      out.putImageData(image,0,0,370,219,350,128)
      previous=turn;theme=day
      output.style.transform='translateY('+breath*.11+'%)'
      for(const [a,v] of [[473,303],[599,293]]){
        const u=a+turn*15
        out.save();out.beginPath()
        out.ellipse(u,v+1,22,9-mood*1.5,-.065,0,2*PI)
        out.clip();out.drawImage(portrait,u-a+x,y);out.restore()
        if(mood>.1){
          out.save();out.translate(u,v-22);out.rotate((u>550?-.16:.16)*mood)
          out.drawImage(portrait,a-49,v-47,98,31,-49,-25,98,31);out.restore()
        }
      }
    }
  }
  // Atmospheric field, splines and little refracting prisms framing the portrait.
  const stars=Array.from({length:460},()=>[random(),random(),random()**3,random()*6])
  const gems=[[.128,.53,.048,2.1],[.283,.46,.022,.3],[.215,.65,.014,1.8],
    [.044,.413,.012,3.4],[.782,.52,.05,-.7],[.933,.455,.021,.5],
    [.884,.659,.025,1.2],[.692,.62,.012,.8],[.062,.709,.012,-1.1]]
  function prism(x,y,r,angle,bright){
    ctx.save()
    ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
    const pts=[[-.78,.61],[-.27,-.91],[.81,.32],[-.03,.05]]
    for(let k=0;k<3;k++){
      const [a,b,c]=[pts[k],pts[(k+1)%3],pts[3]]
      const color=ctx.createLinearGradient(...a,...b)
      const tones=[['#6d41ea','#d0caff','#8c69f4'],['#7655d5','#321f85','#7ad9ff'],['#a098ff','#3d239d','#ad72fe']][k]
      tones.forEach((v,j)=>color.addColorStop(j/2,v))
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath()
      ctx.fillStyle=color;ctx.globalAlpha=bright;ctx.fill()
      ctx.strokeStyle='#dfd4ffab';ctx.lineWidth=.7/r;ctx.stroke()
    }
    ctx.restore()
  }
  function drawSky(time){
    ctx.clearRect(0,0,w,h)
    for(const [x,y,size,phase] of stars){
      const alpha=(.12+size*.48)*(.77+.23*sin(phase+time*.6))*smooth(0,.37,y)
      ctx.fillStyle=light?'#6b4eda':'#e2d5ff'
      ctx.globalAlpha=alpha
      ctx.beginPath()
      ctx.arc(x*w,y*h+sin(time*.22+phase)*6,.34+size*.96,0,2*PI)
      ctx.fill()
    }
    ctx.globalAlpha=1
    // Strand bundles are separated at the edges and converge behind the shoulders.
    const compact=view.small
    ctx.save()
    ctx.globalCompositeOperation=light?'source-over':'lighter'
    for(let group=0;group<2;group++){
      const blue=group===1
      const gradient=ctx.createLinearGradient(0,0,w,0)
      for(const [n,hex] of (blue?[[0,'#394ffd'],[.33,'#7148f8'],[.64,'#907dff'],[1,'#473bca']]:
        [[0,'#744adc'],[.32,'#b757fa'],[.63,'#5b61fb'],[1,'#a562ff']]))gradient.addColorStop(n,hex)
      ctx.strokeStyle=gradient
      for(let j=0;j<43;j++){
        const f=j/42
        const phase=f*1.9+group*.94
        ctx.globalAlpha=(light?.19:.31)*(.22+.78*(1-f)**2)
        ctx.lineWidth=j%7===0?1.25:.58
        ctx.beginPath()
        for(let k=0;k<=132;k++){
          const x=k/132
          const a=sin(7*x+phase+time*.19)*.029
          const b=sin(12*x+phase-1.35+sin(time*.32)*.42)
          const c=cos(2.85*x+.64*group+time*.09)
          const y=(compact?.58:.676)+a+b*(.044+f*.055)+c*.027+f*.054
          ctx.lineTo(x*w,y*h)
        }
        ctx.stroke()
      }
    }
    ctx.restore()
    for(const [i,[x,y,r,angle]] of gems.entries()){
      if(compact&&x>.25&&x<.75)continue
      prism((compact?(x<.5?x*.68:1-(1-x)*.68):x)*w+sin(time*.27+i)*5,
        h*(y-(compact?.055:0))+cos(time*.36+i*3)*9,
        min(w*(compact?1.52:1),h*1.6)*r*.72,angle+.28*sin(time*.33+i),r<.015?.55:.95)
    }
  }

  // Six subdivided faces. Each facet starts at a point on the posed body,
  // drifts through 3D space, and fits a specific triangle in the rotating cube.
  const facets=[]
  const faces=[(a,b)=>[1,a,b],(a,b)=>[-1,b,a],(a,b)=>[b,1,a],
    (a,b)=>[a,-1,b],(a,b)=>[a,b,1],(a,b)=>[b,a,-1]]
  for(const [face,point] of faces.entries()){
    const n=10
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const a=2*i/n-1, b=2*j/n-1, l=2/n
      const corners=[point(a,b),point(a+l,b),point(a+l,b+l),point(a,b+l)]
      for(const tri of [[0,1,2],[0,2,3]]){
        const dy=random()**.73*H
        const part=dy<490?skull:dy<675?coat:[coat,coat,coat,leftArm,rightArm][Math.floor(random()*5)]
        const [,left,right,depth]=section(part,dy)
        const f=random(), dx=mix(left,right,f)-543
        const yaw=mix(.128,.5,smooth(498,677,dy))
        const pos=cos(yaw)*dx+sin(yaw)*depth*sqrt(1-(f*2-1)**2)-18
        facets.push({face,points:tri.map(k=>corners[k]),x:pos/W,y:dy/W,
          lift:random()-.7,swirl:random()-.41,z:random(),delay:random()*.24,size:.25+random()*.98,phase:random()*6})
      }
    }
  }
  let cubeX=0,cubeY=0,cubeR=0, levels=[]
  function measureCube(){
    const gap=parseFloat(getComputedStyle(get('work-title')).marginLeft)
    cubeR=gap*.249
    cubeX=parseFloat(getComputedStyle(get('work')).paddingLeft)+gap*.385
    levels=['work-title','music-title','gaming-title'].map(id=>{const box=get(id).getBoundingClientRect();return box.y+box.height/2})
  }
  function scatter(time){
    const {breakup:t,x,y,size,fadeEnd,slide,head}=view
    cubeY=slide<1?mix(levels[0],levels[1],slide):mix(levels[1],levels[2],slide-1)
    if(t===1&&prevBreak===1)fx.clearRect(0,0,cubeX+4*cubeR,h)
    else fx.clearRect(0,0,w,h)
    if(t===0)return
    const spin=time*.5+.72, tilt=.59+.13*sin(time*.64)
    const co=cos(spin),si=sin(spin), ct=cos(tilt),st=sin(tilt)
    function rotate([a,b,c]){
      const z=c*co-a*si
      return [a*co+c*si,b*ct-z*st,z*ct+b*st]
    }
    const normals=faces.map(fn=>rotate(fn(0,0)))
    const halo=fx.createRadialGradient(cubeX,cubeY,0,cubeX,cubeY,3.05*cubeR)
    halo.addColorStop(0,'#8371ff88');halo.addColorStop(1,'#6a54ff00')
    fx.globalAlpha=smooth(.52,.99,t);fx.fillStyle=halo
    fx.fillRect(cubeX-4*cubeR,cubeY-4*cubeR,cubeR*8,cubeR*8)
    fx.lineJoin='round'
    for(const p of facets){
      const normal=normals[p.face], back=normal[2]<0
      const u=smooth(.13+p.delay,.77+p.delay*.91,t)
      if(back&&u===1)continue
      const fly=sin(u*PI), moving=smooth(0,.2,t)
      const fromX=x+p.x*size,fromY=y+p.y*size
      const visibility=1-smooth(fadeEnd-size*.18,fadeEnd,fromY)
      const px=mix(fromX,cubeX,u)+p.swirl*fly*min(w*.76,h*.9)
      const py=mix(fromY,cubeY,u)+p.lift*fly*h*.52
      const r=(1-u)*p.size*size*.018*(.28+moving)*(1+fly*.73)
      const phase=p.phase+u*9
      const [cx,cy]=p.points[0]
      const hue=230+31*sin(time*1.15+cx*.81+cy*.66+p.face*.6)
      const brightness=(light?51:65)+normal[1]*-10+normal[0]*-4+10*sin(p.phase)*(.26+.74*(1-u))
      fx.fillStyle='hsl('+hue+' 96% '+brightness+'%)'
      fx.globalAlpha=smooth(head*.55,head*1.19,py)*moving*mix(visibility,1,u)*(back?1-smooth(.74,1,u):1)
      fx.beginPath()
      for(let k=0;k<3;k++){
        const [vx,vy]=rotate(p.points[k])
        const a=phase+2.0944*k
        fx.lineTo(px+vx*u*cubeR+cos(a)*r,py+vy*u*cubeR+sin(a)*r*(.55+.4*cos(phase)))
      }
      fx.closePath()
      fx.fill()
      if(u>.9){fx.lineWidth=.94;fx.strokeStyle=fx.fillStyle;fx.stroke()}
    }
    fx.globalAlpha=smooth(.84,1,t)
    fx.lineWidth=1.1;fx.strokeStyle='#e4e2ffab'
    for(let i=0;i<6;i++){
      if(normals[i][2]<0)continue
      fx.beginPath()
      for(const [a,b] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
        const [X,Y]=rotate(faces[i](a,b))
        fx.lineTo(cubeX+X*cubeR,cubeY+Y*cubeR)
      }
      fx.closePath();fx.stroke()
    }
    fx.globalAlpha=1
  }

  function load(){
    if(render||!portrait.naturalWidth)return
    const mask=document.createElement('canvas')
    mask.width=W;mask.height=H
    const pen=mask.getContext('2d')
    pen.drawImage(portrait,0,0)
    try{source=pen.getImageData(0,0,W,H).data}catch{return}
    try{render=renderer()}catch(error){console.warn('3D rendering unavailable',error)}
    if(!render)render=fallback()
    dirty=true
  }
  model.addEventListener('webglcontextlost',e=>{e.preventDefault();portrait.hidden=false;portrait.style.visibility='visible';render=null})
  model.addEventListener('webglcontextrestored',load)
  if(portrait.complete)load()
  else portrait.addEventListener('load',load)
  function move(e){
    pointer={x:e.clientX,y:e.clientY,at:performance.now(),touch:e.pointerType==='touch'}
    touchEnd=0
    dirty=true
  }
  addEventListener('pointermove',move,{passive:true})
  addEventListener('pointerdown',move,{passive:true})
  addEventListener('pointerup',e=>{if(e.pointerType==='touch')touchEnd=performance.now()+700})
  function reset(){pointer=null;dirty=true}
  addEventListener('pointercancel',reset)
  document.addEventListener('pointerleave',reset)
  addEventListener('blur',reset)
  let skyTime=-Infinity,prevBreak=0
  function frame(now){
    requestAnimationFrame(frame)
    if(!view||document.hidden)return
    const {x,y,size,turn,breakup,reduce,fadeEnd}=view
    const day=document.documentElement.dataset.theme==='light'
    if(day!==light){light=day;dirty=true;skyTime=-Infinity}
    if(now-last<32&&!dirty)return
    if(reduce&&!dirty&&!touchEnd)return
    if(touchEnd&&now>=touchEnd){reset();touchEnd=0}
    const dt=min(90,now-last)
    last=now
    const time=reduce?0:now/1000
    if((time-skyTime>.055||dirty&&skyTime===-Infinity)&&turn<1){
      drawSky(time);skyTime=time
    }
    if(breakup>0||prevBreak>0){
      if(!reduce||dirty)scatter(time)
    }
    prevBreak=breakup
    if(breakup>=.45||!render){dirty=false;return}
    let fx=0,fy=0,angry=false
    if(pointer&&source&&(!touchEnd||touchEnd>now)&&!document.querySelector('dialog[open]')){
      const u=(pointer.x-x)/size*W+543, v=(pointer.y-y)/size*W
      angry=u>=0&&u<W&&v>=0&&v<H&&pointer.y<fadeEnd&&source[(Math.floor(v)*W+Math.floor(u))*4+3]>120
      if(!angry&&turn<.01&&!pointer.touch&&now-pointer.at<740){
        fx=Math.tanh((u-540)/520)*6.9
        fy=Math.tanh((v-300)/470)*3.55
      }
    }
    const smoothFactor=reduce?1:1-Math.exp(-dt/80)
    lookX=mix(lookX,fx,smoothFactor);lookY=mix(lookY,fy,smoothFactor)
    frown=mix(frown,Number(angry),smoothFactor)
    const wind=reduce?0:(.16+.85*max(0,sin(time*1.17))**3)*sin(time*3.7)
    if(!reduce||dirty||touchEnd){
      render(turn,wind,frown,sin(time*1.86)*2.3,lookX-turn*2.15,lookY,Number(day))
      portrait.style.visibility='hidden'
    }
    dirty=false
  }
  requestAnimationFrame(frame)
  return {
    resize(width,height){
      w=width;h=height
      ratio=min(devicePixelRatio||1,2)
      for(const g of [ctx,fx]){
        const scale=g===ctx?min(ratio,1.4):ratio
        g.canvas.width=w*scale;g.canvas.height=h*scale
        g.setTransform(scale,0,0,scale,0,0)
      }
      measureCube()
      dirty=true;skyTime=-Infinity
    },
    pose(next){view=next;dirty=true}
  }
}
