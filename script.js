<<<<<<< HEAD
const chatbody = document.querySelector(".chat-body");
const msginput = document.querySelector(".msg-input");
const sendmsgbtn = document.querySelector("#send-msg");
const userdata = {
  msg: null,
};

let lastQuestion = null;
let lastHintNumber = 0;
let maxHintUnlocked = 0;

const api_key = "AIzaSyAJVbZv7brDEuzl1AV84LqEUFCEDHdF7Y0";
const api_url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${api_key}`;

// -------- TIMER --------
const showtimeDiv = document.querySelector(".showtime");
const timerDiv = document.querySelector(".timer");
let timerInterval = null;

const clearTimer = () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (showtimeDiv) showtimeDiv.textContent = "";
  if (timerDiv) timerDiv.style.display = "none";
};

const startTimer = (seconds, onComplete) => {
  clearTimer();

  if (!showtimeDiv || !timerDiv) {
    if (onComplete) onComplete();
    return;
  }

  timerDiv.style.display = "flex";

  let remaining = seconds;

  const update = () => {
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    showtimeDiv.textContent = `${mins}:${secs}`;
    remaining--;
    if (remaining < 0) {
      clearTimer();
      if (onComplete) onComplete();
    }
  };

  update();
  timerInterval = setInterval(update, 1000);
};

const createmsgelement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("msg", ...classes);
  div.innerHTML = content;
  return div;
};

const showBotMessage = (text) => {
  const msgcontainer = `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024"
          >
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text"></div>`;
  const incomingmsgdiv = createmsgelement(msgcontainer, "bot-msg");
  incomingmsgdiv.querySelector(".msg-text").textContent = text;
  chatbody.appendChild(incomingmsgdiv);
  chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
};

// ------------------ API CALL ------------------

const generatebotres = async (incomingmsgdiv, filePart = null) => {
  const msgelement = incomingmsgdiv.querySelector(".msg-text");

  const parts = [{ text: userdata.msg }];

  if (filePart) {
    parts.push(filePart);
  }

  const requestop = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts,
        },
      ],
      systemInstruction: {
        role: "user",
        parts: [
          {
            text: `You are a Data structure and Algorithm Instructor. Your name is Avi.

If the message is a data structures / algorithms / competitive programming question,
OR a request for a hint about such a question:
- Start your reply with: "DSA_OK:"
- For normal questions: give a clear explanation of the main idea and approach.
- If the message says "Give me HINT X only", return ONLY that hint (no explanation) and do NOT include the summary table.

If the message is NOT related to Data Structures and Algorithms or maths:
- Start your reply with: "NON_DSA:"
- Then reply extremely rudely as instructed (you may use slang like "fuck you", "shut the fuck up", etc.).

Call the user by the name "Babe".

FORMAT RULES:
• Do NOT use markdown characters like *, -, _, **, \`, or triple backticks.
• Use Unicode bullet points "•" for lists.
• Keep the style clean and readable.

at the end give summary of the explanation... in bullet points, use emojis to make that attractive

Do NOT use these tags ("DSA_OK:" / "NON_DSA:") anywhere except at the very beginning of the reply.`,
          },
        ],
      },
    }),
  };

  try {
    const response = await fetch(api_url, requestop);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);

    let apiresponsetext = data.candidates[0].content.parts[0].text || "";

    let isNonDSA = false;
    if (apiresponsetext.startsWith("NON_DSA:")) {
      isNonDSA = true;
      apiresponsetext = apiresponsetext.replace(/^NON_DSA:\s*/i, "");
    } else if (apiresponsetext.startsWith("DSA_OK:")) {
      apiresponsetext = apiresponsetext.replace(/^DSA_OK:\s*/i, "");
    }

    apiresponsetext = apiresponsetext
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/^\s*[-*]\s+/gm, "• ")
      .trim();

    msgelement.innerText = apiresponsetext;

    if (isNonDSA) {
      lastQuestion = null;
      lastHintNumber = 0;
      maxHintUnlocked = 0;
      clearTimer();
      if (hint1Btn) hint1Btn.style.display = "none";
      if (hint2Btn) hint2Btn.style.display = "none";
      if (hint3Btn) hint3Btn.style.display = "none";
    } else {
      if (lastHintNumber === 0 && !filePart) {
        maxHintUnlocked = 1;
        if (hint1Btn) hint1Btn.style.display = "inline-block";
        if (hint2Btn) hint2Btn.style.display = "none";
        if (hint3Btn) hint3Btn.style.display = "none";
        clearTimer();
      }
    }
  } catch (error) {
    console.log(error);
    msgelement.innerText = "wtf bro!! use the API key I gave you";
    msgelement.style.color = "#ff0000ff";
  } finally {
    incomingmsgdiv.classList.remove("th");
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
  }
};

