// app.js — BV.BBH v3 — FIXED (no nested template literals)

let PAGE="dashboard", CL_STATE={}, NOTES=[], _clCat="bugbounty";

document.addEventListener("DOMContentLoaded",function(){_load();navigate("dashboard");BVAI.updateStatus();});

// ── NAVIGATION ─────────────────────────────────────────────
const LABELS={dashboard:"Dashboard",agent:"BV.AI Agent",beginner:"Beginner Guide",roadmap:"Learning Roadmap",bugbounty:"Bug Bounty",redteam:"Red Teaming",pentest:"Pentesting",webapp:"Web App Hacking",network:"Network Hacking",mobile:"Mobile Security",cloud:"Cloud Hacking",osint:"OSINT / Recon",exploit:"Exploitation",malware:"Malware Analysis",forensics:"Forensics",payloads:"Payload Arsenal",checklist:"Checklists",notes:"Recon Notes",report:"Report Builder",cvesearch:"CVE Search",resources:"Resources",settings:"Settings"};

function navigate(p){
  PAGE=p;
  document.querySelectorAll(".nav-item").forEach(function(el){el.classList.toggle("active",el.dataset.page===p);});
  document.getElementById("bc-cur").textContent=LABELS[p]||p;
  var wrap=document.getElementById("page-wrap");
  var pages={dashboard:dashboard,beginner:beginner,roadmap:roadmap,agent:agentPage,payloads:payloads,checklist:checklist,notes:notes,report:report,cvesearch:cvesearch,resources:resources,settings:settings,bugbounty:function(){return _toolPage("bugbounty");},redteam:function(){return _toolPage("redteam");},pentest:function(){return _toolPage("pentest");},webapp:function(){return _toolPage("webapp");},network:function(){return _toolPage("network");},mobile:function(){return _toolPage("mobile");},cloud:function(){return _toolPage("cloud");},osint:function(){return _toolPage("osint");},exploit:function(){return _toolPage("exploit");},malware:function(){return _toolPage("malware");},forensics:function(){return _toolPage("forensics");}};
  wrap.innerHTML=(pages[p]||function(){return '<div style="color:var(--t3);padding:20px">Coming soon.</div>';})();
  if(p==="agent")BVAI.init();
  if(p==="checklist")_updProgress();
}

function toggleSidebar(){document.getElementById("sidebar").classList.toggle("closed");}
function searchNav(q){document.querySelectorAll(".nav-item").forEach(function(el){el.style.display=!q||el.textContent.toLowerCase().includes(q.toLowerCase())?"":"none";});}

