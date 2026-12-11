(() => {
  "use strict";

  const WELCOME_MESSAGE = "Hi! Welcome to FridgeChef. How can I help you today?";

  const QUICK_PROMPTS = [
    "What can I cook today?",
    "Reduce food waste",
    "Quick budget meals",
    "Spinach & paneer ideas"
  ];

  // Domain validation and knowledge retrieval are enforced exclusively on the server.
  async function askAssistant(question) {
    const ingredients = window.FridgeChefData?.getIngredients() || [];
    const res = await fetch("/api/public/fridgechef-chat", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question,
        ingredients: ingredients.map(item => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
          expiryDate: item.expiryDate || null
        })),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.reply) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data.reply;
  }

  const BOT_AVATAR_SVG = `
    <svg viewBox="0 0 64 64" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M18 22a8 8 0 0 1 6-12 9 9 0 0 1 16 0 8 8 0 0 1 6 12z" fill="#fff" stroke="#3d2b1f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><rect x="16" y="22" width="32" height="8" rx="2" fill="#f1f5f9" stroke="#3d2b1f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><rect x="14" y="30" width="36" height="26" rx="10" fill="#4ade80" stroke="#3d2b1f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="25" cy="42" r="3.5" fill="#3d2b1f"/><circle cx="39" cy="42" r="3.5" fill="#3d2b1f"/><circle cx="26" cy="41" r="1.2" fill="#fff"/><circle cx="40" cy="41" r="1.2" fill="#fff"/><path d="M27 49c3 3 7 3 10 0" fill="none" stroke="#3d2b1f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="19" cy="47" r="2.4" fill="#fca5a5"/><circle cx="45" cy="47" r="2.4" fill="#fca5a5"/></svg>
  `;

  function getFormattedTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function initChatbot() {
    const launcher = document.getElementById("fc-chat-launcher");
    const launcherDot = document.getElementById("fc-launcher-dot");
    const chatWindow = document.getElementById("fc-chat-window");
    const closeBtn = document.getElementById("fc-chat-close");
    const resetBtn = document.getElementById("fc-chat-reset");
    const messagesEl = document.getElementById("fc-chat-messages");
    const form = document.getElementById("fc-chat-form");
    const input = document.getElementById("fc-chat-input");
    const sendBtn = document.getElementById("fc-chat-send");

    if (!launcher || !chatWindow || !messagesEl || !form || !input || !sendBtn) {
      return;
    }

    let isOpen = false;
    let isTyping = false;
    let typingTimer = null;
    let quickChipsEl = null;
    let history = [];
    let conversationId = 0;

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function updateSendButtonState() {
      sendBtn.disabled = isTyping || input.value.trim().length === 0;
    }

    function createMessageRow(sender, text) {
      const row = document.createElement("div");
      row.className = `fc-msg-row ${sender === "user" ? "is-user" : "is-bot"}`;

      if (sender === "bot") {
        const avatar = document.createElement("div");
        avatar.className = "fc-msg-avatar";
        avatar.innerHTML = BOT_AVATAR_SVG;
        row.appendChild(avatar);
      }

      const content = document.createElement("div");
      content.className = "fc-msg-content";

      const bubble = document.createElement("div");
      bubble.className = "fc-msg-bubble";

      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      bubble.appendChild(paragraph);

      const time = document.createElement("span");
      time.className = "fc-msg-time";
      time.textContent = getFormattedTime();

      content.appendChild(bubble);
      content.appendChild(time);
      row.appendChild(content);

      return row;
    }

    function createTypingRow() {
      const row = document.createElement("div");
      row.className = "fc-msg-row is-bot";
      row.id = "fc-typing-indicator";

      const avatar = document.createElement("div");
      avatar.className = "fc-msg-avatar";
      avatar.innerHTML = BOT_AVATAR_SVG;

      const content = document.createElement("div");
      content.className = "fc-msg-content";

      const bubble = document.createElement("div");
      bubble.className = "fc-typing-bubble";
      bubble.setAttribute("aria-label", "FridgeChef AI Assistant is typing");

      for (let i = 0; i < 3; i += 1) {
        const dot = document.createElement("span");
        dot.className = "fc-typing-dot";
        bubble.appendChild(dot);
      }

      content.appendChild(bubble);
      row.appendChild(avatar);
      row.appendChild(content);

      return row;
    }

    function removeTypingIndicator() {
      const existing = document.getElementById("fc-typing-indicator");
      if (existing) {
        existing.remove();
      }
    }

    function renderInitialConversation() {
      clearTimeout(typingTimer);
      conversationId += 1;
      history = [];
      isTyping = false;
      messagesEl.innerHTML = "";

      const divider = document.createElement("div");
      divider.className = "fc-date-divider";
      divider.textContent = "Today";
      messagesEl.appendChild(divider);

      messagesEl.appendChild(createMessageRow("bot", WELCOME_MESSAGE));

      quickChipsEl = document.createElement("div");
      quickChipsEl.className = "fc-quick-chips";
      QUICK_PROMPTS.forEach((promptText) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "fc-quick-chip";
        chip.textContent = promptText;
        chip.addEventListener("click", () => {
          sendMessage(promptText);
        });
        quickChipsEl.appendChild(chip);
      });
      messagesEl.appendChild(quickChipsEl);

      updateSendButtonState();
      scrollToBottom();
    }

    function setOpenState(open) {
      isOpen = open;
      chatWindow.hidden = !open;
      launcher.classList.toggle("is-open", open);
      launcher.setAttribute("aria-expanded", String(open));
      launcher.setAttribute(
        "aria-label",
        open ? "Close FridgeChef AI Assistant" : "Open FridgeChef AI Assistant"
      );

      if (open) {
        if (launcherDot) {
          launcherDot.hidden = true;
        }
        scrollToBottom();
        setTimeout(() => {
          input.focus();
        }, 60);
      }
    }

    function sendMessage(rawText) {
      const text = rawText.trim();
      if (!text || isTyping) {
        return;
      }

      if (quickChipsEl) {
        quickChipsEl.hidden = true;
      }

      messagesEl.appendChild(createMessageRow("user", text));
      input.value = "";
      isTyping = true;
      updateSendButtonState();
      scrollToBottom();

      typingTimer = setTimeout(() => {
        removeTypingIndicator();
        messagesEl.appendChild(createTypingRow());
        scrollToBottom();
      }, 160);

      const thisConversation = conversationId;
      askAssistant(text)
        .then((reply) => {
          if (thisConversation !== conversationId) return;
          history.push({ role: "user", text }, { role: "assistant", text: reply });
          removeTypingIndicator();
          messagesEl.appendChild(createMessageRow("bot", reply));
        })
        .catch((err) => {
          if (thisConversation !== conversationId) return;
          console.error("FridgeChef AI Assistant error:", err);
          removeTypingIndicator();
          messagesEl.appendChild(
            createMessageRow("bot", "Sorry, I couldn't reach the FridgeChef AI right now. Please try again in a moment.")
          );
        })
        .finally(() => {
          if (thisConversation !== conversationId) return;
          clearTimeout(typingTimer);
          removeTypingIndicator();
          isTyping = false;
          updateSendButtonState();
          scrollToBottom();
        });
    }

    launcher.addEventListener("click", () => {
      setOpenState(!isOpen);
    });

    closeBtn?.addEventListener("click", () => {
      setOpenState(false);
    });

    resetBtn?.addEventListener("click", () => {
      renderInitialConversation();
      input.focus();
    });

    input.addEventListener("input", updateSendButtonState);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage(input.value);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) {
        setOpenState(false);
        launcher.focus();
      }
    });

    renderInitialConversation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbot);
  } else {
    initChatbot();
  }
})();
