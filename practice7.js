;(()=>{
const D=$('day7'),P=$('pick7'),A=$('am7'),B=$('pm7'),S=$('status7'),H=$('past7')
const today=new Date()
D.value=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10)
let entries={}
try{entries=JSON.parse(localStorage.oracleJournal7||'{}')}catch{}
P.add(new Option('Выбери карту',''))
CARDS.map((r,i)=>i).sort((a,b)=>deckTabs[a]-deckTabs[b]||deckNums[a]-deckNums[b]).forEach(i=>{
 const tab=['Ленорман','Прогноз','Магия','Учебная роль'][deckTabs[i]]
 P.add(new Option(tab+' · '+CARDS[i][0],CARDS[i][0]))
})
function history7(){
 H.replaceChildren()
 Object.keys(entries).sort().reverse().forEach(date=>{
 const btn=document.createElement('button')
 btn.textContent=date.split('-').reverse().join('.')+' · '+(entries[date][0]||'Заметка')+(entries[date][2]?' ✓':'')
 btn.onclick=()=>{D.value=date;loadDay();D.scrollIntoView({block:'center'})}
 H.append(btn)
 })
}
function loadDay(){
 if(!D.value)return
 const row=entries[D.value]||['','','']
 P.value=row[0];A.value=row[1];B.value=row[2]
 S.textContent='Записи хранятся только в этом браузере на этом устройстве.'
}
function write(){
 if(!D.value){S.textContent='Выбери дату для записи';return}
 const row=[P.value,A.value,B.value]
 if(row.some(Boolean))entries[D.value]=row
 else delete entries[D.value]
 try{localStorage.oracleJournal7=JSON.stringify(entries);S.textContent='Сохранено в этом браузере на этом устройстве.'}catch{S.textContent='Сохранить не удалось. Скопируй запись.'}
 history7()
}
D.onchange=loadDay;P.onchange=A.oninput=B.oninput=write
history7();loadDay()
$('week7').onclick=()=>{$('journal').open=false;openDeep(176,false)}
const schemes=[
 ['Пара','Как ответить на приглашение? Слева ситуация, справа совет.',[1,2],['Ситуация','Совет'],['Письмо','Букет'],'Письмо обозначает переписку. Букет советует ответить доброжелательно. Даже если отказываешься, поблагодари за приглашение.',169],
 ['Три блока','Почему я откладываю ответ на предложение?',[1,2,3],['Событие','Реакция','Символ'],['Письмо','Страх','Замок'],'Предложение уже пришло. Страх замедляет ответ. Замок предлагает выяснить условие, без которого ты не готова согласиться. Например, уточни рабочие часы.',167],
 ['Крест','Как начать принимать заказы? Начни с центра.',[5,4,6,2,8],['Тема','Помеха','Помощь','Цель','Шаг'],['Работа','Страх','Собака','Солнце','Письмо'],'Показать работу мешает страх оценки. Попроси знакомого посмотреть образец и отправь его вместе с описанием услуги первому клиенту.',176],
 ['Звезда','Что подготовить перед первой ярмаркой? Читай ряды сверху вниз.',[1,2,3,5,7,8,9],['Навык','Время','Бюджет','Цель','Опора','Риск','Действие'],['Книга','Время','Монеты','Сад','Собака','Иллюзии','Всадник'],'Изучи правила участия, проверь срок и расходы. Цель — выйти к людям. Попроси друга проверить ожидания и отправь приглашения заранее.',176],
 ['Петля','Почему запросы остаются без ответа? От верхней карты иди по часовой стрелке, затем в центр.',[2,6,9,7,4,5],['Повод','Реакция','Привычка','Выгода','Цена','Выход'],['Письмо','Страх','Бездействие','Остуда','Крысы','Ключ'],'Назвать цену страшно. Молчание ненадолго успокаивает, но заказы теряются. Подготовь шаблон с ценой и сроками. Через неделю сравни число запросов и ответов.',176]
]
const menu=$('scheme7'),board=$('board7')
schemes.forEach(([name],i)=>menu.add(new Option(name,i)))
menu.onchange=()=>{
 const [,prompt,order,labels,names,solution,n]=schemes[menu.value]
 $('prompt7').textContent=prompt;board.replaceChildren()
 order.forEach((place,i)=>{
 const box=document.createElement('div'),role=document.createElement('small'),name=document.createElement('b')
 role.textContent=(i+1)+' · '+labels[i];name.textContent=names[i]
 box.style.gridArea=(1+Math.floor((place-1)/3))+' / '+(1+(place-1)%3)
 box.append(role,name);board.append(box)
 })
 $('model7').textContent=solution;$('model7').parentElement.open=false
 $('learn7').onclick=()=>{$('layouts').open=false;openDeep(n-1,false)}
}
menu.onchange()
function route(){const hash=location.hash.slice(1);if(['layouts','journal'].includes(hash)){$(hash).open=true;$(hash).scrollIntoView()}}
route();window.addEventListener('hashchange',route)
})()
