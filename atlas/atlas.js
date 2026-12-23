'use strict';
const $=id=>document.getElementById(id),pair=(x,y,b)=>{for(let id of [x,y])$(id).setAttribute('aria-pressed',String(id===(b?y:x)))},micro=document.body.classList.contains('blue');
const parts=[
['Esôfago','Ao engolir, uma onda muscular conduz o alimento até o estômago. A manometria mede as pressões ao longo desse caminho.','A manometria de alta resolução avalia a sequência, o vigor e a latência das contrações. A interpretação considera o protocolo e a anatomia.','manometria-esofagica','manometria'],
['Junção esofagogástrica','A passagem se abre para a comida descer. Entre os goles, o esfíncter e o diafragma ajudam a conter a volta do conteúdo.','O IRP avalia o relaxamento da junção durante a deglutição. Um valor elevado isolado não confirma obstrução. A exposição ao ácido é medida pela pHmetria.','phmetria-esofagica','blog/irp-alto-manometria'],
['Estômago','Aqui o alimento se mistura ao suco gástrico e segue aos poucos para o duodeno. A endoscopia permite observar a parede por dentro.','A retenção de alimento na endoscopia não estabelece gastroparesia. A avaliação considera obstrução mecânica e testes de esvaziamento.','artigos/alimento-no-estomago-endoscopia'],
['Duodeno','É o começo do intestino delgado. Recebe a bile e o suco pancreático. A endoscopia alta permite examinar seu início.','Na investigação de doença celíaca, a análise histológica pode incluir amostras do bulbo e de regiões mais distais do duodeno.','artigos/endoscopia-com-biopsia'],
['Intestino delgado','Depois do duodeno ficam o jejuno e o íleo. O intestino delgado absorve grande parte dos nutrientes.','A ileocolonoscopia pode alcançar o íleo terminal. Uma colonoscopia normal não exclui doença em todo o delgado.','colonoscopia'],
['Cólon e reto','O intestino grosso absorve água e ajuda a formar as fezes. A colonoscopia permite encontrar e retirar muitos tipos de pólipos.','A qualidade da limpeza e o alcance até o ceco influenciam a avaliação. A vigilância após polipectomia depende também do resultado histológico.','artigos/polipos-intestinais-colonoscopia']
];
const model=$('model'),ctx=model.getContext('2d'),W=model.width,H=model.height,N=W*H,zbuf=new Float32Array(N),ids=new Int8Array(N),im=ctx.createImageData(W,H),samples=[];
let yaw=0,zoom=1,selected=0,clinical=false;
function tube(id,pts,fold=0){
 let dist=0;
 for(let i=0;i<pts.length-1;i++){
 const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)],len=Math.hypot(...b.slice(0,3).map((v,k)=>v-c[k])),steps=Math.ceil(len/1.6);
 for(let j=0;j<steps;j++){let t=j/steps;
 let [x,y,z,r]=b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))));
 samples.push([x,y,z,r+fold*Math.cos(dist*.24),id]);dist+=len/steps}
 }}