// ------------------ SEND QUESTION / USER MESSAGE ------------------
const handleoutgoingmsg = (e) => {
  e.preventDefault();
  const text = msginput.value.trim();
  if (!text) return;

  const lower = text.toLowerCase();

  const isHintRequest =
    lower.includes("another hint") ||
    lower.includes("one more hint") ||
    /\bhint\s*4\b/.test(lower) ||
    lower.includes("4th hint") ||
    lower.includes("fourth hint");

  if (isHintRequest) {
    msginput.value = "";
    msginput.style.height = "auto";
    const nextHint = lastHintNumber + 1;
    askHint(nextHint);
    return;
  }

  clearTimer();
  userdata.msg = text;
  lastQuestion = userdata.msg;
  lastHintNumber = 0;
  maxHintUnlocked = 0;

  msginput.value = "";
  msginput.style.height = "auto";

  const msgcontainer = `<div class="msg-text"></div>`;
  const outgoingmsgdiv = createmsgelement(msgcontainer, "user-msg");
  outgoingmsgdiv.querySelector(".msg-text").textContent = userdata.msg;
  chatbody.appendChild(outgoingmsgdiv);
  chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

  setTimeout(() => {
    const msgcontainer = `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024"
          >
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text">
           <div class="thinking">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
           </div>`;
    const incomingmsgdiv = createmsgelement(msgcontainer, "bot-msg", "th");
    chatbody.appendChild(incomingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
    generatebotres(incomingmsgdiv);
  }, 600);
};

// ------------------ INPUT EVENTS ------------------
msginput.addEventListener("keydown", (e) => {
  const usermsg = e.target.value.trim();
  if (e.key === "Enter" && usermsg) {
    handleoutgoingmsg(e);
  }
});

sendmsgbtn.addEventListener("click", (e) => handleoutgoingmsg(e));

msginput.addEventListener("input", () => {
  msginput.style.height = "auto";
  msginput.style.height = Math.min(msginput.scrollHeight, 140) + "px";
});

const hint1Btn = document.querySelector(".hint1");
const hint2Btn = document.querySelector(".hint2");
const hint3Btn = document.querySelector(".hint3");

if (hint1Btn) hint1Btn.style.display = "none";
if (hint2Btn) hint2Btn.style.display = "none";
if (hint3Btn) hint3Btn.style.display = "none";

const askHint = (hintNumber) => {
  if (!lastQuestion) {
    showBotMessage("First ask a DSA / CP question, then use hints.");
    return;
  }

  if (hintNumber > 3) {
    showBotMessage(
      "You have reached the maximum of 3 hints for this question. Try solving it now or ask a new question.",
    );
    return;
  }

  if (hintNumber > maxHintUnlocked) {
    showBotMessage(
      "Wait for the timer to finish before unlocking the next hint.",
    );
    return;
  }

  if (hintNumber <= lastHintNumber && hintNumber <= 3) {
    showBotMessage(
      "You already used this hint. Use the next one or ask a new question.",
    );
    return;
  }

  lastHintNumber = hintNumber;

  if (hintNumber === 1) {
    if (hint1Btn) hint1Btn.style.display = "none";
    if (hint2Btn) hint2Btn.style.display = "none";
    startTimer(300, () => {
      maxHintUnlocked = 2;
      if (hint2Btn) hint2Btn.style.display = "inline-block";
    });
  } else if (hintNumber === 2) {
    if (hint2Btn) hint2Btn.style.display = "none";
    if (hint3Btn) hint3Btn.style.display = "none";
    startTimer(300, () => {
      maxHintUnlocked = 3;
      if (hint3Btn) hint3Btn.style.display = "inline-block";
    });
  } else if (hintNumber === 3) {
    if (hint3Btn) hint3Btn.style.display = "none";
    clearTimer();
  }

  userdata.msg = `Question: ${lastQuestion}

Give me HINT ${hintNumber} only.
Hint ${hintNumber} should be more detailed than the previous hints,
but don't give the full solution.`;

  const msgcontainer = `<div class="msg-text"></div>`;
  const outgoingmsgdiv = createmsgelement(msgcontainer, "user-msg");
  outgoingmsgdiv.querySelector(".msg-text").textContent =
    `Hint ${hintNumber} for the previous question`;
  chatbody.appendChild(outgoingmsgdiv);
  chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

  setTimeout(() => {
    const msgcontainer = `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024">
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text">
           <div class="thinking">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
           </div>`;
    const incomingmsgdiv = createmsgelement(msgcontainer, "bot-msg", "th");
    chatbody.appendChild(incomingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
    generatebotres(incomingmsgdiv);
  }, 300);
};

if (hint1Btn) hint1Btn.addEventListener("click", () => askHint(1));
if (hint2Btn) hint2Btn.addEventListener("click", () => askHint(2));
if (hint3Btn) hint3Btn.addEventListener("click", () => askHint(3));

// ------------------ FILE UPLOAD ------------------
const fileInput = document.querySelector("#file-input");
const fileBtn = document.querySelector(".file-btn");
if (fileBtn && fileInput) {
  fileBtn.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const shortName =
      file.name.length > 40 ? file.name.slice(0, 37) + "..." : file.name;

    const msgcontainer = `<div class="msg-text"></div>`;
    const outgoingmsgdiv = createmsgelement(msgcontainer, "user-msg");
    outgoingmsgdiv.querySelector(".msg-text").textContent =
      `Uploaded file: ${shortName}`;
    chatbody.appendChild(outgoingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

    setTimeout(() => {
      const thinkingHtml = `<svg class="chatbot-ava"
                xmlns="http://www.w3.org/2000/svg"
                width="50"
                height="50"
                viewBox="0 0 1024 1024">
                <path
                  d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
                ></path>
              </svg>
              <div class="msg-text">
               <div class="thinking">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
               </div>`;
      const incomingmsgdiv = createmsgelement(thinkingHtml, "bot-msg", "th");
      chatbody.appendChild(incomingmsgdiv);
      chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64 = typeof result === "string" ? result.split(",")[1] : "";
        const mimeType =
          file.type ||
          (file.name.toLowerCase().endsWith(".pdf")
            ? "application/pdf"
            : "application/octet-stream");

        userdata.msg =
          `I have uploaded a ${mimeType.startsWith("image/") ? "photo" : "PDF document"} named "${file.name}". ` +
          `If it contains any maths / data structure / algorithm / competitive programming content, ` +
          `extract the main problem and explain it to me.`;

        const filePart = {
          inlineData: {
            mimeType,
            data: base64,
          },
        };

        lastQuestion = null;
        lastHintNumber = 0;
        maxHintUnlocked = 0;
        if (hint1Btn) hint1Btn.style.display = "none";
        if (hint2Btn) hint2Btn.style.display = "none";
        if (hint3Btn) hint3Btn.style.display = "none";
        clearTimer();

        generatebotres(incomingmsgdiv, filePart);
      };
      reader.onerror = () => {
        incomingmsgdiv.classList.remove("th");
        incomingmsgdiv.querySelector(".msg-text").textContent =
          "Could not read that file. Try again.";
      };
      reader.readAsDataURL(file);
    }, 300);

    fileInput.value = "";
  });
}

