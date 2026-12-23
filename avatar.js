// Dual-view turntable. Orthographic calibration is in the original 1536 x 1024
// texture sheet's coordinates. The two local WebPs exclude the unused margins.
function createTurntable(front, profile) {
  'use strict'
  const W=820, H=1024
  const {abs,min,max,round,floor,cos,sin}=Math
  const mix=(a,b,t)=>a+(b-a)*t
  function smooth(a,b,x){
    const t=min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
  }
  // Corresponding landmarks along each horizontal cross-section. X is the
  // initial camera's projection and U is the right camera's projection.
  // Back of skull, ear, temple, eye socket, nose, far eye and far temple.
  const head=[
    [0, 458,460,463,465,469,472,476,479,482,485,488,494,   1059,1061,1063,1065,1069,1076,1084,1096,1090,1085,1076,1068],
    [20,427,430,435,444,451,464,479,490,501,510,518,533,   990,1001,1015,1032,1060,1091,1117,1131,1125,1117,1091,1060],
    [50,380,382,393,412,433,458,480,505,523,542,555,570,   954,989,1029,1062,1108,1153,1190,1203,1190,1154,1111,1070],
    [95,355,360,379,404,432,462,483,504,532,554,573,594,   933,993,1038,1081,1128,1174,1201,1215,1207,1183,1136,1081],
    [135,360,365,389,406,429,456,478,501,528,549,571,590,  930,1000,1040,1084,1133,1170,1194,1202,1194,1174,1138,1080],
    [165,367,373,390,407,425,455,483,501,519,539,557,583,  938,1014,1045,1097,1147,1180,1198,1207,1195,1179,1147,1088],
    [185,357,360,382,401,426,455,478,501,522,536,554,594,  947,1017,1044,1091,1146,1176,1188,1202,1187,1174,1144,1091],
    [204,358,362,385,405,427,457,478,501,521,537,555,591,  956,1021,1048,1093,1147,1179,1192,1216,1190,1175,1141,1090],
    [229,369,374,391,405,429,459,480,501,522,538,553,584,  974,1038,1068,1098,1143,1182,1199,1231,1197,1181,1142,1088],
    [244,380,385,398,409,428,458,478,500,520,537,552,573,  982,1040,1076,1112,1142,1179,1191,1214,1190,1175,1139,1091],
    [265,404,405,411,424,441,459,480,498,514,536,550,565,  989,1050,1087,1127,1160,1179,1196,1213,1194,1174,1142,1098],
    [287,406,409,417,430,443,460,478,497,516,530,541,556,  993,1056,1090,1128,1154,1175,1192,1204,1190,1170,1146,1091],
    [303,382,384,407,424,443,461,478,495,509,521,531,542,  974,1000,1030,1076,1127,1164,1193,1204,1192,1168,1146,1100],
    [318,371,374,404,419,442,460,478,495,509,521,532,538,  969,995,1024,1059,1101,1144,1173,1191,1173,1151,1113,1071],
    [330,359,363,387,409,430,454,476,498,516,530,537,544,  964,980,994,1019,1052,1092,1123,1137,1124,1104,1084,1053]
  ]
  // Trapezius, near sleeve, lapels and far shoulder. The chest already
  // starts at an angle, so it travels less than the head does.
  const body=[
    head[head.length-1],
    [362,320,323,340,357,380,406,429,511,540,552,563,580,  960,1001,1035,1051,1066,1088,1103,1121,1106,1084,1063,1038],
    [392,253,255,282,314,348,391,431,508,557,581,610,641,  941,966,1006,1037,1086,1111,1125,1135,1125,1112,1086,1047],
    [429,215,219,247,279,333,390,464,512,569,601,634,676,  917,939,999,1052,1098,1134,1152,1168,1159,1137,1083,1043],
    [478,189,192,224,281,336,389,427,502,597,622,658,701,  902,932,959,1010,1091,1148,1180,1200,1197,1178,1132,1020],
    [540,169,174,210,274,332,389,466,526,610,647,680,714,  898,922,956,1011,1094,1141,1191,1231,1226,1201,1159,1015],
    [610,152,158,208,276,328,380,465,543,617,660,691,722,  905,929,960,1018,1101,1146,1200,1252,1249,1210,1154,1012],
    [700,125,129,177,220,278,343,473,548,624,670,709,742,  918,948,978,1031,1109,1143,1206,1259,1251,1219,1166,1037],
    [750,119,122,176,221,276,339,474,540,632,674,719,761,  929,951,987,1043,1114,1151,1212,1257,1249,1214,1162,1050],
    [815,145,150,197,261,319,387,470,532,639,678,728,780,  942,962,996,1056,1129,1166,1214,1255,1252,1216,1162,1051],
    [905,258,261,310,362,432,475,510,568,651,707,761,800,  934,963,1007,1054,1111,1174,1214,1267,1262,1228,1168,1031],
    [1023,296,298,339,393,454,522,576,609,673,715,770,813, 930,962,1002,1056,1113,1174,1211,1244,1235,1198,1154,1024]
  ]
  function sample(table,y){
    let j=1
    while(j<table.length-1 && table[j][0]<y)j++
    const a=table[j-1],b=table[j],u=(y-a[0])/(b[0]-a[0])
    const prev=table[j-2]||a,next=table[j+1]||b
    return a.map((v,i)=>spline([prev[i],v,b[i],next[i]],1,u))
  }
  // A closed ring passes the measured points along the visible facial arc.
  // Use monotone Hermite tangents to keep the nose and ear silhouettes stable.
  function spline(p,j,t){
    const a=p[j],b=p[j+1],s=b-a
    const m=a-p[j-1],n=p[j+2]-b
    const A=m*s>0?2*m*s/(m+s):0,B=n*s>0?2*n*s/(n+s):0
    return mix(a,b,t*t*(3-2*t))+t*(1-t)*((1-t)*A-t*B)
  }
  // Fit the extreme points to the silhouettes, including the flyaway
  // curls and the narrow gap between the chin and the jacket.
  function bounds(texture,row,offset){
    let left=0,right=W-1
    while(left<right&&texture[(row*W+left)*4+3]<48)left++
    while(right>left&&texture[(row*W+right)*4+3]<48)right--
    if(left===right)return null
    return [offset+left,offset+right]
  }
  function ring(y){
    const sec=sample(y<330?head:body,y)
    const a=sec.slice(1,13),b=sec.slice(13)
    const f=bounds(front,y,66),p=bounds(profile,y,680)
    if(f){a[1]=f[0];a[11]=f[1]}
    if(p){
      b[0]=p[0];b[7]=p[1]
      for(let i=1;i<7;i++)b[i]=min(b[i],b[7]-(7-i))
      for(let i=8;i<12;i++)b[i]=min(b[i],b[7]-(i-7)*6)
    }
    const pivot=mix(472,476,smooth(280,480,y))
    const U=1090
    const yaw=(90-27*smooth(305,436,y))*Math.PI/180
    // Orthographic triangulation from both calibrated camera planes.
    const co=cos(yaw),si=sin(yaw)
    const px=[pivot+18,pivot-4,(pivot+a[1])*.5,...a.slice(1),mix(pivot,a[11],.5),pivot+18,pivot-4]
    const pu=[b[0]+3,b[0],mix(b[0],b[1],.18),...b.slice(1),mix(b[0],b[11],.43),b[0]+3,b[0]]
    const count=(px.length-3)*5
    const data=new Float32Array((count+1)*5)
    for(let i=0;i<=count;i++){
      const k=min(px.length-3,floor(i/5)+1),v=i/5+1-k
      const x=spline(px,k,v),u=spline(pu,k,v)
      const z=(u-U-(x-pivot)*co)/si
      const j=5*i
      data[j]=x-pivot
      data[j+1]=z
      data[j+2]=x-66
      data[j+3]=u-680
      data[j+4]=k+v
    }
    // Smooth neighbouring tangents before shading. The horizontal normal
    // is perpendicular to the cross-section in camera space.
    const normals=new Float32Array((count+1)*2)
    for(let i=0;i<=count;i++){
      const left=max(0,i-4)*5,right=min(count,i+4)*5
      const dx=data[right]-data[left],dz=data[right+1]-data[left+1]
      const l=Math.hypot(dx,dz)||1
      normals[i*2]=-dz/l
      normals[i*2+1]=dx/l
    }
    // The second view is pitched slightly higher. Calibrate eye, ear and
    // brow height so a feature occupies a single position across both views.
    const offset=smooth(115,151,y)*(1-smooth(275,310,y))
    const brow=4+2*(1-smooth(179,207,y))
    return {data,normals,pivot,yaw,tip:a[7]-pivot,tipZ:(b[7]-U-(a[7]-pivot)*co)/si,offset,brow}
  }
  const slices=Array.from({length:H},(_,y)=>ring(y))
  // Bound the neck, leather lapels and cotton by their seams, so a
  // specular highlight or a dark fold does not switch material.
  const neckline=[[290,409,555],[300,408,545],[318,407,539],[342,417,536],
    [365,432,537],[382,444,543],[391,464,544],[400,486,541],[405,502,530],[408,518,518]]
  const lapels=[[356,426,545],[388,449,566],[422,471,580],[466,496,595],
    [510,515,607],[554,529,613],[609,541,617],[664,549,619],[730,543,627],
    [785,536,635],[873,525,647],[905,524,655],[940,567,663]]
  const collar=[[295,992],[304,1005],[320,1040],[335,1067],[350,1088],[370,1111],[376,1117]]
  function wardrobe(pixels,side){
    const p=pixels.slice()
    for(let y=291;y<H;y++){
      const [,a,b]=sample(neckline,min(y,408))
      const [,left,right]=sample(lapels,min(940,max(356,y)))
      const [,edge]=sample(collar,min(376,max(295,y)))
      for(let x=0;x<W;x++){
        const j=(y*W+x)*4
        if(p[j+3]<6)continue
        const X=x+(side?680:66),r=p[j]/255,g=p[j+1]/255,blue=p[j+2]/255
        const value=.23*r+.65*g+.12*blue
        const skin=smooth(.085,.19,r-g)*smooth(.12,.23,r-blue)
        let protect=side
          ?smooth(edge-1,edge+2,X)*(1-smooth(370,376,y))
          :smooth(a-2,a+1,X)*(1-smooth(b-1,b+2,X))*(1-smooth(405,409,y))
        if(y>878)protect=max(protect,skin)
        const tee=side?0:(1-smooth(.27,.45,value))*smooth(354,376,y)*(1-smooth(957,973,y))
          *smooth(left-3,left+1,X)*(1-smooth(right-1,right+3,X))
        const material=(1-protect)*smooth(293,299,y)*(1-smooth(963,1005,y))
        const black=.024+.16*value**2+.11*value**6
        for(let k=0;k<3;k++){
          const coat=black*(.92+.1*k)+.37*(p[j+k]/255-value)
          const cotton=.686+value*2.3+k*.012
          p[j+k]=mix(p[j+k],255*mix(coat,cotton,tee),material)
        }
      }
    }
    return p
  }
  const textures=[[front,profile]]
  const depth=new Float32Array(W)
  // Both resting views already have studio lighting. As the model turns,
  // let a soft key and the glancing reflection travel across its surface.
  function illumination(normals,n,co,si,amount,gloss){
    const x=normals[n]*co+normals[n+1]*si
    const z=normals[n+1]*co-normals[n]*si
    const diffuse=max(0,.55*x+.835*z)
    const spec=max(0,.29*x+.957*z)**16
    return 1+amount*(.17*(diffuse-.49)+gloss*spec)
  }
  const eyes=[[455-66,186],[536-66,185]]
  function gaze(pixels,tex,dx,dy){
    for(const [x,y] of eyes){
      for(let j=-13;j<=13;j++)for(let i=-23;i<=23;i++){
        const d=1-smooth(.4,1,(i/19)**2+((j+i*.025)/7.2)**2)
        if(!d)continue
        const sx=x+i-dx*d,sy=y+j-dy*d
        const a=(floor(sy)*W+floor(sx))*4
        const b=((y+j)*W+x+i)*4
        const u=sx-floor(sx),v=sy-floor(sy)
        for(let k=0;k<3;k++){
          const t=a+k
          pixels[b+k]=mix(mix(tex[t],tex[t+4],u),mix(tex[t+W*4],tex[t+W*4+4],u),v)
        }
      }
    }
  }
  // A software scanline renderer keeps the same material and pose in browsers
  // with GPU acceleration disabled. Hidden faces are rejected by depth.
  function draw(out,turn,day,wind,dx,dy,full=true){
    if(day&&!textures[1])textures[1]=[wardrobe(front,false),wardrobe(profile,true)]
    const [f,p]=textures[Number(day)]
    const rows=full?H:230
    const side=turn===1,home=turn===0
    const end=side?p:f
    if(home||side)out.set(end.subarray(0,W*rows*4))
    const weight=smooth(.33,.56,turn),occlusion=smooth(.235,.545,turn)
    const angleLight=home||side?0:sin(turn*Math.PI)
    for(let y=0;y<rows;y++){
      const gust=wind*(1-smooth(61,135,y))
      if((home||side)&&!gust)continue
      const base=y*W, {data,normals,pivot,yaw,tip,tipZ,offset,brow}=slices[y]
      const co=cos(yaw*turn),si=sin(yaw*turn)
      const origin=410+mix(pivot-476,0,turn)
      // The curved leather panels occlude the shirt progressively.
      const jacket=smooth(294,320,y)
      const seam=smooth(327,403,y)*(1-smooth(425,495,y))
      const gloss=y<133?.095:y<354?.044:.072
      const projTip=origin+tip*co+tipZ*si
      depth.fill(-Infinity)
      out.fill(0,base*4,(base+W)*4)
      let lastX=0,lastZ=0,lastLight=1
      for(let k=0,n=0;k<data.length;k+=5,n+=2){
        const light=angleLight?illumination(normals,n,co,si,angleLight,gloss):1
        const wave=gust?gust*(.61+.45*sin(data[k]*.049+data[k+1]*.027+y*.016+wind)):0
        const X=data[k]+wave*3.4, Z=data[k+1]+wave*4.3
        const z=Z*co-X*si
        let sx=origin+X*co+Z*si
        // Foreshorten the far half as the nose passes in front of the far eye.
        if(data[k+4]>9&&data[k+4]<14)sx=mix(sx,projTip,occlusion)
        if(k&&sx>lastX&&data[k+4]<14){
          const inv=1/(sx-lastX)
          const stop=min(W,sx)
          for(let x=max(0,Math.ceil(lastX));x<stop;x++){
            const t=(x-lastX)*inv,d=mix(lastZ,z,t)
            if(d<depth[x])continue
            const a=mix(data[k-3],data[k+2],t)
            const b=mix(data[k-2],data[k+3],t)
            const phase=mix(data[k-1],data[k+4],t)
            let u=weight
            if(jacket&&turn>.16&&turn<.68){
              const reveal=.205+smooth(3.2,9.6,phase)*.324
              u=mix(u,smooth(reveal-.063,reveal+.109,turn),jacket)
            }
            if(phase<4)u=mix(smooth(.08,.37,turn),u,smooth(2.9,3.62,phase))
            if(phase>9)u*=1-smooth(9,9.32,phase)
            let j=(base+round(a))*4,l=(base+round(b))*4
            const i=(base+x)*4
            if(offset&&phase>3&&phase<9&&weight>0&&weight<1){
              const shift=offset*mix(9,brow,smooth(4.1,6,phase))
                *smooth(3,4,phase)*(1-smooth(8,9,phase))
              j+=round(shift*weight)*W*4
              l-=round(shift*(1-weight))*W*4
            }
            if(seam&&phase>4&&phase<8&&u>0&&u<1){
              const shift=seam*smooth(4,6.4,phase)*(1-smooth(7,8,phase))*9
              j-=round(shift*u)*W*4
              l+=round(shift*(1-u))*W*4
            }
            const alpha=mix(f[j+3],p[l+3],u)
            if(alpha<3)continue
            const gain=mix(lastLight,light,t)
            const ratio=p[l+3]*u/alpha
            out[i]=mix(f[j],p[l],ratio)*gain
            out[i+1]=mix(f[j+1],p[l+1],ratio)*gain
            out[i+2]=mix(f[j+2],p[l+2],ratio)*gain
            out[i+3]=alpha
            depth[x]=d
          }
        }
        lastX=sx;lastZ=z;lastLight=light
      }
    }
    if(home&&(dx||dy))gaze(out,f,dx,dy)
  }
  return {draw,width:W,height:H}
}