tube(0,[[0,29,-12,12],[-4,78,-14,13],[0,126,-9,12],[10,148,-7,12]]);
tube(1,[[10,148,-7,14],[16,166,-5,15]]);
tube(2,[[23,178,-3,18],[54,171,-7,37],[80,175,-5,49],[85,204,5,51],[73,232,12,45],[43,249,19,34],[9,244,20,24],[-20,231,12,15]]);
tube(3,[[-20,231,12,14],[-49,225,4,15],[-65,239,-8,15],[-59,275,-21,14],[-15,282,-29,13],[19,271,-25,13],[35,292,-18,13]]);
tube(4,[[35,292,-18,13],[77,320,-10,13],[71,346,9,14],[8,334,-8,14],[-74,339,-3,14],[-80,368,4,14],[-37,367,13,14],[37,368,2,14],[82,376,-14,14],[77,408,3,14],[12,401,14,14],[-43,403,-6,14],[-42,436,4,14],[21,439,17,14],[25,469,0,14],[-37,466,-12,14],[-85,428,-2,14],[-125,435,0,14]]);
tube(5,[[-136,454,0,23],[-141,405,-9,22],[-145,313,-12,22],[-132,272,-4,22],[-89,285,37,21],[-15,309,53,20],[55,301,51,21],[133,264,12,22],[150,290,-8,21],[140,383,-12,21],[128,444,-2,20],[92,458,15,18],[67,436,36,18],[40,465,43,17],[3,486,4,17],[0,512,-16,16]],2.8);
const colors=[[218,133,102],[244,184,91],[201,90,81],[229,165,96],[234,152,118],[183,101,95]];
function draw(){
 zbuf.fill(-1000);ids.fill(-1);im.data.fill(0);
 let co=Math.cos(yaw),si=Math.sin(yaw),focus=[88,156,204,259,392,378][selected];
 for(let [x,y,z,r,id] of samples){
 let u=300+(x*co+z*si)*zoom,v=270+(y-270)*zoom+(270-focus)*(zoom-1),dep=(z*co-x*si)*zoom,R=r*zoom;
 for(let j=Math.max(0,Math.ceil(v-R));j<=Math.min(H-1,v+R);j++){
 let rr=R*R-(j-v)**2,w=Math.sqrt(rr);
 for(let k=Math.max(0,Math.ceil(u-w));k<=Math.min(W-1,u+w);k++){
 let i=j*W+k,h=dep+Math.sqrt(Math.max(0,rr-(k-u)**2));if(h>zbuf[i]){zbuf[i]=h;ids[i]=id}
 }}}
 for(let i=0;i<N;i++){let id=ids[i];if(id<0)continue;
 let dx=(zbuf[i-1]-zbuf[i+1])*.5,dy=(zbuf[i-W]-zbuf[i+W])*.5,L=Math.sqrt(1+dx*dx+dy*dy),light=Math.max(0,(.8-.47*dx-.35*dy)/L),glow=45*Math.pow(light,14),highlight=id===selected;
 for(let k=0;k<3;k++)im.data[4*i+k]=colors[id][k]*(.48+.62*light)+(highlight?18:-6)+glow;
 im.data[4*i+3]=255}
 ctx.putImageData(im,0,0);
 let at=[0,90,-12,16,155,-5,80,202,5,-62,254,-12,21,401,14,141,347,-12],j=selected*3;
 let X=300+(at[j]*co+at[j+2]*si)*zoom,Y=270+(at[j+1]-270)*zoom+(270-focus)*(zoom-1);
 ctx.strokeStyle='#ffdb9a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,9,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X,Y,4,0,Math.PI*2);ctx.fill();
}
function show(i){selected=i;let [name,p,c,link,alt]=parts[i];$('label').textContent='0'+(i+1)+' / 06 · '+name;$('part').textContent=name;$('explain').textContent=clinical?c:p;$('guide').href=(micro&&!alt?'https://larissafreesz.pages.dev':'')+'/'+(micro&&alt?alt:link)+'/';$('guide').textContent='Aprofundar a leitura →';[...$('organs').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));pair('easy','med',clinical);draw()}
parts.forEach(([n],i)=>{let b=document.createElement('button');b.innerHTML='<span>0'+(i+1)+'</span>'+n;b.onclick=()=>{yaw=0;show(i)};$('organs').append(b)});
$('med').onclick=()=>{clinical=true;show(selected)};$('easy').onclick=()=>{clinical=false;show(selected)};
function move(a,b){yaw+=a;zoom=Math.min(1.75,Math.max(.8,zoom+b));draw()}
$('left').onclick=()=>move(-.35,0);$('right').onclick=()=>move(.35,0);$('plus').onclick=()=>move(0,.2);$('minus').onclick=()=>move(0,-.2);$('home').onclick=()=>{yaw=0;zoom=1;draw()};
model.onkeydown=e=>{let key={ArrowLeft:'left',ArrowRight:'right','+':'plus','-':'minus',Home:'home'}[e.key];if(key){e.preventDefault();$(key).click()}};
let start=null,angle=0;model.onpointerdown=e=>{start=e.clientX;angle=yaw;model.setPointerCapture(e.pointerId)};model.onpointermove=e=>{if(start!==null){yaw=angle+(e.clientX-start)*.015;draw()}};model.onpointercancel=()=>start=null;model.onpointerup=e=>{if(start!==null&&Math.abs(e.clientX-start)<5){let r=model.getBoundingClientRect(),i=ids[Math.floor((e.clientY-r.top)*H/r.height)*W+Math.floor((e.clientX-r.left)*W/r.width)];if(i>=0)show(i)}start=null};show(0);
let mode="sw",reflux=false,failed=false,ct=$('ctime'),tm=$('time'),chart=$('chart'),cc=chart.getContext('2d'),base=document.createElement('canvas');base.width=640;base.height=240;
function trace(){
 let c=base.getContext('2d'),map=c.createImageData(640,240),colors=[[25,59,97],[20,153,150],[249,202,102],[224,88,57]];
 for(let y=0;y<240;y++)for(let x=0;x<640;x++){let p=x/640,h=y/240,gauss=t=>Math.exp(-t*t),v=.06+.64*gauss((h-.055)*37)*(1-gauss((p-.12)*23))+.76*gauss((h-.94)*25)*(1/(1+Math.exp(65*(p-.15)))+1/(1+Math.exp(-50*(p-.81))))+(failed?0:.91*gauss((p-.12-h*.68)*16)*gauss((h-.58)*1.65));let m=Math.min(2.999,3*v),k=Math.floor(m),i=(y*640+x)*4;for(let l=0;l<3;l++)map.data[i+l]=colors[k][l]+(m-k)*(colors[k+1][l]-colors[k][l]);map.data[i+3]=255}c.putImageData(map,0,0);pair('ok','fail',failed);$('traceinfo').textContent=failed?'Falta a faixa diagonal de contração no corpo do esôfago. Um gole isolado não define uma doença.':'A faixa inclinada mostra a contração avançando de cima para baixo. A pressão na saída diminui durante a passagem.';paintChart()}
