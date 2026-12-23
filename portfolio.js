(() => {
  'use strict'
  const $ = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const root = document.documentElement
  const gh = 'https://github.com/snadiok4923A/'
  const pages = 'https://snadiok4923a.github.io/'
  // Published projects link to their front end. Source-only work goes to GitHub.
  const projects = [
    ['Krishiveda','Krishiveda','Follow a rice plant from grain to root in an interactive 3D field.','React Three.js agriculture'],
    ['ThoughtFlow','Thought_Flow2','Turn AI conversations into notes you can connect on a mind map.','React browser extension study'],
    ['QuestionFlow','QuestionFlow','Extract questions from documents and study them one at a time.','TypeScript PDF DOCX ChatGPT'],
    ['Agri Dr','Agri_Dr','Plan fieldwork, check the forecast and explore rice diseases and pests.','React Supabase AI machine learning'],
    ['Anantachitra','ANANTACHITRA','Search, preview and download high-resolution wallpapers.','React gallery'],
    ['AAX Music','AAX-Music','A music player with relaxation, techno and YouTube playlists.','JavaScript audio'],
    ['SoundSpace','SPACE','Explore music genres as a network of planets.','React D3 visualization'],
    ['SkillRank','Daksha','Compare a sample career profile with skills for a target role.','React prototype'],
    ['Farm dashboard','Dashbord_krisi','Explore a sample farm’s financials, crops and irrigation schedule.','TypeScript dashboard'],
    ['Nebula','TANTRAVEDA','A digital resource library with a black hole animation.','React GSAP'],
    ['PyMind','Python_Hub','Practice Python with 20 quiz questions across four levels.','JavaScript education'],
    ['InternBoard','Internship','Filter fictional internships on a responsive job board.','JavaScript'],
    ['InternBoard portal','internship-integration','A full stack internship search and application portal.','Node SQLite',false],
    ['Task Manager','Task-Manager-','Track tasks, deadlines and priorities on a personal dashboard.','MERN React MongoDB',false],
    ['ThoughtFlow Classic','Thought_Flow','An earlier visual workspace for branching notes.','React'],
    ['MyWeb','MyWeb','A directory of websites, project details and shortcuts.','React'],
    ['AatmikX','AatmikX','My earlier portfolio for design, music and game development.','HTML CSS'],
    ['AtmikX 2','AtmikX_2','A portfolio built around a 3D double helix.','React Three.js'],
    ['Portfo','Portfo','An interactive portfolio exploring typography and motion.','React TypeScript'],
  ].map(p => [...p.slice(0,4),'Websites',p[4] !== false])
  for (const [name,repo,description] of [
    ['FocusFlow','FocusFlow','Manage tasks and habits, then export productivity statistics.'],
    ['Smart Expense','Smart-Expense','Record daily expenses and review spending.'],
    ['PixelForge','PixelForge','Create color palettes, check contrast and export CSS variables.'],
    ['ClipCraft','ClipCraft','Index video, audio and images in a searchable media library.'],
    ['DevVault','DevVault','Organize code snippets and inspect source directories.'],
    ['TraceNest','TraceNest','Review log files for errors and incident patterns.'],
    ['StudySphere','StudySphere','Plan subjects, deadlines and study sessions.'],
    ['Internship API','Internship_api','Manage fictional internship listings through a REST API.']
  ]) projects.push([name,repo,description,repo==='Internship_api'?'Node SQLite':'Python CLI','Tools',false])
  projects.push(
    ['2D Racing','2D-Racing-Game','A browser racing game built with HTML, CSS and JavaScript.','JavaScript','Games',true],
    ['Cyber Guess','Game','A number guessing game for the browser.','JavaScript','Games',true],
    ['The Last Lighthouse','Last-Lighthouse','Decode five transmissions as the last keeper of a lighthouse.','Python adventure','Games',false],
    ['EchoVault','EchoVault','Collect echo shards and escape a maze before your memory runs out.','Python puzzle','Games',false],
    ['MathQuest','MathQuest','Play ten rounds of arithmetic practice in the terminal.','Python education','Games',false]
  )
  const live = repo => pages + repo + '/' + (repo === '2D-Racing-Game' ? '2D%20Racing.html' : '')
  $('.featured').innerHTML = projects.slice(0,3).map(([name,repo,description]) =>
    '<a class="card" href="'+live(repo)+'"><div class="art"></div><h3>'+name+'</h3><p>'+description+'</p></a>'
  ).join('')
  for(const link of all('a[href^="https:"]')){
    link.target='_blank'
    link.rel='noopener noreferrer'
  }

  const archive = $('#archive'), search = $('input[type=search]'), result = $('.results')
  let filter = 'All'
  function list(){
    for (const b of all('.filters button')) b.setAttribute('aria-pressed',b.textContent===filter)
    const query = search.value.toLowerCase().trim().split(/\s+/)
    result.innerHTML = projects.filter(p => (filter==='All' || p[4]===filter) &&
      query.every(word=>p.slice(0,4).join(' ').toLowerCase().includes(word)))
      .map(([name,repo,description,,type,hosted]) =>
        '<article class="entry"><h3>'+name+'</h3><p>'+description+'</p><div>'+
        (hosted ? '<a href="'+live(repo)+'" target="_blank" rel="noopener noreferrer" aria-label="Visit '+name+'">'+(hosted&&type==='Games'?'Play':'Visit')+'</a>' : '')+
        '<a href="'+gh+repo+'" target="_blank" rel="noopener noreferrer" aria-label="Source for '+name+'">GitHub</a></div></article>'
      ).join('') || '<p>No matches. Try another name or technology.</p>'
    result.scrollTop=0
  }
  search.addEventListener('input',list)
  for(const b of all('.filters button')) b.onclick=()=>{filter=b.textContent;list()}

  const nav = $('#navigation'), menu = $('.menu')
  function toggleMenu(open){
    nav.classList.toggle('open',open)
    menu.setAttribute('aria-expanded',open)
    menu.querySelector('path').setAttribute('d',open?'M5 5l14 14M5 19 19 5':'M3 8h18M3 16h18')
  }
  menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
  addEventListener('pointerdown',e=>{if(!e.target.closest('header'))toggleMenu(false)})
  addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
  for(const b of all('[data-open]')) b.onclick=()=>{
    toggleMenu(false)
    const dlg=$('#'+b.dataset.open)
    if (dlg===archive) {search.value='';filter=b.dataset.category||'All'; list()}
    dlg.showModal()
  }
  for(const dlg of all('dialog')){
    dlg.querySelector('.close').onclick=()=>dlg.close()
    dlg.onclick=e=>{
      if(e.target!==dlg)return
      const r=dlg.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
    }
  }
  let noticeTimer
  const notice=$('.notice')
  for(const b of all('[data-copy]')) b.onclick=async()=>{
    const text=b.dataset.copy
    const host=b.closest('dialog')||document.body
    host.append(notice)
    try{await navigator.clipboard.writeText(text); notice.textContent='Copied '+text}
    catch{notice.textContent=text;const range=document.createRange();range.selectNodeContents(notice);getSelection().removeAllRanges();getSelection().addRange(range)}
    clearTimeout(noticeTimer)
    noticeTimer=setTimeout(()=>notice.textContent='',2600)
  }
  function theme(){
    const light=root.dataset.theme==='light'
    $('.theme').setAttribute('aria-label','Switch to '+(light?'dark':'light')+' mode')
    $('.theme use').setAttribute('href',light?'#moon':'#sun')
    $('meta[name=theme-color]').content=light?'#f3f3fb':'#07070d'
  }
  theme()
  $('.theme').onclick=()=>{
    root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
    try{localStorage.setItem('sp-theme',root.dataset.theme)}catch{}
    theme()
  }
  const sections=all('main section'),positions=[0,1,2.3,3.4,4.5]
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let step=0, current=-1, pending=false
  const setSection=i=>{
    if(i===current)return
    current=i
    for(const [j,section] of sections.entries()) section.inert=i!==j
    for(const a of all('nav a')){
      if(a.hash==='#'+sections[i].id)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    $('#showcase').classList.toggle('active',i>=2)
    $('.pager').inert=i<2
  }
  function go(id,smooth=true){
    const i=sections.findIndex(s=>'#'+s.id===id)
    if(i<0)return
    toggleMenu(false)
    window.scrollTo({top:step*positions[i],behavior:smooth&&!reduce.matches?'smooth':'instant'})
  }
  for(const a of all('a[href^="#"]'))a.onclick=e=>{
    e.preventDefault()
    if(location.hash!==a.hash)history.pushState(null,'',a.hash)
    go(a.hash)
  }
  addEventListener('popstate',()=>go(location.hash||'#home',false))
  let start=null
  addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
  addEventListener('touchend',e=>{
    if(!start||current<2||$('dialog[open]'))return
    const touch=e.changedTouches[0], dx=touch.clientX-start.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(touch.clientY-start.clientY)*1.8){
      go('#'+sections[Math.min(4,Math.max(2,current-Math.sign(dx)))].id)
    }
    start=null
  },{passive:true})
  addEventListener('keydown',e=>{
    if(current<2||$('dialog[open]')||e.altKey||e.metaKey)return
    const d=({'ArrowRight':1,'ArrowLeft':-1})[e.key]
    if(d){e.preventDefault();go('#'+sections[Math.min(4,Math.max(2,current+d))].id)}
  })

  const stage=$('.stage'), title=$('h1'), actor=$('#actor'), track=$('.track'), show=$('#showcase'),
    about=$('#about'), home=$('#home'), lines=all('.bio>*'), aura=$('.aura'), sky=$('#sky')
  // The track is tied to native scroll. No wheel events are intercepted.
  const clamp=x=>Math.min(1,Math.max(0,x))
  function smooth(a,b,p){const t=clamp((p-a)/(b-a)); return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t
  let w,h,topY,aw,bioWidth,small,head
  const scene=window.createScene?.()
  function measure(){
    w=stage.clientWidth; h=stage.clientHeight
    step=($('main').offsetHeight-h)/4.5
    head=$('header').offsetHeight
    small=matchMedia('(max-width:780px),(max-aspect-ratio:4/5)').matches && !(w>h&&h<=520)
    title.style.fontSize=''
    const font=parseFloat(getComputedStyle(title).fontSize)
    title.style.fontSize=Math.min(font*(w*.91/title.offsetWidth),h*(small?.17:.256))+'px'
    topY=title.offsetTop+title.offsetHeight*(small?.6:.56)
    aw=actor.offsetWidth
    bioWidth=small?Math.min(w*.7,h*(w/h>=.75?.46:.57)):Math.min(w*.52,h*.78)
    scene?.resize(w,h)
    layout()
  }
  function layout(){
    pending=false
    const p=scrollY/step||0
    const i=p<.51?0:p<1.86?1:p<2.85?2:p<3.95?3:4
    setSection(i)
    const t=reduce.matches?positions[i]:p
    const turn=smooth(.05,.94,t), breakup=smooth(1.28,2.23,t)
    const fade=1-smooth(.02,.55,t)
    home.style.opacity=fade
    title.style.transform='translate(-50%,'+(-100*(1-fade))+'%)'
    const bioAlpha=smooth(.35,.85,t)*(1-smooth(1.26,1.69,t))
    about.style.opacity=bioAlpha
    lines.forEach((el,j)=>{
      const u=smooth(.33+j*.055,.78+j*.046,t)
      el.style.transform='translateY('+((1-u)*100-smooth(.97,1.65,t)*26)+'px)'
      el.style.opacity=u
    })
    const x=mix(w*.5,small?w*.5:w*.25,turn)
    const y=mix(topY,small?head+2:Math.max(head+10,h*.16),turn)
    const size=mix(aw,bioWidth,turn)
    actor.style.transform='translateX(-50%) translate('+(x-w/2)+'px,'+y+'px) scale('+size/aw+')'
    actor.style.top='0'
    const fadeEnd=Math.min(y+size*1.32,mix(small?Math.min(h*.84,$('.intro').offsetTop+8):h*1.075,small?$('.bio').offsetTop-5:h*1.065,turn))
    const end=(fadeEnd-y)/(size*4/3)*100
    actor.style.maskImage='linear-gradient(black '+(end-(small?20:16))+'%,transparent '+end+'%)'
    actor.style.opacity=1-smooth(.025,.43,breakup)
    aura.style.opacity=1-.67*breakup
    sky.style.opacity=1-.91*turn
    show.style.opacity=smooth(1.85,2.24,t)
    const slide=smooth(2.44,3.26,t)+smooth(3.54,4.36,t)
    track.style.transform='translate3d('+(-100*slide)+'%,0,0)'
    scene?.pose({turn,slide,breakup,small,x,y,size,fadeEnd,head,reduce:reduce.matches})
  }
  addEventListener('resize',measure)
  reduce.addEventListener('change',measure)
  // If scrolling ends halfway through a transition, finish it. Positions
  // inside each reading zone are left alone, including small touch scrolls.
  let settleTimer, previousY=scrollY, forward=true
  function settle(){
    if(document.querySelector('dialog[open]')||reduce.matches||!step)return
    const p=scrollY/step
    const intervals=[[.22,.81],[1.36,2.18],[2.51,3.22],[3.61,4.32]]
    const gap=intervals.findIndex(([a,b])=>p>a&&p<b)
    if(gap<0)return
    const to=gap+Number(forward)
    window.scrollTo({top:step*positions[to],behavior:'smooth'})
  }
  addEventListener('scroll',()=>{
    if(!pending){pending=true;requestAnimationFrame(layout)}
    if(scrollY!==previousY)forward=scrollY>previousY
    previousY=scrollY
    clearTimeout(settleTimer)
    settleTimer=setTimeout(settle,380)
  },{passive:true})
  measure()
  document.fonts.ready.then(()=>{measure();if(location.hash)go(location.hash,false)})
})()
