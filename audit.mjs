import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import curriculum from "./dist/curriculum.js";
import { lessons } from "./dist/lessons.js";
import { challenges, projects } from "./dist/practice.js";

const clean = title => title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const id = (level,title) => level+"-"+clean(title);
const topics = curriculum.flatMap(l=>l.modules.flatMap(m=>m.topics.map(title=>({id:id(l.id,title),title,level:l.id,module:m.title}))));
const index = new Map();
for (const topic of topics) {
 assert(!index.has(topic.id), "Duplicate topic ID: "+topic.id);
 index.set(topic.id,topic);
}
const published = new Map();
for (const lesson of lessons) {
 const key=id(lesson.level,lesson.title);
 assert(index.has(key),"Lesson missing from curriculum: "+key);
 assert(!published.has(key),"Duplicate lesson: "+key);
 for(const field of ["title","concept","analogy","code","output","reason","mistake","experiment"])assert(lesson[field]?.trim(), "Missing "+field+": "+key);
 published.set(key,lesson);
}
let checked=0;
if (process.argv.includes("--execute")){
 const python=process.env.PYTHON_STUDIO_PYTHON||"python";
 const args=process.env.PYTHON_STUDIO_PYTHON_ARGS?.split(" ").filter(Boolean)||[];
 function run(code,input=""){
  const r=spawnSync(python,[...args,"-X","utf8","-c",code],{encoding:"utf8",input:input+"\n",timeout:5000});
  if(r.error)throw r.error;
  assert.equal(r.status,0,r.stderr);
  checked++;
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
 }
 console.log(run("import sys; print(sys.version.split()[0])"));
 for(const l of lessons)assert.equal(run(l.code,l.input),l.output,l.title);
 for(const ch of challenges)for(const t of ch.tests){
  const code=ch.solution+"\nimport json\nprint(json.dumps("+ch.name+"(*json.loads("+JSON.stringify(JSON.stringify(t.args))+"))))";
  assert.deepEqual(JSON.parse(run(code)),t.expected,ch.title);
 }
 for(const p of projects)for(const t of p.tests)assert.equal(run(p.solution,t.input),t.expected,p.title);
}
const lines=[
 "# Curriculum coverage",
 "",
 `**${published.size} published lessons out of ${topics.length} originally requested topics. ${topics.length-published.size} topics still need authored content.**`,
 "",
 "Published means the registry has an original explanation, analogy, runnable example, expected output, walkthrough, common mistake and experiment. The application adds a prerequisite link, previous/next links and five assessment prompts per lesson. Individual educational depth, assessment variety, diagrams and real-world examples still require editorial review.",
 "",
 checked?`Executed ${checked-1} lesson-example and reference-solution cases with local Python.`:"This run checked the curriculum structure. Run the command with `--execute` to execute examples and reference solutions.",
 "",
 "The official Python tutorial also highlights exception groups, exception notes, and package-relative imports. The roadmap currently lists packages, exceptions and chaining. Dedicated coverage for these three cross-check findings is pending.",
 "",
 "Official reference: [Python 3.13 Tutorial](https://docs.python.org/3.13/tutorial/index.html)"
];
for(const level of curriculum){
 lines.push("","`LEVEL`".replace("`LEVEL`","## Level "+level.id+" — "+level.title),"");
 for(const module of level.modules){
  lines.push("### "+module.title,"");
  for(const t of topics.filter(t=>t.level===level.id&&t.module===module.title))lines.push("- ["+(published.has(t.id)?"x":" ")+"] "+t.title);
  lines.push("");
 }
}
await fs.writeFile(new URL("./CURRICULUM_COVERAGE.md",import.meta.url),lines.join("\n")+"\n");
console.log(`${published.size} published / ${topics.length} indexed; ${topics.length-published.size} topics outstanding.`);
if(process.argv.includes("--require-complete")&&published.size!==topics.length)process.exitCode=1;