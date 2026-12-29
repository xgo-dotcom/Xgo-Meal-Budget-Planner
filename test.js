const fs=require('fs');const vm=require('vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');const readme=fs.readFileSync(__dirname+'/README.md','utf8');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' got '+JSON.stringify(a));
["Xgo Meal Budget Planner", "v1000.0", "A$20/month", "Joel Garland", "Honest limits", "Offline-first", "No cloud", "Ask first", "moelzy merges", "All Rights Reserved", "weekly budget", "groceries", "Per person", "Export JSON", "localStorage", "Guide", "step by step"].forEach(p=>ok(html.includes(p)||readme.includes(p),'includes '+p));
['LICENSE','CODEOWNERS','CONTRIBUTING.md','BRANCH-PROTECTION.md','CODE_OF_CONDUCT.md','README.md','index.html','test.js'].forEach(f=>ok(fs.existsSync(__dirname+'/'+f),'exists '+f));
ok(html.includes('<!DOCTYPE html>'),'doctype');ok(html.includes('lang="en-AU"'),'lang');
ok(html.includes('name="viewport"'),'viewport');ok(html.includes('class="rail"'),'left rail');
ok((html.match(/<section/g)||[]).length>=5,'at least 5 sections');
ok((html.match(/data-go=/g)||[]).length>=5,'rail buttons wired');
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(!/https?:\/\//.test(html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,'')),'no external links (Stripe/PayPal subscription allowlisted)');
ok(!/<script src=/.test(html),'no external scripts');ok(!/<link[^>]+stylesheet/.test(html),'no external styles (favicon data URI only)');
ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(html),'no network calls');
ok(html.includes('localStorage'),'local storage');ok(html.includes('aria-label'),'aria labels');
ok(html.includes('prefers-reduced-motion'),'reduced motion');ok(html.includes('@media(max-width:520px)'),'phone width');
ok(readme.includes('step by step'),'readme steps');ok(readme.includes('Honest limits'),'readme limits');
ok(readme.includes('Preview before going live'),'readme preview gate');
// Extract and syntax-check the inline script, then run pure logic between markers.
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
new vm.Script(script);ok(true,'inline script parses');
const logic=script.match(/\/\*LOGIC-START\*\/([\s\S]*?)\/\*LOGIC-END\*\//)[1];
const ctx={};vm.createContext(ctx);vm.runInContext(logic+';this.__x={'+""+'}',ctx);

eq(ctx.money(12.5),'$12.50','money format');eq(ctx.money(0),'$0.00','money zero');eq(ctx.money('x'),'$0.00','money junk');
eq(ctx.mealTotal([{cost:10},{cost:2.5}]),12.5,'meal total');eq(ctx.mealTotal([]),0,'meal empty');
eq(ctx.groceryTotal([{qty:2,price:3.2},{qty:1,price:5}]),11.4,'grocery total');
let s=ctx.summary({budget:100,people:2,meals:[{cost:40}],groceries:[{qty:2,price:10}]});
eq(s.spent,60,'summary spent');eq(s.left,40,'summary left');eq(s.perPerson,30,'Per person');eq(s.over,false,'not over');
eq(ctx.summary({budget:10,people:1,meals:[{cost:20}],groceries:[]}).over,true,'over budget flag');
eq(ctx.cleanState(null).people,1,'clean null people');eq(ctx.cleanState({budget:-5}).budget,0,'budget floored');
eq(ctx.cleanState({meals:[{name:'Soup',cost:-1}]}).meals[0].cost,0,'meal cost floored');
eq(ctx.cleanState({groceries:[{name:'Rice',qty:0,price:2}]}).groceries[0].qty,1,'qty floored');
for(let i=0;i<30;i++)eq(ctx.mealTotal([{cost:i},{cost:1}]),i+1,'meal sum '+i);
for(let i=1;i<=25;i++)eq(ctx.groceryTotal([{qty:i,price:2}]),i*2,'grocery qty '+i);

/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes('rel="icon"'),"favicon");_ok(_h.includes("AI-generated illustration"),"AI-generated label");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Set budget")&&_h.includes("Plan meals")&&_h.includes("Build shop list")&&_h.includes("Track spend"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");_ok(require("fs").existsSync(__dirname+"/icon.webp"),"icon.webp file");})();

console.log('Xgo Meal Budget Planner: '+pass+'/'+(pass+fail)+' tests passed');process.exit(fail?1:0);
