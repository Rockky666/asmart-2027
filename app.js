const one = selector => document.querySelector(selector);
const forecasts = {
  leads: ["Ответ приведёт клиентов", "В новом году первый разговор с клиентом начнётся ещё до звонка. На вашем сайте он увидит решение своей задачи.", "Выберите вопрос, который вам часто задают. Добавьте на сайт ответ, пример работы и форму заявки."],
  sales: ["Больше заказов с телефона", "В новом году покупатели успеют оформить заказ, пока остывает утренний кофе. А в корзинах останется меньше забытых товаров.", "Оформите заказ со смартфона. Уберите из формы поля, без которых можно принять заказ."],
  launch: ["Премьера соберёт гостей", "Ваш новый продукт найдёт первых поклонников ещё до старта продаж. Их вопросы подскажут, что особенно важно на запуске.", "Соберите на одной странице демонстрацию продукта, условия запуска и форму предзаказа."],
  brand: ["Вас узнают с первого взгляда", "В новом году у вашего бренда появится узнаваемая деталь. Клиенты начнут замечать её и в рекламе, и на сайте.", "Создайте фирменную иллюстрацию. Используйте её в объявлении и на странице, куда оно ведёт."],
  loyalty: ["Вас снова выберут", "В новом году у ваших клиентов появится повод снова заглянуть к вам. Иногда достаточно напомнить о любимом товаре в нужный момент.", "Добавьте в личный кабинет кнопку повтора заказа, чтобы клиенту не пришлось собирать корзину заново."]
};
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = one('.snow');
const goal = one('#goal');
const scene = one('#swirl');
const sky = one('#snowfall');
const air = sky.getContext('2d');
const glass = scene.getContext('2d');
const particles = [];
let flakes = [], snow = !motion.matches, frame, lastTime = 0;
const rand = (low, high) => low + Math.random() * (high - low);

function measure(canvas, ctx) {
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.setTransform(scale,0,0,scale,0,0);
}
function resize() {
  measure(sky,air);
  measure(scene,glass);
  flakes = Array.from({length:Math.round(sky.clientWidth/10)},()=>({
    x:rand(0,sky.clientWidth),y:rand(0,sky.clientHeight),speed:rand(6,23),
    r:Math.pow(Math.random(),3)*2.1+.6,alpha:rand(.22,.82),phase:rand(0,6)
  }));
}
function wake(){if (!frame) frame=requestAnimationFrame(draw)}
function draw(t) {
  frame = 0;
  const dt = Math.min(.05,(t-lastTime)/1000);
  lastTime = t;
  const width=sky.clientWidth, height=sky.clientHeight;
  air.clearRect(0,0,width,height);
  if(snow){
    air.fillStyle='#e2f5ff';
    for (const f of flakes) {
      f.y += dt*f.speed;
      if(f.y>height+5){ f.y=-5; f.x=rand(0,width) }
      const x=f.x+Math.sin(t/2800+f.phase)*21;
      air.globalAlpha = f.alpha * (x<width*.48 && f.y>height*.2 && f.y<height*.78 ? .32 : 1);
      air.beginPath();
      air.arc(x,f.y,f.r,0,Math.PI*2);
      air.fill();
    }
  }
  const size=scene.clientWidth;
  glass.clearRect(0,0,size,size);
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.age+=dt;
    p.vx*=Math.exp(-2*dt);
    p.vy+=dt*1.1;
    p.x+=dt*p.vx;
    p.y+=dt*p.vy;
    if(p.age>2.4 || p.y>1){particles.splice(i,1);continue}
    glass.globalAlpha=Math.min(1,(2.4-p.age)*1.25);
    glass.fillStyle=p.color;
    glass.beginPath();
    glass.arc(p.x*size,p.y*size,p.r,0,2*Math.PI);
    glass.fill();
  }
  if(snow || particles.length)wake();
}
function weather(enabled){
  snow=enabled;
  toggle.setAttribute('aria-checked',String(snow));
  wake();
}
resize();
new ResizeObserver(resize).observe(one('.page'));
window.addEventListener('resize',resize);
weather(snow);
toggle.onclick=()=>weather(!snow);
motion.addEventListener('change',()=>weather(!motion.matches));
function shake(){
  if(!motion.matches) {
    particles.length=0;
    for(let i=0;i<420;i++)particles.push({x:rand(.17,.83),y:rand(.64,.92),vx:rand(-.9,.9),vy:rand(-1.5,-.35),age:0,r:rand(.5,2.65),color:i%7?'#fff':'#fff0a7'});
    wake();
  }
  scene.animate([{background:'transparent'},{background:'#fffac43d',offset:.2},{background:'transparent'}],{duration:700});
}
one('.shake').onclick=shake;
goal.onchange=()=>{
  goal.removeAttribute('aria-invalid');
  one('#error').hidden=true;
};
one('#initial form').onsubmit=event=>{
  event.preventDefault();
  if(!goal.value){
    goal.setAttribute('aria-invalid','true');
    one('#error').hidden=false;
    goal.focus();
    return;
  }
  const [title, prediction, advice]=forecasts[goal.value];
  one('#result h2').textContent=title;
  one('.prediction').textContent=prediction;
  const label=document.createElement('strong');
  label.textContent='Первый шаг. ';
  one('.advice').replaceChildren(label,advice);
  one('#initial').hidden=true;
  one('#result').hidden=false;
  one('#result h2').focus({preventScroll:true});
  shake();
  if(one('.actions').getBoundingClientRect().bottom > innerHeight)one('.actions').scrollIntoView({block:'end'});
};
one('.again').onclick=()=>{
  one('#result').hidden=true;
  one('#initial').hidden=false;
  goal.focus({preventScroll:true});
};
const modal=one('dialog');
document.querySelectorAll('.about, .about-mobile').forEach(button=>button.onclick=()=>modal.showModal());
one('.close').onclick=()=>modal.close();
modal.onclick=e=>{
  const box=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom))modal.close();
};

