const times={"baya": [110.7, 123.5, 129.5, 125.6, 119.7, 128.4, 14.4], "aidar": [113.0, 126.9, 131.9, 129.3, 123.9, 132.8, 14.8], "xenia": [97.4, 107.9, 114.3, 110.0, 104.8, 113.6, 13.4], "eugene": [87.8, 98.4, 104.0, 100.1, 97.0, 103.8, 12.2], "kseniya": [104.4, 117.0, 122.2, 119.0, 113.9, 122.2, 13.6]};
const $=id=>document.getElementById(id),a=$('a'),seek=$('seek'),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let s={v:"baya",p:"",i:0,t:[],done:[],auto:true,r:1},pending=0
try{Object.assign(s,JSON.parse(localStorage.orakulCourse||'{}'))}catch{}
const speaker=$('speaker'),test=$('sample'),levels=[...document.querySelectorAll('#levels button')]
if(location.hash==='#voices')$('voices').open=true
function durations(){return s.v==='irina'?lessons.map(l=>l[0]):times[s.v]}
function reflect(){
 speaker.value=s.v
 $('tone').hidden=s.v==='irina'
 $('current').textContent=speaker.selectedOptions[0].text.split(' ·')[0]+(s.v==='irina'?'':s.p==='high'?' ↑':s.p==='low'?' ↓':'')
 levels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===s.p)))
 $('hint').textContent=s.v==='irina'?'Первые 14 секунд исходного урока «Коса».':'«Карта дня. Коса́. Посмотри на ле́звие косы́…»'
 test.src=s.v==='irina'?'2.mp3':s.p+s.v+'6.m4a'
}
function stopSample(){test.pause();$('listen').textContent='▶ Послушать пример'}
function preview(){
 a.pause();test.currentTime=0
 test.play().catch(e=>{if(e.name!=='AbortError')$('listen').textContent='Повторить загрузку'})
}
test.onplay=()=>$('listen').textContent='Ⅱ Остановить пример'
test.onended=stopSample
test.ontimeupdate=()=>{if(s.v==='irina'&&test.currentTime>=14)stopSample()}
$('listen').onclick=()=>test.paused?preview():stopSample()
function change(v,p){
 const old=durations(),demo=!test.paused,playing=!a.paused
 stopSample();s.v=v;s.p=p
 s.t=s.t.map((t,i)=>t? t*durations()[i]/old[i]:0)
 reflect();selectLesson(s.i,playing)
 if(demo)preview()
}
speaker.onchange=()=>change(speaker.value,s.p)
levels.forEach(b=>b.onclick=()=>change(s.v,b.dataset.p))
if(!s.v||(!times[s.v]&&s.v!=='irina'))s.v='baya'
if(!s.edition){s.t=s.t.map((t,i)=>t?t*durations()[i]/lessons[i][0]:0);s.edition=2}
reflect()
function save(){try{localStorage.orakulCourse=JSON.stringify(s)}catch{}}
function draw(){
 $('count').textContent='Пройдено '+s.done.filter(Boolean).length+' из 6'
 $('list').innerHTML=lessons.map(([d,l],j)=>'<button class="'+(s.i===j?'active':'')+'" onclick="selectLesson('+j+',true)"><i>'+(s.done[j]?'✓':'0'+(j+1))+'</i><span>'+l[0]+'<small>'+['Введение','Карта № 9','Карта № 10','Карта № 46','Сочетания','Практика'][j]+'</small></span><small>'+fmt(durations()[j])+'</small></button>').join('')
}
function icon(){let paused=a.paused;$('play').ariaLabel=paused?'Слушать':'Пауза';$('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(paused?'M6 3L21 12 6 21Z':'M5 4h5v16H5zM14 4h5v16h-5z')+'"/></svg>'}
function start(){stopSample();$('error').textContent='';a.play().catch(e=>{if(e.name!='AbortError')$('error').textContent='Нажми ▶ ещё раз или проверь интернет.'})}
function selectLesson(i,run){
 if(i<0||i>5)return
 a.pause();s.i=i;save();let [,l]=lessons[i],d=durations()[i]
 $('num').textContent='УРОК 0'+(i+1)+'  /  06';$('title').textContent=$('heading').textContent=l[0]
 $('copy').innerHTML=l.slice(1).map((t,j)=>j%2?'<h3>'+t+'</h3>':'<p>'+t+'</p>').join('')
 $('prev').disabled=!i;$('next').disabled=i===5
 pending=s.t[i]||0;seek.max=d;seek.value=pending;$('time').textContent=fmt(pending);$('end').textContent=fmt(d)
 a.src=s.v==='irina'?i+'.mp3':s.p+s.v+i+'.m4a';a.playbackRate=s.r;draw();icon();if(run)start()
}
a.onloadedmetadata=()=>{seek.max=a.duration;$('end').textContent=fmt(a.duration);if(pending)a.currentTime=Math.min(pending,a.duration-.05);pending=0;a.playbackRate=s.r}
a.ontimeupdate=()=>{if(!a.readyState||pending||a.ended)return;seek.value=s.t[s.i]=a.currentTime;$('time').textContent=fmt(a.currentTime);save()}
a.onended=()=>{s.done[s.i]=true;s.t[s.i]=0;save();draw();icon();if(s.auto&&s.i<5)selectLesson(s.i+1,true)}
a.onpause=a.onplay=icon
$('play').onclick=()=>a.paused?start():a.pause()
$('prev').onclick=()=>selectLesson(s.i-1,true);$('next').onclick=()=>selectLesson(s.i+1,true)
function jump(t){if(a.readyState)a.currentTime=t;else pending=t}
seek.oninput=()=>jump(+seek.value)
$('back').onclick=()=>jump(Math.max(0,+seek.value-15));$('fwd').onclick=()=>jump(Math.min(+seek.max,+seek.value+15))
$('auto').checked=s.auto;$('auto').onchange=e=>{s.auto=e.target.checked;save()}
$('rate').textContent=s.r+'×';$('rate').onclick=()=>{let rates=[.75,.9,1,1.1,1.25,1.5,2];a.playbackRate=s.r=rates[(rates.indexOf(s.r)+1)%5];$('rate').textContent=s.r+'×';save()}
$('read').onclick=()=>$('book').showModal();$('closeBook').onclick=()=>$('book').close()
selectLesson(s.i,false)
