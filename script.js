const projects = [
  {
    title: "Creator Portfolio Website",
    category: "website",
    tags: ["Website", "Portfolio"],
    description: "A polished personal portfolio with project highlights, service proof, contact flow, and a strong first-screen identity.",
    link: "",
    accent: "linear-gradient(135deg, #10151f, #16a89b 58%, #f5b84b)"
  },
  {
    title: "Animated Landing Page",
    category: "animation",
    tags: ["Animation", "Landing"],
    description: "A modern landing page with reveal motion, active sections, service content, and conversion-focused call-to-action areas.",
    link: "",
    accent: "linear-gradient(135deg, #151c28, #f06d58 55%, #ffffff)"
  },
  {
    title: "AI Chatbot Requirement Flow",
    category: "ui",
    tags: ["AI", "Chatbot"],
    description: "A chatbot-style requirement flow that collects client needs, budget, timeline, and sends a ready project summary.",
    link: "",
    accent: "linear-gradient(135deg, #10151f, #647084 45%, #16a89b)"
  },
  {
    title: "Automation Business Website",
    category: "website",
    tags: ["Website", "Automation"],
    description: "A professional business website with SEO-ready sections, enquiry flow, automation planning, and direct WhatsApp action.",
    link: "",
    accent: "linear-gradient(135deg, #f7f8f5, #16a89b 48%, #10151f)"
  },
  {
    title: "Animated Product Website",
    category: "animation",
    tags: ["Animation", "Product"],
    description: "A product website with polished scroll sections, hover states, visual storytelling, and a premium presentation rhythm.",
    link: "",
    accent: "linear-gradient(135deg, #10151f, #f5b84b 52%, #f06d58)"
  },
  {
    title: "Mobile App and AI Agent UI",
    category: "ui",
    tags: ["UI", "AI Agent"],
    description: "A focused app UI concept with clear actions, AI assistant screens, compact cards, and mobile-friendly interaction patterns.",
    link: "",
    accent: "linear-gradient(135deg, #151c28, #ffffff 46%, #16a89b)"
  }
];

const WHATSAPP_NUMBER = "918320304948";
const EXTRA_PAGE_PRICE = 499;

function projectCard(project) {
  const tags = project.tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
  const link = project.link
    ? `<a class="project-link" href="${project.link}" target="_blank" rel="noreferrer">Open Project</a>`
    : `<span class="project-link muted-link">Live link coming soon</span>`;

  return `
    <article class="project-card" data-category="${project.category}">
      <div class="project-thumb" style="--thumb-bg: ${project.accent}">
        <div class="project-screen" aria-hidden="true"></div>
      </div>
      <div class="project-body">
        <div class="project-meta">${tags}</div>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        ${link}
      </div>
    </article>
  `;
}

function formatRupees(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function setupWhatsAppLinks() {
  const links = document.querySelectorAll(".js-whatsapp-link");
  const message = encodeURIComponent("Hi Pruthvi, I want to discuss a project with Aspire.");

  links.forEach((link) => {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  });
}

function setupPriceCalculator() {
  const form = document.querySelector("#priceCalculator");
  const totalOutput = document.querySelector("#estimateTotal");

  if (!form || !totalOutput) return;

  const updateTotal = () => {
    const projectType = form.querySelector("#projectType");
    const extraPages = form.querySelector("#extraPages");
    const addOns = form.querySelectorAll('input[name="addon"]:checked');
    const base = Number(projectType.value);
    const pages = Number(extraPages.value || 0) * EXTRA_PAGE_PRICE;
    const extras = [...addOns].reduce((sum, item) => sum + Number(item.value), 0);
    const total = base + pages + extras;

    totalOutput.textContent = `Estimated start: ${formatRupees(total)}`;
  };

  form.addEventListener("input", updateTotal);
  updateTotal();
}

function setupRequirementChat() {
  const form = document.querySelector("#requirementForm");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const lines = [
      "Hi Pruthvi, I want to start a project with Aspire.",
      "",
      `Name: ${data.get("clientName")}`,
      `Project type: ${data.get("need")}`,
      `Budget comfort: ${data.get("budget")}`,
      `Timeline: ${data.get("timeline")}`,
      "",
      "Requirements:",
      data.get("requirements"),
      "",
      "Next step: Please arrange an online meeting, discuss the requirement, share a prototype direction, and then build the final product after approval."
    ];
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(url, "_blank", "noopener,noreferrer");
  });
}