// Demo only. Check inputs in memory and discard them on completion or close.
const requestDialog = one('#request');
const requestForm = one('#request-form');
const fields = [...requestForm.querySelectorAll('input')];
const requestTitle = one('#request-title');
const requestInfo = one('#request-info');
const initialTitle = requestTitle.textContent;
const requestMode = one('#request-mode');
const requestDone = one('#request-done');
const goalNote = one('#request-goal');

function fieldError(input) {
  const value = input.value.trim();
  if (input.id === 'visitor') {
    if (!value) return 'Введите имя.';
    if (!/^\p{L}[\p{L}\p{M}]*(?:[ ’‘\u0027-]+\p{L}[\p{L}\p{M}]*)*$/u.test(value))
      return 'Укажите имя без цифр и лишних символов.';
  } else if (input.id === 'phone') {
    if (!value) return 'Введите номер телефона.';
    const digits = value.replace(/\D/g,'');
    if (!/^\+?[\d\s()-]+$/.test(value) || !/^(?:[^()]*|[^()]*\(\d{1,5}\)[^()]*)$/.test(value)
        || digits.length < 10 || digits.length > 15 || /^(\d)\1+$/.test(digits)
        || (value.startsWith('+7') && digits.length !== 11))
      return 'Проверьте номер. Например, +7 (999) 123-45-67.';
  } else {
    if (!value) return 'Введите электронную почту.';
    if (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value)
        || value.includes('..') || value.startsWith('.') || value.includes('.@'))
      return 'Проверьте адрес. Например, anna@example.com.';
  }
  return '';
}
function setError(input, message) {
  const hint = one('#' + input.id + '-error');
  hint.textContent = message;
  hint.hidden = !message;
  if (message) input.setAttribute('aria-invalid','true');
  else input.removeAttribute('aria-invalid');
}
fields.forEach(input => input.addEventListener('input', () => {
  if (input.hasAttribute('aria-invalid')) setError(input, fieldError(input));
}));
one('.apply').onclick = () => {
  goalNote.hidden = !goal.value;
  goalNote.textContent = goal.value ? 'Цель — ' + goal.selectedOptions[0].textContent.toLowerCase() : '';
  requestDialog.showModal();
  requestDialog.scrollTop = 0;
  fields[0].focus({preventScroll:true});
};
requestForm.onsubmit = event => {
  event.preventDefault();
  fields.forEach(input => setError(input,fieldError(input)));
  const invalid = fields.find(input => input.hasAttribute('aria-invalid'));
  if (invalid) {
    invalid.focus();
    invalid.scrollIntoView({block:'nearest'});
    return;
  }
  requestForm.reset();
  requestForm.hidden = true;
  requestMode.hidden = true;
  requestInfo.hidden = true;
  requestDialog.removeAttribute('aria-describedby');
  requestTitle.textContent = 'Заявка отправлена';
  requestDone.hidden = false;
  requestDone.querySelector('button').focus();
};
one('#request .close').onclick = one('#request-done button').onclick = () => requestDialog.close();
requestDialog.addEventListener('close', () => {
  requestForm.reset();
  fields.forEach(input => setError(input,''));
  requestForm.hidden = false;
  requestDone.hidden = true;
  requestTitle.textContent = initialTitle;
  requestMode.hidden = false;
  requestInfo.hidden = false;
  requestDialog.setAttribute('aria-describedby', requestInfo.id);
});
