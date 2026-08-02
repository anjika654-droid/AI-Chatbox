/*=================================================
                DOM ELEMENTS
=================================================*/

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

const menuBtn = document.getElementById("menuBtn");
const closeSidebar = document.getElementById("closeSidebar");

const newChatBtn = document.getElementById("newChat");

const historyList = document.getElementById("historyList");

const chatBox = document.getElementById("chatBox");

const welcomeScreen = document.getElementById("welcomeScreen");

const userInput = document.getElementById("userInput");

const sendBtn = document.getElementById("sendBtn");

const themeToggle = document.getElementById("themeToggle");

const settingsModal = document.getElementById("settingsModal");

const settingsBtn = document.getElementById("settingsBtn");

const closeSettings = document.getElementById("closeSettings");

const toast = document.getElementById("toast");

const previewContainer = document.getElementById("previewContainer");

const fileInput = document.getElementById("fileInput");

const searchChat = document.getElementById("searchChat");


/*=================================================
                APP STATE
=================================================*/

let chats = [];

let currentChatId = null;

let uploadedFiles = [];

let isTyping = false;


/*=================================================
                LOCAL STORAGE KEYS
=================================================*/

const STORAGE = {

    chats: "ai_chats",

    theme: "ai_theme"

};


/*=================================================
                INITIALIZE APP
=================================================*/

function init(){

    loadTheme();

    loadChats();

    autoResize();

    bindEvents();

}

document.addEventListener("DOMContentLoaded", init);


/*=================================================
                EVENTS
=================================================*/

function bindEvents(){

    menuBtn.addEventListener("click", openSidebar);

    closeSidebar.addEventListener("click", closeSide);

    overlay.addEventListener("click", closeSide);

    newChatBtn.addEventListener("click", createNewChat);

    sendBtn.addEventListener("click", sendMessage);

    userInput.addEventListener("keydown", handleEnter);

    userInput.addEventListener("input", autoResize);

    themeToggle.addEventListener("click", toggleTheme);

    settingsBtn.addEventListener("click", openSettings);

    closeSettings.addEventListener("click", closeSettingsModal);

}


/*=================================================
                SIDEBAR
=================================================*/

function openSidebar(){

    sidebar.classList.add("active");

    overlay.classList.add("active");

}

function closeSide(){

    sidebar.classList.remove("active");

    overlay.classList.remove("active");

}


/*=================================================
                SETTINGS
=================================================*/

function openSettings(){

    settingsModal.classList.add("active");

}

function closeSettingsModal(){

    settingsModal.classList.remove("active");

}


/*=================================================
                THEME
=================================================*/

function loadTheme(){

    const saved = localStorage.getItem(STORAGE.theme);

    if(saved === "light"){

        document.body.classList.add("light");

        themeToggle.innerHTML = '<i class="ri-sun-line"></i>';

    }

    else{

        themeToggle.innerHTML = '<i class="ri-moon-line"></i>';

    }

}

function toggleTheme(){

    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");

    localStorage.setItem(

        STORAGE.theme,

        light ? "light" : "dark"

    );

    themeToggle.innerHTML = light

    ? '<i class="ri-sun-line"></i>'

    : '<i class="ri-moon-line"></i>';

}


/*=================================================
                AUTO RESIZE
=================================================*/

function autoResize(){

    userInput.style.height = "52px";

    userInput.style.height =

        userInput.scrollHeight + "px";

}


/*=================================================
                ENTER TO SEND
=================================================*/

function handleEnter(e){

    if(

        e.key === "Enter"

        &&

        !e.shiftKey

    ){

        e.preventDefault();

        sendMessage();

    }

}


/*=================================================
                CHAT STORAGE
=================================================*/

function loadChats(){

    const saved =

        localStorage.getItem(STORAGE.chats);

    if(saved){

        chats = JSON.parse(saved);

        renderHistory();

    }

}

function saveChats(){

    localStorage.setItem(

        STORAGE.chats,

        JSON.stringify(chats)

    );

}


/*=================================================
                CREATE CHAT
=================================================*/

function createNewChat(){

    const chat = {

        id: Date.now(),

        title: "New Chat",

        created: new Date(),

        messages: []

    };

    chats.unshift(chat);

    currentChatId = chat.id;

    saveChats();

    renderHistory();

    renderMessages();

    welcomeScreen.style.display = "flex";

    chatBox.innerHTML = "";

}


/*=================================================
                RENDER HISTORY
=================================================*/

