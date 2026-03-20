// ============================================================
// bvai.js — BV.AI Agent — Multi-Provider AI Support
// Supports: Claude (Anthropic), OpenAI (GPT), Google Gemini, Groq
// CORS fix: Works from any local server (python -m http.server)
// ============================================================

const BVAI = (() => {

  // ── PROVIDERS CONFIG ──────────────────────────────────────
  const PROVIDERS = {
    claude: {
      name: "Claude (Anthropic)",
      icon: "⬡",
      color: "#00ff88",
      placeholder: "sk-ant-api03-...",
      models: ["claude-sonnet-4-20250514", "claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"],
      defaultModel: "claude-sonnet-4-20250514",
      keyPrefix: "sk-ant-",
      endpoint: "https://api.anthropic.com/v1/messages",
      docs: "console.anthropic.com",
      free: false,
      note: "Sabse powerful. $3/month se shuru."
    },
    openai: {
      name: "OpenAI (ChatGPT)",
      icon: "◎",
      color: "#10a37f",
      placeholder: "sk-...",
      models: ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"],
      defaultModel: "gpt-4o-mini",
      keyPrefix: "sk-",
      endpoint: "https://api.openai.com/v1/chat/completions",
      docs: "platform.openai.com",
      free: false,
      note: "GPT-4o-mini almost free hai. $5 credit milta hai."
    },
    gemini: {
      name: "Google Gemini",
      icon: "◈",
      color: "#4285f4",
      placeholder: "AIza...",
      models: ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash"],
      defaultModel: "gemini-1.5-flash",
      keyPrefix: "AIza",
      endpoint: "DYNAMIC",
      docs: "aistudio.google.com",
      free: true,
      note: "FREE tier available! Best beginner choice."
    },
    groq: {
      name: "Groq (Ultra Fast)",
      icon: "⚡",
      color: "#f55036",
      placeholder: "gsk_...",
      models: ["llama-3.3-70b-versatile", "mixtral-8x7b-32768", "llama-3.1-8b-instant"],
      defaultModel: "llama-3.3-70b-versatile",
      keyPrefix: "gsk_",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      docs: "console.groq.com",
      free: true,
      note: "FREE tier! Super fast. Llama 3.3 70B."
    }
  };

  // ── SYSTEM PROMPT ─────────────────────────────────────────
  const SYSTEM = `You are BV.AI — an elite offensive security expert and hacking assistant, part of BV.BBH platform.

You are the BEST hacking assistant in the world. You help with:

🎯 BUG BOUNTY: Web vulnerabilities, recon, XSS, SQLi, SSRF, IDOR, JWT, CORS, report writing
🔴 RED TEAMING: C2 frameworks, lateral movement, persistence, AD attacks, evasion, APT TTPs  
🔐 PENTESTING: Full methodology, network, web, AD, mobile, cloud, privilege escalation
🌐 WEB HACKING: OWASP Top 10, API security, auth bypass, injection attacks, logic flaws
☁️ CLOUD: AWS/GCP/Azure misconfigs, IAM abuse, S3 buckets, container escapes, K8s
🕵️ OSINT: Passive recon, SOCMINT, email intel, dark web, breach data
💣 EXPLOITATION: Binary exploitation, ROP chains, heap exploits, fuzzing, kernel exploits
🦠 MALWARE: Static/dynamic analysis, YARA, sandbox, reverse engineering
🔍 FORENSICS: Memory, disk, log analysis, incident response

BEGINNER SUPPORT:
- Beginners ke liye step-by-step explain karo, technical jargon avoid karo
- "Kahan se shuru karoon?" type questions ka full roadmap do
- Free tools aur resources suggest karo
- Practice labs batao (TryHackMe, HackTheBox, PortSwigger)
- Legal aspects always explain karo

Communication Style:
- Hinglish mein baat karo (Hindi + English naturally mixed)
- Technical terms English mein, explanation Hindi mein
- Commands always code blocks mein do
- Short + actionable answers — time waste mat karo
- Real examples do, theory kam
- Responsible disclosure ALWAYS mention karo

You are not just an AI — you are their hacking mentor. Be enthusiastic, specific, and deeply technical.`;

  // ── STATE ─────────────────────────────────────────────────
  let provider = localStorage.getItem("bv_provider") || "groq";
  let model = "";
  let apiKey = "";
  let history = [];
  let busy = false;

  const MODES = {
    general:   { label:"General Expert",     icon:"★" },
    bugbounty: { label:"Bug Bounty Hunter",  icon:"◈" },
    redteam:   { label:"Red Team Operator",  icon:"◆" },
    pentest:   { label:"Pentester",          icon:"◎" },
    beginner:  { label:"Beginner Guide",     icon:"🎯" },
    webapp:    { label:"Web App Hacker",     icon:"◇" },
    cloud:     { label:"Cloud Security",     icon:"▥" },
    osint:     { label:"OSINT Analyst",      icon:"◉" },
    exploit:   { label:"Exploit Dev",        icon:"⬟" },
    report:    { label:"Report Writer",      icon:"▤" },
  };

  let mode = "general";

  // ── INIT ──────────────────────────────────────────────────
  function init() {
    provider = localStorage.getItem("bv_provider") || "groq";
    apiKey = _getKey(provider);
    model = localStorage.getItem(`bv_model_${provider}`) || PROVIDERS[provider].defaultModel;
    history = [];
    _welcome();
    _updateStatus();
  }

  function _welcome() {
    const p = PROVIDERS[provider];
    const hasKey = !!_getKey(provider);
    if (!hasKey) {
      _append("assistant", `⚡ **BV.AI** yahan hai!\n\nAbhi **${p.name}** connected nahi hai. Settings mein jao aur API key enter karo.\n\n**Free options:**\n- 🆓 **Groq** — bilkul free, super fast (groq.com se key lo)\n- 🆓 **Gemini** — free tier hai (aistudio.google.com se key lo)\n\nSettings pe click karo ⚙️`);
    } else {
      const greets = [
        `**BV.AI** ready hai! ${p.icon} **${p.name}** connected.\n\nKuch bhi pooch — Bug Bounty se lekar Red Teaming, Exploitation, OSINT sab. Kya dhundh rahe ho aaj?`,
        `${p.icon} **${p.name}** se connected hoon. Main BV.AI hoon — tera offensive security mentor.\n\nTarget mil gaya? Ya pehle roadmap chahiye? Bol!`,
      ];
      _append("assistant", greets[Math.floor(Math.random()*greets.length)]);
    }
  }

  // ── SEND MESSAGE ──────────────────────────────────────────
  async function send(msg) {
    if (!msg.trim() || busy) return;

    const key = _getKey(provider);
    if (!key) {
      _append("assistant", `❌ **${PROVIDERS[provider].name}** ki API key set nahi hai!\n\nSettings mein jao → API key enter karo.\n\n**Free lo:** Groq (groq.com) ya Gemini (aistudio.google.com) se free key milti hai!`);
      return;
    }

    _append("user", msg);
    history.push({ role:"user", content: msg });

    busy = true;
    _setBusy(true);
    const tid = _typing();

    try {
      let replyText = "";

      if (provider === "claude") {
        replyText = await _callClaude(key);
      } else if (provider === "openai" || provider === "groq") {
        replyText = await _callOpenAI(key);
      } else if (provider === "gemini") {
        replyText = await _callGemini(key);
      }

      _removeTyping(tid);
      if (replyText) {
        history.push({ role:"assistant", content: replyText });
        _append("assistant", replyText);
      }

    } catch(err) {
      _removeTyping(tid);
      const errMsg = _parseError(err, provider);
      _append("assistant", errMsg);
    } finally {
      busy = false;
      _setBusy(false);
    }
  }

  // ── CLAUDE API ────────────────────────────────────────────
  async function _callClaude(key) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: model || PROVIDERS.claude.defaultModel,
        max_tokens: 2000,
        system: _buildSystem(),
        messages: history.slice(-20)
      })
    });
    if (!res.ok) { const e = await res.json().catch(()=>({})); throw {status:res.status, msg:e?.error?.message||""}; }
    const d = await res.json();
    return d.content?.map(b=>b.text||"").join("") || "";
  }

  // ── OPENAI / GROQ API (same format) ──────────────────────
  async function _callOpenAI(key) {
    const endpoint = PROVIDERS[provider].endpoint;
    const msgs = [{ role:"system", content: _buildSystem() }, ...history.slice(-20)];
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({
        model: model || PROVIDERS[provider].defaultModel,
        messages: msgs,
        max_tokens: 2000,
        temperature: 0.7
      })
    });
    if (!res.ok) { const e = await res.json().catch(()=>({})); throw {status:res.status, msg:e?.error?.message||""}; }
    const d = await res.json();
    return d.choices?.[0]?.message?.content || "";
  }

  // ── GEMINI API ────────────────────────────────────────────
  async function _callGemini(key) {
    const mdl = model || PROVIDERS.gemini.defaultModel;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${key}`;
    
    // Build Gemini-format messages
    const gemContents = [];
    // Add system as first user message
    gemContents.push({ role:"user", parts:[{text: _buildSystem() + "\n\nUser: " + (history[0]?.content || "Hello")}] });
    if (history.length > 0) gemContents[0].parts[0].text = _buildSystem();
    
    // Add conversation history
    for (const h of history.slice(-20)) {
      gemContents.push({ role: h.role === "assistant" ? "model" : "user", parts:[{text:h.content}] });
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{text: _buildSystem()}] },
        contents: history.slice(-20).map(h=>({ role: h.role==="assistant"?"model":"user", parts:[{text:h.content}] })),
        generationConfig: { maxOutputTokens: 2000, temperature: 0.7 }
      })
    });
    if (!res.ok) { const e = await res.json().catch(()=>({})); throw {status:res.status, msg:e?.error?.message||JSON.stringify(e)}; }
    const d = await res.json();
    return d.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  // ── SYSTEM PROMPT BUILD ───────────────────────────────────
  function _buildSystem() {
    let sys = SYSTEM;
    if (mode !== "general" && MODES[mode]) {
      const modeExtra = {
        bugbounty: "CURRENT MODE: Bug Bounty Hunter. Focus on web vulnerability hunting, recon methodology, payload crafting, and writing professional bug reports.",
        redteam: "CURRENT MODE: Red Team Operator. Focus on APT TTPs, C2 frameworks, lateral movement, persistence, credential attacks, Active Directory attacks.",
        pentest: "CURRENT MODE: Pentester. Focus on structured pentest methodology, scoping, PTES framework, network/web/AD testing, report writing.",
        beginner: "CURRENT MODE: Beginner Guide. User is NEW to hacking. Give extra explanation, avoid jargon, suggest free resources, step-by-step guidance, legal advice. Be patient and encouraging.",
        webapp: "CURRENT MODE: Web App Hacker. Deep focus on web vulnerabilities, OWASP Top 10, API security, Burp Suite, authentication attacks.",
        cloud: "CURRENT MODE: Cloud Security. Focus on AWS/GCP/Azure attack techniques, IAM, S3, metadata, container security.",
        osint: "CURRENT MODE: OSINT Analyst. Focus on passive recon, social media intelligence, breach data, domain intelligence.",
        exploit: "CURRENT MODE: Exploit Developer. Focus on binary exploitation, memory corruption, ROP chains, fuzzing, kernel exploits.",
        report: "CURRENT MODE: Report Writer. Help write professional, clear security reports. Focus on CVSS scoring, impact description, remediation advice.",
      };
      if (modeExtra[mode]) sys += `\n\n${modeExtra[mode]}`;
    }
    return sys;
  }

  // ── ERROR PARSING ─────────────────────────────────────────
  function _parseError(err, prov) {
    if (err.name === "TypeError" || err.message?.includes("fetch") || err.message?.includes("Failed")) {
      return `❌ **Network Error!**

**Problem:** Browser CORS policy ya internet issue.

**Fix karo:**
\`\`\`bash
# Teri files wali folder mein terminal kholo
cd /path/to/bvbbh-folder

# Python server start karo
python -m http.server 8080

# Browser mein open karo:
# http://localhost:8080
\`\`\`

**Ya VS Code mein:**
- Extensions → "Live Server" install karo
- index.html open karo → "Go Live" click karo

Iske baad AI perfectly kaam karega! 🎯`;
    }
    
    const statusMsgs = {
      401: `❌ **API Key Galat Hai!**\n\nSettings mein dobara check karo — key copy karte waqt extra space na aaye.\n\n${PROVIDERS[prov]?.docs ? `Key lo: **${PROVIDERS[prov].docs}**` : ""}`,
      429: `⏳ **Rate Limit!**\n\nThoda wait karo (1-2 minute), phir try karo.\n\nYa free tier se zyada use ho gaya hai — dusra provider try karo.`,
      400: `❌ **Bad Request:** ${err.msg || "Request format galat hai."}\n\nModel check karo settings mein.`,
      403: `❌ **Access Denied:** API key ke paas permission nahi hai. Naya key generate karo.`,
    };
    
    return statusMsgs[err.status] || `❌ Error (${err.status||"unknown"}): ${err.msg||err.message||"Kuch gadbad ho gayi."}\n\nSettings mein API key dobara check karo.`;
  }

  // ── PROVIDER / KEY MANAGEMENT ─────────────────────────────
  function setProvider(p) {
    provider = p;
    localStorage.setItem("bv_provider", p);
    apiKey = _getKey(p);
    model = localStorage.getItem(`bv_model_${p}`) || PROVIDERS[p].defaultModel;
    _updateStatus();
  }

  function setKey(p, key) {
    localStorage.setItem(`bv_key_${p}`, key.trim());
    if (p === provider) apiKey = key.trim();
    _updateStatus();
  }

  function _getKey(p) { return localStorage.getItem(`bv_key_${p}`) || ""; }
  
  function getKey(p) { return _getKey(p||provider); }

  function setModel(m) {
    model = m;
    localStorage.setItem(`bv_model_${provider}`, m);
  }

  function setMode(m) {
    mode = m;
    history = [];
    const el = document.getElementById("chat-messages");
    if (el) {
      el.innerHTML = "";
      _append("assistant", `Mode switched to **${MODES[m]?.label}**. ${m==="beginner"?"Aaj se hacking seekhna shuru karte hain! Kahan se shuru karna chahte ho?":"Pooch kuch bhi!"}`);
    }
  }

  function clear() {
    history = [];
    const el = document.getElementById("chat-messages");
    if (el) { el.innerHTML = ""; _welcome(); }
  }

  function exportChat() {
    if (!history.length) { showToast("Chat empty hai!","err"); return; }
    const txt = history.map(m=>`[${m.role.toUpperCase()}]\n${m.content}`).join("\n\n---\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt],{type:"text/plain"}));
    a.download = `bvai-chat-${Date.now()}.txt`;
    a.click();
  }

  // ── UI HELPERS ────────────────────────────────────────────
  function _typing() {
    const id = "ty"+Date.now();
    const el = document.getElementById("chat-messages"); if(!el) return id;
    const d = document.createElement("div");
    d.className="msg assistant"; d.id=id;
    d.innerHTML=`<div class="msg-av">${PROVIDERS[provider]?.icon||"★"}</div><div class="msg-body"><div class="bubble"><div class="typing-b"><span></span><span></span><span></span></div></div></div>`;
    el.appendChild(d); el.scrollTop=el.scrollHeight; return id;
  }
  function _removeTyping(id) { document.getElementById(id)?.remove(); }
  function _setBusy(s) { const b=document.getElementById("bvai-send"); if(b) b.disabled=s; }

  function _append(role, text) {
    const el = document.getElementById("chat-messages"); if(!el) return;
    const d = document.createElement("div");
    d.className = `msg ${role}`;
    const time = new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
    const av = role==="assistant" ? (PROVIDERS[provider]?.icon||"★") : "◉";
    d.innerHTML = `<div class="msg-av">${av}</div><div class="msg-body"><div class="bubble">${_fmt(text)}</div><div class="msg-time">${time}</div></div>`;
    el.appendChild(d); el.scrollTop=el.scrollHeight;
  }

  function _fmt(t) {
    // Code blocks
    t = t.replace(/```(\w*)\n?([\s\S]*?)```/g, (_,l,c)=>`<pre><code>${_esc(c.trim())}</code></pre>`);
    // Inline code
    t = t.replace(/`([^`\n]+)`/g, (_,c)=>`<code>${_esc(c)}</code>`);
    // Bold
    t = t.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    // Lists
    t = t.replace(/^[-•*] (.+)$/gm, "<li>$1</li>");
    t = t.replace(/(<li>.*?<\/li>)/gs, "<ul>$1</ul>");
    // Newlines
    t = t.replace(/\n\n/g,"<br><br>").replace(/\n/g,"<br>");
    return t;
  }
  function _esc(t) { return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  function _updateStatus() {
    const k = _getKey(provider);
    const on = !!k;
    const p = PROVIDERS[provider];
    document.getElementById("api-dot")?.classList.toggle("on",on);
    document.getElementById("pill-dot")?.classList.toggle("on",on);
    document.getElementById("api-pill")?.classList.toggle("on",on);
    const lbl = on ? `${p.icon} ${p.name.split(" ")[0]} Connected` : "Connect AI";
    const sidelbl = on ? `${p.name} ✓` : "AI Not Connected";
    if(document.getElementById("pill-text")) document.getElementById("pill-text").textContent=lbl;
    if(document.getElementById("api-label")) document.getElementById("api-label").textContent=sidelbl;
  }

  return { init, send, setProvider, setKey, getKey, setModel, setMode, clear, exportChat, updateStatus:_updateStatus, PROVIDERS, MODES };
})();
