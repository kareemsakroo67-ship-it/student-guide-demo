(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), view=$('#view');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S;
const KEY='bosla.v1';
const def=()=>({prevGpa:'',prevHrs:'',courses:[{n:'مقاومة المواد',h:3,g:78},{n:'ميكانيكا 2',h:3,g:65},{n:'دوائر كهربية',h:3,g:82}],status:{},maxHrs:18,archive:[],qa:null,votes:{},tab:'home',quizDone:{}});
try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
if(!S.qa)S.qa=JSON.parse(JSON.stringify(QA));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
// ---- grades
const pts=g=>{for(const [m,l,p] of SCALE)if(g>=m)return [l,p];return ['F',0]};
function gpaOf(list,ph,pg){let H=+ph||0,Q=(+pg||0)*H;for(const c of list){const h=+c.h||0;if(!h||c.g===''||c.g==null)continue;H+=h;Q+=h*pts(+c.g)[1]}return{H,gpa:H?Q/H:0}}
// ---- arabic search
const norm=s=>String(s).toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0600-\u06FFa-z0-9 ]/g,' ');
const STOP=new Set('في من على عن الى ان انا هو هي ايه اي ازاي ده دي يا مع او لو كام عايز عايزه محتاج ممكن قانون شرح ايه\u0647'.split(' '));
const toks=q=>norm(q).split(/\s+/).filter(t=>t.length>1&&!STOP.has(t));
const allArch=()=>[...ARCH,...S.archive];
function search(q,course,type){const T=toks(q);return allArch().map(a=>{if(course&&a.course!==course)return null;if(type&&a.type!==type)return null;if(!T.length)return{a,s:1};
 const ti=norm(a.title),tg=norm(a.tags.join(' ')+' '+a.course),bd=norm(a.body);let s=0;for(const t of T){const p=t.length>3?t.slice(0,t.length-1):t;if(ti.includes(p))s+=3;if(tg.includes(p))s+=2;if(bd.includes(p))s+=1}return s?{a,s}:null}).filter(Boolean).sort((x,y)=>y.s-x.s)}
const LTR=h=>h.replace(/([A-Za-z\u03c3\u03b5\u0394\u03c0\u03a3\u03b80-9][A-Za-z\u03c3\u03b5\u0394\u03c0\u03a3\u03b80-9\u00b2\u00b3\u00bd\u00d7=+\-\/().,^\u2212\u00b7%: ]*[A-Za-z\u03c3\u03b5\u0394\u03c0\u03a3\u03b80-9\u00b2\u00b3)%])/g,'<bdi dir="ltr">$1</bdi>');
const fx=t=>LTR(esc(t));
const hl=(txt,q)=>{let h=LTR(esc(txt));for(const t of toks(q)){if(t.length<2||/^[a-z0-9]+$/.test(t))continue;try{h=h.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>')}catch(e){}}return h};
// ---- tabs
const tabs=$('#tabs');
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.tab)});
function go(t){S.tab=t;save();[...tabs.children].forEach(b=>b.classList.toggle('on',b.dataset.tab===t));({home,gpa,plan,archive,qa,ai,bylaws}[t]||home)();window.scrollTo(0,0)}