function renderHistory(){

    historyList.innerHTML = "";

    chats.forEach(chat => {

        const item = document.createElement("div");

        item.className = "history-item";

        item.innerHTML = `

            <div class="history-title">

                ${chat.title}

            </div>

        `;

        item.onclick = () => {

            openChat(chat.id);

        };

        historyList.appendChild(item);

    });

}


/*=================================================
                OPEN CHAT
=================================================*/

function openChat(id){

    currentChatId = id;

    renderMessages();

}


/*=================================================
                RENDER CHAT
=================================================*/

function renderMessages(){

    welcomeScreen.style.display = "none";

    chatBox.innerHTML = "";

}


/*=================================================
                TOAST
=================================================*/

function showToast(message,type="success"){

    toast.className =

        `toast ${type} show`;

    toast.innerHTML = message;

    setTimeout(()=>{

        toast.classList.remove("show");

    },2500);

}
/*=================================================
                SEND MESSAGE
=================================================*/

function sendMessage(){

    const text = userInput.value.trim();

    if(text === "" && uploadedFiles.length === 0){

        return;

    }

    if(currentChatId === null){

        createNewChat();

    }

    const chat = chats.find(c => c.id === currentChatId);

    if(!chat) return;

    const message = {

        id: Date.now(),

        role: "user",

        text: text,

        time: new Date().toLocaleTimeString([],{

            hour:"2-digit",

            minute:"2-digit"

        })

    };

    chat.messages.push(message);

    if(chat.messages.length === 1){

        chat.title = text.substring(0,35) || "New Chat";

    }

    saveChats();

    renderHistory();

    renderMessages();

    userInput.value = "";

    autoResize();

    simulateAI(chat);

}


/*=================================================
                RENDER MESSAGES
=================================================*/

function renderMessages(){

    welcomeScreen.style.display = "none";

    chatBox.innerHTML = "";

    const chat = chats.find(

        c => c.id === currentChatId

    );

    if(!chat) return;

    chat.messages.forEach(msg=>{

        const div=document.createElement("div");

        div.className=`message ${msg.role}`;

        const avatar=msg.role==="user"

            ? "🧑"

            : "🤖";

        div.innerHTML=`

            ${msg.role==="ai"
                ? `<div class="avatar">${avatar}</div>`
                : ""
            }

            <div class="bubble">

                <div class="message-content">

                    ${escapeHTML(msg.text)
                        .replace(/\n/g,"<br>")
                    }

                </div>

                <div class="message-footer">

                    <small>${msg.time}</small>

                    <button
                        class="copy-btn"
                        data-id="${msg.id}"
                        title="Copy"
                    >

                        📋

                    </button>

                </div>

            </div>

            ${msg.role==="user"
                ? `<div class="avatar">${avatar}</div>`
                : ""
            }

        `;

        chatBox.appendChild(div);

    });

    attachCopyEvents();

    scrollBottom();

}


/*=================================================
                AI TYPING
=================================================*/

function showTyping(){

    if(isTyping) return;

    isTyping=true;

    const typing=document.createElement("div");

    typing.className="message ai";

    typing.id="typing";

    typing.innerHTML=`

        <div class="avatar">

            🤖

        </div>

        <div class="bubble">

            <div class="typing">

                <span></span>

                <span></span>

                <span></span>

            </div>

        </div>

    `;

    chatBox.appendChild(typing);

    scrollBottom();

}


function hideTyping(){

    isTyping=false;

    const typing=document.getElementById("typing");

    if(typing){

        typing.remove();

    }

}


/*=================================================
                SIMULATED AI
=================================================*/

const demoReplies=[

"That's an interesting question! 😊",

"I can definitely help with that.",

"Can you provide a little more detail?",

"Here is one possible solution.",

"I've analyzed your request.",

"That looks good to me.",

"Try breaking the problem into smaller parts.",

"Great idea! Let's build it together.",

"You can improve this by using reusable components.",

"Consider using async/await for cleaner code."

];


function simulateAI(chat){

    showTyping();

    setTimeout(()=>{

        hideTyping();

        const reply={

            id:Date.now(),

            role:"ai",

            text:demoReplies[
                Math.floor(
                    Math.random()*demoReplies.length
                )
            ],

            time:new Date().toLocaleTimeString([],{

                hour:"2-digit",

                minute:"2-digit"

            })

        };

        chat.messages.push(reply);

        saveChats();

        renderMessages();

    },1500);

}


/*=================================================
                COPY MESSAGE
=================================================*/