function paintChart(){let t=+ct.value/100;$('ctick').textContent=Math.round(100*t)+'%';cc.drawImage(base,0,0);cc.fillStyle='white';cc.fillRect(637*t,0,3,240);}
function paint(){let t=+tm.value/100;const bell=u=>Math.exp(-u*u),smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
const x=reflux?330-197*smooth((t-.1)/.85):46+284*smooth(t/.94);
const man=mode==='mano',ph=mode==='phprobe',probe=man||ph;
const tip=26+(man?288:190)*smooth(t/.95);
const open=probe?(man?.61*smooth((tip-238)/23):0):smooth((t-.03)/(reflux?.14:.32))*(1-smooth((t-(reflux?.56:.82))/(reflux?.24:.16)));
let upper=[],lower=[];
for(let i=14;i<=286;i+=2){
 const k=bell((i-266)/12),wave=(probe||reflux)?0:bell((i-x+39)/17);
 const r=(12+(probe?0:5*bell((i-x)/24))-10*wave)*(1-k)+12*k*open;
 upper.push(i+','+(80-r));lower.push(i+','+(80+r))
}
$('tube').setAttribute('d','M'+upper.join(' L')+' L'+lower.reverse().join(' L')+'Z');
for(const sign of [-1,1])$('gate'+sign).setAttribute('cy',80+sign*(7+12*open));
$('drop').style.display=probe?'none':'';
$('catheter').style.display=probe?'':'none';
$('distancePH').style.display=ph&&tip>=215?'':'none';
if(probe){
 const px=y=>145+16*smooth((y-280)/42);
 let d='M145 14';
 for(let y=16;y<tip;y+=2)d+=' L'+px(y)+' '+y;
 d+=' L'+px(tip)+' '+tip;
 for(const id of ['shaft','core']){
  const path=$(id);path.setAttribute('d',d);path.setAttribute('stroke-width',id==='shaft'?(man?10:4):(man?6:1.6))
 }
 $('shaft').setAttribute('stroke',man?'#164e73':'#643b86');
 $('core').setAttribute('stroke',man?'#78bdd7':'#c5a2e3');
 $('bands').style.display=man?'':'none';
 if(man)for(let i=0;i<30;i++){
  const y=tip-7-i*10,band=$('band'+i);
  band.style.display=y>=16?'':'none';
  band.setAttribute('transform','translate('+px(y)+' '+y+') rotate('+(y>280?-22:0)+')')
 }
 $('electrode').style.display=ph?'':'none';
 $('electrode').setAttribute('cy',tip-5);
 const proximalY=tip-5-135;
 $('proximalPH').setAttribute('cy',proximalY);
 $('proximalPH').style.display=ph&&proximalY>=19?'':'none';
}
$('drop').setAttribute('transform','translate('+x+' '+(80-34*smooth((x-292)/38))+') scale('+(reflux?-1:1)+' 1)');
$('phase').textContent=man?(tip<250?'A sonda desce pelo esôfago':tip<288?'A sonda atravessa o esfíncter':'Os últimos sensores ficam no estômago'):ph?(tip<215?'A sonda fina desce pelo esôfago':'Os dois sensores medem a acidez em alturas diferentes'):reflux?(t<.17?'O esfíncter relaxa':t<.56?'O líquido volta ao esôfago':'O esfíncter volta a fechar'):(t<.35?'O esôfago se contrai atrás do gole':t<.82?'O esfíncter relaxa e o líquido passa':'O esfíncter volta a fechar');
$('tick').textContent=Math.round(100*t)+'%';}
function route(){for(const id of ['sw','rf','mano','phprobe'])$(id).setAttribute('aria-pressed',String(mode===id));
$('pathtext').textContent=mode==='mano'?'A sonda entra pelo nariz. Os anéis azuis representam sensores que medem a pressão ao longo do esôfago e na entrada do estômago durante a deglutição.':mode==='phprobe'?'A sonda fina entra pelo nariz. Os dois pontos amarelos representam os sensores de pH. Nesta sonda, o sensor distal fica cerca de 5 cm acima da borda superior do esfíncter esofágico inferior. O proximal fica 15 cm acima do distal, mais perto da garganta.':reflux?'No refluxo, parte do conteúdo retorna do estômago ao esôfago. Pode haver episódios sem doença.':'Na deglutição, a passagem para o estômago relaxa enquanto a onda muscular empurra o líquido.';paint()}
function player(prefix,slider,render,label){
 let frame=0;
 const play=$(prefix+'play'),reset=$(prefix+'reset');
 function caption(value){play.textContent=value;play.setAttribute('aria-label',value+' '+label)}
 function pause(){cancelAnimationFrame(frame);frame=0;caption(+slider.value===100?'Repetir':+slider.value?'Continuar':'Reproduzir')}
 function seek(value){slider.value=value;pause();render()}
 function start(){
  if(+slider.value===100)seek(0);
  const origin=performance.now()-slider.value*65;
  function step(now){
   slider.value=Math.max(0,Math.min(100,(now-origin)/65));render();
   if(+slider.value>=100)return pause();
   frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step);caption('Pausar')
 }
 play.onclick=()=>frame?pause():start();
 reset.onclick=()=>seek(0);reset.setAttribute('aria-label','Voltar ao início do '+label);
 slider.oninput=()=>seek(slider.value);
 pause();
 return {seek,start}
}
const drawingPlayer=player('',tm,paint,'desenho'),plotPlayer=player('c',ct,paintChart,'gráfico');
chart.onclick=e=>plotPlayer.seek(100*e.offsetX/chart.clientWidth);
$('ok').onclick=$('fail').onclick=e=>{failed=e.currentTarget.id==='fail';plotPlayer.seek(0);trace()};
$('mano').onclick=$('phprobe').onclick=$('sw').onclick=$('rf').onclick=e=>{mode=e.currentTarget.id;reflux=mode==='rf';drawingPlayer.seek(0);route();if(!matchMedia("(prefers-reduced-motion: reduce)").matches)drawingPlayer.start()};trace();route();

