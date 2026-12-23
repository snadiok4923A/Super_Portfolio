// The breakup map and the particle emitter share texture coordinates and
// release times. Scrubbing back reassembles the same fragments in reverse.
function createFracture(profile,W,H) {
  const {sqrt,sin,min,max,floor,imul}=Math
  let seed=458
  const random=()=>((seed=imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const noise=(x,y,step)=>{
    const a=floor(x/step),b=floor(y/step)
    let n=imul(a,845897)+imul(b,414827)+(x-a*step>y-b*step?1:0)
    n=imul(n^(n>>>14),2246822519)
    return ((n^(n>>>13))&65535)/65535-.5
  }
  const field=new Uint8Array(W*H),shards=[]
  // Start at the left shoulder cap. An asymmetric wave breaks up towards
  // the crown, then down the opposite lapel. Noise splits the edge into chips.
  for(let y=0;y<H;y++){
    for(let x=160;x<626;x++){
      const i=y*W+x
      const dx=x-248,dy=y-405
      const radius=sqrt(1.24*dx*dx+.72*dy*dy)
      const grain=noise(x,y,13)*34+noise(x,y,6)*31+noise(x,y,3)*22
      const wave=sin(x*.061+y*.026)*10+sin(y*.054-x*.032)*10
      const t=.77*radius+.33*dx+.16*dy+grain+wave
      field[i]=max(1,min(179,Math.round(3+t*.278)))
      if(profile[4*i+3]<126||random()>.026)continue
      // Assign a point on one of the six cube faces and a normal.
      const face=floor(random()*6),pos=[random()*2-1,random()*2-1,random()*2-1]
      pos[face>>1]=face%2?1:-1
      const speed=random()
      shards.push({
        x,y,face,pos,start:field[i]/255,end:.79+.2*random(),
        seed:random()*6.283,spin:random()*14+8,size:.64+random()**2*3.7,
        vx:(random()+random()-1)*.52-.18,vy:(random()+random()-1)*.35-.23,
        vz:random()*1.2-.6,speed:.41+speed,shine:random()
      })
    }
  }
  function erode(pixels,t){
    const edge=t*255
    for(let y=0;y<H;y++)for(let i=y*W+160;i<y*W+626;i++){
      const j=i*4
      if(!pixels[j+3])continue
      const d=field[i]-edge
      if(d<=0)pixels[j+3]=0
      else if(d<11){
        const f=(1-d/11)*Math.min(1,t*58)
        pixels[j]+=(123-pixels[j])*f
        pixels[j+1]+=(181-pixels[j+1])*f
        pixels[j+2]+=(255-pixels[j+2])*f
        if(d<1)pixels[j+3]*=d
      }
    }
  }
  return {erode,shards}
}

window.createScene=function(){
  'use strict'
  const {min,max,sin,cos,abs,PI}=Math
  const get=id=>document.getElementById(id)
  const clamp=v=>max(0,min(1,v))
  const mix=(a,b,t)=>a+(b-a)*t
  function smooth(a,b,x){
    const t=clamp((x-a)/(b-a))
    return t*t*(3-2*t)
  }
  const actor=get('actor'), model=get('model'), portrait=get('portrait')
  const ctx=model.getContext('2d'),fx=get('particles').getContext('2d')
  const profile=new Image()
  profile.src='assets/profile.webp'
  let mesh, fracture,output,view,w,h,dirty=true
  function texture(img){
    const canvas=document.createElement('canvas')
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    const pen=canvas.getContext('2d',{willReadFrequently:true})
    pen.drawImage(img,0,0)
    return pen.getImageData(0,0,canvas.width,canvas.height).data
  }
  Promise.all([portrait.decode(),profile.decode()]).then(()=>{
    const side=texture(profile)
    mesh=createTurntable(texture(portrait),side)
    model.width=mesh.width;model.height=mesh.height
    output=ctx.createImageData(model.width,model.height)
    fracture=createFracture(side,model.width,model.height)
    dirty=true
  }).catch(error=>console.warn('Using the portrait poster. Serve the site over HTTP for canvas animation.',error))

  let cubeX,cubeR,levels
  function measureCube(){
    const gap=parseFloat(getComputedStyle(get('work-title')).marginLeft)
    cubeR=gap*.249
    cubeX=parseFloat(getComputedStyle(get('work')).paddingLeft)+gap*.385
    levels=['work-title','music-title','gaming-title'].map(id=>{
      const box=get(id).getBoundingClientRect()
      return box.y+box.height/2
    })
  }
  const planes=Array.from({length:6},(_,face)=>{
    const facePoint=(a,b)=>{
      const point=[a,b]
      point.splice(face>>1,0,face%2?1:-1)
      return point
    }
    return {normal:facePoint(0,0),corners:[facePoint(1,1),facePoint(1,-1),facePoint(-1,-1),facePoint(-1,1)]}
  })
  const palette=['#5753ac','#7360c0','#7185d5','#9981e5','#75acf9','#aaa2ff','#a5d9ff','#d1e3ff','#fff']
  const paperPalette=['#413178','#302483','#584fc1','#6356c9','#4c87c9','#7c51cd','#736afb','#73b5ea','#fff']
  function scatter(time,day,wasCube){
    const {breakup:t,x,y,size,fadeEnd,slide,head}=view
    const cubeY=slide<1?mix(levels[0],levels[1],slide):mix(levels[1],levels[2],slide-1)
    fx.clearRect(0,0,wasCube&&t===1?cubeX+4*cubeR:w,h)
    if(!t)return
    const spin=time*.52+.72,tilt=.59+.105*sin(time*.64)
    const co=cos(spin),si=sin(spin),ct=cos(tilt),st=sin(tilt)
    function rotate([a,b,c]){
      const z=c*co-a*si
      return [a*co+c*si,b*ct-z*st,z*ct+b*st]
    }
    const normals=planes.map(p=>rotate(p.normal))
    if(t>.58){
      const halo=fx.createRadialGradient(cubeX,cubeY,0,cubeX,cubeY,3.05*cubeR)
      halo.addColorStop(0,'#8371ff88');halo.addColorStop(1,'#6a54ff00')
      fx.globalAlpha=smooth(.58,.94,t);fx.fillStyle=halo
      fx.fillRect(cubeX-4*cubeR,cubeY-4*cubeR,cubeR*8,cubeR*8)
    }
    if(t<1&&fracture){
      const colors=day?paperPalette:palette
      const unit=size/820, path=min(w*.81,h*.87)
      const arc=smooth(.28,.73,t)*(1-smooth(.73,.95,t))
      // Perspective-projected, tumbling triangular slivers. Initial velocities
      // peel them away from the silhouette before the cube attracts them.
      for(const p of fracture.shards){
        if(t<p.start)continue
        const ox=x+(p.x-410)*unit,oy=y+p.y*unit
        const visible=1-smooth(fadeEnd-size*.2,fadeEnd,oy)
        if(!visible||oy>h+8)continue
        const age=clamp((t-p.start)/(p.end-p.start))
        const gather=smooth(.32,1,age),lift=sin(PI*age)
        const phase=p.seed+p.spin*age
        const distance=path*lift*p.speed
        const persp=1/(1-p.vz*lift*.8)
        const [cx,cy]=rotate(p.pos)
        const roll=.073*sin(phase*.49+p.y*.022)
        const px=mix(ox,cubeX+cx*cubeR,gather)+(p.vx+roll+.39*arc)*distance*persp
        const py=mix(oy,cubeY+cy*cubeR,gather)+(p.vy+.13*arc+.092*cos(phase*.42+p.x*.019))*distance*persp
        if(py<head*.52||py>h||px<0||px>w)continue
        const front=normals[p.face][2]>0
        const opacity=visible*smooth(head*.52,head,py)*(1-smooth(front?.88:.67,1,age))*(1-smooth(.88,1,t))
        if(opacity<.02)continue
        const r=p.size*max(.64,unit)*persp*(1+.29*lift)
        const a=cos(phase)*r,b=sin(phase)*r,depth=.62*cos(phase*1.51)
        const light=abs(depth)*.69+p.shine*.60
        fx.globalAlpha=opacity*(.4+.48*light)
        fx.fillStyle=colors[min(8,Math.floor(8.5*light))]
        fx.beginPath()
        fx.moveTo(px+a,py+b)
        fx.lineTo(px-.87*a-b*depth,py-.87*b+a*depth)
        fx.lineTo(px-.35*a+b*depth,py-.35*b-a*depth)
        fx.closePath()
        fx.fill()
        if(p.shine>.69&&r>2){
          fx.globalAlpha=.58*opacity
          fx.fillStyle=colors[depth>0?1:7]
          fx.beginPath()
          fx.moveTo(px+a,py+b)
          fx.lineTo(px-.35*a+b*depth,py-.35*b-a*depth)
          fx.lineTo(px-.62*a+b*.93,py-.62*b-a*.93)
          fx.fill()
        }
      }
    }
    // Continuous gradient along the faces of the assembled cube.
    if(t>.76){
      fx.lineJoin='round'
      for(let i=0;i<6;i++){
        const normal=normals[i]
        if(normal[2]<=0)continue
        fx.beginPath()
        for(const corner of planes[i].corners){
          const [X,Y]=rotate(corner)
          fx.lineTo(cubeX+X*cubeR,cubeY+Y*cubeR)
        }
        fx.closePath()
        const u=sin(time*1.37+i*.29)
        const light=(day?51:65)-normal[1]*12-normal[0]*5
        const g=fx.createLinearGradient(cubeX-cubeR,cubeY-cubeR,cubeX+cubeR,cubeY+cubeR)
        g.addColorStop(0,'hsl('+(235+u*34)+' 96% '+(light+6)+'%)')
        g.addColorStop(1,'hsl('+(235-u*34)+' 96% '+(light-6)+'%)')
        fx.globalAlpha=smooth(.76,.96,t)
        fx.fillStyle=g;fx.fill()
        fx.strokeStyle='#e1e6ffad';fx.lineWidth=.92;fx.stroke()
      }
    }
    fx.globalAlpha=1
  }

  let pointer=null,lookX=0,lookY=0,last=0,prevBreak=0,prevFrame=-1,light,cubeTime=5
  addEventListener('pointermove',event=>{
    if(event.pointerType!=='touch'&&view?.turn===0)pointer={x:event.clientX,y:event.clientY,time:performance.now()}
  },{passive:true})
  function reset(){pointer=null}
  document.addEventListener('pointerleave',reset)
  addEventListener('pointercancel',reset)
  addEventListener('blur',reset)
  function frame(now){
    requestAnimationFrame(frame)
    if(!view||document.hidden)return
    const {x,y,size,turn,breakup,reduce}=view
    const day=document.documentElement.dataset.theme==='light'
    const full=day!==light||view.frame!==prevFrame
    if(!dirty&&!full&&(reduce||turn>0&&turn<1||breakup>0&&breakup<1||now-last<32))return
    const dt=min(100,now-last)
    last=now
    // Hold partial frames exactly where the visitor left the scroll bar.
    if(breakup===1&&!reduce)cubeTime+=dt/1000
    if(breakup<.42)cubeTime=5
    const time=reduce?0:cubeTime-5*(1-breakup)
    if(breakup||prevBreak)scatter(time,day,prevBreak===1)
    prevBreak=breakup
    if(mesh&&breakup<.71&&(full||!breakup)){
      let dx=0,dy=0
      if(turn>0)reset()
      if(!reduce&&pointer&&now-pointer.time<660&&!document.querySelector('dialog[open]')){
        dx=Math.tanh((pointer.x-x-size*.024)/size*1.8)*4.6
        dy=Math.tanh((pointer.y-y-size*.226)/size*2)*1.85
      }
      const ease=turn||reduce?1:1-Math.exp(-dt/78)
      lookX=mix(lookX,dx,ease);lookY=mix(lookY,dy,ease)
      if(abs(lookX)<.02)lookX=0
      if(abs(lookY)<.02)lookY=0
      const s=now/1000
      const wind=reduce||breakup||turn>0&&turn<1?0:(.13+.55*max(0,sin(s*1.28))**3)*sin(s*3.2)
      mesh.draw(output.data,turn,day,wind,lookX,lookY,full)
      if(breakup)fracture.erode(output.data,breakup)
      ctx.putImageData(output,0,0,0,0,mesh.width,full?mesh.height:230)
      actor.classList.add('ready')
    }
    if(mesh){prevFrame=view.frame;light=day}
    dirty=false
  }
  requestAnimationFrame(frame)
  return {
    resize(width,height){
      w=width;h=height
      const scale=min(devicePixelRatio||1,2)
      fx.canvas.width=w*scale;fx.canvas.height=h*scale
      fx.setTransform(scale,0,0,scale,0,0)
      measureCube()
      dirty=true
    },
    pose(next){view=next;dirty=true}
  }
}