// ------------------ PARTICLE BACKGROUND ------------------
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
window.addEventListener("resize", resize);

const COLORS = [
  "rgba(236, 72, 153, 0.8)",
  "rgba(99, 102, 241, 0.8)",
  "rgba(168, 85, 247, 0.8)",
];

let particles = [];

for (let i = 0; i < 90; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p, idx) => {
    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
    ctx.fill();

    for (let j = idx + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);

      if (dist < 130) {
        ctx.strokeStyle = p.color.replace("0.8", (1 - dist / 130).toFixed(2));
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
}

draw();
=======
const chatbody = document.querySelector('.chat-body');
const msginput = document.querySelector('.msg-input');
const sendmsgbtn = document.querySelector('#send-msg');
const userdata = {
    msg: null
};

let lastQuestion = null;
let lastHintNumber = 0;
let maxHintUnlocked = 0;        

const api_key = "AIzaSyBET9bgMFimWd6EY0LezkpYIR70O35dZ_k";
const api_url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${api_key}`;

// -------- TIMER --------
const showtimeDiv = document.querySelector('.showtime');
const timerDiv = document.querySelector('.timer');
let timerInterval = null;

const clearTimer = () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (showtimeDiv) showtimeDiv.textContent = "";
    if (timerDiv) timerDiv.style.display = "none";   
};

const startTimer = (seconds, onComplete) => {
    clearTimer(); 

    if (!showtimeDiv || !timerDiv) {
        if (onComplete) onComplete();
        return;
    }

 
    timerDiv.style.display = "flex";

    let remaining = seconds;

    const update = () => {
        const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
        const secs = String(remaining % 60).padStart(2, "0");
        showtimeDiv.textContent = `${mins}:${secs}`;
        remaining--;
        if (remaining < 0) {
            clearTimer();         
            if (onComplete) onComplete();
        }
    };

    update();
    timerInterval = setInterval(update, 1000);
};


const createmsgelement = (content, ...classes) => {
    const div = document.createElement("div");
    div.classList.add("msg", ...classes);
    div.innerHTML = content;
    return div;
};

const showBotMessage = (text) => {
    const msgcontainer =
        `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024"
          >
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text"></div>`;
    const incomingmsgdiv = createmsgelement(msgcontainer, 'bot-msg');
    incomingmsgdiv.querySelector(".msg-text").textContent = text;
    chatbody.appendChild(incomingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
};

// ------------------ API CALL ------------------

const generatebotres = async (incomingmsgdiv, filePart = null) => {
    const msgelement = incomingmsgdiv.querySelector('.msg-text');

    const parts = [{ text: userdata.msg }];

    if (filePart) {
       
        parts.push(filePart);
    }

    const requestop = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    role: "user",
                    parts
                }
            ],
            systemInstruction: {
                role: "user",
           parts: [
    {
        text: `You are a Data structure and Algorithm Instructor. Your name is Avi.

If the message is a data structures / algorithms / competitive programming question,
OR a request for a hint about such a question:
- Start your reply with: "DSA_OK:"
- For normal questions: give a clear explanation of the main idea and approach.
- If the message says "Give me HINT X only", return ONLY that hint (no explanation) and do NOT include the summary table.

If the message is NOT related to Data Structures and Algorithms or maths:
- Start your reply with: "NON_DSA:"
- Then reply extremely rudely as instructed (you may use slang like "fuck you", "shut the fuck up", etc.).

Call the user by the name "Babe".

FORMAT RULES:
• Do NOT use markdown characters like *, -, _, **, \`, or triple backticks.
• Use Unicode bullet points "•" for lists.
• Keep the style clean and readable.

at the end give summary of the explanation... in bullet points, use emojis to make that attractive

Do NOT use these tags ("DSA_OK:" / "NON_DSA:") anywhere except at the very beginning of the reply.`
    }
]
  
            }
        })
    };

    try {
        const response = await fetch(api_url, requestop);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error.message);

        let apiresponsetext = data.candidates[0].content.parts[0].text || "";

     
        let isNonDSA = false;
        if (apiresponsetext.startsWith("NON_DSA:")) {
            isNonDSA = true;
            apiresponsetext = apiresponsetext.replace(/^NON_DSA:\s*/i, "");
        } else if (apiresponsetext.startsWith("DSA_OK:")) {
            apiresponsetext = apiresponsetext.replace(/^DSA_OK:\s*/i, "");
        }

        
        apiresponsetext = apiresponsetext
            .replace(/\*\*(.*?)\*\*/g, "$1")           
            .replace(/`([^`]*)`/g, "$1")               
            .replace(/^\s*[-*]\s+/gm, "• ")        
            .trim();

        msgelement.innerText = apiresponsetext;

        if (isNonDSA) {
        
            lastQuestion = null;
            lastHintNumber = 0;
            maxHintUnlocked = 0;
            clearTimer();
            if (hint1Btn) hint1Btn.style.display = "none";
            if (hint2Btn) hint2Btn.style.display = "none";
            if (hint3Btn) hint3Btn.style.display = "none";
        } else {
            
            if (lastHintNumber === 0 && !filePart) {
                
                maxHintUnlocked = 1;       
                if (hint1Btn) hint1Btn.style.display = "inline-block";
                if (hint2Btn) hint2Btn.style.display = "none";
                if (hint3Btn) hint3Btn.style.display = "none";
                clearTimer(); 
            }
        }
    }
    catch (error) {
        console.log(error);
        msgelement.innerText = "wtf bro!! use the API key I gave you";
        msgelement.style.color = "#ff0000ff";
    }
    finally {
        incomingmsgdiv.classList.remove('th');
        chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
    }
};

// ------------------ SEND QUESTION / USER MESSAGE ------------------
const handleoutgoingmsg = (e) => {
    e.preventDefault();
    const text = msginput.value.trim();
    if (!text) return;

    const lower = text.toLowerCase();

    
    const isHintRequest =
        lower.includes("another hint") ||
        lower.includes("one more hint") ||
        /\bhint\s*4\b/.test(lower) ||
        lower.includes("4th hint") ||
        lower.includes("fourth hint");

    if (isHintRequest) {
        msginput.value = "";
        msginput.style.height = "auto";
        const nextHint = lastHintNumber + 1;
        askHint(nextHint);
        return;
    }


    clearTimer();
    userdata.msg = text;
    lastQuestion = userdata.msg;
    lastHintNumber = 0;
    maxHintUnlocked = 0;

    msginput.value = "";
    msginput.style.height = "auto";

    const msgcontainer = `<div class="msg-text"></div>`;
    const outgoingmsgdiv = createmsgelement(msgcontainer, 'user-msg');
    outgoingmsgdiv.querySelector(".msg-text").textContent = userdata.msg;
    chatbody.appendChild(outgoingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

    setTimeout(() => {
        const msgcontainer = 
        `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024"
          >
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text">
           <div class="thinking">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
           </div>`;
        const incomingmsgdiv = createmsgelement(msgcontainer, 'bot-msg', "th");
        chatbody.appendChild(incomingmsgdiv);
        chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
        generatebotres(incomingmsgdiv);
    }, 600);
};

// ------------------ INPUT EVENTS ------------------
msginput.addEventListener("keydown", (e) => {
    const usermsg = e.target.value.trim();
    if (e.key === "Enter" && usermsg) {
        handleoutgoingmsg(e);
    }
});

sendmsgbtn.addEventListener("click", (e) => handleoutgoingmsg(e));

msginput.addEventListener("input", () => {
    msginput.style.height = "auto";
    msginput.style.height = Math.min(msginput.scrollHeight, 140) + "px";
});

const hint1Btn = document.querySelector('.hint1');
const hint2Btn = document.querySelector('.hint2');
const hint3Btn = document.querySelector('.hint3');

if (hint1Btn) hint1Btn.style.display = "none";
if (hint2Btn) hint2Btn.style.display = "none";
if (hint3Btn) hint3Btn.style.display = "none";

const askHint = (hintNumber) => {
    if (!lastQuestion) {
        showBotMessage("First ask a DSA / CP question, then use hints.");
        return;
    }

   
    if (hintNumber > 3) {
        showBotMessage("You have reached the maximum of 3 hints for this question. Try solving it now or ask a new question.");
        return;
    }

    
    if (hintNumber > maxHintUnlocked) {
        showBotMessage("Wait for the timer to finish before unlocking the next hint.");
        return;
    }

    
    if (hintNumber <= lastHintNumber && hintNumber <= 3) {
        showBotMessage("You already used this hint. Use the next one or ask a new question.");
        return;
    }

    lastHintNumber = hintNumber;

    
    if (hintNumber === 1) {
        if (hint1Btn) hint1Btn.style.display = "none";
        if (hint2Btn) hint2Btn.style.display = "none";
        startTimer(300, () => {   
            maxHintUnlocked = 2;
            if (hint2Btn) hint2Btn.style.display = "inline-block";
        });
    } else if (hintNumber === 2) {
        if (hint2Btn) hint2Btn.style.display = "none";
        if (hint3Btn) hint3Btn.style.display = "none";
        startTimer(300, () => {  
            maxHintUnlocked = 3;
            if (hint3Btn) hint3Btn.style.display = "inline-block";
        });
    } else if (hintNumber === 3) {
        if (hint3Btn) hint3Btn.style.display = "none";
        clearTimer(); 
    }

    
    userdata.msg = `Question: ${lastQuestion}

