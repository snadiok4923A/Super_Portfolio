// Dual-view turntable. Orthographic calibration is in the original 1536 x 1024
// texture sheet's coordinates. The two local WebPs exclude the unused margins.
function createTurntable(front, profile) {
  'use strict'
  const W=820, H=1024, TAU=Math.PI*2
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
    [0,   429,434,435,437,439,441,443,445,446,447,448,449,  1080,1083,1086,1089,1091,1093,1095,1096,1095,1093,1090,1086],
    [19,  360,370,381,392,412,437,470,500,509,520,537,556,  982,1000,1034,1063,1090,1130,1177,1229,1221,1188,1135,1094],
    [57,  311,330,357,381,416,451,487,520,540,560,580,600,  943,997,1026,1065,1100,1153,1205,1258,1254,1218,1152,1083],
    [108, 274,295,318,350,395,435,466,505,538,570,597,618,  893,986,1019,1051,1093,1154,1224,1277,1269,1225,1170,1080],
    [146, 276,293,319,345,379,415,453,488,514,548,572,601,  893,999,1025,1058,1104,1145,1194,1245,1234,1202,1168,1081],
    [170, 303,319,337,364,383,418,450,475,504,535,554,584,  896,997,1023,1066,1143,1182,1201,1227,1217,1185,1149,1083],
    [189, 321,331,351,371,390,419,452,474,493,517,547,577,  918,1012,1051,1097,1145,1182,1201,1220,1208,1184,1153,1060],
    [208, 326,330,350,371,390,422,448,473,494,513,541,577,  927,1016,1050,1093,1152,1183,1195,1213,1196,1180,1149,1064],
    [222, 322,329,351,372,389,421,447,473,495,514,542,578,  941,1018,1051,1093,1152,1181,1198,1221,1200,1182,1154,1068],
    [250, 329,337,357,377,400,430,452,475,499,519,546,572,  968,1031,1059,1093,1147,1187,1205,1240,1207,1186,1151,1061],
    [264, 342,349,362,380,397,428,452,475,501,528,546,562,  978,1044,1065,1091,1141,1178,1207,1227,1206,1184,1142,1080],
    [282, 359,373,381,399,425,438,454,475,492,512,537,552,  989,1045,1084,1125,1173,1184,1205,1223,1207,1186,1149,1090],
    [303, 371,383,393,411,427,445,460,478,495,515,530,540,  1001,1054,1094,1125,1168,1192,1207,1215,1209,1195,1159,1104],
    [324, 377,386,399,414,431,447,464,477,487,501,513,527,  1009,1064,1090,1120,1151,1180,1202,1212,1206,1194,1160,1100],
    [344, 351,357,383,395,420,441,457,475,493,506,517,534,  979,1005,1019,1040,1073,1105,1128,1148,1145,1135,1110,1072],
  ]
  // Trapezius, near sleeve, lapels and far shoulder. The chest already
  // starts at an angle, so it travels less than the head does.
  const body=[
    [344, 351,357,383,395,420,441,457,475,493,506,517,534, 979,1005,1019,1040,1073,1105,1128,1148,1145,1135,1110,1072],
    [376, 316,329,349,366,399,426,479,516,539,555,563,578, 979,990,1011,1032,1059,1093,1116,1130,1127,1113,1089,1062],
    [400, 263,278,306,337,372,406,438,517,539,563,583,609, 956,982,1027,1052,1080,1103,1123,1145,1140,1125,1098,1050],
    [435, 222,240,274,313,351,395,451,507,558,585,623,662, 931,963,1018,1054,1092,1129,1155,1176,1173,1145,1103,1025],
    [481, 207,216,255,295,334,392,433,506,593,617,648,685, 919,960,1000,1057,1111,1143,1163,1214,1213,1184,1120,1008],
    [540, 187,201,248,301,343,390,468,530,603,633,666,697, 912,949,999,1051,1126,1165,1201,1240,1237,1211,1145,1003],
    [610, 165,178,224,278,327,385,475,536,614,657,673,708, 918,952,1003,1064,1118,1167,1209,1258,1252,1227,1151,1008],
    [700, 139,151,185,234,285,372,475,530,625,663,684,723, 938,969,1005,1062,1112,1154,1214,1262,1258,1230,1156,1045],
    [755, 132,145,184,243,300,375,474,519,627,667,701,738, 949,976,1018,1068,1111,1151,1218,1265,1260,1235,1192,1066],
    [820, 184,198,237,294,357,399,470,504,639,678,721,761, 946,990,1042,1097,1142,1173,1221,1267,1261,1234,1167,1058],
    [903, 254,271,323,374,426,478,516,550,646,706,748,781, 952,989,1074,1118,1158,1196,1225,1273,1268,1229,1168,1054],
    [1023,274,285,340,397,455,511,550,594,658,710,750,795, 960,983,1067,1118,1158,1196,1223,1281,1267,1226,1161,1028]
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
    const sec=sample(y<344?head:body,y)
    const a=sec.slice(1,13),b=sec.slice(13)
    const f=bounds(front,y,48),p=bounds(profile,y,680)
    if(f){a[1]=f[0];a[11]=f[1]}
    if(p){
      b[0]=p[0];b[7]=p[1]
      for(let i=1;i<7;i++)b[i]=min(b[i],b[7]-(7-i))
      for(let i=8;i<12;i++)b[i]=min(b[i],b[7]-(i-7)*6)
    }
    const pivot=mix(450,459,smooth(280,480,y))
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
      data[j+2]=x-48
      data[j+3]=u-680
      data[j+4]=k+v
    }
    // The second view is pitched slightly higher. Calibrate eye, ear and
    // brow height so a feature occupies a single position across both views.
    const offset=smooth(131,170,y)*(1-smooth(292,324,y))
    const brow=4+4*(1-smooth(181,200,y))
    return {data,pivot,yaw,tip:a[7]-pivot,tipZ:(b[7]-U-(a[7]-pivot)*co)/si,offset,brow}
  }
  const slices=Array.from({length:H},(_,y)=>ring(y))
  const neckline=[[300,380,524],[337,385,517],[361,402,518],[384,422,528],
    [397,438,531],[408,459,531],[418,487,526],[423,514,516]]
  const lapels=[[375,418,522],[395,434,539],[425,458,560],[465,486,583],
    [505,506,600],[555,522,610],[615,532,611],[655,537,612],[715,530,617],
    [785,517,626],[875,501,642],[915,548,648]]
  function wardrobe(pixels,side){
    const p=pixels.slice()
    for(let y=310;y<H;y++){
      const [,a,b]=sample(neckline,min(y,423))
      const [,left,right]=sample(lapels,min(915,max(375,y)))
      for(let x=0;x<W;x++){
        const j=(y*W+x)*4
        if(p[j+3]<6)continue
        const X=x+(side?680:48),r=p[j]/255,g=p[j+1]/255,blue=p[j+2]/255
        const value=.23*r+.65*g+.12*blue
        const skin=smooth(.12,.26,r-g)*smooth(.13,.29,r-blue)
        let protect=0
        if(side){
          if(y<385&&X>1010&&X<1240)protect=max(skin,1-smooth(329,378,y+(1100-X)*.56))
        }else if(y<=424&&X>a-3&&X<b+3)protect=max(skin,(1-smooth(375,412,y))*(1-smooth(.37,.57,value)))
        if(y>858)protect=max(protect,skin)
        const tee=side?0:(1-smooth(.24,.39,value))*smooth(376,405,y)*(1-smooth(911,935,y))
          *smooth(left-4,left,X)*(1-smooth(right,right+4,X))
        const material=(1-protect)*smooth(310,329,y)*(1-smooth(949,980,y))
        const black=.029+.137*value**2+.081*value**6
        for(let k=0;k<3;k++){
          const coat=black*(.9+.11*k)+.41*(p[j+k]/255-value)
          const cotton=.654+value*2.13+k*.015
          p[j+k]=mix(p[j+k],255*mix(coat,cotton,tee),material)
        }
      }
    }
    return p
  }
  const textures=[[front,profile]]
  const depth=new Float32Array(W)
  const eyes=[[422-48,207],[513-48,206]]
  function gaze(pixels,tex,dx,dy){
    for(const [x,y] of eyes){
      for(let j=-13;j<=13;j++)for(let i=-23;i<=23;i++){
        const d=1-smooth(.69,1,(i/24)**2+((j+i*.045)/12)**2)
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
    for(let y=0;y<rows;y++){
      const gust=wind*(1-smooth(82,155,y))
      if((home||side)&&!gust)continue
      const base=y*W, {data,pivot,yaw,tip,tipZ,offset,brow}=slices[y]
      const co=cos(yaw*turn),si=sin(yaw*turn)
      const origin=410+mix(pivot-458,0,turn)
      const weight=smooth(.33,.56,turn)
      const occlusion=smooth(.235,.545,turn),rim=.085*sin(turn*Math.PI)
      const projTip=origin+tip*co+tipZ*si
      depth.fill(-Infinity)
      out.fill(0,base*4,(base+W)*4)
      let lastX=0,lastZ=0
      for(let k=0;k<data.length;k+=5){
        const wave=gust*(.61+.45*sin(data[k]*.049+data[k+1]*.027+y*.016+wind))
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
            if(phase<4)u=mix(smooth(.08,.37,turn),u,smooth(2.9,3.62,phase))
            if(phase>9)u*=1-smooth(9,9.32,phase)
            let j=(base+round(a))*4,l=(base+round(b))*4
            const i=(base+x)*4
            if(offset&&phase>3&&phase<9&&weight>0&&weight<1){
              const shift=offset*mix(13,brow,smooth(4.1,6,phase))
                *smooth(3,4,phase)*(1-smooth(8,9,phase))
              j+=round(shift*weight)*W*4
              l-=round(shift*(1-weight))*W*4
            }
            const alpha=mix(f[j+3],p[l+3],u)
            if(alpha<3)continue
            const gain=1+rim*min(1,d/169)
            const ratio=p[l+3]*u/alpha
            out[i]=mix(f[j],p[l],ratio)*gain
            out[i+1]=mix(f[j+1],p[l+1],ratio)*gain
            out[i+2]=mix(f[j+2],p[l+2],ratio)*gain
            out[i+3]=alpha
            depth[x]=d
          }
        }
        lastX=sx;lastZ=z
      }
    }
    if(home&&(dx||dy))gaze(out,f,dx,dy)
  }
  return {draw,width:W,height:H}
}
