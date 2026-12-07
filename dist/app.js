import curriculum from "./curriculum.js";
import {lessons} from "./lessons.js";
import {challenges,projects} from "./practice.js";

const $ = (selector,root=document) => root.querySelector(selector);
const e = value => String(value ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const route = (path,label,classes="") => `<a class="${classes}" href="#/${path}">${label}</a>`;
const pack = (title,body,classes="") => `<section class="card ${classes}"><h3>${title}</h3>${body}</section>`;
const btn = (action,label,classes="button") => `<button type="button" class="${classes}" data-action="${action}">${label}</button>`;
const pre = value => `<pre><code>${e(value)}</code></pre>`;
const day = (date=new Date()) => [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
const topicId = (level,title) => level+"-"+slug(title);
const topics = curriculum.flatMap(level=>level.modules.flatMap(module=>module.topics.map(title=>({title,level:level.id,module:module.title,id:topicId(level.id,title)}))));
lessons.forEach(l=>{l.id=topicId(l.level,l.title)});
const courseOrder=new Map(topics.map((topic,index)=>[topic.id,index]));
lessons.sort((a,b)=>courseOrder.get(a.id)-courseOrder.get(b.id));
const lessonMap = new Map(lessons.map(l=>[l.id,l]));
const first = lessons[0].id;
const defaults = {name:"",theme:"dark",goal:20,size:14,last:first,done:{},practice:{},projects:{},days:{},viewed:[],bookmarks:[],notes:{},attempts:{},saved:[],due:{},reports:[]};
let state;
try{state={...defaults,...JSON.parse(localStorage.getItem("python-studio-v1")||"{}")}}catch{state={...defaults}}
const store = () => {
  try{localStorage.setItem("python-studio-v1",JSON.stringify(state))}
  catch{notify("Progress is available for this session. Browser storage is unavailable.")}
};
const count = map => Object.keys(map).length;
const completed = () => count(state.done);
const pct = (a,b) => b?Math.round(100*a/b):0;
const progress = (a,b,label) => `<progress class="progress" max="100" value="${Math.min(100,pct(a,b))}" aria-label="${e(label)}"></progress>`;
const iconPaths={logo:'<path d="M8 6 3 12l5 6m8-12 5 6-5 6M14 4l-4 16"/>',home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',chart:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16v-3m4 3V8m4 8v-5"/>',map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',book:'<path d="M12 6C9 3 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-1-9 2zm0 0v15"/>',code:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-2-14-4 16"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',file:'<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6"/>',stack:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2"/>',cycle:'<path d="M20 7a8 8 0 0 0-14-1L3 9m0-5v5h5m-4 8a8 8 0 0 0 14 1l3-3m0 5v-5h-5"/>',bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',award:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.7 2.2-2 .9L5 5l-2 3 1.7 1.8v3.4L3 15l2 3 2.3-1.1 2 .9L10 21h4l.7-3.2 2-.9L19 18l2-3-1.7-1.8V9.8L21 8l-2-3-2.3 1.1-2-.9L14 3z"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',play:'<path d="m8 5 12 7-12 7z"/>',check:'<path d="m4 12 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/>',chevron:'<path d="m9 5 7 7-7 7"/>'};
const icon=(name,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.code}</svg>`;
const tile=(name,tone="")=>`<span class="tile ${tone}">${icon(name)}</span>`;
const groups = [
 ["Learn",[["home","Home","home"],["dashboard","Dashboard","chart"],["roadmap","Python roadmap","map"],["curriculum","Course curriculum","book"]]],
 ["Practice",[["playground","Python playground","code"],["practice","Practice arena","bolt"],["exams","Examination centre","file"],["projects","Projects","stack"],["visual","Visual lab","eye"]]],
 ["Your workspace",[["revision","Revision centre","cycle"],["bookmarks","Bookmarks","bookmark"],["achievements","Achievements","award"],["settings","Settings","settings"],["help","Help","help"]]]
];
const links=groups.flatMap(([,items])=>items);
let view="home", param="", cleanup=()=>{}, toast, exam, quizIndex=0, quizKey="", quizFeedback=null;
const editors = new Map();
const runners = new Set();
const notify = message => {$("#toast").textContent=message;clearTimeout(toast);toast=setTimeout(()=>$("#toast").textContent="",3600)};
const difficulty = level => level<3?"Beginner":level<7?"Intermediate":"Advanced";
const average = () => {
  const attempts=Object.values(state.attempts).flat();
  return attempts.length?pct(attempts.reduce((sum,a)=>sum+a.score,0),attempts.length):null;
};
const streak = () => {
  const t=new Date();
  if(!state.days[day(t)])t.setDate(t.getDate()-1);
  let n=0;
  while(state.days[day(t)]){n++;t.setDate(t.getDate()-1)}
  return n;
};
function chrome(){
 document.documentElement.dataset.theme=state.theme;
 $("#top").innerHTML=`${btn("menu",icon("menu"),"icon-button menu-toggle").replace("<button",'<button aria-label="Toggle navigation"')}<a class="brand" href="#/home"><span class="brand-mark">${icon("logo",23)}</span>Python Studio</a><span class="top-caption">Learning workspace</span><div class="top-tools">${btn("search",icon("search",16)+'<span>Search anything…</span><kbd>Ctrl K</kbd>',"button search-trigger").replace("<button",'<button aria-label="Search"')}${btn("theme",icon("sun",17),"icon-button").replace("<button",'<button aria-label="Switch colour theme"')}<a href="#/profile" class="icon-button avatar" aria-label="Profile">${e((state.name||"G").slice(0,1).toUpperCase())}</a></div>`;
 const active={lesson:"curriculum",challenge:"practice",project:"projects",quiz:"exams",cheats:"revision",interview:"revision"}[view]||view;
 $("#side").innerHTML=groups.map(([title,items])=>`<div class="nav-label">${title}</div><nav class="nav-group" aria-label="${title}">${items.map(([id,label,symbol])=>`<a href="#/${id}" class="nav-link ${id===active?"current":""}" ${id===active?'aria-current="page"':""}>${icon(symbol,17)} ${label}</a>`).join("")}</nav>`).join("")+`<div class="sidebar-foot"><strong>Course progress</strong><p class="small">${completed()} of ${lessons.length} published lessons</p>${progress(completed(),lessons.length,"Published course progress")}</div>`;
}
const crumb = (name,root) => `<div class="crumb">${route("home","Home")}${icon("chevron",12)}${root?route(root[0],root[1])+icon("chevron",12):""}<strong>${e(name)}</strong></div>`;
const head = (name,description,root) => `${crumb(name,root)}<div class="page-title"><h1>${e(name)}</h1><p>${e(description)}</p></div>`;
const stat = (symbol,tone,value,label) => `<div class="stat"><div>${tile(symbol,tone)}<div><strong>${e(value)}</strong><p>${label}</p></div></div></div>`;
const stats = () => `<div class="stats">${stat("chart","",pct(completed(),lessons.length)+"%","Published course progress")}${stat("check","green",completed(),"Lessons completed")}${stat("bolt","gold",streak(), "Day streak")}${stat("code","purple",count(state.practice),"Challenges solved")}</div>`;
const descriptions=["Write your first lines of Python and learn how programs work.","Work with values, operators, input and output.","Make decisions and repeat instructions with loops."];
const home = () => `${crumb("Overview")}<section class="hero"><div><span class="tag">${icon("code",13)} THE PYTHON TRACK</span><h1>Learn Python.<br><span>Build real skills.</span></h1><p>Start from your first line of code. Build confidence with hands-on lessons, real Python execution, and challenges that grow with you.</p><div class="actions">${route("lesson/"+state.last,icon("play",16)+(state.viewed.length?" Continue learning":" Start learning"),"button primary")}${route("roadmap",icon("map",16)+" View roadmap","button")}</div></div><div class="terminal" aria-label="Program example"><div class="term-top"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span>hello_python.py</span></div><pre><span class="dim"># Your first steps in Python</span>
<span class="purple">def</span> <span class="gold">greet</span>(name):
    <span class="purple">return</span> <span class="green">f"Hello, {name}!"</span>

<span class="gold">print</span>(greet(<span class="green">"Python"</span>))</pre><div class="term-out">› Hello, Python!</div></div></section>${stats()}<section class="section"><div class="section-head"><h2>Your learning path</h2>${route("curriculum","Browse curriculum","text-link")}</div><div class="grid">${curriculum.slice(0,3).map(levelCard).join("")}</div></section><section class="section"><div class="section-head"><h2>Keep practicing</h2></div><div class="grid">${[["playground","Python playground","Run your own Python code in the browser.","code"],["practice","Practice arena","Solve problems and check them against test cases.","bolt"],["visual","Visual lab","Step through code and watch values change.","eye"]].map(([id,title,copy,symbol])=>route(id,tile(symbol)+`<h3 style="margin-top:12px">${title}</h3><p>${copy}</p>`,"card card-link")).join("")}</div></section>`;
function levelCard(level){
 const published=lessons.filter(l=>l.level===level.id);
 const done=published.filter(l=>state.done[l.id]).length;
 return route("curriculum/"+level.id,`<div class="module-top">${tile(["code","book","stack"][level.id%3],["","gold","green"][level.id%3])}<span class="tag">Level ${level.id}</span></div><h3>${e(level.title)}</h3><p>${descriptions[level.id]||difficulty(level.id)+" track"}</p>${progress(done,published.length,"Level progress")}<small>${done} / ${published.length} published lessons completed</small>`,"card card-link module");
}
const roadmap=()=>head("Python roadmap","Explore the full curriculum from your first program to professional development.")+`<div class="grid">${curriculum.map(levelCard).join("")}</div>`;
function curriculumPage(){
 const selected=curriculum.find(l=>String(l.id)===param);
 return head("Course curriculum",`${topics.length} topics in the roadmap · ${lessons.length} published lessons`)+`<div class="actions">${route("roadmap","View roadmap","button")}${selected?route("curriculum","All levels","button"):""}</div><div class="section">${(selected?[selected]:curriculum).map(level=>`<details ${selected||level.id===0?"open":""}><summary>Level ${level.id} · ${e(level.title)} ${level.id===11?'<span class="tag">Specializations</span>':""}</summary>${level.modules.map(module=>`<h4 style="margin:13px 0">${e(module.title)}</h4><ul class="topic-list">${module.topics.map(t=>{const id=topicId(level.id,t);return `<li>${lessonMap.has(id)?route("lesson/"+id,e(t)):e(t)}<small>${state.done[id]?"Completed":lessonMap.has(id)?"Published":"Planned"}</small></li>`}).join("")}</ul>`).join("")}${route("exams/"+level.id,"Level review","text-link")}</details>`).join("")}</div>`;
}
function editor(id,code,input=""){
 return `<section class="card editor" data-editor="${id}" data-original="${e(code)}"><div class="editor-head"><span class="tag mono">main.py</span>${btn("run",icon("play",14)+" Run","button primary")}${btn("stop","Cancel").replace("<button","<button disabled")}${btn("reset","Reset")}${btn("copy","Copy")}${btn("download","Download")}${btn("fullscreen","Full screen")}</div><textarea data-code aria-label="Python source" spellcheck="false">${e(code)}</textarea><div class="editor-foot"><label>Standard input <textarea data-stdin rows="2" aria-label="Standard input, one value per line" placeholder="One value per line">${e(input)}</textarea></label><label>Editor font <select data-font>${[12,14,16,18,20].map(x=>`<option ${x===state.size?"selected":""}>${x}</option>`).join("")}</select></label><span class="small" data-time></span></div><div class="editor-foot"><strong>Output</strong>${btn("clear","Clear")}</div><pre role="log" data-output>Run the code to see its output.</pre></section>`;
}
function python(payload,onReady=()=>{}){
 let finish,worker,timer;
 const promise=new Promise(resolve=>{
  finish=result=>{clearTimeout(timer);worker?.terminate();runners.delete(cancel);resolve(result)};
 });
 const cancel=()=>finish({error:"Execution cancelled."});
 try{
  if(payload.code.length>48000)throw Error("Source is limited to 48,000 characters.");
  worker=new Worker("./python-worker.js",{type:"module"});
  runners.add(cancel);
  timer=setTimeout(()=>finish({error:"Python startup timed out. Check your network connection."}),45000);
  worker.onmessage=({data})=>{
   if(data.ready){clearTimeout(timer);timer=setTimeout(()=>finish({error:"Execution timed out after 5 seconds."}),5000);onReady();return}
   finish(data);
  };
  worker.onerror=()=>finish({error:"Could not load the Python worker. Open the site over HTTP and check access to jsDelivr."});
  worker.postMessage(payload);
 }catch(error){finish({error:String(error)})}
 return {promise,cancel};
}
function mountEditors(){
 editors.clear();
 for(const node of document.querySelectorAll("[data-editor]")){
  const textarea=$("[data-code]",node);
  const cm=window.CodeMirror?.fromTextArea(textarea,{mode:"python",lineNumbers:true,indentUnit:4,matchBrackets:true,extraKeys:{Tab: c=>c.replaceSelection("    "), "Ctrl-Space":c=>c.showHint({hint(instance){
    const pos=instance.getCursor(),line=instance.getLine(pos.line),prefix=line.slice(0,pos.ch).match(/[A-Za-z_]+$/)?.[0]||"";
    return {list:["print","range","input","len","list","dict","set","return","for","while","class","def","import","True","False","None"].filter(word=>word.startsWith(prefix)),from:window.CodeMirror.Pos(pos.line,pos.ch-prefix.length),to:pos};
  }})}});
  const applySize=size=>{(cm?.getWrapperElement()||textarea).style.setProperty("font-size",size+"px","important");cm?.refresh()};
  applySize(state.size);
  editors.set(node,{get:()=>cm?cm.getValue():textarea.value,set:value=>cm?cm.setValue(value):textarea.value,applySize});
 }
}
async function editorAction(action,node){
 const ed=editors.get(node);
 const output=$("[data-output]",node),time=$("[data-time]",node);
 const run=$('[data-action="run"]',node),stop=$('[data-action="stop"]',node);
 if(action==="run"){
  run.disabled=true;stop.disabled=false;output.textContent="Loading Python…";time.textContent="";
  let started=performance.now();
  const task=python({code:ed.get(),input:$("[data-stdin]",node).value},()=>{started=performance.now();output.textContent="Running…"});
  ed.cancel=task.cancel;
  const result=await task.promise;
  const item=result.results?.[0];
  output.textContent=result.error||[item?.output,item?.errors].filter(Boolean).join("")||"Completed with no output.";
  time.textContent=`${Math.round(performance.now()-started)} ms`;run.disabled=false;stop.disabled=true;
 }else if(action==="stop"){ed.cancel?.()}
 else if(action==="clear"){output.textContent="";time.textContent=""}
 else if(action==="reset"){ed.set(node.dataset.original);output.textContent="Editor reset."}
 else if(action==="copy"){try{await navigator.clipboard.writeText(ed.get());notify("Code copied.")}catch{notify("Clipboard unavailable. Select and copy the code manually.")}}
 else if(action==="download"){const url=URL.createObjectURL(new Blob([ed.get()],{type:"text/x-python"}));const anchor=document.createElement("a");anchor.href=url;anchor.download="main.py";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 else if(action==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await node.requestFullscreen()}catch{notify("Full-screen mode is unavailable.")}}
}
function lessonPage(l){
 if(!l)return missing("Lesson");
 const index=lessons.indexOf(l),next=lessons[index+1],prev=lessons[index-1];
 const earlier=prev?.level===l.level?prev:lessons.find(entry=>entry.level===l.level-1);
 return `${head(l.title,l.concept,["curriculum","Course curriculum"])}<div class="lesson-grid lesson"><article><div class="meta"><span class="tag">Level ${l.level}</span><span class="tag">${difficulty(l.level)}</span><span class="small">${icon("clock",15)} 8–12 min</span></div><section id="lesson-concept" class="section card"><h2>Understand the concept</h2><p><strong>Prerequisite</strong> ${earlier?route("lesson/"+earlier.id,e(earlier.title),"text-link"):"None. Start here."}</p><p><strong>Learning objective</strong> Explain ${e(l.title.toLowerCase())} and predict what the example does before running it.</p><blockquote>${e(l.analogy)}</blockquote><p>${e(l.reason)}</p><p><strong>Watch out</strong> ${e(l.mistake)}</p></section><section id="lesson-example" class="section"><div class="section-head"><h2>Try the code</h2></div>${editor("lesson",l.code,l.input)}<details><summary>Expected output and walkthrough</summary>${pre(l.output)}<p>${e(l.reason)}</p></details><p><strong>Experiment</strong> ${e(l.experiment)}</p>${["Installing Python","Installing VS Code and configuring Python","Python IDLE","subprocess"].includes(l.title)?'<p class="tag">Local practice exercise included</p>':""}</section><section id="lesson-check" class="section card"><h2>Check your understanding</h2><p>Five prompts with feedback after each attempt.</p>${route("quiz/"+l.id,"Start assessment","button primary")}</section><section id="lesson-recap" class="section card"><h2>Quick revision</h2><p>${e(l.concept)}</p><p>${e(l.mistake)}</p></section><div class="actions">${prev?route("lesson/"+prev.id,"Previous lesson","button"):""}${next?route("lesson/"+next.id,"Next lesson","button"):""}</div></article><aside class="rail"><details open><summary>On this page</summary><div class="rail" style="margin-top:10px">${[["concept","Concept"],["example","Code example"],["check","Assessment"],["recap","Quick revision"]].map(([id,label])=>btn("jump-"+id,label)).join("")}</div></details>${btn("bookmark",icon("bookmark",16)+(state.bookmarks.includes(l.id)?" Bookmarked":" Bookmark lesson"))}<label class="small">Quick notes<textarea id="lesson-notes" rows="4" placeholder="What do you want to remember?">${e(state.notes[l.id])}</textarea></label><small>Notes save on this device.</small></aside></div>`;
}
const missing = name => head(name,"This page is unavailable.")+route("home","Back to home","button");


const explanatoryChecks={
 "0-what-is-programming":{prompt:"In your own words, what does programming mean?",answer:"Writing instructions a computer can follow.",groups:[["instruction","command","step"],["computer","machine"]],reason:"A program tells a computer what actions to perform and in what order."},
 "1-variables":{prompt:"What happens when you assign 20 to age?",answer:"The name age refers to the value 20.",groups:[["bind","refer","assign","point"],["20"]],reason:"Assignment binds a name to an object. The name can then be used to access that value."},
 "4-return-values":{prompt:"Explain what return does in a function.",answer:"It sends a value to the caller and ends the current call.",groups:[["send","give","pass","hand"],["caller","call","called"],["end","stop","exit","finish"]],reason:"The caller can use the value in another expression after the function call finishes."}
};
function questions(l){
 const different=lessons.filter(item=>item.id!==l.id);
 const options=[l.concept,different[(lessons.indexOf(l)+2)%different.length].concept,different[(lessons.indexOf(l)+7)%different.length].concept];
 if(l.level%2)options.push(options.shift());
 const firstLine=l.code.split("\n")[0].trim();
 const blank=firstLine.match(/[A-Za-z_][A-Za-z_0-9]*/)?.[0];
 return [
  {type:"choice",prompt:"Which explanation best describes "+l.title.toLowerCase()+"?",options,answer:l.concept,reason:l.concept},
  {type:"output",prompt:"Predict the output of the following example.",code:l.code,answer:l.output,reason:l.reason},
  {type:"exact",prompt:"Fill in the missing word to recover the example's first line.",code:firstLine.replace(blank,"____"),answer:blank,reason:"The complete line is "+firstLine+". "+l.reason},
  {type:"written",...(explanatoryChecks[l.id]||{prompt:"Explain one mistake to avoid when working with this concept.",answer:l.mistake,reason:l.mistake})},
  {type:"code",prompt:"Write a Python program that produces the example's output. Try to use the concept from this lesson.",answer:l.code,reason:l.reason,tests:[{input:l.input,expected:l.output}]}
 ];
}
function record(l,q,score,response){
 const key=l.id+":"+q;
 const history=state.attempts[key]||[];
 state.attempts[key]=[...history.slice(-19),{score,response:response.slice(0,2500),at:Date.now()}];
 state.days[day()]=state.days[day()]||{minutes:0};
 if(score<1){state.due[key]=day();}else{const date=new Date();date.setDate(date.getDate()+(history.at(-1)?.score===1?7:2));state.due[key]=day(date)}
 if(questions(l).every((_,i)=>state.attempts[l.id+":"+i]?.some(a=>a.score===1)))state.done[l.id]??=day();
 store();chrome();
}
function quizPage(){
 const l=lessonMap.get(param);
 if(!l)return missing("Topic assessment");
 if(quizKey!==param){quizKey=param;quizIndex=0;quizFeedback=null}
 const qs=questions(l);
 if(quizIndex>=qs.length)return head("Assessment complete","Review your results and move to another lesson.",["lesson/"+l.id,l.title])+pack("Results",`<p>${qs.filter((_,i)=>state.attempts[l.id+":"+i]?.at(-1)?.score===1).length} of ${qs.length} latest responses earned full credit.</p><div class="actions">${btn("restart-quiz","Try again")}${route("lesson/"+l.id,"Back to lesson","button")}${lessons[lessons.indexOf(l)+1]?route("lesson/"+lessons[lessons.indexOf(l)+1].id,"Next lesson","button primary"):""}</div>`);
 return head("Topic assessment",l.title,["lesson/"+l.id,l.title])+quizPanel(qs[quizIndex],quizIndex,qs.length,l,quizFeedback);
}
function quizPanel(q,index,length,l,feedback){
 const key=l.id+":"+index;
 return `<div class="card"><div class="section-head"><span class="tag">Question ${index+1} of ${length}</span>${btn("save-question",state.saved.includes(key)?"Saved for revision":"Save question")}</div>${progress(index,length,"Assessment progress")}<form class="question-form" style="margin-top:15px" id="question-form"><h3>${e(q.prompt)}</h3>${q.code?pre(q.code):""}${q.type==="output"&&l.input?'<p>Supply this input: '+e(l.input)+'</p>':""}${q.options?`<fieldset><legend>Choose one answer</legend>${q.options.map(a=>`<label><input type="radio" name="answer" value="${e(a)}" required> ${e(a)}</label>`).join("")}</fieldset>`:`<label style="margin-top:12px">Your answer<textarea name="answer" rows="${q.type==="code"?8:3}" ${q.type==="code"?'class="mono" spellcheck="false"':""} required></textarea></label>`}<div class="actions"><button class="button primary" ${feedback?"disabled":""}>Submit answer</button></div></form></div>${feedback?feedbackPanel(feedback,q,l):""}`;
}
function feedbackPanel(f,q,l){
 return `<section class="card feedback" data-mark="${f.score===1?"correct":f.score>0?"partial":"incorrect"}" role="status"><h3>${f.uncertain?"Review with the rubric":f.score===1?"Correct":f.score>0?"Partially correct":"Try again"} · ${f.score} / 1</h3><p>${e(f.note)}</p><h4>Your answer</h4>${pre(f.response)}<h4>${q.type==="written"?"Sample rubric":"Expected answer or sample solution"}</h4>${pre(q.answer)}<p><strong>Reasoning</strong> ${e(q.reason)}</p><p><strong>Common mistake</strong> ${e(l.mistake)}</p><div class="actions">${route("lesson/"+l.id,"Revise lesson","button")}${btn("retry-question","Retry question")}${btn("next-question","Next question","button primary")}</div></section>`;
}
function normalize(text){return text.trim().replace(/\r\n/g,"\n")}
async function grade(q,response){
 const match=normalize(response)===normalize(q.answer);
 if(q.type==="code"){
  const r=await python({code:response,tests:q.tests}).promise;
  const passed=r.results?.filter(x=>x.passed).length||0;
  return {score:passed/q.tests.length,note:r.error||r.results.find(x=>x.errors)?.errors||`${passed} / ${q.tests.length} output tests passed. Compare your printed lines with the expected output.`,error:!!r.error,response};
 }
 if(q.type==="written"){
  const tokens=text=>new Set(text.toLowerCase().match(/[a-z]{4,}/g)||[]);
  const answer=tokens(response),rubric=[...tokens(q.answer)].filter(x=>!["does","that","with","when","because","instead","while","some","only","using","before","after","will","each"].includes(x));
  const overlap=rubric.filter(word=>answer.has(word)).length;
  const sure=match||response.trim().toLowerCase()===q.answer.trim().toLowerCase()||Boolean(q.groups && !/\b(?:not|never|cannot|nothing)\b/i.test(response) && q.groups.every(group=>group.some(stem=>response.toLowerCase().split(/[^a-z0-9]+/).some(word=>word.startsWith(stem)))));
  return {score:sure?1:overlap>=Math.max(2,Math.ceil(rubric.length/2))?.5:0,uncertain:!sure,note:sure?"Your answer covers the ideas in the rubric.":"The automatic keyword check cannot reliably determine whether this wording is correct. Compare the idea in your answer with the sample rubric.",response};
 }
 const ok=q.type==="exact"?response.trim().toLowerCase()===q.answer.toLowerCase():match;
 return {score:Number(ok),note:ok?"Your answer agrees with the example.":"Compare your answer with the result below and trace the code in order.",response};
}
function practicePage(){
 const levels=[...new Set(challenges.map(ch=>ch.level))], categories=[...new Set(challenges.map(ch=>ch.topic))];
 return head("Practice arena","Practice real Python problems with visible tests and progressive hints.")+`<div class="actions">${route("challenge/"+challenges[(Math.floor(new Date(day()).getTime()/86400000))%challenges.length].id,"Daily challenge","button primary")}${btn("random-challenge","Random challenge")}</div><div class="section row"><label>Difficulty <select id="filter-level"><option>All</option>${levels.map(v=>`<option>${v}</option>`).join("")}</select></label><label>Topic <select id="filter-topic"><option>All</option>${categories.map(v=>`<option>${v}</option>`).join("")}</select></label><label>Status <select id="filter-status"><option>All</option><option>Unsolved</option><option>Solved</option></select></label></div><div id="challenge-list" class="grid section"></div>`;
}
function filterChallenges(){
 const list=$("#challenge-list");if(!list)return;
 const level=$("#filter-level").value,topic=$("#filter-topic").value,status=$("#filter-status").value;
 const matches=challenges.filter(ch=>(level==="All"||level===ch.level)&&(topic==="All"||topic===ch.topic)&&(status==="All"||Boolean(state.practice[ch.id])===(status==="Solved")));
 list.innerHTML=matches.map(ch=>practiceCard(ch,"challenge")).join("")||`<p>No challenges match these filters.</p>`;
}
function practiceCard(ch,kind){
 const done=(kind==="project"?state.projects:state.practice)[ch.id];
 return route(kind+"/"+ch.id,`<div class="module-top">${tile(kind==="project"?"stack":"code",done?"green":"")}<span class="tag">${done?"Completed":ch.level}</span></div><h3>${e(ch.title)}</h3><p>${e(ch.description)}</p>`,"card card-link");
}
const projectsPage=()=>head("Projects","Build small complete applications and verify their behavior.")+`<div class="grid">${projects.map(p=>practiceCard(p,"project")).join("")}</div>`;
function challengePage(ch,isProject){
 if(!ch)return missing(isProject?"Project":"Challenge");
 const first=ch.tests[0];
 const details=isProject?`<p><strong>Prerequisite</strong> ${e(ch.prerequisite)}</p><h4>Requirements</h4><ul>${ch.requirements.map(r=>`<li>${e(r)}</li>`).join("")}</ul><details><summary>Implementation guide</summary><ol>${ch.steps.map(s=>`<li>${e(s)}</li>`).join("")}</ol></details>`:`<p><strong>Function signature</strong> <code>${e(ch.signature)}</code></p><p><strong>Constraints</strong> ${e(ch.constraints)}</p>${ch.hint.map((h,i)=>`<details><summary>Hint ${i+1}</summary><p>${e(h)}</p></details>`).join("")}`;
 return head(ch.title,ch.description,isProject?["projects","Projects"]:["practice","Practice arena"])+pack("Your task",`<p class="tag">${e(ch.level)}</p>${details}<p><strong>${isProject?"Example stdin":"Example arguments"}</strong></p>${pre(first.input??JSON.stringify(first.args))}<p><strong>${isProject?"Expected output":"Expected return value"}</strong></p>${pre(isProject?first.expected:JSON.stringify(first.expected))}`)+`<div class="section">${editor("challenge",ch.starter,first.input||"")}<div class="actions">${btn("test-challenge","Run all tests","button primary")}</div><div id="test-result" aria-live="polite"></div></div>`;
}
async function testChallenge(){
 const isProject=view==="project",ch=(isProject?projects:challenges).find(x=>x.id===param);
 const pane=$("#test-result"),button=$('[data-action="test-challenge"]');
 const ed=editors.get($('[data-editor="challenge"]'));
 button.disabled=true;pane.textContent="Running tests…";
 const result=await python({code:ed.get(),name:ch.name,tests:ch.tests}).promise;
 button.disabled=false;
 if(result.error){pane.textContent=result.error;return}
 const passed=result.results.filter(x=>x.passed).length;
 if(passed===ch.tests.length){
  (isProject?state.projects:state.practice)[ch.id]=day();
  state.days[day()]??={minutes:0};store();chrome();
 }
 pane.innerHTML=`<section class="card section feedback" data-mark="${passed===ch.tests.length?"correct":passed?"partial":"incorrect"}"><h3>${passed} of ${ch.tests.length} tests passed</h3><ol>${result.results.map((r,i)=>`<li><strong>${r.passed?"Passed":"Check this case"}</strong> <code>${e(JSON.stringify(ch.tests[i].args??ch.tests[i].input))}</code> · expected <code>${e(JSON.stringify(ch.tests[i].expected))}</code>${r.errors?pre(r.errors):r.passed?"":pre(r.value===undefined?"No result":JSON.stringify(r.value))}</li>`).join("")}</ol><details><summary>Reference solution</summary>${pre(ch.solution)}<p>${e(ch.complexity||ch.steps.join(" "))}</p></details></section>`;
}


const visualizations=[
 {title:"Loop execution",source:"total = 0\nfor n in [2, 4, 6]:\n    total += n\nprint(total)",steps:[[0,"Start with zero",["total = 0"]],[1,"Read the first item",["n = 2","total = 0"]],[2,"Add 2",["n = 2","total = 2"]],[2,"Add 4 in the next iteration",["n = 4","total = 6"]],[2,"Add 6 in the final iteration",["n = 6","total = 12"]],[3,"Print the result",["12"]]]},
 {title:"Variable references",source:"a = [1]\nb = a\nb.append(2)\nprint(a)",steps:[[0,"a refers to a list",["a → [1]"]],[1,"Both names refer to the same list",["a ↘","b ↗","[1]"]],[2,"Updating through b mutates the shared list",["a ↘","b ↗","[1, 2]"]],[3,"Reading a sees the updated list",["[1, 2]"]]]},
 {title:"List indexing and slicing",source:"items = [10, 20, 30, 40]\npiece = items[1:3]\nprint(piece)",steps:[[0,"Store four integers",["0: 10","1: 20","2: 30","3: 40"]],[1,"Copy positions 1 and 2. Position 3 is the stopping point.",["1: 20","2: 30"]],[2,"Print the new list",["[20, 30]"]]]},
 {title:"Binary search",source:"values = [2, 5, 9, 12, 19]\nlow, high = 0, len(values) - 1\nmid = (low + high) // 2\nif values[mid] < 12: low = mid + 1\nmid = (low + high) // 2\nprint(mid)",steps:[[1,"Search indexes 0 through 4",["2","5","9","12","19"]],[2,"Compare 9 at index 2 with 12",["2","5","9","12","19"]],[3,"Discard all indexes at or before 2",["12","19"]],[4,"The new midpoint is index 3",["12","19"]],[5,"The target is at index 3",["3"]]]},
 {title:"Exception handling",source:"try:\n    number = int('green')\nexcept ValueError:\n    print('Please enter digits')",steps:[[0,"Enter the protected block",["try"]],[1,"int cannot parse green",["ValueError"]],[2,"Find the matching handler",["except ValueError"]],[3,"Display a helpful message",["Please enter digits"]]]}
];
function visualPage(){
 return head("Visual lab","Step through Python code and watch the program state change.")+pack("Execution trace",`<div class="row" style="margin-top:12px"><label>Concept <select id="visual-select">${visualizations.map((v,i)=>`<option value="${i}">${v.title}</option>`).join("")}</select></label><label>Speed <select id="trace-speed"><option value="1500">Slow</option><option value="850" selected>Normal</option><option value="400">Fast</option></select></label></div><div id="trace-pane" aria-live="polite"></div><div class="actions">${btn("trace-play","Play","button primary")}${btn("trace-pause","Pause")}${btn("trace-prev","Previous step")}${btn("trace-next","Next step")}${btn("trace-reset","Restart")}</div>`);
}
let traceIndex=0, traceTimer;
function traceDisplay(offset=0){
 const pane=$("#trace-pane");if(!pane)return;
 const v=visualizations[Number($("#visual-select").value)];
 traceIndex=Math.min(v.steps.length-1,Math.max(0,traceIndex+offset));
 const [line,message,values]=v.steps[traceIndex];
 pane.innerHTML=`<p class="small">Step ${traceIndex+1} of ${v.steps.length}</p><pre class="trace-code">${v.source.split("\n").map((s,i)=>`<div class="${i===line?"active":""}">${i+1}  ${e(s)}</div>`).join("")}</pre><div class="trace">${values.map(value=>`<span class="active mono">${e(value)}</span>`).join("")}</div><p>${e(message)}</p>`;
 if(traceIndex===v.steps.length-1)clearInterval(traceTimer);
}
function dashboard(){
 const attempted=Object.entries(state.attempts).flatMap(([key,answers])=>answers.map(a=>({...a,lesson:key.split(":")[0]})));
 const grouped=lessons.map(l=>({l,a:attempted.filter(a=>a.lesson===l.id)})).filter(item=>item.a.length).map(({l,a})=>({l,score:pct(a.reduce((sum,x)=>sum+x.score,0),a.length)})).sort((a,b)=>a.score-b.score);
 const countDays=Object.values(state.days).reduce((sum,x)=>sum+(x.minutes||0),0);
 const activity=Array.from({length:42},(_,i)=>{const date=new Date();date.setDate(date.getDate()-41+i);const key=day(date);return `<span title="${key}: ${state.days[key]?.minutes||0} min" data-active="${!!state.days[key]}"></span>`}).join("");
 const recents=state.viewed.slice(0,5).map(id=>lessonMap.get(id)).filter(Boolean);
 return head("Learning dashboard",state.name?"Welcome back, "+state.name+".":"Your learning activity and momentum.")+
 route("lesson/"+state.last,"Continue learning","button primary")+stats()+`<div class="section grid two">${pack("Daily learning goal",`<p>${Math.floor(state.days[day()]?.minutes||0)} of ${state.goal} minutes today</p>${progress(state.days[day()]?.minutes||0,state.goal,"Daily goal")}`)}${pack("Learning activity",`<p>${Math.floor(countDays)} minutes studied · last 42 days</p><div class="calendar" aria-label="Activity calendar">${activity}</div>`)}${pack("Assessment performance",`<p>${average()===null?"Complete a question to see your accuracy.":average()+"% average credit across "+attempted.length+" attempts."}</p><p>${grouped.length?"Strongest: "+e(grouped.at(-1).l.title)+" · "+grouped.at(-1).score+"%":""}</p><p>${grouped.length?"Weakest: "+e(grouped[0].l.title)+" · "+grouped[0].score+"%":""}</p>${route("revision","Review difficult topics","text-link")}`)}${pack("Course activity",`<p>Level ${lessonMap.get(state.last)?.level??0} · ${lessons.length-completed()} published lessons pending</p><p>${count(state.projects)} projects completed · ${state.bookmarks.length} bookmarks</p>${recents.length?'<ul>'+recents.map(l=>'<li>'+route("lesson/"+l.id,e(l.title),"text-link")+'</li>').join("")+'</ul>':"<p>Recently opened lessons will appear here.</p>"}`)}</div>`;
}
const listLessons=items=>`<ul class="topic-list">${items.map(l=>`<li>${route("lesson/"+l.id,e(l.title),"text-link")} ${route("quiz/"+l.id,"Practice","text-link")}</li>`).join("")}</ul>`;
function revision(){
 const due=Object.entries(state.due).filter(([,date])=>date<=day()).map(([k])=>k.split(":")[0]);
 const ids=[...new Set([...due,...state.saved.map(k=>k.split(":")[0])])];
 const items=ids.map(id=>lessonMap.get(id)).filter(Boolean);
 return head("Revision centre","Revisit weak topics, saved questions and daily review cards.")+`<div class="actions">${route("cheats","Python cheat sheets","button")}${route("interview","Interview preparation","button")}</div><div class="section grid two">${pack("Due or saved for review",items.length?listLessons(items):"<p>Missed answers and saved questions appear here. Correct answers are scheduled again in two or seven days.</p>")}${pack("Flashcards",lessons.slice(0,12).map(l=>`<details><summary>${e(l.title)}</summary><p>${e(l.concept)}</p></details>`).join(""))}</div>`;
}
function cheats(){return head("Python cheat sheets","Review examples and the mistakes they help you avoid.",["revision","Revision centre"])+lessons.map(l=>`<details><summary>${e(l.title)}</summary>${pre(l.code)}<p>${e(l.mistake)}</p></details>`).join("")}
function interview(){return head("Interview preparation","Explain your reasoning aloud before checking the walkthrough.")+["2-for-loops","3-list-comprehensions","4-return-values","7-generators","8-binary-search","10-parameterized-queries"].map(id=>lessonMap.get(id)).map(l=>`<details><summary>Explain ${e(l.title.toLowerCase())} with an example</summary><p>${e(l.concept)}</p>${pre(l.code)}<p>${e(l.reason)}</p></details>`).join("")+route("exams/interview","Open interview mock test","button primary")}
const examModes=[["beginner","Beginner review"],["intermediate","Intermediate review"],["advanced","Advanced review"],["final","Published-course review"],["interview","Interview mock test"]];
let examTimer;
function exams(){
 const title=examModes.find(([id])=>id===param)?.[1]||(curriculum.some(l=>String(l.id)===param)?"Level "+param+" review":"");
 if(!title)return head("Examination centre","Take a timed or untimed review and get a results report.")+`<div class="grid">${examModes.map(([id,name])=>route("exams/"+id,`${tile("file")}<h3 style="margin-top:10px">${name}</h3><p>Randomized questions from published lessons</p>`,"card card-link")).join("")}</div><div class="section">${pack("Recent results",state.reports.length?"<ul>"+state.reports.slice(-8).reverse().map(r=>`<li>${e(r.title)} · ${r.score}/${r.total} · ${e(r.date)}</li>`).join("")+"</ul>":"<p>Your examination reports appear here after submission.</p>")}</div>`;
 if(!exam||exam.id!==param)return head(title,"Questions cover the lessons currently published.",["exams","Examination centre"])+pack("Exam options",`<p>You can choose an optional five-minute timer. Results and revision guidance appear after submission.</p><label><input type="checkbox" id="timed"> Enable timer</label><div class="actions">${btn("start-exam","Start exam","button primary")}</div>`);
 if(exam.report)return head("Exam results",title,["exams","Examination centre"])+pack("Score",`<p>${exam.report.score} / ${exam.report.total} · ${pct(exam.report.score,exam.report.total)}%</p><ol>${exam.report.details.map(item=>`<li>${route("lesson/"+item.id,e(lessonMap.get(item.id).title),"text-link")} · ${item.correct?"Correct":"Revise"}<p>${e(lessonMap.get(item.id).concept)}</p></li>`).join("")}</ol>${btn("new-exam","Take another review")}`);
 return head(title,"Select the explanation that matches each topic.",["exams","Examination centre"])+`<p id="exam-timer" role="timer"></p><form id="exam-form" class="question-form">${exam.items.map((l,i)=>{const q=questions(l)[0];return `<fieldset class="card section"><legend>${i+1}. ${e(l.title)}</legend>${q.options.map(o=>`<label><input type="radio" name="q${i}" value="${e(o)}"> ${e(o)}</label>`).join("")}</fieldset>`}).join("")}<div class="actions"><button class="button primary">Submit exam</button></div></form>`;
}
function startExam(){
 const useTimer=$("#timed").checked;
 const pool=lessons.filter(l=>param==="final"||param==="interview"&&l.level>2||param==="beginner"&&l.level<3||param==="intermediate"&&l.level>=3&&l.level<7||param==="advanced"&&l.level>=7||String(l.level)===param);
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 if(!pool.length){notify("There are no published lessons for this review yet.");return}
 exam={id:param,items:pool.slice(0,8),deadline:useTimer?Date.now()+300000:null};render(false);
}
function finishExam(){
 const form=$("#exam-form");
 if(!form||exam.report)return;
 const answers=new FormData(form);
 const details=exam.items.map((l,i)=>({id:l.id,correct:answers.get("q"+i)===l.concept}));
 for(const item of details)if(!item.correct)state.due[item.id+":0"]=day();
 const score=details.filter(x=>x.correct).length;
 exam.report={title:examModes.find(([id])=>id===param)?.[1]||"Level "+param+" review",date:day(),score,total:details.length,details};
 state.reports=[...state.reports.slice(-19),exam.report];store();render(false);
}
function setupExam(){
 if(!exam?.deadline||!$("#exam-timer"))return;
 const tick=()=>{const n=Math.ceil((exam.deadline-Date.now())/1000);if(n<=0){finishExam();return}$("#exam-timer").textContent=`Time left ${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`};
 examTimer=setInterval(tick,500);tick();
}
function settings(profile=false){
 return head(profile?"Your profile":"Settings","Changes save in this browser.")+`<form class="card" id="settings-form"><div class="grid two"><label>Display name <input name="name" maxlength="50" value="${e(state.name)}"></label><label>Daily learning goal (minutes) <input required name="goal" type="number" min="1" max="300" value="${state.goal}"></label><label>Theme <select name="theme"><option ${state.theme==="dark"?"selected":""}>dark</option><option ${state.theme==="light"?"selected":""}>light</option></select></label><label>Default editor font <select name="size">${[12,14,16,18,20].map(x=>`<option ${x===state.size?"selected":""}>${x}</option>`).join("")}</select></label></div><div class="actions"><button class="button primary">Save settings</button></div></form>`;
}
function achievements(){
 const awards=[["First steps",completed()>0,"Complete your first lesson assessment."],["Problem solver",count(state.practice)>0,"Pass every test for a practice challenge."],["Builder",count(state.projects)>0,"Complete your first guided project."],["Consistency",streak()>=3,"Study or practice on three consecutive days."]];
 return head("Achievements",`${completed()*30+count(state.practice)*50+count(state.projects)*100} XP earned from completed work.`)+`<div class="grid">${awards.map(([title,won,copy])=>pack(title,`<p>${tile("award",won?"gold":"")} <strong>${won?"Earned":"Locked"}</strong></p><p>${copy}</p>`)).join("")}</div>`;
}
const help=()=>head("Help and documentation","Find your way around Python Studio.")+[
 ["Running Python","Open the playground or a lesson and press Run. The runtime downloads on first use. If your code uses input(), add an input value in the Standard input field before running."],
 ["Stopping a program","Press Cancel to terminate the worker. A running program is stopped after five seconds. Output is capped at 16,000 characters."],
 ["Editor shortcuts","Press Ctrl+Space in CodeMirror for Python suggestions. Press Tab to insert four spaces. Use Escape to leave full-screen mode."],
 ["Where progress is saved","Your progress, notes, results and preferences are stored in this browser. Clearing site data removes them."],
 ["Browser limits","Use a local Python installation for multiprocessing, networking, desktop apps, and other OS-specific work. Practice tests in the browser are visible and used for self-study."]
 ].map(([title,answer])=>`<details><summary>${title}</summary><p>${answer}</p></details>`).join("");
function searchResults(query){
 const q=query.trim().toLowerCase();
 if(!q)return "<p>Enter a topic or page name.</p>";
 const results=[...topics.map(t=>({...t,path:lessonMap.has(t.id)?"lesson/"+t.id:"curriculum/"+t.level,note:lessonMap.has(t.id)?"Lesson":"Roadmap topic"})),...links.map(([path,title])=>({path,title,note:"Page"})),...challenges.map(ch=>({path:"challenge/"+ch.id,title:ch.title,note:"Challenge"})),...projects.map(p=>({path:"project/"+p.id,title:p.title,note:"Project"}))].filter(r=>r.title.toLowerCase().includes(q)).slice(0,35);
 return results.length?`<ul class="topic-list">${results.map(r=>`<li>${route(r.path,e(r.title),"text-link")}<small>${r.note}</small></li>`).join("")}</ul>`:"<p>No matches found.</p>";
}


function trackStudy(){
 let start=document.visibilityState==="visible"?Date.now():null;
 const saveTime=()=>{
  if(start===null)return;
  const elapsed=Math.min(60000,Date.now()-start);start=Date.now();
  if(elapsed<1000)return;
  state.days[day()]??={minutes:0};state.days[day()].minutes+=elapsed/60000;store();
 };
 const visibility=()=>{if(document.visibilityState==="hidden"){saveTime();start=null}else start=Date.now()};
 const interval=setInterval(saveTime,30000);
 document.addEventListener("visibilitychange",visibility);window.addEventListener("pagehide",saveTime);
 return ()=>{saveTime();clearInterval(interval);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("pagehide",saveTime)};
}
const pages={
 home,dashboard,roadmap,curriculum:curriculumPage,lesson:()=>lessonPage(lessonMap.get(param)),
 playground:()=>head("Python playground","Write Python, run it and inspect the result.")+editor("playground",'name = "Python"\nprint(f"Hello, {name}!")'),
 practice:practicePage,challenge:()=>challengePage(challenges.find(ch=>ch.id===param),false),quiz:quizPage,exams,
 projects:projectsPage,project:()=>challengePage(projects.find(p=>p.id===param),true),visual:visualPage,revision,cheats,interview,
 bookmarks:()=>head("Bookmarks","Return to lessons you saved.")+(state.bookmarks.length?listLessons(state.bookmarks.map(id=>lessonMap.get(id)).filter(Boolean)):"<p>Bookmark any lesson to keep it here.</p>"),
 achievements,profile:()=>settings(true),settings,help,search:()=>head("Search results","Results for "+param)+searchResults(param)
};
function render(navigation=true){
 cleanup();cleanup=()=>{};clearInterval(traceTimer);clearInterval(examTimer);[...runners].forEach(cancel=>cancel());
 if(navigation){
  const [page,arg=""]=location.hash.slice(2).split("/");
  view=page||"home";try{param=decodeURIComponent(arg)}catch{param=""}
  document.body.classList.remove("menu-open");
 }
 if(view==="lesson"&&lessonMap.has(param)){
  state.last=param;state.viewed=[param,...state.viewed.filter(id=>id!==param)].slice(0,20);store();
  cleanup=trackStudy();
 }
 chrome();
 $("#main").innerHTML=`<div class="wrap">${Object.hasOwn(pages,view)?pages[view]():missing("Page not found")}</div>`;
 const title=$("h1")?.textContent;
 document.title=(title?title+" · ":"")+"Python Studio";
 mountEditors();filterChallenges();
 if(view==="visual"){traceIndex=0;traceDisplay()}
 if(view==="exams")setupExam();
 if(navigation){window.scrollTo(0,0);$("#main").focus({preventScroll:true})}
}
function openSearch(){const modal=$("#search");if(!modal.open)modal.showModal();$("#searchbox").focus()}
document.addEventListener("click",event=>{
 if(event.target.closest(".skip")){event.preventDefault();$("#main").focus();return}
 const action=event.target.closest("[data-action]")?.dataset.action;
 if(event.target.closest("#matches a"))$("#search").close();
 if(event.target.id==="shade")document.body.classList.remove("menu-open");
 if(!action)return;
 const wrapper=event.target.closest("[data-editor]");
 if(wrapper){editorAction(action,wrapper);return}
 if(action==="menu"){document.body.classList.toggle(matchMedia("(max-width:960px)").matches?"menu-open":"nav-collapsed");return}
 if(action==="search"){openSearch();return}
 if(action==="theme"){state.theme=state.theme==="dark"?"light":"dark";store();chrome();$('[data-action="theme"]').focus();return}
 if(action==="bookmark"){
  const saved=state.bookmarks.includes(param);
  state.bookmarks=saved?state.bookmarks.filter(id=>id!==param):[...state.bookmarks,param];store();
  event.target.closest("button").innerHTML=icon("bookmark",16)+(saved?" Bookmark lesson":" Bookmarked");notify(saved?"Bookmark removed.":"Lesson bookmarked.");return;
 }
 if(action.startsWith("jump-")){$("#lesson-"+action.slice(5))?.scrollIntoView();return}
 if(action==="save-question"){
  const key=param+":"+quizIndex;const saved=state.saved.includes(key);
  state.saved=saved?state.saved.filter(k=>k!==key):[...state.saved,key];store();event.target.closest("button").textContent=saved?"Save question":"Saved for revision";return;
 }
 if(action==="retry-question"||action==="next-question"||action==="restart-quiz"){
  if(action==="next-question")quizIndex++;
  if(action==="restart-quiz")quizIndex=0;
  quizFeedback=null;render(false);$("#main").focus();return;
 }
 if(action==="test-challenge"){testChallenge();return}
 if(action==="random-challenge"){location.hash="/challenge/"+challenges[Math.floor(Math.random()*challenges.length)].id;return}
 if(action==="start-exam"){startExam();return}
 if(action==="new-exam"){exam=null;render(false);return}
 if(action.startsWith("trace-")){
  clearInterval(traceTimer);
  if(action==="trace-prev")traceDisplay(-1);
  if(action==="trace-next")traceDisplay(1);
  if(action==="trace-reset"){traceIndex=0;traceDisplay()}
  if(action==="trace-play"){
   if(traceIndex===visualizations[Number($("#visual-select").value)].steps.length-1){traceIndex=0;traceDisplay()}
   traceTimer=setInterval(()=>traceDisplay(1),Number($("#trace-speed").value));
  }
 }
});
document.addEventListener("input",event=>{
 if(event.target.id==="searchbox")$("#matches").innerHTML=searchResults(event.target.value);
 if(event.target.id==="lesson-notes"){state.notes[param]=event.target.value.slice(0,10000);store()}
});
document.addEventListener("change",event=>{
 const target=event.target;
 if(target.id.startsWith("filter-"))filterChallenges();
 if(target.matches("[data-font]"))editors.get(target.closest("[data-editor]")).applySize(Number(target.value));
 if(target.id==="visual-select"){clearInterval(traceTimer);traceIndex=0;traceDisplay()}
 if(target.id==="trace-speed"&&traceTimer){clearInterval(traceTimer);traceTimer=null}
});
document.addEventListener("keydown",event=>{
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();openSearch()}
 if(event.key==="Escape")document.body.classList.remove("menu-open");
 if(event.target.id==="searchbox"&&event.key==="Enter"){
  event.preventDefault();$("#search").close();location.hash="/search/"+encodeURIComponent(event.target.value);
 }
});
document.addEventListener("submit",async event=>{
 const form=event.target;
 if(form.id==="settings-form"){
  event.preventDefault();const data=new FormData(form);state.name=data.get("name").trim();state.goal=Number(data.get("goal"));state.size=Number(data.get("size"));state.theme=data.get("theme");store();chrome();notify("Settings saved.");
 }
 if(form.id==="exam-form"){event.preventDefault();finishExam()}
 if(form.id==="question-form"){
  event.preventDefault();const l=lessonMap.get(param),index=quizIndex,button=$('button[type="submit"], button:not([type])',form);
  const response=new FormData(form).get("answer")??"";
  button.disabled=true;button.textContent="Checking…";
  const feedback=await grade(questions(l)[index],response);
  if(!form.isConnected)return;
  if(feedback.error){button.disabled=false;button.textContent="Submit answer";notify(feedback.note);return}
  record(l,index,feedback.score,response);
  quizFeedback=feedback;render(false);$(".feedback")?.scrollIntoView({block:"nearest"});
 }
});
window.addEventListener("hashchange",()=>render());
render();