const topics=[
['Azia e refluxo','Como se manifesta?|Queimação|Retorno de líquido|Ambos|Outra sensação','Quando incomoda mais?|Após comer|Ao deitar|Em jejum|Sem padrão','Com que frequência?|Ocasionalmente|Toda semana|Todo dia|Não sei','Acorda durante a noite por isso?|Sim|Não|Às vezes','Já fez investigação?|Endoscopia|pHmetria|Ambas|Nenhuma','Como diferenciar refluxo de outras causas dos meus sintomas?'],
['Deglutição','Quando surge a dificuldade?|Ao começar a engolir|Depois do gole|Varia','O que parece parar?|Sólidos|Líquidos|Ambos|Não sei','Como evoluiu?|Estável|Piorou|Melhorou|Vai e volta','Mudou a maneira de comer?|Corto mais os alimentos|Bebo água junto|Evito alimentos|Não mudei','Já realizou manometria?|Sim|Não|Não lembro','O que a endoscopia e a manometria podem esclarecer no meu caso?'],
['Digestão e intestino','O que mais incomoda?|Estufamento|Dor abdominal|Mudança nas fezes|Outro','Há quanto tempo?|Dias|Semanas|Meses|Anos','Qual a relação com as refeições?|Antes|Durante|Depois|Não percebi','Como está o hábito intestinal?|Mais frequente|Menos frequente|Alternando|Como de costume','Já fez colonoscopia?|Sim|Não|Não sei','Quais mudanças devo acompanhar e que exames anteriores devo levar?']
];
const panel=$('fields'),sheet=$('sheet'),notes=$('notes');
function selectTopic(i){[...panel.children].forEach((f,k)=>{f.hidden=i!==k;$('themes').children[k].setAttribute('aria-pressed',String(k===i))})}
topics.forEach(([name,...qs],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>selectTopic(i);$('themes').append(b);let f=document.createElement('div');panel.append(f);qs.slice(0,-1).forEach((line,k)=>{let [q,...opts]=line.split('|'),box=document.createElement('fieldset');box.innerHTML='<legend>'+q+'</legend>';for(let val of opts.concat('Prefiro não responder')){let l=document.createElement('label'),inp=document.createElement('input');inp.type='radio';inp.autocomplete='off';inp.name='q'+i+'_'+k;inp.value=val;l.append(inp,val);box.append(l)}f.append(box)})});
selectTopic(micro?1:0);
function summary(){let lines=[];[...panel.children].forEach((f,i)=>{let answers=[];for(let box of f.children){let a=box.querySelector(':checked');if(a&&a.value!=='Prefiro não responder')answers.push(box.firstChild.textContent+' '+a.value)}if(answers.length)lines.push(topics[i][0].toUpperCase(),...answers,'Para perguntar ao médico — '+topics[i].at(-1),'')});if(notes.value.trim())lines.push('Minhas dúvidas',notes.value.trim());$('note').textContent=lines.join('\n')||'Selecione uma resposta ou escreva uma dúvida antes de imprimir.';sheet.hidden=false;$('print').hidden=!lines.length}
$('generate').onclick=()=>{summary();sheet.focus()};$('edit').onclick=()=>{sheet.hidden=true;$('themes').querySelector('[aria-pressed=true]').focus()};$('print').onclick=()=>window.print();window.onbeforeprint=summary;
function invalidate(){sheet.hidden=true;$('note').textContent=''}
panel.onchange=notes.oninput=invalidate;
$('clear').onclick=()=>{panel.querySelectorAll('input').forEach(x=>x.checked=false);notes.value='';invalidate();selectTopic(micro?1:0);$('themes').querySelector('[aria-pressed=true]').focus()};