// ---- BYLAWS (v2)
const b2st={type:'',uni:'',fac:'',dept:'',year:'',rows:[],pg:'',pc:''};
const b2o=(a,v)=>a.map(([k,t])=>`<option value="${esc(k)}"${k==v?' selected':''}>${esc(t)}</option>`).join('');
const b2bl=()=>BYLAWS.find(b=>b.type==b2st.type&&b.uni==b2st.uni&&b.fac==b2st.fac);
const b2unis=()=>[...new Set(BYLAWS.filter(b=>b.type==b2st.type).map(b=>b.uni))];
const b2facs=()=>[...new Set(BYLAWS.filter(b=>b.type==b2st.type&&b.uni==b2st.uni).map(b=>b.fac))];
const b2gp=(b,g)=>{const r=b.scale.find(x=>x[0]==g);return r?r[2]:null};
window.b2={
setv(k,v){b2st[k]=v;if(k=='type'){b2st.uni=b2st.fac=b2st.dept=b2st.year='';b2st.rows=[]}if(k=='uni'){b2st.fac=b2st.dept=b2st.year='';b2st.rows=[]}if(k=='fac'){b2st.dept=b2st.year='';b2st.rows=[];const b=b2bl();if(b&&b.courses)b2st.rows=b.courses.map(c=>({n:c[0],c:c[1],g:''}))}bylaws()},
setf(k,v){b2st[k]=v},
calc(){const b=b2bl();if(!b)return;let q=0,h=0;b2st.rows.forEach(r=>{const p=b2gp(b,r.g),c=+r.c;if(p!==null&&c>0){q+=p*c;h+=c}});const sg=h?q/h:0;let t=sg;const pg=parseFloat(b2st.pg),pc=parseFloat(b2st.pc);if(pc>0&&pg>=0)t=(pg*pc+q)/(pc+h);const o=$('#b2out');if(o)o.innerHTML=h?`معدل الفصل: <span class="big">${sg.toFixed(2)}</span> (${h} ساعة)`+(pc>0?`<br>التراكمي بعد الفصل: <span class="big">${t.toFixed(2)}</span>`:''):'اختار تقدير لمقرر واحد على الأقل'},
upd(i,k,v){b2st.rows[i][k]=v;b2.calc()},
addRow(){b2st.rows.push({n:'',c:3,g:''});bylaws()},
delRow(i){b2st.rows.splice(i,1);bylaws()},
apply(){const b=b2bl();window.SCALE=b.scale.map(r=>[r[1],r[0],r[2]]).sort((x,y)=>y[0]-x[0]);window.scaleName=b.uni+' - '+FACS[b.fac];go('gpa')}
};
function bylaws(){const s=b2st;let h=`<div class="card"><h3>اختار لائحتك</h3><label>نوع الجامعة</label><select onchange="b2.setv('type',this.value)"><option value="">اختار</option>${b2o(Object.entries(TYPES),s.type)}</select>`;
if(s.type)h+=`<label>الجامعة</label><select onchange="b2.setv('uni',this.value)"><option value="">اختار</option>${b2o(b2unis().map(u=>[u,u]),s.uni)}</select>`;
if(s.uni)h+=`<label>الكلية</label><select onchange="b2.setv('fac',this.value)"><option value="">اختار</option>${b2o(b2facs().map(f=>[f,FACS[f]]),s.fac)}</select>`;
if(s.fac=='eng')h+=`<label>القسم (اختياري)</label><select onchange="b2.setf('dept',this.value)"><option value="">—</option>${b2o(((b2bl()||{}).depts||DEPTS).map(d=>[d,d]),s.dept)}</select>`;
if(s.fac)h+=`<label>السنة</label><select onchange="b2.setf('year',this.value)"><option value="">—</option>${b2o([1,2,3,4,5,6].map(y=>[y,'السنة '+y]),s.year)}</select>`;
h+=`<p class="mut">لو لائحتك مش في القائمة، اختار "جامعتي مش موجودة" للإدخال اليدوي. مش بنضيف لايحة غير لما نلاقيها منشورة رسمياً.</p></div>`;
const b=s.fac?b2bl():null;
if(b){h+=`<div class="card"><b>اللائحة:</b> ${esc(TYPES[b.type])} - ${esc(b.uni)} - ${esc(FACS[b.fac])}<br>سنة اللائحة: ${esc(b.year)}<br>المصدر: ${b.url?`<a target="_blank" rel="noopener" href="${esc(b.url)}">رابط اللائحة</a>`:esc(b.urlNote||'')}${b.approx?'<br><b>تقريبي، راجع الملاحظة تحت.</b>':''}
<h4>سلم التقديرات</h4><table style="width:100%;text-align:center"><tr><th>التقدير</th><th>من %</th><th>النقاط</th></tr>${b.scale.map(r=>`<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]===null?"—":r[2]}</td></tr>`).join('')}</table>
${b.rules.length?'<h4>قواعد مهمة</h4><ul>'+b.rules.map(r=>`<li>${esc(r)}</li>`).join('')+'</ul>':''}
${b.bandsOnly?'':'<button class="btn" onclick="b2.apply()">طبّق السلم ده على تبويب المعدل</button>'}</div>
${b.bandsOnly?'':`<div class="card"><h4>حاسبة سريعة بالسلم ده</h4><small class="mut">${esc(b.coursesNote||'ضيف مقرراتك يدوي.')}</small>
<div class="row"><input placeholder="معدلك التراكمي السابق" value="${esc(s.pg)}" oninput="b2.setf('pg',this.value);b2.calc()"><input placeholder="ساعاتك السابقة" value="${esc(s.pc)}" oninput="b2.setf('pc',this.value);b2.calc()"></div>
${s.rows.map((r,i)=>`<div class="row"><input value="${esc(r.n)}" placeholder="اسم المقرر" oninput="b2.upd(${i},'n',this.value)"><input type="number" style="max-width:70px" value="${esc(r.c)}" oninput="b2.upd(${i},'c',this.value)"><select onchange="b2.upd(${i},'g',this.value)"><option value="">تقدير</option>${b2o(b.scale.map(x=>[x[0],x[0]]),r.g)}</select><button class="btn red sm" onclick="b2.delRow(${i})">✕</button></div>`).join('')}
<button class="btn sec" onclick="b2.addRow()">+ مقرر</button><div id="b2out" style="margin-top:8px"></div></div>`}`}
h+=`<div class="card"><h4>التغطية الحالية (${BYLAWS.length-1} لائحة)</h4><table style="width:100%;text-align:center"><tr><th>الجامعة</th><th>الكلية</th><th>السنة</th></tr>${BYLAWS.filter(x=>x.id!='manual').map(x=>`<tr><td>${esc(x.uni)}</td><td>${esc(FACS[x.fac])}</td><td>${esc((x.year.match(/20\d\d(-20\d\d)?/)||['غير مذكورة'])[0])}</td></tr>`).join('')}</table></div>`;
view.innerHTML=h;b2.calc()}
// ---- HOME
function home(){const hrs=gpaOf(S.courses,S.prevHrs&&S.prevGpa?S.prevHrs:0,S.prevGpa);const done=Object.values(S.status).filter(v=>v==='done').length;
view.innerHTML=`<div class="card"><h2>أهلًا بيك 👋</h2><p>مكان واحد لطالب الهندسة: احسب معدلك وشوف محتاج كام تعدي، خطط لتخرجك، دور في أرشيف المذاكرة، واسأل زمايلك والمساعد.</p>
<div class="info">دي نسخة تجريبية للتجربة. المواد والأسئلة والأرشيف نماذج، ومفيش أي بيانات حقيقية من الجامعة. اللي بتكتبه بيتحفظ على جهازك بس.</div></div>
<div class="grid g3"><div class="stat"><b>${hrs.gpa?hrs.gpa.toFixed(2):'—'}</b><span>معدلك الحالي (من تبويب المعدل)</span></div><div class="stat"><b>${done}/${CURR.length}</b><span>مواد خلصتها في المخطط</span></div><div class="stat"><b>${allArch().length}</b><span>مادة في الأرشيف النموذجي</span></div></div>
<div class="grid g2" style="margin-top:12px">${[['gpa','📊','حاسبة المعدل','احسب المعدل التراكمي، وشوف محتاج كام في الفاينل أو الترم الجاي.'],['plan','🎓','مخطط التخرج','علّم موادك، وهيقترحلك مواد الترم الجاي حسب المتطلبات السابقة وحد الساعات.'],['archive','📚','الأرشيف والبحث','دور بالعربي جوه ملخصات وتدريبات، وجرب أسئلة اختبرني.'],['qa','💬','أسئلة وأجوبة','اسأل واجاوب وصوّت على أحسن إجابة.'],['ai','✨','المساعد','اسأله وهيرد من الأرشيف ويقولك المصدر.']].map(f=>`<div class="card feat" data-go="${f[0]}"><div class="ic">${f[1]}</div><h3>${f[2]}</h3><p class="mut">${f[3]}</p></div>`).join('')}</div>`;
view.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>go(e.dataset.go))}
// ---- GPA
function gpa(){
view.innerHTML=`<div class="card"><h2>حاسبة المعدل</h2><p class="mut">${window.scaleName?"السلم المطبّق: <b>"+esc(window.scaleName)+"</b>. ":""}اكتب الدرجة من 100. المقياس المستخدم مقياس شائع للتجربة، ومش بالضرورة هو مقياس كليتك. راجع اللايحة الرسمية.</p>
<div class="row"><div><label>معدلك التراكمي قبل الترم (اختياري)</label><input id="pg" inputmode="decimal" placeholder="مثال 2.1" value="${esc(S.prevGpa)}"></div><div><label>ساعاتك قبل الترم</label><input id="ph" inputmode="numeric" placeholder="مثال 60" value="${esc(S.prevHrs)}"></div></div>
<table><thead><tr><th>المادة</th><th>ساعات</th><th>الدرجة</th><th>التقدير</th><th></th></tr></thead><tbody id="rows"></tbody></table>
<button class="btn sec sm" id="add">+ مادة</button></div>
<div class="card" id="res"></div>
<div class="card"><h3>محتاج كام في الفاينل؟</h3><div class="row"><div><label>أعمال السنة اللي خدتها</label><input id="cw" inputmode="decimal" value="${S.cw??24}"></div><div><label>من كام</label><input id="cwm" inputmode="decimal" value="${S.cwm??40}"></div><div><label>الفاينل من كام</label><input id="fm" inputmode="decimal" value="${S.fm??60}"></div><div><label>الدرجة المستهدفة %</label><input id="tg" inputmode="decimal" value="${S.tg??60}"></div></div><div id="fin" class="info" style="margin-top:10px"></div></div>
<div class="card"><h3>محتاج كام الترم الجاي؟</h3><div class="row"><div><label>معدل مستهدف</label><input id="tgpa" inputmode="decimal" value="${S.tgpa??2.0}"></div><div><label>ساعات الترم الجاي</label><input id="nh" inputmode="numeric" value="${S.nh??15}"></div></div><div id="nxt" class="info" style="margin-top:10px"></div></div>`;
const rows=$('#rows');
function draw(){rows.innerHTML=S.courses.map((c,i)=>{const [l]=c.g===''?['—']:pts(+c.g);return`<tr><td><input data-i="${i}" data-k="n" value="${esc(c.n)}" placeholder="اسم المادة"></td><td style="width:62px"><input data-i="${i}" data-k="h" inputmode="numeric" value="${esc(c.h)}"></td><td style="width:72px"><input data-i="${i}" data-k="g" inputmode="decimal" value="${esc(c.g)}"></td><td><span class="pill ${l==='F'?'bad':''}">${l}</span></td><td><button class="btn red sm" data-del="${i}" aria-label="حذف">✕</button></td></tr>`}).join('');calc()}
function calc(){const r=gpaOf(S.courses,S.prevHrs&&S.prevGpa?S.prevHrs:0,S.prevGpa);const term=gpaOf(S.courses,0,0);
const st=r.gpa>=3?['ok','ممتاز']:r.gpa>=2?['','فوق الحد الأدنى']:['bad','تحت 2.0'];
$('#res').innerHTML=`<div class="row"><div><label>معدل الترم</label><div class="big">${term.gpa.toFixed(2)}</div><span class="mut">${term.H} ساعة</span></div><div><label>المعدل التراكمي</label><div class="big">${r.H?r.gpa.toFixed(2):'—'}</div><span class="pill ${st[0]}">${r.H?st[1]:''}</span></div></div>${r.gpa&&r.gpa<2?'<div class="note">معدلك تحت 2.0. شوف قواعد الإنذار والفصل في لايحة الكلية، ومتعتمدش على النسخة دي لقرار.</div>':''}`;
const cw=+$('#cw').value||0,cm=+$('#cwm').value||0,fm=+$('#fm').value||0,tg=+$('#tg').value||0;S.cw=cw;S.cwm=cm;S.fm=fm;S.tg=tg;const tot=cm+fm;
if(tot&&fm){const need=tg/100*tot-cw;const pc=need/fm*100;$('#fin').innerHTML=need<=0?`✅ أعمال السنة لوحدها بتوصلك للهدف (${tg}% من ${tot}).`:need>fm?`❌ حتى لو خدت الفاينل كامل (${fm}) مش هتوصل ${tg}% من ${tot}. أقصى نسبة ممكنة ${((cw+fm)/tot*100).toFixed(0)}%.`:`محتاج <b>${need.toFixed(1)}</b> من ${fm} في الفاينل، يعني حوالي <b>${pc.toFixed(0)}%</b> منه. (قد يكون في حد أدنى للفاينل في اللايحة، راجعه.)`}
const ph=+S.prevHrs||0,pg=+S.prevGpa||0,nh=+$('#nh').value||0,tgp=+$('#tgpa').value||0;S.nh=nh;S.tgpa=tgp;
if(ph&&nh){const n=(tgp*(ph+nh)-pg*ph)/nh;$('#nxt').innerHTML=n>4?`❌ مستحيل في ترم واحد بـ ${nh} ساعة: محتاج معدل ترم ${n.toFixed(2)} من 4.0. زوّد الساعات أو اعمل الهدف على ترمين.`:`عشان توصل معدل تراكمي ${tgp}، محتاج معدل ترم <b>${Math.max(n,0).toFixed(2)}</b> في ${nh} ساعة.`}else $('#nxt').innerHTML='اكتب معدلك التراكمي وساعاتك الأول (فوق) علشان نحسب.';save()}
view.oninput=e=>{const t=e.target;if(t.dataset.k){S.courses[t.dataset.i][t.dataset.k]=t.value;const tr=t.closest('tr');if(t.dataset.k==='g'){tr.querySelector('.pill').textContent=t.value===''?'—':pts(+t.value)[0]}calc()}else if(t.id==='pg'){S.prevGpa=t.value;calc()}else if(t.id==='ph'){S.prevHrs=t.value;calc()}else if(['cw','cwm','fm','tg','nh','tgpa'].includes(t.id))calc()};
view.onclick=e=>{if(e.target.id==='add'){S.courses.push({n:'',h:3,g:''});draw()}const d=e.target.closest('[data-del]');if(d){S.courses.splice(+d.dataset.del,1);draw()}};
draw()}
// ---- PLAN
function plan(){const st=id=>S.status[id]||'todo';const ok=id=>!id||st(id)==='done';
const tot=CURR.reduce((a,c)=>a+c[2],0),done=CURR.filter(c=>st(c[0])==='done').reduce((a,c)=>a+c[2],0);
const avail=CURR.filter(c=>st(c[0])!=='done'&&ok(c[4])).sort((a,b)=>(st(b[0])==='fail')-(st(a[0])==='fail')||a[3]-b[3]);
let load=0;const pick=[];for(const c of avail){if(load+c[2]<=S.maxHrs){pick.push(c);load+=c[2]}}
const blocked=CURR.filter(c=>st(c[0])!=='done'&&!ok(c[4]));
const nm=id=>CURR.find(c=>c[0]===id)[1];
view.innerHTML=`<div class="card"><h2>مخطط التخرج</h2><div class="note">المنهج هنا نموذجي للتجربة، مش المنهج الرسمي لقسمك. النسخة الحقيقية هتاخد المنهج من لايحة الكلية.</div>
<div class="row"><div><label>إجمالي الساعات في المخطط</label><b>${tot}</b></div><div><label>خلصت</label><b>${done}</b></div><div><label>فاضل</label><b>${tot-done}</b></div></div>
<div class="bar" style="margin-top:8px"><i style="width:${done/tot*100}%"></i></div><p class="mut">${(done/tot*100).toFixed(0)}% من المخطط</p></div>
<div class="card"><h3>اقتراح الترم الجاي</h3><div class="row"><div style="max-width:200px"><label>أقصى ساعات للترم</label><input id="mh" inputmode="numeric" value="${S.maxHrs}"></div></div>
${pick.length?`<p>${pick.map(c=>`<span class="pill ${st(c[0])==='fail'?'bad':'ok'}">${c[1]} · ${c[2]}س${st(c[0])==='fail'?' · إعادة':''}</span>`).join('')}</p><p class="mut">مجموع ${load} ساعة. الأولوية للمواد اللي رسبت فيها، وبعدها الأقدم في الترتيب.</p>`:'<p class="mut">علّم موادك تحت.</p>'}
${blocked.length?`<p class="mut">مواد مقفولة لحد ما تخلص متطلباتها: ${blocked.slice(0,5).map(c=>`${c[1]} (محتاجة ${nm(c[4])})`).join('، ')}${blocked.length>5?' و'+(blocked.length-5)+' كمان':''}.</p>`:''}</div>
${[1,2,3,4,5,6].map(t=>`<div class="card"><h3>الترم ${t}</h3>${CURR.filter(c=>c[3]===t).map(c=>{const s=st(c[0]);const lock=!ok(c[4])&&s==='todo';return`<div class="course"><div class="nm">${c[1]}<small>${c[2]} ساعات${c[4]?' · متطلب: '+nm(c[4]):''}${lock?' · 🔒 مقفولة':''}</small></div><div class="seg" data-id="${c[0]}"><button data-s="todo" class="todo ${s==='todo'?'on':''}">لسه</button><button data-s="done" class="done ${s==='done'?'on':''}">نجحت</button><button data-s="fail" class="fail ${s==='fail'?'on':''}">رسبت</button></div></div>`}).join('')}</div>`).join('')}`;
view.onclick=e=>{const b=e.target.closest('.seg button');if(b){S.status[b.parentNode.dataset.id]=b.dataset.s;save();const y=scrollY;plan();scrollTo(0,y)}};view.oninput=e=>{if(e.target.id==='mh'){S.maxHrs=+e.target.value||0;save();clearTimeout(plan.t);plan.t=setTimeout(()=>{const y=scrollY;plan();scrollTo(0,y);const i=$('#mh');i&&(i.focus(),i.setSelectionRange(99,99))},500)}}}
// ---- ARCHIVE
let aq='',ac='',at='';
function archive(){const courses=[...new Set(allArch().map(a=>a.course))];
view.innerHTML=`<div class="card"><h2>أرشيف المذاكرة</h2><div class="note">كل المواد هنا نماذج كتبناها للتجربة. الأرشيف الحقيقي هيتبني من اللي الطلبة يرفعوه ولهم حق مشاركته.</div>
<input id="q" placeholder="🔍 دور: إجهاد، كيرشوف، انبعاج، بايثون..." value="${esc(aq)}">
<div class="chips" id="cc"><button data-c="" class="${ac?'':'on'}">كل المواد</button>${courses.map(c=>`<button data-c="${esc(c)}" class="${ac===c?'on':''}">${esc(c)}</button>`).join('')}</div>
<div class="chips" id="tt">${['','مراجعة','تدريب','مرفوع'].map(t=>`<button data-t="${t}" class="${at===t?'on':''}">${t||'كل الأنواع'}</button>`).join('')}</div></div>
<div id="list"></div>
<div class="card"><h3>اختبرني ✍️</h3><div id="quiz"></div></div>
<div class="card"><h3>ارفع ملخص أو سؤال</h3><p class="mut">في النسخة التجريبية بيتحفظ على جهازك بس ومش بيتشارك مع حد. ارفع بس اللي ليك حق مشاركته.</p><div class="row"><div><label>العنوان</label><input id="ut"></div><div><label>المادة</label><input id="uc"></div></div><label style="margin-top:6px">المحتوى</label><textarea id="ub" rows="4"></textarea><p><button class="btn" id="us">حفظ</button></p></div>`;
const L=$('#list');function drawList(){const r=search(aq,ac,at);L.innerHTML=r.length?r.map(({a})=>`<div class="item" data-id="${a.id}"><h4>${hl(a.title,aq)}</h4><span class="pill">${esc(a.course)}</span><span class="pill ${a.type==='مرفوع'?'warn':''}">${esc(a.type)}</span><p class="mut clamp">${hl(a.body,aq)}</p></div>`).join(''):'<div class="card mut">مفيش نتيجة. جرب كلمة تانية أو شيل الفلتر.</div>'}
drawList();
$('#q').oninput=e=>{aq=e.target.value;drawList()};
$('#cc').onclick=e=>{const b=e.target.closest('button');if(b){ac=b.dataset.c;archive()}};
$('#tt').onclick=e=>{const b=e.target.closest('button');if(b){at=b.dataset.t;archive()}};
L.onclick=e=>{const it=e.target.closest('.item');if(!it)return;const a=allArch().find(x=>x.id===it.dataset.id);const m=document.createElement('div');m.className='modal';m.innerHTML=`<div><h3>${esc(a.title)}</h3><span class="pill">${esc(a.course)}</span><span class="pill">${esc(a.type)}</span><p style="white-space:pre-wrap">${fx(a.body)}</p><button class="btn" id="cl">قفل</button></div>`;m.onclick=ev=>{if(ev.target===m||ev.target.id==='cl')m.remove()};document.body.appendChild(m)};
$('#us').onclick=()=>{const t=$('#ut').value.trim(),c=$('#uc').value.trim(),b=$('#ub').value.trim();if(!t||!b)return;S.archive.push({id:'u'+Date.now(),course:c||'عام',type:'مرفوع',term:'',tags:[],title:t,body:b});save();archive()};
quiz()}
function quiz(){const box=$('#quiz');const i=S.quizI||0;const q=QUIZ[i%QUIZ.length];box.innerHTML=`<p class="mut">${esc(q.c)} · سؤال ${i%QUIZ.length+1} من ${QUIZ.length}</p><p><b>${fx(q.q)}</b></p>${q.o.map((o,k)=>`<button class="opt" data-k="${k}">${fx(o)}</button>`).join('')}<div id="ex"></div>`;
box.onclick=e=>{const b=e.target.closest('.opt');if(b&&!box.dataset.done){box.dataset.done=1;const k=+b.dataset.k;b.classList.add(k===q.a?'right':'wrong');box.querySelectorAll('.opt')[q.a].classList.add('right');$('#ex').innerHTML=`<div class="info">${k===q.a?'✅ صح. ':'❌ غلط. '}${fx(q.e)}</div><button class="btn sm" id="nx">السؤال التالي</button>`}else if(e.target.id==='nx'){S.quizI=i+1;save();delete box.dataset.done;quiz()}}}
// ---- QA
function qa(){
view.innerHTML=`<div class="card"><h2>أسئلة وأجوبة</h2><div class="note">في النسخة التجريبية الأسئلة والأجوبة بتتحفظ على جهازك بس. مشاركتها بين الطلبة محتاجة سيرفر، وده في النسخة الحقيقية.</div>
<label>اسأل سؤال</label><textarea id="nq" rows="2" placeholder="اكتب سؤالك..."></textarea><p><button class="btn" id="ask">انشر السؤال</button></p></div><div id="ql"></div>`;
const ql=$('#ql');function draw(){ql.innerHTML=[...S.qa].sort((a,b)=>(b.up+(S.votes[b.id]?1:0))-(a.up+(S.votes[a.id]?1:0))).map(q=>`<div class="card"><div class="q"><div class="vote"><button data-v="${q.id}" title="مفيد">▲</button><b>${q.up+(S.votes[q.id]?1:0)}</b></div><div style="flex:1"><h3>${esc(q.q)}</h3><span class="mut">${esc(q.by)}</span>${q.ans.map(a=>`<div class="ans">${esc(a.t)}<div class="mut">— ${esc(a.by)}</div></div>`).join('')}<div class="row"><input data-a="${q.id}" placeholder="اكتب إجابة..."><button class="btn sec sm fix" data-send="${q.id}">رد</button></div></div></div></div>`).join('')}
view.onclick=e=>{if(e.target.id==='ask'){const t=$('#nq').value.trim();if(!t)return;S.qa.unshift({id:'q'+Date.now(),q:t,by:'أنت',up:0,ans:[]});save();draw()}const v=e.target.closest('[data-v]');if(v){S.votes[v.dataset.v]=!S.votes[v.dataset.v];save();draw()}const s=e.target.closest('[data-send]');if(s){const inp=ql.querySelector(`[data-a="${s.dataset.send}"]`);const t=inp.value.trim();if(!t)return;S.qa.find(x=>x.id===s.dataset.send).ans.push({t,by:'أنت'});save();draw()}};
draw()}
// ---- AI
const chatLog=[{r:'b',t:'أهلًا! اسألني عن أي حاجة في الأرشيف النموذجي. مثال: "إيه قانون هوك؟" أو "شروط الاتزان". أنا بدور في الأرشيف وبقولك الإجابة والمصدر، ومش بخترع.'}];
function ai(){
view.innerHTML=`<div class="card"><h2>المساعد</h2><div class="note">نسخة تجريبية: بيدور في الأرشيف النموذجي وبيرد منه بالمصدر. مش نموذج ذكاء اصطناعي حقيقي لسه، وما بيعرفش حاجة برا الأرشيف.</div>
<div class="chat" id="ch"></div><div class="chips" id="sg">${['قانون هوك','شروط الاتزان','انبعاج الأعمدة','متوسط قائمة بايثون','هيكل التقرير'].map(s=>`<button>${s}</button>`).join('')}</div>
<div class="row"><input id="in" placeholder="اسأل..."><button class="btn fix" id="go">إرسال</button></div></div>`;
const ch=$('#ch');const draw=()=>{ch.innerHTML=chatLog.map(m=>`<div class="msg ${m.r}">${m.h||esc(m.t)}</div>`).join('');ch.scrollTop=ch.scrollHeight};draw();
function reply(q){const nq=norm(q);if(/معدل|gpa|اعدي|فاينل|درج/.test(nq)&&!search(q).length)return{h:'ده شغل حاسبة المعدل. افتح تبويب <b>📊 المعدل</b> وهتلاقي "محتاج كام في الفاينل؟" و"محتاج كام الترم الجاي؟".'};
const r=search(q);if(!r.length)return{h:'ملقتش حاجة في الأرشيف عن ده. جرب كلمات تانية، أو اسأل في تبويب الأسئلة.'};const top=r[0].a;const more=r.slice(1,3).map(x=>esc(x.a.title)).join('، ');
return{h:`<b>${esc(top.title)}</b>\n${fx(top.body)}<span class="src">المصدر: الأرشيف النموذجي · ${esc(top.course)} · ${esc(top.type)}${more?'<br>كمان ممكن يفيدك: '+more:''}</span>`}}
const send=t=>{t=t.trim();if(!t)return;chatLog.push({r:'u',t});const r=reply(t);chatLog.push({r:'b',h:r.h});draw()};
$('#go').onclick=()=>{send($('#in').value);$('#in').value=''};$('#in').onkeydown=e=>{if(e.key==='Enter'){$('#go').click()}};$('#sg').onclick=e=>{if(e.target.tagName==='BUTTON')send(e.target.textContent)}}
let H=location.hash.slice(1);const pre=BYLAWS.find(x=>'b-'+x.id==H);if(pre){b2st.type=pre.type;b2st.uni=pre.uni;b2.setv('fac',pre.fac);b2st.year='1';if(!b2st.rows.length)b2st.rows=[{n:'',c:3,g:'A-'},{n:'',c:3,g:'B+'}];b2st.pg='3.1';b2st.pc='30';H='bylaws'}if(H)S.tab=H;go(S.tab&&['home','gpa','plan','archive','qa','ai','bylaws'].includes(S.tab)?S.tab:'home');
})();
