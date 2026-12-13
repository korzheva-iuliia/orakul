const times={"mist": [128.26, 143.27, 151.64, 144.81, 139.99, 150.53, 17.66], "xenia": [107.73, 120.53, 127.19, 120.92, 117.08, 126.72, 15.79], "aidar": [115.75, 129.92, 135.68, 131.16, 127.19, 136.83, 16.13], "eugene": [103.04, 115.54, 121.64, 116.52, 112.0, 123.05, 15.32], "story": [116.86, 130.47, 137.94, 132.69, 127.83, 138.03, 16.34], "velvet": [125.82, 141.23, 147.46, 142.55, 138.24, 148.74, 17.54], "baya": [116.69, 130.39, 137.98, 131.8, 127.4, 137.0, 16.09], "lecture": [113.24, 126.98, 133.67, 128.04, 123.05, 135.21, 16.81], "irina": [137.86, 145.58, 160.77, 151.89, 149.38, 156.46, 18.82], "kseniya": [112.77, 125.91, 133.12, 128.04, 123.35, 133.21, 15.74]};
const oldTimes={"baya": [110.7, 123.5, 129.5, 125.6, 119.7, 128.4, 14.4], "aidar": [113.0, 126.9, 131.9, 129.3, 123.9, 132.8, 14.8], "xenia": [97.4, 107.9, 114.3, 110.0, 104.8, 113.6, 13.4], "eugene": [87.8, 98.4, 104.0, 100.1, 97.0, 103.8, 12.2], "kseniya": [104.4, 117.0, 122.2, 119.0, 113.9, 122.2, 13.6]};
const $=id=>document.getElementById(id),a=$('a'),seek=$('seek'),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let s={v:"mist",p:"",i:0,t:[],done:[],auto:true,r:1},pending=0
try{Object.assign(s,JSON.parse(localStorage.orakulCourse||'{}'))}catch{}
const speaker=$('speaker'),test=$('sample'),levels=[...document.querySelectorAll('#levels button')]
if(location.hash==='#voices')$('voices').open=true
const firstDeep=6
const lastIndex=lessons.length-1
function durations(){return times[s.v].slice(0,6).concat(deepLengths[s.v])}
function lessonFile(i){if(i>=53)return 'study/'+s.p+briefVoice(s.v)+(i+1)+'.m4a';if(i>=10)return 'block/'+s.p+briefVoice(s.v)+(i+1)+'.m4a';return 'v3/'+s.p+s.v+(i<6?i:i+1)+'.m4a'}
function chapterTimes(){return s.i<6?[]:deepMarks[s.v][s.i-6]}
let gate=false
$('waitForMe').checked=s.pauseTask!==false
$('waitForMe').onchange=e=>{s.pauseTask=e.target.checked;save()}
function goPart(k){
 gate=k<chapterTimes().length-1
 const pos=chapterTimes()[k]
 jump(pos)
 if(k===chapterTimes().length-2)$('work').open=true
 start()
}
function notebook(){
 $('long').hidden=s.i<6
 if(s.i<6)return
 gate=(s.t[s.i]||0)<chapterTimes().at(-1)-.5
 const l=lessons[s.i][1]
 $('question').textContent=l.at(-3)
 $('answer').textContent=l.at(-1)
 $('reveal').open=false
 const key='orakul.work.'+s.i
 $('notes').value=''
 $('stored').textContent='Личная запись хранится в этом браузере.'
 try{$('notes').value=localStorage.getItem(key)||''}catch{$('stored').textContent='Хранилище недоступно.'}
 $('notes').oninput=e=>{try{localStorage.setItem(key,e.target.value);$('stored').textContent='Сохранено на этом устройстве'}catch{$('stored').textContent='Запись не сохранилась'}}
 $('cues').innerHTML=chapterTimes().map((t,k)=>'<button onclick="goPart('+k+')"><b>'+fmt(t)+'</b>'+l[k*2]+'</button>').join('')
 $('solution').onclick=()=>goPart(chapterTimes().length-1)
}
function openDeep(i,run=true){
 selectLesson(i,run)
 document.querySelector('article').scrollIntoView()
}
function routeDeep(){
 const i=Number(location.hash.slice(7))-1; if(/^#lesson[0-9]+$/.test(location.hash)&&i>=firstDeep&&i<=lastIndex)openDeep(i,false)
}
window.addEventListener('hashchange',routeDeep)

function reflect(){
 const compact=s.i>=10,voice=compact?briefVoice(s.v):s.v
 for(const o of speaker.options)o.disabled=o.hidden=compact&&!['baya','aidar'].includes(o.value)
 speaker.value=voice
 $('compactInfo').hidden=!compact
 $('tone').hidden=false
 $('current').textContent=speaker.selectedOptions[0].text.split(' ·')[0]+(s.p==='high'?' ↑':s.p==='low'?' ↓':'')
 levels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===s.p)))
 $('hint').textContent='«Карта дня. Коса́. Посмотри на ле́звие косы́…»'
 test.src='v3/'+s.p+voice+'6.m4a'
}
function stopSample(){test.pause();$('listen').textContent='▶ Послушать пример'}
function preview(){
 a.pause();test.currentTime=0;test.playbackRate=s.r
 test.play().catch(e=>{if(e.name!=='AbortError')$('listen').textContent='Повторить загрузку'})
}
test.onplay=()=>$('listen').textContent='Ⅱ Остановить пример'
test.onended=stopSample
$('lit').onclick=e=>{if(e.target.closest('a')){a.pause();stopSample()}}
$('listen').onclick=()=>test.paused?preview():stopSample()
function change(v,p){
 const oldMarks=deepMarks[s.v],old=durations(),demo=!test.paused,playing=!a.paused
 stopSample();if(s.i>=10){s.brief=briefVoice(v);v=s.brief}else{s.full=v};s.v=v;s.p=p
 s.t=s.t.map((t,i)=>{
  if((i>=10)!==(s.i>=10))return t
  if(!t)return 0
  if(i<6)return t*durations()[i]/old[i]
  const before=oldMarks[i-6].concat(old[i]),after=deepMarks[v][i-6].concat(durations()[i])
  const k=Math.max(0,Math.min(before.length-2,before.filter(x=>x<=t).length-1))
  return after[k]+(t-before[k])*(after[k+1]-after[k])/(before[k+1]-before[k])
 })
 reflect();selectLesson(s.i,playing)
 if(demo)preview()
}
speaker.onchange=()=>change(speaker.value,s.p)
levels.forEach(b=>b.onclick=()=>change(s.v,b.dataset.p))
if(!s.v||(!times[s.v]&&s.v!=='irina'))s.v='baya'
if(s.edition!==3){
 const old=(s.edition===2 && oldTimes[s.v])||lessons.map(l=>l[0])
 s.t=s.t.map((t,i)=>t?t*durations()[i]/old[i]:0)
 s.edition=3
}
reflect()
function save(){try{localStorage.orakulCourse=JSON.stringify(s)}catch{}}
function draw(){
 $('count').textContent='Пройдено '+s.done.filter(Boolean).length+' из '+lessons.length
 $('list').innerHTML=lessons.map(([d,l],j)=>(j===53?'<div class=unit>Ленорман</div>':j===89?'<div class=unit>Предсказательный блок · Обида в уроке 11</div>':j===162?'<div class=unit>Две учебные роли · состав уточняется</div>':j===164?'<div class=unit>Тематические занятия</div>':j===0?'<div class=unit>Основы</div>':j===10?'<div class=unit>Мост между блоками</div>':j===11?'<div class=unit>Магический блок · Карты по номерам</div>':j===6?'<div class=unit>Магический блок · Углублённые уроки</div>':'')+'<button class="'+(s.i===j?'active':'')+'" onclick="openDeep('+j+',true)"><i>'+(s.done[j]?'✓':String(j+1).padStart(2,'0'))+'</i><span>'+l[0]+'<small>'+(j>=164?'Тема '+(j-163)+' из 14':j>=162?'Учебная роль':j>=53?(j<89?'Ленорман':'Предсказания')+' · № '+units7[j-53][0]:j>=10?(j===10?'Предсказания · № 108':'Магия · № '+units6[j-10][0]+([12,13].includes(j)?' · номер спорный':'')):['Введение','Карта № 9','Карта № 10','Карта № 46','Сочетания','Практика','Магия · № 9','Магия · № 46','Магия · № 8','Магия · № 14'][j])+'</small></span><small>'+fmt(durations()[j])+'</small></button>').join('');filter6()
}
function filter6(){
 const norm=x=>x.toLowerCase().replaceAll('ё','е').trim()
 const q=norm($('search6').value)
 const section=$('group7').value
 let found=0,j=-1
 for(const b of $('list').children){
  if(b.tagName!=='BUTTON'){b.hidden=!!(section||q);continue}
  j++
  const key=j<6?'base':j===10?'pred':j<53?'magic':j<89?'len':j<162?'pred':j<164?'roles':'topics'
  const text=norm(lessons[j][1][0]+' '+b.querySelector('span small').textContent)
  b.hidden=(section!==''&&key!==section)||!!(q&&!text.includes(q)&&String(j+1)!==q)
  if(!b.hidden&&b.tagName==='BUTTON')found++
 }
 $('empty6').hidden=found>0
}
$('search6').oninput=filter6
$('group7').onchange=()=>{$('search6').value='';filter6();$('list').scrollTop=0}
function icon(){let paused=a.paused;$('play').ariaLabel=paused?'Слушать':'Пауза';$('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(paused?'M6 3L21 12 6 21Z':'M5 4h5v16H5zM14 4h5v16h-5z')+'"/></svg>'}
function start(){stopSample();$('error').textContent='';a.play().catch(e=>{if(e.name!='AbortError')$('error').textContent='Нажми ▶ ещё раз или проверь интернет.'})}
function selectLesson(i,run){
 if(i<0||i>lastIndex)return
 $('error').textContent=''
 if(i!==s.i){$('work').open=false;$('parts').open=false;$('book').scrollTop=0}a.pause()
 if(i>=10&&s.i<10){s.full=s.v;s.v=s.brief||briefVoice(s.v)}
 if(i<10&&s.i>=10)s.v=s.full||s.v
 s.i=i;reflect();save();let [,l]=lessons[i],d=durations()[i]
 $('num').textContent='УРОК '+String(i+1).padStart(2,'0')+'  /  '+String(lessons.length).padStart(2,'0');$('title').textContent=$('heading').textContent=l[0]
 $('copy').innerHTML=l.slice(1).map((t,j)=>j%2?'<h3>'+t+'</h3>':'<p>'+t+'</p>').join('')
 $('prev').disabled=!i;$('next').disabled=i===lastIndex
 pending=s.t[i]||0;seek.max=d;seek.value=pending;$('time').textContent=fmt(pending);$('end').textContent=fmt(d)
 notebook();a.src=lessonFile(i);a.playbackRate=s.r;draw();icon();if(run)start()
}
a.onloadedmetadata=()=>{seek.max=a.duration;$('end').textContent=fmt(a.duration);if(pending)a.currentTime=Math.min(pending,a.duration-.05);pending=0;a.playbackRate=s.r}
a.ontimeupdate=()=>{if(!a.readyState||pending||a.ended)return;seek.value=s.t[s.i]=a.currentTime;$('time').textContent=fmt(a.currentTime);save()
 if(s.i>=6&&s.pauseTask!==false&&!a.paused&&!a.seeking){
  const cut=chapterTimes().at(-1)
  if(a.currentTime<cut-1)gate=true
  if(gate&&a.currentTime>=cut-.22){
   gate=false;a.pause();$('work').open=true
   $('error').textContent='Пауза для практики. Нажми ▶, когда будешь готова сверить ответ.'
  }
 }
 if(s.i>=6&&$('parts').open){
  let k=chapterTimes().filter(t=>t<=a.currentTime).length-1
  Array.from($('cues').children).forEach((b,j)=>b.setAttribute('aria-current',j===k))
 }}
a.onended=()=>{s.done[s.i]=true;s.t[s.i]=0;save();draw();icon();if(s.auto&&s.i<lastIndex)selectLesson(s.i+1,true)}
a.onpause=a.onplay=icon
$('play').onclick=()=>a.paused?start():a.pause()
$('prev').onclick=()=>selectLesson(s.i-1,true);$('next').onclick=()=>selectLesson(s.i+1,true)
function jump(t){gate=s.i>=6&&t<chapterTimes().at(-1)-.5;if(a.readyState)a.currentTime=t;else pending=t}
seek.oninput=()=>jump(+seek.value)
$('back').onclick=()=>jump(Math.max(0,+seek.value-15));$('fwd').onclick=()=>jump(Math.min(+seek.max,+seek.value+15))
$('auto').checked=s.auto;$('auto').onchange=e=>{s.auto=e.target.checked;save()}
function speed(rate){
 s.r=rate
 a.playbackRate=test.playbackRate=rate
 $('rate').textContent=String(rate).replace('.',',')+'×'
 $('pace').setAttribute('aria-pressed',String(rate===.9))
 $('pace').textContent=rate===.9?'Вернуть обычную скорость · 1×':'Плавное чтение · 0,9×'
 save()
}
$('pace').onclick=()=>speed(s.r===.9?1:.9)
$('rate').onclick=()=>{let rates=[.75,.9,1,1.1,1.25,1.5,2];speed(rates[(rates.indexOf(s.r)+1)%rates.length])}
speed(s.r)
$('read').onclick=()=>$('book').showModal();$('closeBook').onclick=()=>$('book').close()
selectLesson(s.i,false);routeDeep()