// ── UTILS ──────────────────────────────────────────────────
function H(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

function showToast(msg,type){
  var d=document.createElement("div");
  d.className="toast"+(type==="err"?" err":"");
  d.textContent=msg;
  document.getElementById("toast-zone").appendChild(d);
  setTimeout(function(){d.remove();},2500);
}

function copyBlock(btn){
  var items=btn.closest(".cmd").querySelectorAll(".k");
  var t=Array.from(items).map(function(e){return e.textContent;}).join("\n");
  navigator.clipboard.writeText(t).then(function(){btn.textContent="✓";setTimeout(function(){btn.textContent="copy";},1400);});
}

function copyText(text,el){
  navigator.clipboard.writeText(text).then(function(){
    var ov=el&&el.querySelector(".pco");
    if(ov){ov.textContent="✓";setTimeout(function(){ov.textContent="copy";},1400);}
    showToast("Copied!");
  }).catch(function(){
    var t=document.createElement("textarea");t.value=text;document.body.appendChild(t);t.select();document.execCommand("copy");document.body.removeChild(t);showToast("Copied!");
  });
}

function _cmd(blocks){
  var html='<div class="cmd">';
  blocks.forEach(function(b){
    if(b.c)html+='<span class="c">'+H(b.c)+'</span><br>';
    if(b.k)html+='<span class="k">'+H(b.k)+'</span>';
    if(b.u)html+='<span class="u">'+H(b.u)+'</span>';
    html+='<br><br>';
  });
  html+='<button class="copy-btn" onclick="copyBlock(this)">copy</button></div>';
  return html;
}

function _chips(arr){
  var html='<div class="chips">';
  arr.forEach(function(t){html+='<span class="chip">'+H(t)+'</span>';});
  html+='</div>';
  return html;
}

// ── DASHBOARD ──────────────────────────────────────────────
function dashboard(){
  var totalPayloads=Object.values(PAYLOADS).reduce(function(a,c){return a+c.items.length;},0);
  var catCards='';
  Object.entries(CATEGORIES).forEach(function(entry){
    var k=entry[0],c=entry[1];
    catCards+='<div class="cat '+c.c+'" onclick="navigate(\''+k+'\')">'+'<div class="cat-icon">'+c.icon+'</div>'+'<div class="cat-name">'+c.name+'</div>'+'<div class="cat-desc">'+c.desc+'</div>'+'<div class="cat-count">'+c.tools+' tools →</div>'+'</div>';
  });
  return '<div class="hero">'+
    '<div class="hero-title">BV.<span>BBH</span> — OFFENSIVE SECURITY PLATFORM</div>'+
    '<div class="hero-sub">Bug Bounty, Red Teaming, Pentesting, Cloud Hacking & more. AI-powered BV.AI included. Beginner se Advanced — sab ke liye.</div>'+
    '</div>'+
    '<div class="g4" style="margin-bottom:16px">'+
      '<div class="stat"><div class="stat-n">200+</div><div class="stat-l">Tools Covered</div></div>'+
      '<div class="stat"><div class="stat-n">13</div><div class="stat-l">Categories</div></div>'+
      '<div class="stat"><div class="stat-n">'+totalPayloads+'+</div><div class="stat-l">Payloads</div></div>'+
      '<div class="stat"><div class="stat-n">'+CVE_SAMPLES.length+'</div><div class="stat-l">CVE Samples</div></div>'+
    '</div>'+
    '<div style="font-size:10px;color:var(--t3);margin-bottom:8px;letter-spacing:.8px">QUICK START</div>'+
    '<div class="g2" style="margin-bottom:16px">'+
      '<div class="cat cg" onclick="navigate(\'beginner\')" style="border-color:var(--b2)">'+
        '<div class="cat-icon">🎯</div><div class="cat-name">NEW? START HERE</div>'+
        '<div class="cat-desc">Bilkul beginner ho? Yahaan se shuru karo — roadmap, free tools, resources sab hai</div>'+
        '<div class="cat-count">Beginner Guide →</div></div>'+
      '<div class="cat cp" onclick="navigate(\'agent\')" style="border-color:rgba(168,85,247,.2)">'+
        '<div class="cat-icon">★</div><div class="cat-name">BV.AI AGENT</div>'+
        '<div class="cat-desc">AI hacking mentor — Claude, GPT, Gemini (FREE), Groq (FREE)</div>'+
        '<div class="cat-count">Open Agent →</div></div>'+
    '</div>'+
    '<div style="font-size:10px;color:var(--t3);margin-bottom:8px;letter-spacing:.8px">ALL CATEGORIES</div>'+
    '<div class="g4">'+catCards+'</div>';
}

// ── BEGINNER ───────────────────────────────────────────────
function beginner(){
  var steps='';
  BEGINNER_STEPS.forEach(function(s){
    var res=s.resources.map(function(r){return '<div style="font-size:10px;color:var(--t2);margin-top:3px">▸ '+H(r)+'</div>';}).join('');
    var tools=s.tools.map(function(t){return '<span class="chip" style="font-size:9px">'+H(t)+'</span>';}).join('');
    steps+='<div class="step-card">'+
      '<div class="step-num">'+s.num+'</div>'+
      '<div class="step-body">'+
        '<h4>'+H(s.title)+' <span style="font-size:9px;color:var(--t3);font-weight:400">⏱ '+H(s.time)+'</span></h4>'+
        '<p>'+H(s.desc)+'</p>'+
        '<div class="step-tools">'+res+'<div style="margin-top:6px">'+tools+'</div></div>'+
      '</div></div>';
  });

  var toolCards='';
  BEGINNER_TOOLS.forEach(function(t){
    toolCards+='<div class="card" style="margin:0">'+
      '<div class="card-head"><div class="card-title">'+H(t.name)+'</div><span class="tag green">FREE</span></div>'+
      '<div style="font-size:10px;color:var(--t2);margin-bottom:8px;line-height:1.6">'+H(t.use)+'</div>'+
      '<div class="cmd" style="margin:0;font-size:10px;padding:6px 10px">'+
        '<span class="c"># Install:</span><br>'+
        '<span class="k">'+H(t.install)+'</span>'+
        '<button class="copy-btn" onclick="copyBlock(this)">copy</button>'+
      '</div></div>';
  });

  return '<div class="ph"><div class="pt">🎯 <span>Beginner\'s Guide</span></div><div class="ps">Hacking mein bilkul naye ho? Yahan se shuru karo</div></div>'+
    '<div class="card green" style="margin-bottom:14px">'+
      '<div class="card-title">⚠ PEHLE YEH PADHO — Legal Hacking</div>'+
      '<div style="font-size:11px;color:var(--t2);line-height:1.9">'+
        '<strong style="color:var(--g)">Ethical Hacking:</strong> Sirf authorized targets pe test karna. Companies apne products hack karwane ke paise deti hain bug bounty mein.<br><br>'+
        '<strong style="color:var(--red)">KABHI MAT KARO:</strong> Kisi ke server pe bina permission hacking — yeh crime hai. Jail ho sakti hai.<br><br>'+
        '<strong style="color:var(--g)">Legal practice ke liye:</strong> TryHackMe, HackTheBox, PortSwigger Labs, VulnHub — specifically practice ke liye banaye gaye hain.'+
      '</div></div>'+
    '<div style="font-size:10px;color:var(--t3);margin-bottom:10px;letter-spacing:.8px">5 STEPS TO START</div>'+
    steps+
    '<div style="font-size:10px;color:var(--t3);margin:14px 0 8px;letter-spacing:.8px">FREE TOOLS — INSTALL KARO</div>'+
    '<div class="g3">'+toolCards+'</div>'+
    '<div style="font-size:10px;color:var(--t3);margin:14px 0 8px;letter-spacing:.8px">PEHLA BUG BOUNTY — KAISE SHURU KAREIN</div>'+
    '<div class="card">'+
      '<div class="card-title">🐛 Step by Step Guide</div>'+
      '<div style="font-size:11px;color:var(--t2);line-height:2.2">'+
        '<div>1️⃣ <strong>PortSwigger Web Academy</strong> pe XSS aur SQLi labs complete karo (free)</div>'+
        '<div>2️⃣ <strong>HackerOne</strong> pe account banao → Programs → Beginner Friendly filter karo</div>'+
        '<div>3️⃣ Scope mein ek target lo → Uske baare mein sab kuch padho</div>'+
        '<div>4️⃣ Subdomain enum karo: <code style="color:var(--g);font-size:10px">subfinder -d target.com</code></div>'+
        '<div>5️⃣ Live hosts check karo: <code style="color:var(--g);font-size:10px">httpx -l subs.txt -status-code</code></div>'+
        '<div>6️⃣ Burp Suite se manually explore karo — parameters test karo</div>'+
        '<div>7️⃣ Nuclei run karo: <code style="color:var(--g);font-size:10px">nuclei -u https://target.com -severity critical,high</code></div>'+
        '<div>8️⃣ Bug mila? Report Builder use karo ☝️</div>'+
      '</div></div>';
}

// ── ROADMAP ────────────────────────────────────────────────
function roadmap(){
  var phases=[
    {title:"Phase 1: Foundations (1-3 months)",items:[
      {t:"Linux Basics",d:"Command line, file system, bash. OverTheWire Bandit se practice karo."},
      {t:"Networking Fundamentals",d:"TCP/IP, DNS, HTTP/HTTPS, OSI model. Professor Messer free videos."},
      {t:"Python Basics",d:"Variables, loops, functions, requests. Hacking scripts likhne ke liye."},
      {t:"Web Basics",d:"HTML, JavaScript, cookies, sessions, HTTP methods, status codes."},
    ]},
    {title:"Phase 2: Core Security (2-4 months)",items:[
      {t:"Burp Suite Mastery",d:"Proxy, Repeater, Intruder — PortSwigger Academy free labs."},
      {t:"OWASP Top 10",d:"XSS, SQLi, SSRF, IDOR, CSRF, XXE — sabka hands-on practice."},
      {t:"TryHackMe",d:"Jr Penetration Tester path complete karo (free tier)."},
      {t:"CTF Competitions",d:"PicoCTF, HackTheBox Starting Point, CTFtime.org events."},
    ]},
    {title:"Phase 3: Bug Bounty (3-6 months)",items:[
      {t:"Recon Methodology",d:"subfinder, amass, httpx, katana — automated pipeline."},
      {t:"First Bug Bounty Program",d:"HackerOne pe beginner friendly program join karo."},
      {t:"Disclosed Reports Padho",d:"HackerOne Hacktivity — real bugs se seekho."},
      {t:"Writeups Follow Karo",d:"Medium, blogs, Twitter pe security hunters follow karo."},
    ]},
    {title:"Phase 4: Specialization (6+ months)",items:[
      {t:"Choose Your Path",d:"Bug Bounty / Red Team / Pentest / Cloud — ek pick karo."},
      {t:"Certifications",d:"eJPT (free), PNPT, OSCP — practical certs jo job dilwate hain."},
      {t:"Portfolio Build Karo",d:"GitHub pe tools, blog, CTF writeups publish karo."},
      {t:"Community",d:"Discord, Twitter, LinkedIn pe active raho."},
    ]},
  ];
  var html='<div class="ph"><div class="pt">🗺 <span>Learning Roadmap</span></div><div class="ps">Zero se Hero — complete ethical hacker path</div></div>';
  phases.forEach(function(ph){
    html+='<div class="rm-phase"><div class="rm-title">'+H(ph.title)+'</div>';
    ph.items.forEach(function(i){
      html+='<div class="rm-item"><div class="rm-item-title">'+H(i.t)+'</div><div class="rm-item-desc">'+H(i.d)+'</div></div>';
    });
    html+='</div>';
  });
  html+='<div class="card blue" style="margin-top:8px"><div class="card-title">💡 Realistic Timeline</div>'+
    '<div style="font-size:11px;color:var(--t2);line-height:1.8">'+
    'Pehla bug: 3-12 months. Patient raho.<br>Daily 1-2 ghante consistent > weekend warrior.<br>First critical: shayad 6-18 months. Har report kuch sikhata hai.</div></div>';
  return html;
}

// ── TOOL PAGES ─────────────────────────────────────────────
function _toolPage(catKey){
  var cat=CATEGORIES[catKey], data=TOOLS_DATA[catKey];
  if(!data)return '<p style="color:var(--t3)">Loading...</p>';
  var tabs='<div class="tabs" id="tabs-'+catKey+'">';
  data.sections.forEach(function(s,i){
    tabs+='<button class="tab '+(i===0?"active":"")+'" onclick="switchTab(\''+catKey+'\','+i+')">'+H(s.title)+'</button>';
  });
  if(CHECKLISTS[catKey])tabs+='<button class="tab" onclick="navigate(\'checklist\');setTimeout(function(){switchCL(\''+catKey+'\');},100)">✓ Checklist</button>';
  tabs+='</div>';
  return '<div class="ph"><div class="pt">'+cat.icon+' <span>'+cat.name+'</span></div><div class="ps">'+cat.desc+'</div></div>'+
    tabs+'<div id="tc-'+catKey+'">'+_renderSec(data.sections[0])+'</div>';
}

function switchTab(cat,idx){
  var secs=TOOLS_DATA[cat]&&TOOLS_DATA[cat].sections;
  if(!secs)return;
  var tabs=document.querySelectorAll('#tabs-'+cat+' .tab');
  tabs.forEach(function(b,i){b.classList.toggle("active",i===idx);});
  document.getElementById('tc-'+cat).innerHTML=_renderSec(secs[idx]);
}

function _renderSec(s){
  if(!s)return'';
  return'<div class="card '+(s.color||'')+'">'+
    '<div class="card-head"><div class="card-title">◈ '+H(s.title)+'</div></div>'+
    _chips(s.tools)+_cmd(s.commands)+'</div>';
}

// ── AI AGENT ───────────────────────────────────────────────
function agentPage(){
  var modes=Object.entries(BVAI.MODES);
  var modeOpts=modes.map(function(e){return '<option value="'+e[0]+'">'+e[1].icon+' '+e[1].label+'</option>';}).join('');
  var quickPrompts=["Beginner kaise shuru karun?","XSS WAF bypass techniques","SQLi UNION attack explain karo","AWS SSRF credential kaise nikalen?","JWT alg:none attack","Subdomain takeover kya hota hai?","IDOR dhundhne ka tarika?","Professional report kaise likhein?","Red team C2 setup","Nmap ke baad kya karein?"];
  var qpHtml=quickPrompts.map(function(q){return '<button class="qbtn" style="display:block;width:100%;text-align:left;margin-bottom:3px" onclick="qSend(\''+q.replace(/'/g,"\\'")+'\')">&rarr; '+H(q)+'</button>';}).join('');
  var quickBar=["Kahan se shuru karoon?","XSS payloads","SSRF kaise test karein?","AWS metadata","Mimikatz commands","First bug bounty tips"];
  var qbHtml=quickBar.map(function(q){return '<button class="qbtn" onclick="qSend(\''+q+'\'">'+H(q)+'</button>';}).join('');

  return'<div class="agent-wrap">'+
    '<div class="agent-side">'+
      '<div class="card">'+
        '<div class="card-title">★ BV.AI Mode</div>'+
        '<div class="fg" style="margin-bottom:6px"><label>Specialization</label>'+
        '<select onchange="BVAI.setMode(this.value)">'+modeOpts+'</select></div></div>'+
      '<div class="card">'+
        '<div class="card-title">⚡ Quick Prompts</div>'+qpHtml+'</div>'+
      '<div class="card">'+
        '<div class="card-title">◈ Actions</div>'+
        '<div class="brow" style="flex-direction:column;gap:5px">'+
          '<button class="btn" onclick="BVAI.clear()">🗑 Clear Chat</button>'+
          '<button class="btn" onclick="BVAI.exportChat()">⬇ Export</button>'+
          '<button class="btn" onclick="navigate(\'settings\')">⚙ API Settings</button>'+
        '</div></div>'+
      '<div class="card red"><div class="card-title">⚠ Ethics</div>'+
        '<div style="font-size:10px;color:var(--t3);line-height:1.8">Only authorized targets.<br>Responsible disclosure.<br>No real damage.<br>Stay in scope.</div></div>'+
    '</div>'+
    '<div class="agent-main">'+
      '<div class="chatbox" id="chat-messages"></div>'+
      '<div class="qbar"><span style="font-size:9px;color:var(--t3);margin-right:4px">QUICK:</span>'+qbHtml+'</div>'+
      '<div class="chat-in-row">'+
        '<textarea class="chat-in" id="bv-input" placeholder="Koi bhi hacking topic pooch... Enter=send, Shift+Enter=newline" onkeydown="aiKey(event)" oninput="aiResize(this)" rows="1"></textarea>'+
        '<button class="send-btn" id="bvai-send" onclick="aiSend()">&#10148;</button>'+
      '</div>'+
    '</div></div>';
}

function aiKey(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();aiSend();}}
function aiSend(){var i=document.getElementById("bv-input");var m=i&&i.value.trim();if(!m)return;i.value="";aiResize(i);BVAI.send(m);}
function qSend(p){var i=document.getElementById("bv-input");if(i){i.value=p;aiSend();}else BVAI.send(p);}
function aiResize(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight,100)+"px";}

// ── PAYLOADS ───────────────────────────────────────────────
function payloads(){
  var cats=Object.keys(PAYLOADS);
  var total=Object.values(PAYLOADS).reduce(function(a,c){return a+c.items.length;},0);
  var tabsHtml=cats.map(function(c,i){
    return '<button class="tab '+(i===0?"active":"")+'" onclick="switchPL(\''+c+'\')">'+H(PAYLOADS[c].title.split("—")[0].trim())+'</button>';
  }).join('')+'<button class="tab" onclick="switchPL(\'custom\')">+ Custom</button>';
  return '<div class="ph"><div class="pt">&#10216;&#10217; <span>Payload Arsenal</span></div><div class="ps">'+total+' payloads — click to copy</div></div>'+
    '<div class="tabs" id="pl-tabs">'+tabsHtml+'</div>'+
    '<div id="pl-content">'+_renderPL(cats[0])+'</div>';
}

function switchPL(cat){
  var cats=Object.keys(PAYLOADS);
  document.querySelectorAll("#pl-tabs .tab").forEach(function(b,i){
    b.classList.toggle("active",i<cats.length?cats[i]===cat:cat==="custom");
  });
  document.getElementById("pl-content").innerHTML=cat==="custom"?
    '<div class="card"><div class="card-title">+ Add Custom Payloads</div>'+
    '<div class="fg"><label>Category Name</label><input type="text" id="cp-cat" placeholder="custom_xss"></div>'+
    '<div class="fg"><label>Payloads (one per line)</label><textarea id="cp-body" rows="8"></textarea></div>'+
    '<button class="btn primary" onclick="saveCustomPL()">Save</button></div>'
    :_renderPL(cat);
}

function _renderPL(cat){
  var d=PAYLOADS[cat];if(!d)return'';
  var items=d.items.map(function(p){
    var safe=H(p).replace(/'/g,"&#39;");
    return'<div class="payload" onclick="copyText(\''+safe+'\',this)">'+H(p)+'<span class="pco">copy</span></div>';
  }).join('');
  return'<div class="card '+(d.color||'')+'">'+
    '<div class="card-head"><div class="card-title">'+H(d.title)+' <span style="color:var(--t3);font-weight:400">('+d.items.length+')</span></div>'+
    '<button class="btn" onclick="copyAll(\''+cat+'\')">Copy All</button></div>'+
    items+'</div>';
}

function saveCustomPL(){
  var cat=document.getElementById("cp-cat").value.trim()||"custom";
  var items=(document.getElementById("cp-body").value||"").split("\n").filter(function(p){return p.trim();});
  if(!items.length)return;
  PAYLOADS[cat]={title:"Custom — "+cat,color:"purple",items:items};
  showToast(items.length+" payloads saved!");
}
function copyAll(cat){navigator.clipboard.writeText((PAYLOADS[cat]&&PAYLOADS[cat].items.join("\n"))||"").then(function(){showToast("All copied!");});}

// ── CHECKLIST ──────────────────────────────────────────────
function checklist(){
  var cats=Object.keys(CHECKLISTS);
  var tabsHtml=cats.map(function(c,i){
    return'<button class="tab '+(i===0?"active":"")+'" onclick="switchCL(\''+c+'\')">'+H(CHECKLISTS[c].title.replace(" Checklist",""))+'</button>';
  }).join('');
  return'<div class="ph"><div class="pt">▦ <span>Checklists</span></div><div class="ps">Track your testing progress</div></div>'+
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'+
      '<div style="font-size:11px;color:var(--t3)">Progress: <span id="cl-pct" style="color:var(--g)">0%</span></div>'+
      '<button class="btn danger" style="font-size:10px;padding:3px 10px" onclick="resetCL()">Reset</button>'+
    '</div>'+
    '<div class="pbar"><div class="pfill" id="cl-fill" style="width:0%"></div></div>'+
    '<div class="tabs" style="margin-top:10px" id="cl-tabs">'+tabsHtml+'</div>'+
    '<div id="cl-body">'+_renderCL("bugbounty")+'</div>';
}

function switchCL(cat){
  _clCat=cat;
  var cats=Object.keys(CHECKLISTS);
  document.querySelectorAll("#cl-tabs .tab").forEach(function(b,i){b.classList.toggle("active",cats[i]===cat);});
  document.getElementById("cl-body").innerHTML=_renderCL(cat);
  _updProgress();
}

function _renderCL(cat){
  var d=CHECKLISTS[cat];if(!d)return'';
  var html='';
  d.sections.forEach(function(s){
    html+='<div class="card '+(s.color||'')+'" style="margin-bottom:10px"><div class="card-title">'+H(s.title)+'</div><div>';
    s.items.forEach(function(item){
      html+='<div class="cl-item '+(CL_STATE[item.id]?"done":"")+'" onclick="toggleCL(\''+item.id+'\',\''+cat+'\')">';
      html+='<input type="checkbox" '+(CL_STATE[item.id]?"checked":"")+' onclick="event.stopPropagation();toggleCL(\''+item.id+'\',\''+cat+'\')">';
      html+='<div><div class="cl-text">'+H(item.text)+'</div>'+(item.sub?'<div class="cl-sub">'+H(item.sub)+'</div>':'')+'</div></div>';
    });
    html+='</div></div>';
  });
  return html;
}

function toggleCL(id,cat){CL_STATE[id]=!CL_STATE[id];_save();document.getElementById("cl-body").innerHTML=_renderCL(cat||_clCat);_updProgress();}
function _updProgress(){
  var all=Object.values(CHECKLISTS).reduce(function(a,c){return a.concat(c.sections.reduce(function(x,s){return x.concat(s.items);},[]));},[]); 
  var done=all.filter(function(i){return CL_STATE[i.id];}).length;
  var pct=Math.round(done/all.length*100);
  var e=document.getElementById("cl-pct");if(e)e.textContent=done+"/"+all.length+" ("+pct+"%)";
  var f=document.getElementById("cl-fill");if(f)f.style.width=pct+"%";
}
function resetCL(){if(!confirm("Reset all?"))return;CL_STATE={};_save();navigate("checklist");}

// ── NOTES ──────────────────────────────────────────────────
function notes(){
  var catOpts=["Bug Bounty","Red Team","Pentest","Web App","Network","Cloud","OSINT","General"].map(function(c){return'<option>'+c+'</option>';}).join('');
  var templates=[
    ["XSS Finding","URL: \nParameter: \nPayload: \nBrowser: Chrome\nImpact: \nScreenshot: "],
    ["Recon Summary","Target: \nSubdomains: \nLive Hosts: \nTech Stack: \nFindings:\n- "],
    ["Cred Found","URL: \nUsername: \nPassword: \nSource: \nImpact: "],
    ["S3 Bucket","Bucket: \nURL: \nPublic Read: Y/N\nFiles: "],
    ["Port Scan","Host: \nPorts:\n- 80/HTTP\n- 443/HTTPS\nVulnerabilities: "],
  ];
  var tplHtml=templates.map(function(t){
    var tmpl=t[1].replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\n/g,"\\n");
    return'<button class="qbtn" style="display:block;width:100%;text-align:left;margin-bottom:4px" onclick="loadTpl(\''+t[0]+'\',\''+tmpl+'\')">→ '+H(t[0])+'</button>';
  }).join('');
  return'<div class="ph"><div class="pt">◫ <span>Recon Notes</span></div><div class="ps">Target notes & findings</div></div>'+
    '<div class="g2">'+
      '<div>'+
        '<div class="card"><div class="card-title">+ New Note</div>'+
          '<div class="fg"><label>Title</label><input type="text" id="nt-t" placeholder="target.com — XSS finding"></div>'+
          '<div class="fg"><label>Tags</label><input type="text" id="nt-g" placeholder="xss, critical"></div>'+
          '<div class="fg"><label>Category</label><select id="nt-c">'+catOpts+'</select></div>'+
          '<div class="fg"><label>Notes</label><textarea id="nt-b" rows="7" style="font-size:11px" placeholder="URL:\nPayload:\nImpact:"></textarea></div>'+
          '<div class="brow"><button class="btn primary" onclick="saveNote()">Save</button><button class="btn" onclick="clrNote()">Clear</button></div>'+
        '</div>'+
        '<div class="card"><div class="card-title">📋 Templates</div>'+tplHtml+'</div>'+
      '</div>'+
      '<div>'+
        '<div style="display:flex;gap:6px;margin-bottom:8px">'+
          '<input type="text" placeholder="Search..." oninput="filterNotes(this.value)" style="flex:1">'+
          '<button class="btn" onclick="expNotes()">Export</button>'+
        '</div>'+
        '<div style="font-size:10px;color:var(--t3);margin-bottom:6px">'+NOTES.length+' notes</div>'+
        '<div id="notes-list">'+_renderNotes(NOTES)+'</div>'+
      '</div>'+
    '</div>';
}

function _renderNotes(arr){
  if(!arr.length)return'<div style="text-align:center;color:var(--t3);padding:30px;font-size:11px">No notes yet.</div>';
  var html='';
  arr.forEach(function(n,i){
    var tagHtml=n.tags.split(",").map(function(t){return'<span class="tag info" style="font-size:8px">'+H(t.trim())+'</span>';}).join('');
    html+='<div class="note-card">'+
      '<div class="note-hd">'+
        '<div><div class="note-title">'+H(n.title)+'</div><div class="note-meta">'+n.date+' · '+H(n.cat)+' · '+tagHtml+'</div></div>'+
        '<div style="display:flex;gap:4px">'+
          '<button class="btn" style="padding:2px 7px;font-size:9px" onclick="editNote('+i+')">Edit</button>'+
          '<button class="btn danger" style="padding:2px 7px;font-size:9px" onclick="delNote('+i+')">Del</button>'+
        '</div>'+
      '</div>'+
      '<div class="note-body">'+H(n.body)+'</div></div>';
  });
  return html;
}

function saveNote(){
  var t=document.getElementById("nt-t").value.trim(),b=document.getElementById("nt-b").value.trim();
  if(!t||!b){showToast("Title + notes required!","err");return;}
  NOTES.unshift({title:t,tags:document.getElementById("nt-g").value||"general",cat:document.getElementById("nt-c").value||"General",body:b,date:new Date().toLocaleDateString("en-IN")});
  _save();document.getElementById("notes-list").innerHTML=_renderNotes(NOTES);clrNote();showToast("Saved!");
}
function clrNote(){["nt-t","nt-g","nt-b"].forEach(function(id){var e=document.getElementById(id);if(e)e.value="";});}
function loadTpl(title,tmpl){document.getElementById("nt-t").value=title;document.getElementById("nt-b").value=tmpl.replace(/\\n/g,"\n");}
function delNote(i){if(!confirm("Delete?"))return;NOTES.splice(i,1);_save();document.getElementById("notes-list").innerHTML=_renderNotes(NOTES);}
function editNote(i){var n=NOTES[i];document.getElementById("nt-t").value=n.title;document.getElementById("nt-g").value=n.tags;document.getElementById("nt-b").value=n.body;NOTES.splice(i,1);_save();document.getElementById("notes-list").innerHTML=_renderNotes(NOTES);}
function filterNotes(q){
  var f=q?NOTES.filter(function(n){return[n.title,n.body,n.tags].some(function(x){return x.toLowerCase().includes(q.toLowerCase());});}):NOTES;
  document.getElementById("notes-list").innerHTML=_renderNotes(f);
}
function expNotes(){
  if(!NOTES.length){showToast("No notes!","err");return;}
  var txt=NOTES.map(function(n){return"# "+n.title+"\n"+n.date+"|"+n.cat+"|"+n.tags+"\n\n"+n.body;}).join("\n\n---\n\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.download="notes-"+Date.now()+".txt";a.click();
}

// ── REPORT ─────────────────────────────────────────────────
function report(){
  var vulnOpts=["XSS (Cross-Site Scripting)","SQL Injection","SSRF","IDOR","Remote Code Execution","Authentication Bypass","Subdomain Takeover","CORS Misconfiguration","JWT Attack","Path Traversal / LFI","XXE Injection","Open Redirect","Command Injection","SSTI","Business Logic","Other"].map(function(v){return'<option>'+v+'</option>';}).join('');
  return'<div class="ph"><div class="pt">▤ <span>Report Builder</span></div><div class="ps">Professional bug bounty & pentest reports</div></div>'+
    '<div class="g2">'+
      '<div><div class="card"><div class="card-title">◈ Report Details</div>'+
        '<div class="fg"><label>Type</label><select id="rt" onchange="updRpt()"><option value="bugbounty">Bug Bounty</option><option value="pentest">Pentest Report</option></select></div>'+
        '<div class="fg"><label>Vulnerability</label><select id="rv" onchange="updRpt()">'+vulnOpts+'</select></div>'+
        '<div class="fg"><label>Severity</label><select id="rs" onchange="updRpt()"><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Informational</option></select></div>'+
        '<div class="fg"><label>Target URL</label><input type="url" id="ru" placeholder="https://target.com/endpoint" oninput="updRpt()"></div>'+
        '<div class="fg"><label>Description</label><input type="text" id="rd" placeholder="What this vuln allows" oninput="updRpt()"></div>'+
        '<div class="fg"><label>Steps to Reproduce</label><textarea id="rp" rows="5" oninput="updRpt()" placeholder="1. Navigate to...&#10;2. Enter payload...&#10;3. Observe result..."></textarea></div>'+
        '<div class="fg"><label>Impact</label><textarea id="ri" rows="3" oninput="updRpt()" placeholder="Attacker can..."></textarea></div>'+
        '<div class="fg"><label>Fix Recommendations</label><textarea id="rf" rows="3" oninput="updRpt()" placeholder="Implement input validation..."></textarea></div>'+
        '<div class="brow"><button class="btn primary" onclick="cpyRpt()">Copy</button><button class="btn" onclick="dlRpt()">Download</button><button class="btn danger" onclick="clrRpt()">Clear</button></div>'+
      '</div></div>'+
      '<div><div class="card" style="position:sticky;top:0"><div class="card-title">◎ Preview</div>'+
        '<div class="report-pre" id="rpt-pre">Fill in details...</div>'+
      '</div></div>'+
    '</div>';
}

function updRpt(){
  var v=(document.getElementById("rv")||{}).value||"[VULN]";
  var s=(document.getElementById("rs")||{}).value||"[SEV]";
  var u=(document.getElementById("ru")||{}).value||"[URL]";
  var d=(document.getElementById("rd")||{}).value||"[DESC]";
  var p=(document.getElementById("rp")||{}).value||"[STEPS]";
  var i=(document.getElementById("ri")||{}).value||"[IMPACT]";
  var f=(document.getElementById("rf")||{}).value||"[FIX]";
  var t=(document.getElementById("rt")||{}).value||"bugbounty";
  var out=t==="pentest"?REPORT_TEMPLATES.pentest:
    "# "+v+" — "+d+"\n\n## Severity\n"+s+"\n\n## Affected Asset\n"+u+"\n\n## Description\n"+d+"\n\n## Steps to Reproduce\n"+p+"\n\n## Impact\n"+i+"\n\n## Recommendations\n"+f+"\n\n## References\n- OWASP: https://owasp.org/\n- CWE: https://cwe.mitre.org/\n\n---\nDate: "+new Date().toLocaleDateString("en-IN");
  var el=document.getElementById("rpt-pre");if(el)el.textContent=out;
}
function cpyRpt(){var t=(document.getElementById("rpt-pre")||{}).textContent;if(!t||t==="Fill in details...")return showToast("Fill details!","err");navigator.clipboard.writeText(t).then(function(){showToast("Copied!");});}
function dlRpt(){var t=(document.getElementById("rpt-pre")||{}).textContent;if(!t||t==="Fill in details...")return showToast("Fill details!","err");var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/plain"}));a.download="report-"+Date.now()+".txt";a.click();}
function clrRpt(){["ru","rd","rp","ri","rf"].forEach(function(id){var e=document.getElementById(id);if(e)e.value="";});updRpt();}

// ── CVE SEARCH ─────────────────────────────────────────────
function cvesearch(){
  return'<div class="ph"><div class="pt">◴ <span>CVE Search</span></div><div class="ps">Known vulnerabilities — offline + live links</div></div>'+
    '<div style="display:flex;gap:6px;margin-bottom:12px">'+
      '<input type="text" id="cve-q" placeholder="Search CVE ID, product, keyword..." oninput="srchCVE(this.value)" style="flex:1">'+
      '<a href="https://nvd.nist.gov/vuln/search" target="_blank" class="btn">NVD ↗</a>'+
      '<a href="https://exploit-db.com" target="_blank" class="btn">ExploitDB ↗</a>'+
      '<a href="https://cve.mitre.org" target="_blank" class="btn">MITRE ↗</a>'+
    '</div>'+
    '<div id="cve-res">'+_renderCVEs(CVE_SAMPLES)+'</div>';
}

function srchCVE(q){
  var r=!q?CVE_SAMPLES:CVE_SAMPLES.filter(function(c){return[c.id,c.product,c.desc].some(function(x){return x.toLowerCase().includes(q.toLowerCase());});});
  document.getElementById("cve-res").innerHTML=_renderCVEs(r);
}

function _renderCVEs(list){
  if(!list.length)return'<div style="color:var(--t3);padding:20px">No results.</div>';
  var html='';
  list.forEach(function(c){
    var sev=c.score>=9?"critical":c.score>=7?"high":c.score>=4?"medium":"low";
    html+='<div class="cve-card">'+
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">'+
        '<div><div class="cve-id">'+H(c.id)+'</div><div style="font-size:11px;font-weight:500;color:var(--t1);margin-top:2px">'+H(c.product)+'</div></div>'+
        '<div style="text-align:right"><span class="tag '+sev+'">'+c.score+'</span></div>'+
      '</div>'+
      '<div style="font-size:11px;color:var(--t2);line-height:1.6;margin-bottom:8px">'+H(c.desc)+'</div>'+
      '<div class="brow">'+
        '<a href="https://nvd.nist.gov/vuln/detail/'+c.id+'" target="_blank" class="btn" style="font-size:9px;padding:3px 8px">NVD ↗</a>'+
        '<a href="https://exploit-db.com/search?cve='+c.id+'" target="_blank" class="btn" style="font-size:9px;padding:3px 8px">Exploits ↗</a>'+
      '</div></div>';
  });
  return html;
}

// ── RESOURCES ──────────────────────────────────────────────
function resources(){
  var cats=[...new Set(RESOURCES.map(function(r){return r.cat;}))];
  var html='<div class="ph"><div class="pt">📚 <span>Resources</span></div><div class="ps">Best learning resources — mostly FREE</div></div>';
  cats.forEach(function(cat){
    html+='<div style="font-size:10px;color:var(--t3);margin:10px 0 6px;letter-spacing:.8px">'+cat.toUpperCase()+'</div>';
    RESOURCES.filter(function(r){return r.cat===cat;}).forEach(function(r){
      html+='<div class="res-card">'+
        '<div class="res-icon">'+r.icon+'</div>'+
        '<div><div class="res-title">'+H(r.title)+(r.free?' <span class="tag green">FREE</span>':'')+'</div>'+
        '<div class="res-desc">'+H(r.desc)+'</div>'+
        '<a href="'+r.url+'" target="_blank" class="res-link">Open →</a></div></div>';
    });
  });
  return html;
}

// ── SETTINGS ───────────────────────────────────────────────
function settings(){
  var providers=Object.entries(BVAI.PROVIDERS);
  var curProv=localStorage.getItem("bv_provider")||"groq";
  var provCards='';
  var keyForms='';

  providers.forEach(function(entry){
    var key=entry[0], p=entry[1];
    provCards+='<div class="ai-card '+(key===curProv?"selected":"")+'" onclick="selProv(\''+key+'\')">';
    provCards+='<div class="ai-card-icon">'+p.icon+'</div>';
    provCards+='<div class="ai-card-name">'+H(p.name.split(" ")[0])+'</div>';
    provCards+='<div class="ai-card-model">'+(p.free?"🆓 FREE":"Paid")+'</div>';
    provCards+='<div style="font-size:8px;color:var(--t3);margin-top:3px">'+H(p.note)+'</div></div>';

    var savedModel=localStorage.getItem("bv_model_"+key)||p.defaultModel;
    var modelOpts=p.models.map(function(m){return'<option value="'+H(m)+'"'+(savedModel===m?" selected":"")+">"+H(m)+"</option>";}).join('');
    var hasKey=BVAI.getKey(key)||'';
    var keyBadge=hasKey?'<div style="background:var(--glo);border:1px solid var(--b2);border-radius:5px;padding:6px 10px;margin-bottom:8px;font-size:10px;color:var(--g)">✓ Key set for '+H(p.name)+'</div>':'';

    keyForms+='<div id="kf-'+key+'" style="'+(key===curProv?"":"display:none")+'">';
    keyForms+='<div style="font-size:9px;color:var(--t3);margin:10px 0 6px;letter-spacing:.8px">'+H(p.name.toUpperCase())+' API KEY</div>';
    keyForms+='<div style="font-size:10px;color:var(--t3);margin-bottom:6px;line-height:1.7">Get key: <strong style="color:var(--blu)">'+H(p.docs)+'</strong>'+(p.free?" | 🆓 Free!":"")+'<br>Format: <code style="color:var(--g);font-size:10px">'+H(p.placeholder)+'</code></div>';
    keyForms+=keyBadge;
    keyForms+='<div class="fg"><label>API Key</label><input type="password" id="ki-'+key+'" placeholder="'+H(p.placeholder)+'" value="'+H(hasKey)+'"></div>';
    keyForms+='<div style="font-size:9px;color:var(--t3);margin-bottom:8px">Models: '+H(p.models.join(", "))+'</div>';
    keyForms+='<div class="fg"><label>Model</label><select id="mi-'+key+'" onchange="BVAI.setModel(this.value)">'+modelOpts+'</select></div>';
    keyForms+='<div class="brow"><button class="btn primary" onclick="saveKey(\''+key+'\')">Save Key</button><button class="btn danger" onclick="rmKey(\''+key+'\')">Remove</button></div>';
    keyForms+='<div id="ks-'+key+'" style="margin-top:6px;font-size:10px"></div></div>';
  });

  var totalPayloads=Object.values(PAYLOADS).reduce(function(a,c){return a+c.items.length;},0);
  var totalCL=Object.values(CHECKLISTS).reduce(function(a,c){return a+c.sections.reduce(function(x,s){return x+s.items.length;},0);},0);
  var doneCL=Object.values(CL_STATE).filter(Boolean).length;

  return'<div style="max-width:560px">'+
    '<div class="ph"><div class="pt">⚙ <span>Settings</span></div></div>'+
    '<div class="card green" style="margin-bottom:12px">'+
      '<div class="card-title">★ BV.AI — Multi-Provider Setup</div>'+
      '<div style="font-size:10px;color:var(--t2);margin-bottom:12px;line-height:1.8">'+
        'Groq aur Gemini <strong style="color:var(--g)">FREE</strong> hain — beginners ke liye best! Claude aur OpenAI paid hain.'+
      '</div>'+
      '<div style="font-size:9px;color:var(--t3);margin-bottom:8px;letter-spacing:.8px">SELECT AI PROVIDER</div>'+
      '<div class="ai-providers">'+provCards+'</div>'+
      '<div id="key-forms">'+keyForms+'</div>'+
    '</div>'+
    '<div class="card">'+
      '<div class="card-title">◈ Data</div>'+
      '<div style="font-size:10px;color:var(--t3);margin-bottom:10px;line-height:1.8">Notes: '+NOTES.length+' | Checklist: '+doneCL+' items done</div>'+
      '<div class="brow"><button class="btn" onclick="expAll()">Export All</button><button class="btn danger" onclick="clrAll()">Clear All</button></div>'+
    '</div>'+
    '<div class="card" style="margin-top:4px">'+
      '<div class="card-title">◎ About BV.BBH</div>'+
      '<div style="font-size:11px;color:var(--t2);line-height:2.2">'+
        '<div>BV.BBH v3.0 — Ultimate Offensive Security Platform</div>'+
        '<div>AI Agent: BV.AI (Claude / OpenAI / Gemini / Groq)</div>'+
        '<div>Categories: '+Object.keys(CATEGORIES).length+' | Payloads: '+totalPayloads+'+</div>'+
        '<div>CVEs: '+CVE_SAMPLES.length+' | Checklist Items: '+totalCL+'</div>'+
        '<div>Resources: '+RESOURCES.length+' links</div>'+
      '</div>'+
    '</div></div>';
}

function selProv(p){
  BVAI.setProvider(p);
  localStorage.setItem("bv_provider",p);
  document.querySelectorAll(".ai-card").forEach(function(c,i){
    var keys=Object.keys(BVAI.PROVIDERS);
    c.classList.toggle("selected",keys[i]===p);
  });
  Object.keys(BVAI.PROVIDERS).forEach(function(k){
    var el=document.getElementById("kf-"+k);
    if(el)el.style.display=k===p?"":"none";
  });
}

function saveKey(prov){
  var k=(document.getElementById("ki-"+prov)||{}).value||"";
  k=k.trim();
  var s=document.getElementById("ks-"+prov);
  if(!k){if(s)s.innerHTML="<span style='color:var(--red)'>Empty key!</span>";return;}
  BVAI.setKey(prov,k);
  if(s)s.innerHTML="<span style='color:var(--g)'>✓ Saved!</span>";
  BVAI.updateStatus();
  setTimeout(function(){navigate("settings");},700);
}

function rmKey(prov){BVAI.setKey(prov,"");localStorage.removeItem("bv_key_"+prov);navigate("settings");showToast("Key removed!");}
function expAll(){var d={notes:NOTES,checklist:CL_STATE,ts:new Date().toISOString()};var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));a.download="bvbbh-backup-"+Date.now()+".json";a.click();}
function clrAll(){if(!confirm("All data clear? Keys nahi jayengi."))return;NOTES=[];CL_STATE={};_save();navigate("settings");showToast("Cleared!");}

// ── STATE ──────────────────────────────────────────────────
function _save(){try{localStorage.setItem("bv_notes",JSON.stringify(NOTES));localStorage.setItem("bv_cl",JSON.stringify(CL_STATE));}catch(e){}}
function _load(){try{var n=localStorage.getItem("bv_notes");if(n)NOTES=JSON.parse(n);var c=localStorage.getItem("bv_cl");if(c)CL_STATE=JSON.parse(c);}catch(e){}}
