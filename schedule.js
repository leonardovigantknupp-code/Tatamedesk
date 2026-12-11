(()=> {
 const DAYS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],KEY='td_appointments';
 const $=s=>document.querySelector(s);
 let appointments=read(),selected=null;
 function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
 const save=()=>localStorage.setItem(KEY,JSON.stringify(appointments));
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(){
  const root=$('#lesson-schedule');if(!root)return;
  let out='<div class="lesson-schedule-wrap"><div class="lesson-schedule"><div class="schedule-head">Horário</div>'+DAYS.map(d=>'<div class="schedule-head">'+d+'</div>').join('');
  for(let hour=7;hour<=21;hour++){
   const time=String(hour).padStart(2,'0')+':00';out+='<div class="schedule-time">'+time+'</div>';
   DAYS.forEach((day,dayIndex)=>{
    const item=appointments.find(a=>a.day===dayIndex&&a.hour===hour);
    if(item)out+='<div class="lesson-slot busy"><span class="slot-status">OCUPADO</span><strong>'+esc(item.name)+'</strong><small>'+time+' – '+String(hour).padStart(2,'0')+':50 · '+esc(item.type)+'</small><button type="button" class="slot-cancel" data-cancel="'+esc(item.id)+'">Cancelar / liberar</button></div>';
    else out+='<button type="button" class="lesson-slot free" data-book="'+dayIndex+'" data-hour="'+hour+'" aria-label="Agendar '+day+' às '+time+'"></button>';
   });
  }
  root.innerHTML=out+'</div></div>';
  root.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',()=>openForm(+b.dataset.book,+b.dataset.hour)));
  root.querySelectorAll('[data-cancel]').forEach(b=>b.addEventListener('click',()=>cancel(b.dataset.cancel)));
 }
 function openForm(day,hour){selected={day,hour};$('#lesson-day-label').textContent=DAYS[day]+' às '+String(hour).padStart(2,'0')+':00';$('#lesson-name').value='';$('#lesson-type').value='Particular';$('#lesson-dialog').showModal();$('#lesson-name').focus()}
 function cancel(id){const item=appointments.find(a=>a.id===id);if(!item||!confirm('Liberar o horário de '+item.name+'?'))return;appointments=appointments.filter(a=>a.id!==id);save();render();if(window.toast)window.toast('Horário liberado')}
 function setup(){
  document.body.insertAdjacentHTML('beforeend',`<dialog id="lesson-dialog"><form method="dialog" id="lesson-form"><div class="modal-head"><div><p class="eyebrow">NOVO AGENDAMENTO</p><h2>Agendar aula</h2></div><button class="icon-btn" value="cancel">×</button></div><p class="muted" id="lesson-day-label"></p><label>Nome do aluno<input id="lesson-name" maxlength="90" required placeholder="Nome do aluno"></label><label>Tipo de aula<select id="lesson-type"><option>Particular</option><option>Experimental</option><option>Turma</option></select></label><div class="modal-actions"><span class="spacer"></span><button class="secondary" value="cancel">Voltar</button><button class="primary" value="default">Salvar agendamento</button></div></form></dialog>`);
  $('#lesson-form').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const name=$('#lesson-name').value.trim();if(!name||!selected)return;if(appointments.some(a=>a.day===selected.day&&a.hour===selected.hour)){alert('Este horário já está ocupado.');$('#lesson-dialog').close();return;}appointments.push({id:crypto.randomUUID(),day:selected.day,hour:selected.hour,name,type:$('#lesson-type').value,createdAt:new Date().toISOString()});save();$('#lesson-dialog').close();render();if(window.toast)window.toast('Aula agendada com sucesso')});
 }
 document.addEventListener('DOMContentLoaded',()=>{setup();render()});
 document.querySelectorAll('.nav[data-view="appointments"]').forEach(b=>b.addEventListener('click',render));
 window.addEventListener('storage',e=>{if(e.key===KEY){appointments=read();render()}});
})();