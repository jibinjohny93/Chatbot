document.addEventListener("DOMContentLoaded", () => {

    // 1. Initialize State & Data
    let state = "ask_language"; // NEW initial state
    let lead = {
        name: "",
        email: "",
        phone: "",
        requirement: ""
    };
    let language = "en"; // Stores selected language: 'en' or 'de'

    // Text translations
    const messages = {
        en: {
            welcome: "Hello! Welcome to CloudOrange. 👋<br>I can connect you with our IT experts. Please select your preferred language:",
            ask_name: "May I know your name?",
            greet_name: (name) => `Nice to meet you, ${name}! To get back to you, what is your <b>email address</b>?`,
            ask_phone: "Got it. And a <b>phone number</b> where we can reach you quickly?",
            ask_requirement: "Thanks! Finally, what kind of <b>IT Service</b> are you looking for? (e.g., Website, Cloud, DevOps, App Development)",
            analyze_request: "Thank you! Analyzing your request...",
            response_web: "We specialize in high-performance Web Development. Our team will prepare a proposal for your website project and email you shortly.",
            response_cloud: "Excellent. Our Cloud Architects handle AWS/Azure migrations and management daily. We will be in touch to discuss your infrastructure.",
            response_devops: "We can definitely help streamline your development lifecycle with our DevOps solutions. An engineer will contact you soon.",
            response_app: "We build robust mobile and web applications. We'll review your requirement and schedule a call.",
            response_default: "Received. Our IT consultants will review your specific requirement and contact you via email/phone within 24 hours.",
            done: "Is there anything else I can assist you with today?",
            placeholder: "Type your message...",
            send: "Send"
        },
        de: {
            welcome: "Hallo! Willkommen bei CloudOrange. 👋<br>Ich verbinde Sie gerne mit unseren IT-Experten. Bitte wählen Sie Ihre bevorzugte Sprache:",
            ask_name: "Darf ich Ihren Namen erfahren?",
            greet_name: (name) => `Schön Sie kennenzulernen, ${name}! Um Sie kontaktieren zu können, wie lautet Ihre <b>E-Mail-Adresse</b>?`,
            ask_phone: "Verstanden. Und eine <b>Telefonnummer</b>, unter der wir Sie schnell erreichen können?",
            ask_requirement: "Danke! Abschließend, welche Art von <b>IT-Dienstleistung</b> suchen Sie? (z.B. Website, Cloud, DevOps, App-Entwicklung)",
            analyze_request: "Vielen Dank! Ihre Anfrage wird analysiert...",
            response_web: "Wir sind Spezialisten für hochperformante Webentwicklung. Unser Team wird in Kürze ein Angebot für Ihr Website-Projekt erstellen und Ihnen per E-Mail zukommen lassen.",
            response_cloud: "Ausgezeichnet. Unsere Cloud-Architekten übernehmen täglich AWS/Azure-Migrationen und -Management. Wir werden uns bezüglich Ihrer Infrastruktur mit Ihnen in Verbindung setzen.",
            response_devops: "Mit unseren DevOps-Lösungen können wir Ihren Entwicklungszyklus definitiv optimieren. Ein Ingenieur wird Sie in Kürze kontaktieren.",
            response_app: "Wir entwickeln robuste mobile und Web-Anwendungen. Wir werden Ihre Anforderungen prüfen und einen Termin für ein Gespräch vereinbaren.",
            response_default: "Erhalten. Unsere IT-Berater werden Ihre spezifischen Anforderungen prüfen und Sie innerhalb von 24 Stunden per E-Mail/Telefon kontaktieren.",
            done: "Gibt es noch etwas, wobei ich Ihnen heute behilflich sein kann?",
            placeholder: "Geben Sie Ihre Nachricht ein...",
            send: "Senden"
        }
    };

    // Helper to get translated text
    function getMessage(key, param) {
        let text = messages[language][key];
        return typeof text === 'function' ? text(param) : text;
    }

    // 2. Create the Chat Widget Container automatically (No Change)
    const chatContainer = document.createElement("div");
    chatContainer.id = "chatbot-widget-container";
    document.body.appendChild(chatContainer);

    // 3. Inject CSS & HTML (No Change)
    chatContainer.innerHTML = `
        <style>
            /* Floating Button with Pulse Animation */
            #chat-btn {
                position: fixed;
                bottom: 25px;
                right: 25px;
                background: linear-gradient(135deg, #f26522, #ff9000); /* CloudOrange Gradient */
                color: #fff;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                box-shadow: 0 4px 15px rgba(242, 101, 34, 0.4);
                z-index: 999999;
                transition: transform 0.3s ease;
                animation: pulse 2s infinite;
            }
            #chat-btn:hover {
                transform: scale(1.1);
            }
            
            /* Pulse Animation Keyframes */
            @keyframes pulse {
                0% { box-shadow: 0 0 0 0 rgba(242, 101, 34, 0.7); }
                70% { box-shadow: 0 0 0 10px rgba(242, 101, 34, 0); }
                100% { box-shadow: 0 0 0 0 rgba(242, 101, 34, 0); }
            }

            /* Chat Window */
            #chat-window {
                position: fixed;
                bottom: 100px;
                right: 25px;
                width: 340px;
                height: 480px;
                background: #ffffff;
                border-radius: 15px;
                display: none; /* Hidden by default */
                flex-direction: column;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                z-index: 999999;
                font-family: 'Segoe UI', sans-serif;
                overflow: hidden;
                border: 1px solid #eee;
            }

            /* Header */
            #chat-header {
                background: linear-gradient(135deg, #f26522, #ff9000);
                padding: 15px;
                color: #fff;
                font-size: 16px;
                font-weight: 600;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            #chat-header span { letter-spacing: 0.5px; }
            #close-chat { cursor: pointer; font-size: 20px; }

            /* Messages Area */
            #chat-messages {
                flex: 1;
                padding: 15px;
                overflow-y: auto;
                background: #f9f9f9;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }

            /* Bubbles */
            .message {
                max-width: 80%;
                padding: 10px 14px;
                border-radius: 12px;
                font-size: 14px;
                line-height: 1.4;
                position: relative;
                animation: fadeIn 0.3s ease;
            }
            .bot {
                background: #fff;
                color: #333;
                align-self: flex-start;
                border: 1px solid #e0e0e0;
                border-bottom-left-radius: 2px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.05);
            }
            .user {
                background: #f26522; /* CloudOrange Brand Color */
                color: #fff;
                align-self: flex-end;
                border-bottom-right-radius: 2px;
                box-shadow: 0 2px 5px rgba(242, 101, 34, 0.2);
            }
            
            /* Language Button Styling */
            .language-buttons {
                display: flex;
                gap: 10px;
                margin-top: 10px;
            }
            .language-button {
                padding: 8px 15px;
                border: 1px solid #f26522;
                background: #fff;
                color: #f26522;
                border-radius: 20px;
                cursor: pointer;
                transition: background 0.2s, color 0.2s;
                font-weight: bold;
                font-size: 14px;
            }
            .language-button:hover {
                background: #f26522;
                color: #fff;
            }

            /* Input Area */
            #chat-input-area {
                display: flex;
                padding: 10px;
                background: #fff;
                border-top: 1px solid #eee;
            }
            #chat-input {
                flex: 1;
                padding: 12px;
                border: 1px solid #ddd;
                border-radius: 20px;
                outline: none;
                font-size: 14px;
                transition: border 0.3s;
            }
            #chat-input:focus { border-color: #f26522; }
            #chat-send {
                background: #f26522;
                color: #fff;
                border: none;
                margin-left: 10px;
                padding: 0 18px;
                border-radius: 20px;
                cursor: pointer;
                font-weight: bold;
                transition: background 0.2s;
            }
            #chat-send:hover { background: #d94e10; }

            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        </style>

        <div id="chat-btn">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        </div>

        <div id="chat-window">
            <div id="chat-header">
                <span>☁️ CloudOrange Assistant</span>
                <span id="close-chat">×</span>
            </div>
            <div id="chat-messages"></div>
            <div id="chat-input-area">
                <input id="chat-input" placeholder="Type your message..." />
                <button id="chat-send">Send</button>
            </div>
        </div>
    `;

    // 4. Element References (No Change)
    const chatBtn = document.getElementById("chat-btn");
    const chatWindow = document.getElementById("chat-window");
    const closeChat = document.getElementById("close-chat");
    const messagesEl = document.getElementById("chat-messages"); // Renamed to avoid conflict
    const input = document.getElementById("chat-input");
    const sendBtn = document.getElementById("chat-send");

    // 5. Toggle Logic
    function toggleChat() {
        if (chatWindow.style.display === "flex") {
            chatWindow.style.display = "none";
        } else {
            chatWindow.style.display = "flex";
            // Only greet if empty and not asking for language
            if (messagesEl.innerHTML === "") {
                askForLanguage();
            } else {
                // Update input placeholder and button text if chat was open but is now re-opened
                updateInputElements();
            }
            input.focus();
        }
    }

    chatBtn.addEventListener("click", toggleChat);
    closeChat.addEventListener("click", toggleChat);

    // 6. Message Functions
    function bot(text, includeButtons = false) {
        const msgDiv = document.createElement("div");
        msgDiv.className = "message bot";
        msgDiv.innerHTML = text;
        
        if (includeButtons) {
            const btnDiv = document.createElement("div");
            btnDiv.className = "language-buttons";
            btnDiv.innerHTML = `
                <button class="language-button" data-lang="en">English</button>
                <button class="language-button" data-lang="de">Deutsch</button>
            `;
            msgDiv.appendChild(btnDiv);
            
            // Add click listeners to buttons
            btnDiv.querySelectorAll('.language-button').forEach(button => {
                button.addEventListener('click', (e) => {
                    const selectedLang = e.target.getAttribute('data-lang');
                    setLanguage(selectedLang);
                    // Prevent multiple selections
                    btnDiv.innerHTML = ""; 
                    // Proceed to next state (ask_name)
                    state = "ask_name";
                    bot(getMessage('ask_name'));
                });
            });
        }
        
        messagesEl.appendChild(msgDiv);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function user(text) {
        const msgDiv = document.createElement("div");
        msgDiv.className = "message user";
        msgDiv.textContent = text;
        messagesEl.appendChild(msgDiv);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    // NEW: Function to initiate language selection
    function askForLanguage() {
        bot(messages.de.welcome + "<hr>" + messages.en.welcome.replace("Hello!", "Oder:") + "<br><br>", true);
        state = "ask_language";
    }
    
    // NEW: Function to set language and update UI
    function setLanguage(langCode) {
        language = langCode;
        // Post the user's language selection as a user message for clarity
        user(langCode === 'en' ? 'English' : 'Deutsch'); 
        updateInputElements();
    }
    
    // NEW: Function to update input placeholder and send button
    function updateInputElements() {
        input.setAttribute('placeholder', getMessage('placeholder'));
        sendBtn.textContent = getMessage('send');
    }

    // 7. Email Sending Logic (CloudOrange) (No Change)
    function sendLeadToEmail() {
        fetch("https://formsubmit.co/ajax/info@cloudorange.de", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                _subject: "New CloudOrange Lead (" + (language === 'en' ? 'English' : 'Deutsch') + ")",
                ...lead
            })
        })
        .then(response => console.log("Lead sent successfully"))
        .catch(error => console.error("Error sending lead:", error));
    }

    // 8. Conversation Logic (The Brain) - Updated to use getMessage()
    function handleUser(text) {
        
        // Block text input during language selection phase
        if (state === "ask_language") {
            // This state is handled by the buttons, ignore text input
            bot(getMessage('welcome', true)); // Re-show prompt
            return; 
        }
        
        user(text); // Post user message

        if (state === "ask_name") {
            lead.name = text;
            setTimeout(() => {
                bot(getMessage('greet_name', lead.name));
            }, 600);
            state = "ask_email";
            return;
        }

        if (state === "ask_email") {
            lead.email = text;
            setTimeout(() => {
                bot(getMessage('ask_phone'));
            }, 600);
            state = "ask_phone";
            return;
        }

        if (state === "ask_phone") {
            lead.phone = text;
            setTimeout(() => {
                bot(getMessage('ask_requirement'));
            }, 600);
            state = "ask_requirement";
            return;
        }

        if (state === "ask_requirement") {
            lead.requirement = text;
            
            // Immediate feedback
            bot(getMessage('analyze_request'));
            
            // Send data to email in background
            sendLeadToEmail();

            const req = text.toLowerCase();
            
            // Intelligent Responses based on Keywords
            setTimeout(() => {
                if (req.includes("web") || req.includes("design") || req.includes("wordpress") || req.includes("seite")) {
                    bot(getMessage('response_web'));
                }
                else if (req.includes("cloud") || req.includes("aws") || req.includes("hosting") || req.includes("azure")) {
                    bot(getMessage('response_cloud'));
                }
                else if (req.includes("devops") || req.includes("ci/cd") || req.includes("pipeline")) {
                    bot(getMessage('response_devops'));
                }
                else if (req.includes("app") || req.includes("mobile") || req.includes("anwendung")) {
                    bot(getMessage('response_app'));
                }
                else {
                    bot(getMessage('response_default'));
                }
                state = "done";
            }, 1000);
            
            return;
        }

        if (state === "done") {
            setTimeout(() => {
                bot(getMessage('done'));
            }, 600);
        }
    }

    // 9. Input Handling (No Change)
    sendBtn.onclick = () => {
        const text = input.value.trim();
        if (!text) return;
        handleUser(text);
        input.value = "";
    };

    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            sendBtn.click();
        }
    });

});