function attachCopyEvents(){

    document

    .querySelectorAll(".copy-btn")

    .forEach(btn=>{

        btn.onclick=()=>{

            const id=Number(btn.dataset.id);

            const chat=chats.find(

                c=>c.id===currentChatId

            );

            if(!chat) return;

            const msg=chat.messages.find(

                m=>m.id===id

            );

            if(!msg) return;

            navigator.clipboard.writeText(msg.text);

            showToast("Message copied!");

        };

    });

}


/*=================================================
                SCROLL
=================================================*/

function scrollBottom(){

    chatBox.scrollTop=

        chatBox.scrollHeight;

}


/*=================================================
                ESCAPE HTML
=================================================*/

function escapeHTML(text){

    return text

        .replace(/&/g,"&amp;")

        .replace(/</g,"&lt;")

        .replace(/>/g,"&gt;")

        .replace(/"/g,"&quot;")

        .replace(/'/g,"&#039;");

}
/*=================================================
                FILE EVENTS
=================================================*/

fileInput.addEventListener("change", handleFiles);

document.addEventListener("dragover", e => {
    e.preventDefault();
});

document.addEventListener("drop", e => {
    e.preventDefault();

    if (e.dataTransfer.files.length) {
        processFiles(e.dataTransfer.files);
    }
});

document.addEventListener("paste", e => {

    const items = e.clipboardData.items;

    for (const item of items) {

        if (item.type.startsWith("image")) {

            const file = item.getAsFile();

            processFiles([file]);

        }

    }

});


/*=================================================
                HANDLE FILES
=================================================*/

function handleFiles(e){

    processFiles(e.target.files);

    fileInput.value = "";

}


function processFiles(fileList){

    [...fileList].forEach(file=>{

        if(file.size > 10 * 1024 * 1024){

            showToast("Maximum file size is 10 MB","error");

            return;

        }

        uploadedFiles.push({

            id:Date.now()+Math.random(),

            name:file.name,

            size:file.size,

            type:file.type,

            file:file

        });

    });

    renderPreview();

}


/*=================================================
                FILE PREVIEW
=================================================*/

function renderPreview(){

    previewContainer.innerHTML="";

    if(uploadedFiles.length===0){

        previewContainer.style.display="none";

        return;

    }

    previewContainer.style.display="flex";

    uploadedFiles.forEach(file=>{

        const card=document.createElement("div");

        card.className="file-preview";

        let icon="📄";

        if(file.type.startsWith("image")){

            icon="🖼️";

        }
        else if(file.type.includes("pdf")){

            icon="📕";

        }
        else if(file.type.includes("word")){

            icon="📘";

        }

        card.innerHTML=`

            <div style="font-size:36px;">
                ${icon}
            </div>

            <div class="file-info">

                <div class="file-name">

                    ${file.name}

                </div>

                <div class="file-size">

                    ${formatSize(file.size)}

                </div>

            </div>

            <button
                class="remove-file"
                data-id="${file.id}"
            >

                ✖

            </button>

        `;

        previewContainer.appendChild(card);

    });

    attachRemoveEvents();

}


/*=================================================
                REMOVE FILE
=================================================*/

function attachRemoveEvents(){

    document.querySelectorAll(".remove-file")

    .forEach(btn=>{

        btn.onclick=()=>{

            const id=Number(btn.dataset.id);

            uploadedFiles=

                uploadedFiles.filter(

                    file=>file.id!==id

                );

            renderPreview();

        };

    });

}


/*=================================================
                FILE SIZE
=================================================*/

function formatSize(bytes){

    if(bytes<1024){

        return bytes+" B";

    }

    if(bytes<1024*1024){

        return (bytes/1024).toFixed(1)+" KB";

    }

    return (bytes/1024/1024).toFixed(2)+" MB";

}


/*=================================================
        PATCH sendMessage() FILE SUPPORT
=================================================*/

/*
Inside sendMessage(), replace the message object with this:

const message = {

    id: Date.now(),

    role: "user",

    text: text,

    files: [...uploadedFiles],

    time: new Date().toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
    })

};

And AFTER renderMessages(), add:

uploadedFiles = [];
renderPreview();

*/
/*=================================================
                BACKEND API
=================================================*/

const API_URL = "http://localhost:5000/api/chat";


/*=================================================
                ASK AI
=================================================*/

async function askAI(prompt){

    try{

        showTyping();

        const response = await fetch(API_URL,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                message:prompt

            })

        });

        hideTyping();

        if(!response.ok){

            throw new Error("Server Error");

        }

        const data = await response.json();

        return data.reply;

    }

    catch(error){

        hideTyping();

        console.error(error);

        return "❌ Unable to connect to the AI server.";

    }

}
