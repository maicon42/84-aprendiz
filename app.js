const $ = (id) => document.getElementById(id);
const STORE_KEY = "84aprendiz_chats_v1";
let chats = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
let activeChatId = null;
let recognition = null;

function greeting() {
  const hour = new Date().getHours();
  const name = (localStorage.getItem("84aprendiz_name") || "").trim();
  const who = name || "visitante";
  const phrase = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  $("greeting").textContent = phrase + ", " + who + "!";
  $("accountName").textContent = name || "Visitante";
  $("avatarInitial").textContent = (name || "V").charAt(0).toUpperCase();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(chats)); renderChatList(); }
function currentChat() { return chats.find(c => c.id === activeChatId); }
function newChat() {
  activeChatId = null;
  $("messages").innerHTML = "";
  $("welcomePanel").hidden = false;
  $("messageInput").focus();
  renderChatList();
}
function createChat() {
  const chat = {id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title:"Nova conversa", messages:[]};
  chats.unshift(chat); activeChatId = chat.id; save(); $("welcomePanel").hidden = true; return chat;
}
function renderChatList(filter="") {
  const list = $("conversationList"); list.innerHTML = "";
  chats.filter(c => c.title.toLowerCase().includes(filter.toLowerCase())).forEach(chat => {
    const btn = document.createElement("button"); btn.className = "conversation-item" + (chat.id === activeChatId ? " active" : "");
    btn.textContent = chat.title; btn.title = chat.title; btn.onclick = () => openChat(chat.id); list.appendChild(btn);
  });
}
function openChat(id) {
  activeChatId = id; const chat = currentChat(); $("welcomePanel").hidden = true; $("messages").innerHTML = "";
  chat.messages.forEach(m => addMessage(m.role,m.content,false)); renderChatList(); $("chatScroll").scrollTop = $("chatScroll").scrollHeight;
}
function addMessage(role, content, persist=true) {
  const wrap = document.createElement("div"); wrap.className = "message " + role;
  const avatar = document.createElement("div"); avatar.className = "message-avatar"; avatar.textContent = role === "user" ? (localStorage.getItem("84aprendiz_name") || "V").charAt(0).toUpperCase() : "84";
  const body = document.createElement("div"); body.className = "message-body"; body.textContent = content;
  wrap.append(avatar,body); $("messages").appendChild(wrap);
  if (persist && activeChatId) { const chat=currentChat(); chat.messages.push({role,content}); save(); }
  $("chatScroll").scrollTop = $("chatScroll").scrollHeight;
}
function toast(message) { const t=$("toast"); t.textContent=message; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); }
function sendMessage(text) {
  const value = (text || $("messageInput").value).trim(); if (!value) return;
  if (!activeChatId) createChat();
  $("welcomePanel").hidden = true; $("messageInput").value = "";
  const chat=currentChat(); if (!chat.messages.length) chat.title=value.length>34?value.slice(0,34)+"…":value;
  addMessage("user",value);
  addMessage("assistant","O espaço de conversa já está preparado. A ligação ao serviço de inteligência artificial ainda será configurada; por enquanto, esta versão guarda as suas conversas neste dispositivo.");
  save();
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage();});
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}});
$("newChatBtn").onclick=newChat;
$("searchInput").addEventListener("input",e=>renderChatList(e.target.value));
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.dataset.prompt)));
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("84aprendiz_theme",document.body.classList.contains("light")?"light":"dark");};
$("nameBtn").onclick=()=>{const name=prompt("Como gostaria de ser chamado?");if(name!==null){localStorage.setItem("84aprendiz_name",name.trim());greeting();toast("Nome atualizado neste dispositivo.");}};
$("profileBtn").onclick=$("topProfileBtn").onclick=()=>toast("A criação de contas será adicionada numa próxima etapa.");
$("mobileMenu").onclick=()=>$("sidebar").classList.toggle("open");
if(localStorage.getItem("84aprendiz_theme")==="light")document.body.classList.add("light");
greeting();renderChatList();

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if(SpeechRecognition){
  recognition = new SpeechRecognition(); recognition.lang="pt-BR"; recognition.interimResults=false;
  recognition.onresult=e=>{$("messageInput").value += ($("messageInput").value?" ":"")+e.results[0][0].transcript; $("messageInput").focus();};
  recognition.onerror=()=>toast("Não foi possível usar o ditado por voz neste navegador.");
  recognition.onend=()=>$("voiceBtn").classList.remove("listening");
  $("voiceBtn").onclick=()=>{try{$("voiceBtn").classList.add("listening");recognition.start();}catch(e){toast("O microfone já está em utilização.");}};
}else{$("voiceBtn").onclick=()=>toast("O ditado por voz não é suportado neste navegador.");}
