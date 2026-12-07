const $ = (id) => document.getElementById(id);
const STORE_KEY = "84aprendiz_chats_v1";
const API_URL = (window.APP_CONFIG && window.APP_CONFIG.API_URL || "").trim();
let chats = [];
try { chats = JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch (_) { chats = []; }
let activeChatId = null, recognition = null, sending = false;
function greeting() {
  const hour = new Date().getHours(), name = (localStorage.getItem("84aprendiz_name") || "").trim();
  $("greeting").textContent = (hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite") + ", " + (name || "visitante") + "!";
  $("accountName").textContent = name || "Visitante";
  $("avatarInitial").textContent = (name || "V").charAt(0).toUpperCase();
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(chats)); } catch (_) { toast("Não foi possível guardar o histórico neste dispositivo."); }
  renderChatList();
}
function currentChat() { return chats.find(c => c.id === activeChatId); }
function newChat() { activeChatId=null; $("messages").innerHTML=""; $("welcomePanel").hidden=false; $("messageInput").focus(); renderChatList(); }
function createChat() {
  const chat={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title:"Nova conversa",messages:[]};
  chats.unshift(chat); activeChatId=chat.id; save(); $("welcomePanel").hidden=true; return chat;
}
function renderChatList(filter="") {
  const list=$("conversationList"); list.innerHTML="";
  chats.filter(c=>c.title.toLowerCase().includes(filter.toLowerCase())).forEach(chat=>{
    const btn=document.createElement("button"); btn.className="conversation-item"+(chat.id===activeChatId?" active":"");
    btn.textContent=chat.title; btn.title=chat.title; btn.onclick=()=>openChat(chat.id); list.appendChild(btn);
  });
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function inlineFormat(value) {
  const tick=String.fromCharCode(96);
  return value.replace(new RegExp(tick+"([^"+tick+"]+)"+tick,"g"),"<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");
}
function renderRichText(element,content) {
  const lines=escapeHTML(content).replace(/\r/g,"").split("\n"), output=[];
  let inList=false,listType="",inCode=false,codeLines=[];
  function closeList(){if(inList){output.push("</"+listType+">");inList=false;listType="";}}
  lines.forEach(line=>{
    if(line.slice(0,3)===String.fromCharCode(96,96,96)){
      closeList();
      if(inCode){output.push("<pre><code>"+codeLines.join("\n")+"</code></pre>");codeLines=[];inCode=false;}else inCode=true;
      return;
    }
    if(inCode){codeLines.push(line);return;}
    if(!line.trim()){closeList();return;}
    const heading=line.match(/^(#{1,3})\s+(.+)$/);
    if(heading){closeList();const level=heading[1].length+1;output.push("<h"+level+">"+inlineFormat(heading[2])+"</h"+level+">");return;}
    const unordered=line.match(/^\s*[-*]\s+(.+)$/), ordered=line.match(/^\s*\d+[.)]\s+(.+)$/);
    if(unordered||ordered){
      const type=unordered?"ul":"ol";
      if(!inList||listType!==type){closeList();output.push("<"+type+">");inList=true;listType=type;}
      output.push("<li>"+inlineFormat((unordered||ordered)[1])+"</li>");return;
    }
    closeList();output.push("<p>"+inlineFormat(line)+"</p>");
  });
  closeList();if(inCode)output.push("<pre><code>"+codeLines.join("\n")+"</code></pre>");
  element.innerHTML=output.join("");
}
function addMessage(role,content,persist=true,chatId=activeChatId) {
  const chat=chats.find(c=>c.id===chatId);
  if(persist&&chat){chat.messages.push({role,content});save();}
  if(chatId!==activeChatId)return;
  const wrap=document.createElement("div");wrap.className="message "+role;
  const avatar=document.createElement("div");avatar.className="message-avatar";
  avatar.textContent=role==="user"?(localStorage.getItem("84aprendiz_name")||"V").charAt(0).toUpperCase():"84";
  const body=document.createElement("div");body.className="message-body";
  if(role==="assistant")renderRichText(body,content);else body.textContent=content;
  wrap.append(avatar,body);$("messages").appendChild(wrap);$("chatScroll").scrollTop=$("chatScroll").scrollHeight;
}
function openChat(id) {
  activeChatId=id;const chat=currentChat();if(!chat)return;
  $("welcomePanel").hidden=true;$("messages").innerHTML="";
  chat.messages.forEach(m=>addMessage(m.role,m.content,false,id));renderChatList();
  $("sidebar").classList.remove("open");$("chatScroll").scrollTop=$("chatScroll").scrollHeight;
}
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000);}
function setBusy(busy){sending=busy;$("sendBtn").disabled=busy;$("messageInput").disabled=busy;$("sendBtn").textContent=busy?"…":"↑";}
function showThinking(chatId){
  if(chatId!==activeChatId)return null;
  const wrap=document.createElement("div");wrap.className="message assistant thinking";
  const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent="84";
  const body=document.createElement("div");body.className="message-body";body.textContent="Estou a preparar a resposta…";
  wrap.append(avatar,body);$("messages").appendChild(wrap);$("chatScroll").scrollTop=$("chatScroll").scrollHeight;return wrap;
}
async function askGemma(chat){
  if(!API_URL)throw new Error("NOT_CONFIGURED");
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chat.messages.slice(-14)})});
  let data={};try{data=await response.json();}catch(_){}
  if(!response.ok){const error=new Error(data.error||"REQUEST_FAILED");error.status=response.status;throw error;}
  if(!data.reply||typeof data.reply!=="string")throw new Error("EMPTY_REPLY");
  return data.reply;
}
async function sendMessage(text){
  if(sending)return;
  const value=(text||$("messageInput").value).trim();if(!value)return;
  if(!activeChatId)createChat();
  const chat=currentChat(),chatId=chat.id;
  $("welcomePanel").hidden=true;$("messageInput").value="";
  if(!chat.messages.length)chat.title=value.length>34?value.slice(0,34)+"…":value;
  addMessage("user",value,true,chatId);
  const thinking=showThinking(chatId);setBusy(true);
  try{
    const answer=await askGemma(chat);
    if(thinking&&thinking.parentNode)thinking.remove();
    addMessage("assistant",answer,true,chatId);
  }catch(error){
    if(thinking&&thinking.parentNode)thinking.remove();
    let message="Não consegui obter uma resposta agora. Verifique a ligação à internet e tente novamente.";
    if(error.message==="NOT_CONFIGURED")message="A inteligência artificial ainda não foi ativada. Falta publicar o servidor seguro e configurar o endereço dele no aplicativo.";
    else if(error.status===429)message="A Gemma está a receber muitos pedidos neste momento. Aguarde um pouco e tente novamente.";
    else if(error.status===401||error.status===403)message="O serviço de inteligência artificial precisa de verificar a sua configuração. Tente novamente mais tarde.";
    addMessage("assistant",message,true,chatId);
  }finally{setBusy(false);$("messageInput").focus();}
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
try{if(!sessionStorage.getItem("84aprendiz_intro_seen")){document.body.classList.add("entry-animation");sessionStorage.setItem("84aprendiz_intro_seen","1");}}catch(_){}
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){
  recognition=new SpeechRecognition();recognition.lang="pt-PT";recognition.interimResults=false;
  recognition.onresult=e=>{$("messageInput").value+=($("messageInput").value?" ":"")+e.results[0][0].transcript;$("messageInput").focus();};
  recognition.onerror=()=>toast("Não foi possível usar o ditado por voz neste navegador.");
  recognition.onend=()=>$("voiceBtn").classList.remove("listening");
  $("voiceBtn").onclick=()=>{try{$("voiceBtn").classList.add("listening");recognition.start();}catch(e){toast("O microfone já está em utilização.");}};
}else{$("voiceBtn").onclick=()=>toast("O ditado por voz não é suportado neste navegador.");}