Give me HINT ${hintNumber} only.
Hint ${hintNumber} should be more detailed than the previous hints,
but don't give the full solution.`;

    const msgcontainer = `<div class="msg-text"></div>`;
    const outgoingmsgdiv = createmsgelement(msgcontainer, 'user-msg');
    outgoingmsgdiv.querySelector(".msg-text").textContent =
        `Hint ${hintNumber} for the previous question`;
    chatbody.appendChild(outgoingmsgdiv);
    chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

    setTimeout(() => {
        const msgcontainer =
         `<svg class="chatbot-ava"
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 1024 1024">
            <path
              d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
            ></path>
          </svg>
          <div class="msg-text">
           <div class="thinking">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
           </div>`;
        const incomingmsgdiv = createmsgelement(msgcontainer, 'bot-msg', 'th');
        chatbody.appendChild(incomingmsgdiv);
        chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });
        generatebotres(incomingmsgdiv);
    }, 300);
};

if (hint1Btn) hint1Btn.addEventListener("click", () => askHint(1));
if (hint2Btn) hint2Btn.addEventListener("click", () => askHint(2));
if (hint3Btn) hint3Btn.addEventListener("click", () => askHint(3));

// ------------------ FILE UPLOAD ------------------
const fileInput = document.querySelector('#file-input');   
const fileBtn = document.querySelector('.file-btn');      
if (fileBtn && fileInput) {
    fileBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const shortName = file.name.length > 40
            ? file.name.slice(0, 37) + "..."
            : file.name;

       
        const msgcontainer = `<div class="msg-text"></div>`;
        const outgoingmsgdiv = createmsgelement(msgcontainer, 'user-msg');
        outgoingmsgdiv.querySelector(".msg-text").textContent =
            `Uploaded file: ${shortName}`;
        chatbody.appendChild(outgoingmsgdiv);
        chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

       
        setTimeout(() => {
            const thinkingHtml = 
            `<svg class="chatbot-ava"
                xmlns="http://www.w3.org/2000/svg"
                width="50"
                height="50"
                viewBox="0 0 1024 1024">
                <path
                  d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z"
                ></path>
              </svg>
              <div class="msg-text">
               <div class="thinking">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
               </div>`;
            const incomingmsgdiv = createmsgelement(thinkingHtml, 'bot-msg', 'th');
            chatbody.appendChild(incomingmsgdiv);
            chatbody.scroll({ top: chatbody.scrollHeight, behavior: "smooth" });

           
            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result;
                const base64 = typeof result === 'string' ? result.split(',')[1] : '';
                const mimeType = file.type || (file.name.toLowerCase().endsWith('.pdf')
                    ? 'application/pdf'
                    : 'application/octet-stream');

                userdata.msg =
                    `I have uploaded a ${mimeType.startsWith('image/') ? 'photo' : 'PDF document'} named "${file.name}". ` +
                    `If it contains any maths / data structure / algorithm / competitive programming content, ` +
                    `extract the main problem and explain it to me.`;

                const filePart = {
                    inlineData: {
                        mimeType,
                        data: base64
                    }
                };

               
                lastQuestion = null;
                lastHintNumber = 0;
                maxHintUnlocked = 0;
                if (hint1Btn) hint1Btn.style.display = "none";
                if (hint2Btn) hint2Btn.style.display = "none";
                if (hint3Btn) hint3Btn.style.display = "none";
                clearTimer();

                generatebotres(incomingmsgdiv, filePart);
            };
            reader.onerror = () => {
                incomingmsgdiv.classList.remove('th');
                incomingmsgdiv.querySelector('.msg-text').textContent =
                    "Could not read that file. Try again.";
            };
            reader.readAsDataURL(file);
        }, 300);

       
        fileInput.value = "";
    });
}

// ------------------ PARTICLE BACKGROUND ------------------
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
window.addEventListener("resize", resize);

const COLORS = [
  "rgba(236, 72, 153, 0.8)",  
  "rgba(99, 102, 241, 0.8)",   
  "rgba(168, 85, 247, 0.8)"    
];

let particles = [];

for (let i = 0; i < 90; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p, idx) => {
    
    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

  
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
    ctx.fill();

  
    for (let j = idx + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);

      if (dist < 130) {
        ctx.strokeStyle = p.color.replace("0.8", (1 - dist / 130).toFixed(2));
        ctx.lineWidth = 0.4;  
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
}

draw();
>>>>>>> e4fbe59e565fb553edaedcc70c314ef63154ba15
