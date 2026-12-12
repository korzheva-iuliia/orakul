const $=id=>document.getElementById(id),a=$('a'),seek=$('seek'),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let s={i:0,t:[],done:[],auto:true,r:1},pending=0
try{Object.assign(s,JSON.parse(localStorage.orakulCourse||'{}'))}catch{}
function save(){try{localStorage.orakulCourse=JSON.stringify(s)}catch{}}
function draw(){
 $('count').textContent='Пройдено '+s.done.filter(Boolean).length+' из 6'
 $('list').innerHTML=lessons.map(([d,l],j)=>'<button class="'+(s.i===j?'active':'')+'" onclick="selectLesson('+j+',true)"><i>'+(s.done[j]?'✓':'0'+(j+1))+'</i><span>'+l[0]+'<small>'+['Введение','Карта № 9','Карта № 10','Карта № 46','Сочетания','Практика'][j]+'</small></span><small>'+fmt(d)+'</small></button>').join('')
}
function icon(){let paused=a.paused;$('play').ariaLabel=paused?'Слушать':'Пауза';$('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(paused?'M6 3L21 12 6 21Z':'M5 4h5v16H5zM14 4h5v16h-5z')+'"/></svg>'}
function start(){$('error').textContent='';a.play().catch(e=>{if(e.name!='AbortError')$('error').textContent='Нажми ▶ ещё раз или проверь интернет.'})}
function selectLesson(i,run){
 if(i<0||i>5)return
 a.pause();s.i=i;save();let [d,l]=lessons[i]
 $('num').textContent='УРОК 0'+(i+1)+'  /  06';$('title').textContent=$('heading').textContent=l[0]
 $('copy').innerHTML=l.slice(1).map((t,j)=>j%2?'<h3>'+t+'</h3>':'<p>'+t+'</p>').join('')
 $('prev').disabled=!i;$('next').disabled=i===5
 pending=s.t[i]||0;seek.max=d;seek.value=pending;$('time').textContent=fmt(pending);$('end').textContent=fmt(d)
 a.src=i+'.mp3';a.playbackRate=s.r;draw();icon();if(run)start()
}
a.onloadedmetadata=()=>{if(pending)a.currentTime=pending;pending=0;a.playbackRate=s.r}
a.ontimeupdate=()=>{if(!a.readyState||pending||a.ended)return;seek.value=s.t[s.i]=a.currentTime;$('time').textContent=fmt(a.currentTime);save()}
a.onended=()=>{s.done[s.i]=true;s.t[s.i]=0;save();draw();icon();if(s.auto&&s.i<5)selectLesson(s.i+1,true)}
a.onpause=a.onplay=icon
$('play').onclick=()=>a.paused?start():a.pause()
$('prev').onclick=()=>selectLesson(s.i-1,true);$('next').onclick=()=>selectLesson(s.i+1,true)
function jump(t){if(a.readyState)a.currentTime=t;else pending=t}
seek.oninput=()=>jump(+seek.value)
$('back').onclick=()=>jump(Math.max(0,+seek.value-15));$('fwd').onclick=()=>jump(Math.min(+seek.max,+seek.value+15))
$('auto').checked=s.auto;$('auto').onchange=e=>{s.auto=e.target.checked;save()}
$('rate').textContent=s.r+'×';$('rate').onclick=()=>{let rates=[.75,1,1.25,1.5,2];a.playbackRate=s.r=rates[(rates.indexOf(s.r)+1)%5];$('rate').textContent=s.r+'×';save()}
$('read').onclick=()=>$('book').showModal();$('closeBook').onclick=()=>$('book').close()
selectLesson(s.i,false)