function setupSiteChatbot() {
  const widget = document.querySelector("#siteChatbot");
  const toggle = document.querySelector("#chatToggle");
  const close = document.querySelector("#chatClose");
  const windowEl = document.querySelector("#chatWindow");
  const messages = document.querySelector("#chatMessages");
  const form = document.querySelector("#chatBotForm");
  const input = document.querySelector("#chatBotInput");
  const quickButtons = document.querySelectorAll("[data-chat-prompt]");
  const whatsappButton = document.querySelector("#chatWhatsApp");
  const transcript = [];

  if (!widget || !toggle || !windowEl || !messages || !form || !input || !whatsappButton) return;

  const addMessage = (role, text) => {
    transcript.push({ role, text });
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${role}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };

  const replyFor = (text) => {
    const value = text.toLowerCase();

    if (value.includes("negotiat") || value.includes("budget") || value.includes("price") || value.includes("cost")) {
      return "Yes, we can discuss the budget. Aspire has comfortable starting prices, and after understanding the requirement I can suggest the best affordable plan for website, app, bot, automation, or UI work.";
    }

    if (value.includes("meeting") || value.includes("call") || value.includes("prototype") || value.includes("requirement")) {
      return "Process is simple: send requirements here or on WhatsApp, then I arrange an online meeting, understand the project clearly, share a prototype or direction, and then build the final product after approval.";
    }

    if (value.includes("bot") || value.includes("chatbot") || value.includes("agent") || value.includes("ai")) {
      return "Aspire can help with chatbots, WhatsApp bots, AI assistants, lead capture bots, FAQ bots, requirement bots, and AI agent-style workflows for business use.";
    }

    if (value.includes("automation") || value.includes("workflow") || value.includes("form")) {
      return "I can build automations like form-to-WhatsApp, client intake flow, meeting request flow, project update flow, lead generation forms, and repeat task automation.";
    }

    if (value.includes("app") || value.includes("website") || value.includes("web")) {
      return "I can build websites, portfolios, landing pages, business pages, web apps, app UI, dashboards, admin panels, booking systems, and SEO-ready pages.";
    }

    if (value.includes("start") || value.includes("contact") || value.includes("whatsapp")) {
      return "Great. Share your project idea, budget, timeline, and any example links. Then continue on WhatsApp so I can arrange a meeting and discuss the best plan.";
    }

    return "I can help with websites, apps, chatbots, AI agents, automations, UI, SEO, prototypes, and project launch. Tell me your idea, budget, timeline, and what you want to build.";
  };

  const openChat = () => {
    windowEl.hidden = false;
    toggle.setAttribute("aria-expanded", "true");

    if (!transcript.length) {
      addMessage("bot", "Hi, I am Aspire Assistant. Ask about services, pricing, negotiation, meeting, prototype, bots, AI agents, automations, websites, or apps.");
    }

    input.focus();
  };

  const closeChat = () => {
    windowEl.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  };

  const handlePrompt = (text) => {
    const clean = text.trim();
    if (!clean) return;
    addMessage("user", clean);
    addMessage("bot", replyFor(clean));
  };

  toggle.addEventListener("click", () => {
    if (windowEl.hidden) openChat();
    else closeChat();
  });

  close?.addEventListener("click", closeChat);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handlePrompt(input.value);
    input.value = "";
  });

  quickButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openChat();
      handlePrompt(button.dataset.chatPrompt || "");
    });
  });

  whatsappButton.addEventListener("click", () => {
    const chatText = transcript
      .map((item) => `${item.role === "bot" ? "Aspire" : "Client"}: ${item.text}`)
      .join("\n");
    const message = [
      "Hi Pruthvi, I want to discuss a project with Aspire.",
      "",
      "Chat summary:",
      chatText || "Client wants to discuss services, negotiation, meeting, and project requirements.",
      "",
      "Please arrange an online meeting and guide me with prototype and final build options."
    ].join("\n");

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });

  window.setTimeout(() => {
    if (windowEl.hidden) {
      toggle.classList.add("chat-nudge");
    }
  }, 2500);
}

function renderProjects() {
  const featured = document.querySelector("#featuredProjects");
  const all = document.querySelector("#allProjects");

  if (featured) {
    featured.innerHTML = projects.slice(0, 3).map(projectCard).join("");
  }

  if (all) {
    all.innerHTML = projects.map(projectCard).join("");
  }
}

function setupFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectWrap = document.querySelector("#allProjects");

  if (!filterButtons.length || !projectWrap) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;
      const cards = projectWrap.querySelectorAll(".project-card");

      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.style.display = show ? "" : "none";
      });
    });
  });
}

function setupRevealMotion() {
  const items = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

function setupScrollEffects() {
  const progressBar = document.querySelector("#scrollProgress");
  const floatCards = document.querySelectorAll(".float-card");

  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

    if (progressBar) {
      progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    }

    floatCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const local = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const movement = (local - 0.5) * (index + 1) * 26;
      card.style.setProperty("--float-y", `${movement.toFixed(2)}px`);
    });
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

renderProjects();
setupWhatsAppLinks();
setupPriceCalculator();
setupRequirementChat();
setupSiteChatbot();
setupFilters();
setupRevealMotion();
setupScrollEffects();
