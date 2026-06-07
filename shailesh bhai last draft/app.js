// ─── PHOTO URL ───────────────────────────────────────────────────────────────
const MLA_PHOTO = "https://prsindia.org/files/mlatrack/gujarat/14/mla_images/Shailesh%20Manharbhai%20Parmar.jpg";

// ─── SOCIAL LINKS ────────────────────────────────────────────────────────────
const SOCIAL = {
  facebook:  "https://www.facebook.com/ShriShaileshParmar/",
  twitter:   "https://x.com/shaileshpmla",
  instagram: "https://www.instagram.com/shaileshparmar_mla/",
  whatsapp:  "https://wa.me/919825029992"
};

// ─── GUJARATI DETECTION ──────────────────────────────────────────────────────
function isGujarati(text) {
  return /[\u0A80-\u0AFF]/.test(text);
}

// ─── APPOINTMENT FLOW STATE ──────────────────────────────────────────────────
let apptFlow = null;
// apptFlow = { step: 'name'|'phone'|'purpose'|'datetime'|'confirm', data: {} }

// ─── REPORT A PROBLEM FLOW STATE ─────────────────────────────────────────────
let reportFlow = null;
// reportFlow = { step: 'problem'|'area'|'landmark'|'phone'|'confirm', data: {} }

function startReportFlow() {
  reportFlow = { step: 'problem', data: {} };
  addBotMsg(`🚨 <strong>Report a Problem</strong><br><br>
I'll collect your complaint details and send them directly to Shaileshbhai's office via WhatsApp. 📲<br><br>
Please describe your <strong>problem briefly</strong>:<br>
<small style="color:#666">(e.g. — Water supply problem, Road broken, Street light not working, Drainage overflow)</small>`);
}

function handleReportStep(text) {
  if (reportFlow.step === 'problem') {
    reportFlow.data.problem = text;
    reportFlow.step = 'area';
    addBotMsg(`Got it ✅ — <strong>"${text}"</strong><br><br>Which <strong>area / locality</strong> is this in?<br><small style="color:#666">(e.g. — Danilimda, Vatva, Gomtipur, Saijpur, etc.)</small>`);
    return;
  }
  if (reportFlow.step === 'area') {
    reportFlow.data.area = text;
    reportFlow.step = 'landmark';
    addBotMsg(`📍 Area noted: <strong>${text}</strong><br><br>Any <strong>landmark nearby</strong> to help locate the issue?<br><small style="color:#666">(e.g. — Near Masjid, Behind school, Opposite Hanuman temple)</small>`);
    return;
  }
  if (reportFlow.step === 'landmark') {
    reportFlow.data.landmark = text;
    reportFlow.step = 'phone';
    addBotMsg(`Perfect! Almost done 🙏<br><br>Your <strong>mobile number</strong> so Shaileshbhai's team can follow up with you:`);
    return;
  }
  if (reportFlow.step === 'phone') {
    if (!/[\d]{7,}/.test(text.replace(/\s/g,''))) {
      addBotMsg(`⚠️ Please enter a valid mobile number so the office can contact you:`);
      return;
    }
    reportFlow.data.phone = text;
    reportFlow.step = 'confirm';
    const d = reportFlow.data;
    const summary = `
<div class="appt-summary">
  <div class="appt-title">🚨 Complaint Summary</div>
  <div class="appt-row"><span class="appt-lbl">⚠️ Problem</span><span class="appt-val">${d.problem}</span></div>
  <div class="appt-row"><span class="appt-lbl">📍 Area</span><span class="appt-val">${d.area}</span></div>
  <div class="appt-row"><span class="appt-lbl">🏠 Landmark</span><span class="appt-val">${d.landmark}</span></div>
  <div class="appt-row"><span class="appt-lbl">📱 Your Phone</span><span class="appt-val">${d.phone}</span></div>
</div>`;
    addBotMsg(
      `Please confirm your complaint:<br>${summary}<br>Shall I send this to Shaileshbhai's office via WhatsApp?`,
      [], null, null, false, false, true // showReportConfirm
    );
    return;
  }
}

function sendReportWhatsApp() {
  const d = reportFlow.data;
  const msg =
`🚨 *Problem Report — Danilimda*
━━━━━━━━━━━━━━━━━━━━
⚠️ *Problem:* ${d.problem}
📍 *Area:* ${d.area}
🏠 *Landmark:* ${d.landmark}
📱 *Citizen Phone:* ${d.phone}
━━━━━━━━━━━━━━━━━━━━
Reported via Official AI Assistant
Jai Hind 🇮🇳`;

  const url = `https://wa.me/919825029992?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  reportFlow = null;
  addBotMsg(`✅ <strong>Complaint sent!</strong><br><br>WhatsApp has opened with your complaint pre-filled. Please tap <em>Send</em> to submit.<br><br>Shaileshbhai's team will look into this and follow up on your number. <strong>Jai Hind! 🙏</strong>`,
    ["Report Another Problem", "Book Appointment", "AMC Complaint", "About MLA"]
  );
}

function cancelReportFlow() {
  reportFlow = null;
  addBotMsg(`No problem! Complaint cancelled. How else can I help you?`,
    ["Report a Problem", "Book Appointment", "AMC Complaint", "Contact Office"]
  );
}

function startAppointmentFlow(lang) {
  apptFlow = { step: 'name', data: {}, lang: lang || 'en' };
  if (apptFlow.lang === 'gu') {
    addBotMsg(`📋 <strong>Appointment Booking શરૂ</strong><br><br>ચાલો, હું આpnी details note करु. 😊<br><br>સૌ પ્રથમ — <strong>આpnu પૂરું name</strong> शुं छे?`);
  } else {
    addBotMsg(`📋 <strong>Let's book your appointment!</strong><br><br>I'll collect a few details and send them directly to Shaileshbhai's office. 😊<br><br>First, please tell me your <strong>full name</strong>:`);
  }
}

function handleAppointmentStep(text) {
  const gu = apptFlow.lang === 'gu';

  if (apptFlow.step === 'name') {
    apptFlow.data.name = text;
    apptFlow.step = 'phone';
    addBotMsg(gu
      ? `સરસ, <strong>${text}</strong>! 🙏<br><br>હवे आpno <strong>WhatsApp / Mobile number</strong> आपो:`
      : `Great, <strong>${text}</strong>! 🙏<br><br>Now please share your <strong>WhatsApp / mobile number</strong>:`
    );
    return;
  }

  if (apptFlow.step === 'phone') {
    if (!/[\d]{7,}/.test(text.replace(/\s/g,''))) {
      addBotMsg(gu
        ? `⚠️ Please enter a valid mobile number.`
        : `⚠️ That doesn't look like a valid number. Please enter your mobile number:`
      );
      return;
    }
    apptFlow.data.phone = text;
    apptFlow.step = 'purpose';
    addBotMsg(gu
      ? `Perfect! 👍<br><br>Shaileshbhaiने <strong>มะu purpose</strong> / मुद्दो शुं छे?<br><small style="color:#666">(ઉ.ग. — Government scheme, Personal issue, AMC issue, Land dispute, Other)</small>`
      : `Perfect! 👍<br><br>What is the <strong>purpose / reason</strong> for meeting Shaileshbhai?<br><small style="color:#666">(e.g. — Government scheme, Personal issue, AMC problem, Land dispute, Other)</small>`
    );
    return;
  }

  if (apptFlow.step === 'purpose') {
    apptFlow.data.purpose = text;
    apptFlow.step = 'datetime';
    addBotMsg(gu
      ? `Noted ✅<br><br>છेллे — <strong>preferred date & time</strong> जणावो.<br><small style="color:#666">(ઉ.ग. — 15 June, morning / 20 June after 3 PM)</small>`
      : `Noted ✅<br><br>Almost done! What is your <strong>preferred date & time</strong> to visit?<br><small style="color:#666">(e.g. — 15 June, morning / 20 June after 3 PM)</small>`
    );
    return;
  }

  if (apptFlow.step === 'datetime') {
    apptFlow.data.datetime = text;
    apptFlow.step = 'confirm';

    const d = apptFlow.data;
    const summary = `
<div class="appt-summary">
  <div class="appt-title">📋 Appointment Summary</div>
  <div class="appt-row"><span class="appt-lbl">👤 Name</span><span class="appt-val">${d.name}</span></div>
  <div class="appt-row"><span class="appt-lbl">📱 Phone</span><span class="appt-val">${d.phone}</span></div>
  <div class="appt-row"><span class="appt-lbl">📝 Purpose</span><span class="appt-val">${d.purpose}</span></div>
  <div class="appt-row"><span class="appt-lbl">📅 Date/Time</span><span class="appt-val">${d.datetime}</span></div>
</div>`;

    addBotMsg(
      (gu
        ? `આ details confirm छे?<br>${summary}<br>Send करो Shaileshbhaiना office ने?`
        : `Please confirm your details:<br>${summary}<br>Shall I send this to Shaileshbhai's office?`),
      [],
      null,
      null,
      false,
      true  // showConfirm
    );
    return;
  }
}

function sendAppointmentWhatsApp() {
  const d = apptFlow.data;
  const msg =
`🙏 *Appointment Request*
━━━━━━━━━━━━━━━━━━━━
👤 *Name:* ${d.name}
📱 *Phone:* ${d.phone}
📝 *Purpose:* ${d.purpose}
📅 *Preferred Date/Time:* ${d.datetime}
━━━━━━━━━━━━━━━━━━━━
Sent via Official AI Assistant
Jai Hind 🇮🇳`;

  const url = `${SOCIAL.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  apptFlow = null;
  addBotMsg(`✅ <strong>Appointment request sent!</strong><br><br>WhatsApp has opened with your details pre-filled. Please tap <em>Send</em> to complete the booking.<br><br>Shaileshbhai's team will confirm your appointment. <strong>Jai Hind! 🙏</strong>`,
    ["AMC Complaint", "About MLA", "Government Schemes", "Contact Office"]
  );
}

function cancelAppointmentFlow() {
  apptFlow = null;
  addBotMsg(`No problem! Your appointment booking has been cancelled. How else can I help you?`,
    ["Book Appointment", "AMC Complaint", "About MLA", "Contact Office"]
  );
}

// ─── KNOWLEDGE BASE ──────────────────────────────────────────────────────────
const KB = {

  greeting: {
    triggers: ["hello", "hi", "hey", "kem cho", "namaste", "namaskar", "jai hind", "good morning", "good evening", "start", "help"],
    response: `🙏 <strong>Jai Hind! Jai Congress!</strong><br><br>
Welcome to the official assistant of <strong>Shri Shailesh Parmar</strong>, MLA representing <strong>Danilimda constituency</strong> in Ahmedabad.<br><br>
Shri Parmar has been fighting for the rights of Dalit, Muslim, and working-class communities since 2007. How can I help you today?`,
    chips: ["Book Appointment", "AMC Complaint", "About MLA", "Government Schemes", "Constituency Work", "Contact Office"]
  },

  greeting_gu: {
    triggers: ["કેમ છો", "નમસ્તે", "હેલો", "હાય", "જય હિન્દ", "શરૂ"],
    response: `🙏 <strong>જય હિન્દ! જય કોંગ્રેસ!</strong><br><br>
<strong>શ્રી શૈલેષ પરમાર</strong>ના સત્તાવાર સહાયકમાં આapnu સ્વાગત છે — MLA, ડાlilimda, Ahmedabad.<br><br>
Shri Parmar 2007 थी Dalit, Muslim अने shramjivi samuday ना adhikar माटे लडी रह्या छे. हु आज आpni shi seva कर shakुं?`,
    chips: ["મુlaakat Book करो", "AMC Complaint", "MLA vin vishe", "Sarkari Yojana", "Contact Office"]
  },

  profile: {
    triggers: ["who is", "about", "profile", "history", "career", "biography", "background", "parmar", "kon chhe", "intro", "tell me"],
    response: `<strong>Shri Shailesh Manharbhai Parmar</strong> is one of Gujarat's most experienced and consistent Congress legislators.<br><br>
He has won from Danilimda <strong>three consecutive times</strong> — 2012, 2017, and 2022 — making him one of the few Congress leaders to hold a seat in BJP-dominated Gujarat. Even with AAP and AIMIM splitting votes in 2022, he defeated BJP by a <strong>margin of 13,525 votes</strong> — a clear sign of the trust his community places in him.<br><br>
His <strong>assembly attendance is 92.9%</strong> (above state average of 85%) and he has participated in <strong>125 debates</strong> in the Gujarat Vidhan Sabha.`,
    card: [
      ["Full Name", "Shailesh Manharbhai Parmar"],
      ["Born", "26 June 1969, Gujarat"],
      ["Party", "Indian National Congress (INC)"],
      ["Constituency", "Danilimda (SC Reserved), Ahmedabad"],
      ["First Elected", "2007 — Shaher Kotda constituency"],
      ["Danilimda MLA since", "2012 · 2017 · 2022 (3 consecutive terms)"],
      ["Assembly Attendance", "92.9% (State avg: 85%)"],
      ["Debates in Assembly", "125 debates participated"],
      ["Phone", "9825029992"],
    ],
    chips: ["Work done in Danilimda", "Book Appointment", "Government schemes"]
  },

  profile_gu: {
    triggers: ["કોण छे", "विशे", "प्रोफाइल", "इतिहास", "कारकिर्दी", "जीवन"],
    response: `<strong>Shri Shailesh Manharbhai Parmar</strong> Gujarat na sabhi experienced Congress MLA ma na ek che.<br><br>
Danilimda mathi <strong>salag tran var</strong> — 2012, 2017 ane 2022 — chuntaya che. 2022 ma AAP ane AIMIM na hovaa chhataa <strong>13,525 matni spartashta lead</strong> sathe BJP ne haravayu.<br><br>
<strong>92.9% Vidhan Sabha hajari</strong> ane <strong>125 charcha</strong> — Gujarat na sabhi active virodh pakshhna MLA.`,
    chips: ["Danilimda ma Kam", "Appointment Book karo", "Sarkari Yojana"]
  },

  election: {
    triggers: ["election", "vote", "win", "margin", "2022", "2017", "2012", "result", "won", "defeat", "victory", "record"],
    response: `<strong>Shailesh Parmar's election track record</strong> — consistent winner across 4 elections:<br><br>
🗳️ <strong>2007</strong> — Won from <strong>Shaher Kotda</strong> constituency (first MLA term)<br>
🗳️ <strong>2012</strong> — Won from <strong>Danilimda</strong> by ~32,000 votes<br>
🗳️ <strong>2017</strong> — Won from <strong>Danilimda</strong> by ~14,000 votes<br>
🗳️ <strong>2022</strong> — Won from <strong>Danilimda</strong> by <strong>13,525 votes</strong> despite AAP &amp; AIMIM also contesting<br><br>
📊 <strong>2022 vote breakdown:</strong><br>
&nbsp;&nbsp;• Shailesh Parmar (INC): <strong>68,906 votes</strong><br>
&nbsp;&nbsp;• Nareshbhai Vyas (BJP): 55,381 votes<br>
&nbsp;&nbsp;• Soma Kapadia (AAP): 22,934 votes<br><br>
Danilimda has <strong>2,65,000 registered voters</strong>. BJP has <strong>never won</strong> this seat since it was created in 2012.`,
    chips: ["About MLA", "Constituency work", "Book appointment"]
  },

  report: {
    triggers: ["report", "report a problem", "report problem", "complaint", "problem", "pareshani", "samasyaa", "issue report", "file complaint", "raise complaint", "water problem", "road problem", "light problem", "drainage problem", "garbage problem"],
    action: 'startReport'
  },

  appointment: {
    triggers: ["appointment", "meet", "milna", "booking", "schedule", "samay", "visit", "mla ne", "mulakat", "bhetvani", "time", "slot", "book appoint"],
    action: 'startAppointment'
  },

  amc: {
    triggers: ["amc", "municipal", "corporation", "water", "drainage", "garbage", "road", "light", "sanitation", "tax", "property", "birth", "sewage", "complaint", "ward", "repair", "footpath", "park"],
    action: 'openDrawer:amc'
  },

  schemes: {
    triggers: ["scheme", "yojana", "government", "benefit", "subsidy", "awas", "ayushman", "ambedkar", "scholarship", "ration", "pension", "widow", "sarkar"],
    action: 'openDrawer:schemes'
  },
  schemes_unused: {
    triggers: ["__unused_schemes__"],
    response: `Key <strong>government schemes</strong> available for Danilimda residents — especially SC, Dalit, and low-income communities:<br><br>
<strong>🏛️ Central Government Schemes:</strong><br>
<span class="scheme-tag">🏠 PM Awas Yojana</span>
<span class="scheme-tag">🏥 Ayushman Bharat (₹5L health cover)</span>
<span class="scheme-tag">🔥 PM Ujjwala Yojana</span>
<span class="scheme-tag">🌾 PM Kisan Samman Nidhi</span>
<span class="scheme-tag">💰 Mudra Loan Yojana</span>
<span class="scheme-tag">🏦 Jan Dhan Yojana</span><br><br>
<strong>⚖️ SC / Dalit Specific Schemes:</strong><br>
<span class="scheme-tag">📚 SC Student Scholarship</span>
<span class="scheme-tag">🏠 Dr. Ambedkar Awas Yojana</span>
<span class="scheme-tag">💼 Self-Employment for SC</span>
<span class="scheme-tag">👩 Widow Pension Scheme</span>
<span class="scheme-tag">🧒 Balika Samridhi Yojana</span>
<span class="scheme-tag">🎓 Post-Matric Scholarship</span><br><br>
📍 For eligibility &amp; application help, visit the nearest <strong>Jan Seva Kendra</strong> or call our office at <strong>9825029992</strong>.`,
    chips: ["Book appointment to apply", "AMC services", "Contact Office"]
  },

  work: {
    triggers: ["work", "development", "project", "kaam", "constituency", "initiative", "achievement", "done", "completed", "built"],
    action: 'openDrawer:work'
  },

  documents: {
    triggers: ["id & documents", "id documents", "aadhaar", "aadhar", "pan card", "pan", "ration card", "birth certificate", "caste certificate", "income certificate", "document", "id card", "update address", "change address", "change name", "correction", "e-aadhaar", "passport", "driving licence", "voter id"],
    action: 'openDrawer:documents'
  },

  grievance: {
    triggers: ["grievance", "problem", "issue", "sahay", "madad", "pareshani", "dikkat", "complain", "raise", "injustice", "police", "legal", "fight"],
    response: `Shri Shailesh Parmar has always stood up for his constituents. Here's how to get help:<br><br>
<strong>🏛️ MLA Office</strong> — Government schemes, land disputes, police matters, local development:<br>
&nbsp;&nbsp;→ Call <strong>9825029992</strong> or visit the Vijay Nagar office<br><br>
<strong>🏢 AMC Issues</strong> — Roads, water, garbage, drainage, street lights:<br>
&nbsp;&nbsp;→ <a href="https://amccrs.com" target="_blank" style="color:var(--inc);font-weight:600;">amccrs.com</a> or toll-free: <strong>1800 233 2330</strong><br><br>
<strong>📋 State Govt Services</strong> — Ration card, caste certificate, land records, pension:<br>
&nbsp;&nbsp;→ Nearest <strong>Jan Seva Kendra</strong><br><br>
<strong>🚨 Urgent</strong> — Walk in during Janata Darbar. The MLA's team handles walk-in cases without appointment.`,
    chips: ["AMC contacts", "Book MLA appointment", "Government schemes"]
  },

  contact: {
    triggers: ["contact", "phone", "address", "email", "social", "reach", "helpline", "number", "website", "office", "where", "instagram", "facebook", "twitter", "whatsapp"],
    response: `Here's how to reach <strong>Shri Shailesh Parmar</strong> and his office:`,
    card: [
      ["Mobile / WA", "9825029992"],
      ["Home Address", "22 Veer Arjun Soc., Vijay Nagar, Near Railway Crossing, Nava Vadaj, Ahmedabad – 380013"],
      ["Facebook", "facebook.com/ShriShaileshParmar"],
      ["Instagram", "@shaileshparmar_mla"],
      ["Twitter / X", "@shaileshpMLA"],
      ["AMC Helpline", "1800 233 2330 (24×7 toll-free)"],
      ["Working Hours", "Mon–Sat, 10:00 AM – 6:00 PM"],
    ],
    socialLinks: true,
    chips: ["Book appointment", "Raise AMC complaint", "About MLA"]
  },

  deputy_speaker: {
    triggers: ["deputy speaker", "speaker", "assembly role", "vidhan sabha", "gandhinagar", "legislative", "february 2026"],
    response: `In <strong>February 2026</strong>, the Indian National Congress nominated <strong>Shri Shailesh Parmar</strong> as their candidate for <strong>Gujarat Assembly Deputy Speaker</strong>.<br><br>
Congress MLA Imran Khedawala confirmed the nomination: <em>"Shailesh Parmar is a capable leader. Congress fully supports him."</em><br><br>
The party cited his <strong>nearly two decades of legislative experience</strong>, deep knowledge of Assembly rules, and strong organisational presence in South Gujarat as key reasons for the nomination.`,
    chips: ["About MLA", "Election history", "Contact Office"]
  }
};

// ─── REPLY LOGIC ─────────────────────────────────────────────────────────────
function getReply(userText) {
  const t = userText.toLowerCase();
  const gujarati = isGujarati(userText);

  if (gujarati) {
    for (const [key, data] of Object.entries(KB)) {
      if (key.endsWith('_gu') && data.triggers && data.triggers.some(tr => userText.includes(tr))) return data;
    }
  }

  for (const [, data] of Object.entries(KB)) {
    if (data.triggers && data.triggers.some(tr => t.includes(tr))) return data;
  }

  if (gujarati) {
    return {
      response: `🙏 आpni query note kari li che. Team jald contact karshhe.<br><br>
Tatkalik babat mate <strong>9825029992</strong> par call karo ya Vijay Nagar office ma aavo (Mon–Sat, 10 AM – 6 PM).<br><br>
AMC ni fariyad mate <a href="https://amccrs.com" target="_blank" style="color:var(--inc);font-weight:600;">amccrs.com</a> ya <strong>1800 233 2330</strong>.`,
      chips: ["Appointment", "AMC Complaint", "About MLA", "Government Schemes"]
    };
  }

  return {
    response: `Thank you for reaching out. Our team will look into your query shortly.<br><br>
For urgent matters, please call <strong>9825029992</strong> or visit the constituency office at Vijay Nagar, Nava Vadaj, Ahmedabad (Mon–Sat, 10 AM – 6 PM).<br><br>
You can also raise AMC complaints at <a href="https://amccrs.com" target="_blank" style="color:var(--inc);font-weight:600;">amccrs.com</a> or call <strong>1800 233 2330</strong>.`,
    chips: ["Book appointment", "AMC complaint", "About MLA", "Government schemes", "Contact Office"]
  };
}

// ─── RENDER HELPERS ──────────────────────────────────────────────────────────
function renderCard(rows) {
  return `<div class="icard">${rows.map(([l, v]) =>
    `<div class="irow"><span class="ilabel">${l}</span><span class="ival">${v}</span></div>`
  ).join('')}</div>`;
}
function renderChips(chips) {
  return `<div class="chips">${chips.map(c =>
    `<button class="chip" onclick="handleChip(this)">${c}</button>`
  ).join('')}</div>`;
}
function renderActionBtn(ab) {
  if (!ab) return '';
  if (ab.type === 'link') {
    return `<a href="${ab.url}" target="_blank" class="action-btn link-btn"><i class="ti ti-external-link"></i> ${ab.label}</a>`;
  }
  return '';
}
function renderSocialLinks() {
  return `<div class="social-links-inline">
    <a href="${SOCIAL.facebook}" target="_blank" class="sli sli-fb"><i class="ti ti-brand-facebook"></i> Facebook</a>
    <a href="${SOCIAL.instagram}" target="_blank" class="sli sli-ig"><i class="ti ti-brand-instagram"></i> Instagram</a>
    <a href="${SOCIAL.twitter}" target="_blank" class="sli sli-tw"><i class="ti ti-brand-twitter"></i> Twitter/X</a>
    <a href="${SOCIAL.whatsapp}" target="_blank" class="sli sli-wa"><i class="ti ti-brand-whatsapp"></i> WhatsApp</a>
  </div>`;
}
function renderConfirmButtons() {
  return `<div class="confirm-btns">
    <button class="confirm-yes" onclick="sendAppointmentWhatsApp()"><i class="ti ti-brand-whatsapp"></i> Yes, Send via WhatsApp</button>
    <button class="confirm-no" onclick="cancelAppointmentFlow()"><i class="ti ti-x"></i> Cancel</button>
  </div>`;
}

function renderReportConfirmButtons() {
  return `<div class="confirm-btns">
    <button class="confirm-yes" onclick="sendReportWhatsApp()"><i class="ti ti-brand-whatsapp"></i> Yes, Send via WhatsApp</button>
    <button class="confirm-no" onclick="cancelReportFlow()"><i class="ti ti-x"></i> Cancel</button>
  </div>`;
}

function addBotMsg(html, chips = [], card = null, actionBtn = null, socialLinks = false, showConfirm = false, showReportConfirm = false) {
  const msgs = document.getElementById('msgs');
  const div = document.createElement('div');
  div.className = 'msg bot';

  let content = `<div class="bubble">${html}`;
  if (card) content += renderCard(card);
  if (socialLinks) content += renderSocialLinks();
  if (actionBtn) content += renderActionBtn(actionBtn);
  if (showConfirm) content += renderConfirmButtons();
  if (showReportConfirm) content += renderReportConfirmButtons();
  if (chips.length) content += renderChips(chips);
  content += `</div>`;

  const avWrap = `<div class="bot-av-wrap">
    <img src="${MLA_PHOTO}" class="bot-photo" alt="SP"
      onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"/>
    <div class="bot-av">SP</div>
  </div>`;
  div.innerHTML = avWrap + content;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function addMessage(html, isUser, chips = [], card = null, actionBtn = null, socialLinks = false) {
  if (isUser) {
    const msgs = document.getElementById('msgs');
    const div = document.createElement('div');
    div.className = 'msg user';
    div.innerHTML = `<div class="bubble">${html}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  } else {
    addBotMsg(html, chips, card, actionBtn, socialLinks);
  }
}

function showTyping() {
  const msgs = document.getElementById('msgs');
  const div = document.createElement('div');
  div.className = 'typing-wrap'; div.id = 'typing';
  div.innerHTML = `<div class="bot-av-wrap">
    <img src="${MLA_PHOTO}" class="bot-photo" alt="SP"
      onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"/>
    <div class="bot-av">SP</div>
  </div>
  <div class="typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}
function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

function processInput(text) {
  // If in report flow, route to it
  if (reportFlow && reportFlow.step !== null) {
    showTyping();
    setTimeout(() => {
      removeTyping();
      handleReportStep(text);
    }, 500);
    return;
  }

  // If in appointment flow, route to it
  if (apptFlow && apptFlow.step !== null) {
    showTyping();
    setTimeout(() => {
      removeTyping();
      handleAppointmentStep(text);
    }, 500);
    return;
  }

  showTyping();
  setTimeout(() => {
    removeTyping();
    const reply = getReply(text);

    // Check if this reply triggers the appointment flow
    if (reply.action === 'startAppointment') {
      startAppointmentFlow(isGujarati(text) ? 'gu' : 'en');
      return;
    }
    if (reply.action === 'startReport') {
      startReportFlow();
      return;
    }
    if (reply.action && reply.action.startsWith('openDrawer:')) {
      const key = reply.action.split(':')[1];
      openDrawer(key);
      return;
    }

    addBotMsg(
      reply.response,
      reply.chips || [],
      reply.card || null,
      reply.actionBtn || null,
      reply.socialLinks || false
    );
  }, 700 + Math.random() * 400);
}

function handleChip(btn) {
  const text = btn.textContent.trim();
  btn.closest('.chips').querySelectorAll('.chip').forEach(b => b.disabled = true);
  addMessage(text, true);
  processInput(text);
}
function quickTopic(text) {
  addMessage(text, true);
  processInput(text);
}
function handleSend() {
  const inp = document.getElementById('inp');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  addMessage(text, true);
  processInput(text);
}

document.getElementById('inp').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSend();
});

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    addBotMsg(
      `🙏 <strong>Jai Hind! Jai Congress!</strong><br><br>
Welcome to the official AI assistant of <strong>Shri Shailesh Parmar</strong>, MLA — Danilimda, Ahmedabad.<br><br>
Serving the people of Danilimda since 2007 — with dedication to Dalit, Muslim, and working-class communities. How can I help you today?`,
      ["Book Appointment", "Report a Problem", "AMC Complaint", "About MLA", "Government Schemes", "ID & Documents", "Constituency Work", "Contact Office"]
    );
  }, 400);
});

// ═══════════════════════════════════════════════════════
// DRAWER PANEL SYSTEM
// ═══════════════════════════════════════════════════════

// ─── DRAWER CONTENT LIBRARY ──────────────────────────────────────────────────
const DRAWERS = {

  schemes: {
    icon: '🏛️',
    title: 'Government Schemes',
    sub: 'Central & State schemes for Danilimda residents',
    foot: [
      { label: '📲 Book Appointment to Apply', cls: 'dfoot-primary', action: () => { closeDrawer(); quickTopic('Book Appointment'); } },
      { label: '📞 Call Office', cls: 'dfoot-secondary', action: () => window.open('tel:9825029992') }
    ],
    render: () => `
      <div class="d-section">
        <div class="d-section-head"><span>🏛️</span> Central Government Schemes</div>
        <div class="d-section-body">
          ${schemeCard('🏠','PM Awas Yojana','Free/subsidised housing for homeless BPL families','Central','https://pmaymis.gov.in')}
          ${schemeCard('🏥','Ayushman Bharat','Free health cover up to ₹5 lakh per year for BPL families','Central','https://pmjay.gov.in')}
          ${schemeCard('🔥','PM Ujjwala Yojana','Free LPG gas connection for women from BPL households','Central','https://pmuy.gov.in')}
          ${schemeCard('🌾','PM Kisan Samman Nidhi','₹6,000/year direct benefit for small & marginal farmers','Central','https://pmkisan.gov.in')}
          ${schemeCard('💰','PM Mudra Loan Yojana','Loans from ₹10,000 to ₹10 lakh for small businesses','Central','https://mudra.org.in')}
          ${schemeCard('🏦','Jan Dhan Yojana','Zero-balance bank account with RuPay card & insurance','Central','https://pmjdy.gov.in')}
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>⚖️</span> SC / Dalit Specific Schemes</div>
        <div class="d-section-body">
          ${schemeCard('📚','SC Student Scholarship','Post-matric scholarship for SC students continuing education','State/Central','https://scholarships.gov.in')}
          ${schemeCard('🏠','Dr. Ambedkar Awas Yojana','Housing scheme exclusively for SC community families','Gujarat Govt','https://sje.gujarat.gov.in')}
          ${schemeCard('💼','Self-Employment for SC','Subsidised loans & training for SC entrepreneurs','State','https://sje.gujarat.gov.in')}
          ${schemeCard('👩','Widow Pension Scheme','Monthly pension for widows from BPL SC families','State','https://e-samajkalyan.gujarat.gov.in')}
          ${schemeCard('🧒','Balika Samridhi Yojana','Financial support for girl children from BPL families','Central','https://wcd.nic.in')}
          ${schemeCard('🎓','Post-Matric Scholarship','Full fee coverage + stipend for SC students in higher education','Central','https://scholarships.gov.in')}
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>🏥</span> Health & Social Security</div>
        <div class="d-section-body">
          ${schemeCard('🃏','e-Shram Card','₹2 lakh accident insurance & social security for unorganised workers','Central','https://eshram.gov.in')}
          ${schemeCard('🍚','Antyodaya Anna Yojana','35 kg grains/month at ₹2/kg for poorest of the poor families','Central','https://dfpd.gov.in')}
          ${schemeCard('🏥','Mukhyamantri Amrutum (MA)','Free treatment up to ₹5L for BPL families in Gujarat','Gujarat Govt','https://magujarat.com')}
          ${schemeCard('👴','National Old Age Pension','₹200–₹500/month for senior citizens from BPL families','Central','https://nsap.nic.in')}
        </div>
      </div>
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px;font-size:13px;color:#92400e;">
        📍 <strong>Need help applying?</strong> Visit your nearest <strong>Jan Seva Kendra</strong> or book an appointment with Shaileshbhai's office at <strong>9825029992</strong>. Documents needed: Aadhaar, ration card, income certificate, caste certificate.
      </div>
    `
  },

  about: {
    icon: '👤',
    title: 'Shri Shailesh Parmar',
    sub: 'MLA Danilimda · Indian National Congress',
    foot: [
      { label: '📅 Book Appointment', cls: 'dfoot-primary', action: () => { closeDrawer(); quickTopic('Book Appointment'); } },
      { label: '📲 WhatsApp', cls: 'dfoot-wa', action: () => window.open('https://wa.me/919825029992') }
    ],
    render: () => `
      <div style="display:flex;gap:14px;align-items:center;background:linear-gradient(135deg,#071f40,#1A56A5);border-radius:14px;padding:16px;">
        <img src="${MLA_PHOTO}" style="width:70px;height:84px;border-radius:10px;object-fit:cover;object-position:top;border:2px solid rgba(255,255,255,0.6);" onerror="this.style.display='none'"/>
        <div>
          <div style="font-family:'Tiro Devanagari Hindi',serif;font-size:16px;color:rgba(255,255,255,0.85);">શૈલેષ મનહરભાઈ પરમાર</div>
          <div style="font-size:20px;font-weight:700;color:#fff;margin-top:2px;">Shailesh Parmar</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.72);margin-top:4px;">MLA · Danilimda (SC Reserved) · Ahmedabad</div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
            <span style="background:#FF9933;color:#fff;font-size:10px;font-weight:700;padding:2px 9px;border-radius:10px;">4× MLA</span>
            <span style="background:#138808;color:#fff;font-size:10px;font-weight:700;padding:2px 9px;border-radius:10px;">INC Gujarat</span>
            <span style="background:rgba(255,255,255,0.22);color:#fff;font-size:10px;font-weight:600;padding:2px 9px;border-radius:10px;">Dy. Speaker 2026</span>
          </div>
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>📋</span> Personal Profile</div>
        <div class="d-section-body">
          <div class="d-info-row"><span class="d-info-lbl">Full Name</span><span class="d-info-val">Shailesh Manharbhai Parmar</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Date of Birth</span><span class="d-info-val">26 June 1969</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Education</span><span class="d-info-val">Graduate</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Party</span><span class="d-info-val">Indian National Congress (INC)</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Constituency</span><span class="d-info-val">Danilimda (SC Reserved), Ahmedabad</span></div>
          <div class="d-info-row"><span class="d-info-lbl">MLA Since</span><span class="d-info-val">2007 (4 terms across 2 constituencies)</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Attendance</span><span class="d-info-val">92.9% (State avg: 85%)</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Debates</span><span class="d-info-val">125 in Gujarat Vidhan Sabha</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Phone</span><span class="d-info-val"><a href="tel:9825029992" style="color:var(--inc);">9825029992</a></span></div>
          <div class="d-info-row"><span class="d-info-lbl">Office</span><span class="d-info-val">22 Veer Arjun Soc., Vijay Nagar, Nava Vadaj, Ahmedabad – 380013</span></div>
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>🌐</span> Social Media</div>
        <div class="d-section-body">
          <a href="https://www.facebook.com/ShriShaileshParmar/" target="_blank" class="d-amc-service"><span class="d-amc-service-icon">📘</span><span class="d-amc-service-name">Facebook</span><span class="d-amc-service-action">9,200+ Likes →</span></a>
          <a href="https://www.instagram.com/shaileshparmar_mla/" target="_blank" class="d-amc-service"><span class="d-amc-service-icon">📸</span><span class="d-amc-service-name">Instagram</span><span class="d-amc-service-action">@shaileshparmar_mla →</span></a>
          <a href="https://x.com/shaileshpmla" target="_blank" class="d-amc-service"><span class="d-amc-service-icon">🐦</span><span class="d-amc-service-name">Twitter / X</span><span class="d-amc-service-action">@shaileshpMLA →</span></a>
          <a href="https://wa.me/919825029992" target="_blank" class="d-amc-service"><span class="d-amc-service-icon">💬</span><span class="d-amc-service-name">WhatsApp Office</span><span class="d-amc-service-action">Chat now →</span></a>
        </div>
      </div>

      <div style="background:#f0fff4;border:1px solid #bbf7d0;border-radius:12px;padding:12px 14px;font-size:13px;color:#166534;line-height:1.6;">
        🗣️ <strong>Deputy Speaker 2026:</strong> Congress nominated Shaileshbhai as Gujarat Assembly Deputy Speaker candidate — backed for his nearly 2 decades of legislative experience and deep knowledge of Assembly procedures.
      </div>
    `
  },

  election: {
    icon: '🗳️',
    title: 'Election History',
    sub: '4 elections · 4 wins · Danilimda stronghold',
    foot: [
      { label: '👤 About MLA', cls: 'dfoot-secondary', action: () => openDrawer('about') },
      { label: '📅 Book Appointment', cls: 'dfoot-primary', action: () => { closeDrawer(); quickTopic('Book Appointment'); } }
    ],
    render: () => `
      <div class="d-section">
        <div class="d-section-head"><span>🏆</span> Complete Election Record</div>
        <div class="d-section-body">
          <div class="d-elec-row d-elec-won">
            <span class="d-elec-yr">2022</span>
            <div style="flex:1">
              <div style="font-weight:600;font-size:13px;">Danilimda</div>
              <div style="font-size:11px;color:var(--muted);">vs BJP · AAP · AIMIM</div>
            </div>
            <span class="d-elec-votes">68,906 votes</span>
            <span class="d-elec-badge">Won ✓</span>
          </div>
          <div class="d-elec-row d-elec-won">
            <span class="d-elec-yr">2017</span>
            <div style="flex:1">
              <div style="font-weight:600;font-size:13px;">Danilimda</div>
              <div style="font-size:11px;color:var(--muted);">vs BJP</div>
            </div>
            <span class="d-elec-votes">~14,000 margin</span>
            <span class="d-elec-badge">Won ✓</span>
          </div>
          <div class="d-elec-row d-elec-won">
            <span class="d-elec-yr">2012</span>
            <div style="flex:1">
              <div style="font-weight:600;font-size:13px;">Danilimda</div>
              <div style="font-size:11px;color:var(--muted);">vs BJP</div>
            </div>
            <span class="d-elec-votes">~32,000 margin</span>
            <span class="d-elec-badge">Won ✓</span>
          </div>
          <div class="d-elec-row d-elec-won">
            <span class="d-elec-yr">2007</span>
            <div style="flex:1">
              <div style="font-weight:600;font-size:13px;">Shaher Kotda</div>
              <div style="font-size:11px;color:var(--muted);">First election</div>
            </div>
            <span class="d-elec-votes">First win</span>
            <span class="d-elec-badge">Won ✓</span>
          </div>
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>📊</span> 2022 Vote Breakdown — Danilimda</div>
        <div class="d-section-body">
          ${voteBar('Shailesh Parmar (INC)', 68906, 112000, '#1A56A5')}
          ${voteBar('Nareshbhai Vyas (BJP)', 55381, 112000, '#FF9933')}
          ${voteBar('Soma Kapadia (AAP)', 22934, 112000, '#00B2FF')}
          ${voteBar('AIMIM', 13000, 112000, '#22c55e')}
          <div style="font-size:12px;color:var(--muted);margin-top:4px;">
            🏆 Win margin: <strong style="color:var(--inc);">13,525 votes</strong> · Total voters: <strong>2,65,000</strong>
          </div>
        </div>
      </div>

      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:12px 14px;font-size:13px;color:#1e40af;line-height:1.6;">
        📌 BJP has <strong>never won</strong> the Danilimda seat since it was created in 2012. Even with 4 parties contesting in 2022, Shaileshbhai won by a clear margin — a testament to community trust.
      </div>
    `
  },

  work: {
    icon: '🔧',
    title: 'Constituency Work',
    sub: 'Development & achievements in Danilimda',
    foot: [
      { label: '📅 Book Appointment', cls: 'dfoot-primary', action: () => { closeDrawer(); quickTopic('Book Appointment'); } },
      { label: '🏛️ Gov. Schemes', cls: 'dfoot-secondary', action: () => openDrawer('schemes') }
    ],
    render: () => `
      <div class="d-section">
        <div class="d-section-head"><span>🏛️</span> Legislative Achievements</div>
        <div class="d-section-body">
          ${workItem('🗣️','125 Assembly Debates','One of Gujarat\'s most active opposition MLAs — raised Danilimda issues consistently in Vidhan Sabha.')}
          ${workItem('📋','92.9% Attendance','Above state average of 85%. Present for every critical vote and debate.')}
          ${workItem('⚖️','SC & Dalit Rights','Raised caste atrocity cases, reservation issues, and Dalit rights on the Assembly floor repeatedly.')}
          ${workItem('🎤','Deputy Speaker 2026','Nominated by Congress for Gujarat Assembly Deputy Speaker — recognition of his legislative expertise.')}
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>🛣️</span> Infrastructure & Development</div>
        <div class="d-section-body">
          ${workItem('🛣️','Road Repair Drives','Pushed AMC and state govt for road repair in Danilimda slum pockets and internal lanes.')}
          ${workItem('💡','Street Lighting','Advocated for street lighting in dark lanes and underserved pockets of the constituency.')}
          ${workItem('🚰','Water & Drainage','Raised water supply and sewage drainage issues in AMC zones covering Danilimda.')}
          ${workItem('🌳','Park & Public Spaces','Facilitated garden and public space development for residents.')}
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>🤝</span> Community Support</div>
        <div class="d-section-body">
          ${workItem('📚','Education Support','Helped SC students access post-matric scholarships and government education schemes — personally facilitating applications.')}
          ${workItem('🏥','Health Camps','Facilitated Ayushman Bharat card enrollment and health camps for BPL families.')}
          ${workItem('🤝','Janata Darbar','Weekly open-door session — any resident can walk in and meet the MLA without appointment.')}
          ${workItem('🆔','Document Help','Assisted hundreds of residents with caste certificates, ration cards, and land records through Jan Seva Kendra.')}
        </div>
      </div>
    `
  },

  amc: {
    icon: '🏢',
    title: 'AMC Services & Complaints',
    sub: 'Ahmedabad Municipal Corporation — Danilimda',
    foot: [
      { label: '🏛️ File Complaint Online', cls: 'dfoot-primary', action: () => window.open('https://amccrs.com','_blank') },
      { label: '📞 1800 233 2330', cls: 'dfoot-secondary', action: () => window.open('tel:18002332330') }
    ],
    render: () => `
      <div style="background:linear-gradient(135deg,#1A56A5,#2a6fd4);border-radius:12px;padding:14px 16px;color:#fff;">
        <div style="font-size:13px;font-weight:700;">Danilimda AMC Zone</div>
        <div style="font-size:12px;opacity:0.82;margin-top:3px;">South-West Zone · Ahmedabad Municipal Corporation</div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <a href="https://amccrs.com" target="_blank" style="background:rgba(255,255,255,0.22);color:#fff;font-size:12px;font-weight:600;padding:5px 12px;border-radius:10px;text-decoration:none;">🌐 amccrs.com</a>
          <a href="tel:18002332330" style="background:#25D366;color:#fff;font-size:12px;font-weight:600;padding:5px 12px;border-radius:10px;text-decoration:none;">📞 1800 233 2330</a>
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>📋</span> Services You Can Access Online</div>
        <div class="d-section-body">
          ${amcService('🚰','Water Supply Complaint','Low pressure, no water, dirty water','https://amccrs.com')}
          ${amcService('🛣️','Road Repair Request','Potholes, broken road, damaged footpath','https://amccrs.com')}
          ${amcService('💡','Street Light Issue','Broken or missing street lights','https://amccrs.com')}
          ${amcService('🗑️','Garbage Collection','Missed pickup, overflowing bins, dumping','https://amccrs.com')}
          ${amcService('🚿','Drainage & Sewage','Blocked drain, overflow, sewage smell','https://amccrs.com')}
          ${amcService('🌳','Park / Public Space','Maintenance, broken equipment, encroachment','https://amccrs.com')}
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>🏛️</span> Document & Tax Services</div>
        <div class="d-section-body">
          ${amcService('🏠','Property Tax','Pay online or raise correction requests','https://ahmedabadcity.gov.in')}
          ${amcService('📜','Birth Certificate','Apply for new or duplicate birth certificate','https://ahmedabadcity.gov.in')}
          ${amcService('📜','Death Certificate','Apply for new or duplicate death certificate','https://ahmedabadcity.gov.in')}
          ${amcService('🏗️','Building Permission','New construction or renovation permission','https://ahmedabadcity.gov.in')}
        </div>
      </div>

      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px;font-size:13px;color:#92400e;line-height:1.6;">
        📌 <strong>Tip:</strong> If your AMC complaint is not resolved within 7 days, contact Shaileshbhai's office at <a href="tel:9825029992" style="color:#92400e;font-weight:700;">9825029992</a>. The MLA's office can escalate directly to AMC officials.
      </div>
    `
  },

  contact: {
    icon: '📞',
    title: 'Contact Office',
    sub: 'Reach Shri Shailesh Parmar & his team',
    foot: [
      { label: '📲 WhatsApp Now', cls: 'dfoot-wa', action: () => window.open('https://wa.me/919825029992') },
      { label: '📅 Book Appointment', cls: 'dfoot-primary', action: () => { closeDrawer(); quickTopic('Book Appointment'); } }
    ],
    render: () => `
      <div class="d-section">
        <div class="d-section-head"><span>📞</span> Direct Contact</div>
        <div class="d-section-body">
          <a href="tel:9825029992" class="d-amc-service"><span class="d-amc-service-icon">📱</span><span class="d-amc-service-name"><strong>9825029992</strong> — Mobile / WhatsApp</span><span class="d-amc-service-action">Call →</span></a>
          <a href="https://wa.me/919825029992" target="_blank" class="d-amc-service"><span class="d-amc-service-icon">💬</span><span class="d-amc-service-name">WhatsApp Office</span><span class="d-amc-service-action">Chat →</span></a>
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>📍</span> Office Address</div>
        <div class="d-section-body">
          <div class="d-info-row"><span class="d-info-lbl">Address</span><span class="d-info-val">22 Veer Arjun Society, Vijay Nagar, Near Railway Crossing, Nava Vadaj, Ahmedabad – 380013</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Hours</span><span class="d-info-val">Monday – Saturday, 10:00 AM – 6:00 PM</span></div>
          <div class="d-info-row"><span class="d-info-lbl">Walk-in</span><span class="d-info-val">Welcome — Janata Darbar held weekly</span></div>
        </div>
      </div>
      <div class="d-section">
        <div class="d-section-head"><span>🌐</span> Social Media</div>
        <div class="d-section-body">
          <a href="https://www.facebook.com/ShriShaileshParmar/" target="_blank" class="d-amc-service" style="background:#eef3ff;border-color:#bfdbfe;"><span class="d-amc-service-icon">📘</span><span class="d-amc-service-name">Facebook · 9,200+ Likes</span><span class="d-amc-service-action" style="color:#1877f2;">Open →</span></a>
          <a href="https://www.instagram.com/shaileshparmar_mla/" target="_blank" class="d-amc-service" style="background:#fdf2f8;border-color:#f9a8d4;"><span class="d-amc-service-icon">📸</span><span class="d-amc-service-name">Instagram · @shaileshparmar_mla</span><span class="d-amc-service-action" style="color:#db2777;">Open →</span></a>
          <a href="https://x.com/shaileshpmla" target="_blank" class="d-amc-service" style="background:#f9fafb;border-color:#d1d5db;"><span class="d-amc-service-icon">🐦</span><span class="d-amc-service-name">Twitter / X · @shaileshpMLA</span><span class="d-amc-service-action" style="color:#111;">Open →</span></a>
        </div>
      </div>
    `
  },

  documents: {
    icon: '🪪',
    title: 'ID & Document Services',
    sub: 'Aadhaar · PAN · Ration Card · Certificates',
    foot: [
      { label: '🪪 Update Aadhaar', cls: 'dfoot-primary', action: () => window.open('https://myaadhaar.uidai.gov.in','_blank') },
      { label: '💳 PAN Portal', cls: 'dfoot-secondary', action: () => window.open('https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html','_blank') }
    ],
    render: () => `
      <div style="background:linear-gradient(135deg,#1a3c6e,#2563eb);border-radius:12px;padding:14px 16px;color:#fff;margin-bottom:4px;">
        <div style="font-size:13px;font-weight:700;">Official Document Portals</div>
        <div style="font-size:12px;opacity:0.82;margin-top:3px;">Click any card below to go directly to the government portal</div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>🪪</span> Aadhaar Card (UIDAI)</div>
        <div class="d-section-body">
          ${amcService('📝','Update Aadhaar Address / Mobile / Name','Change address, mobile number, or name on Aadhaar card','https://myaadhaar.uidai.gov.in')}
          ${amcService('📲','Download e-Aadhaar','Download your Aadhaar PDF instantly online','https://myaadhaar.uidai.gov.in')}
          ${amcService('🔍','Check Aadhaar Status','Track your Aadhaar update or enrolment status','https://myaadhaar.uidai.gov.in/check-aadhaar')}
          ${amcService('🏢','Find Aadhaar Enrolment Centre','Locate nearest Aadhaar enrolment centre in Ahmedabad','https://appointments.uidai.gov.in/easearch.aspx')}
          ${amcService('📞','UIDAI Helpline','Call 1947 (toll-free) for Aadhaar help — 24×7','tel:1947')}
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>💳</span> PAN Card (Income Tax)</div>
        <div class="d-section-body">
          ${amcService('🆕','Apply for New PAN Card','Apply for a new PAN via NSDL (most common)','https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html')}
          ${amcService('✏️','Correction / Update PAN Details','Correct name, DOB, address or link Aadhaar to PAN','https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html')}
          ${amcService('🔁','Reprint / Duplicate PAN','Lost your PAN? Apply for reprint online','https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html')}
          ${amcService('🔗','Link Aadhaar with PAN','Link your Aadhaar to PAN — mandatory for income tax','https://eportal.incometax.gov.in/iec/foservices/#/pre-login/bl-link-aadhaar')}
          ${amcService('🔍','Know Your PAN','Find PAN using name and date of birth','https://www.incometax.gov.in/iec/foportal/help/know-your-pan')}
        </div>
      </div>

      <div class="d-section">
        <div class="d-section-head"><span>🏠</span> Other Important Documents</div>
        <div class="d-section-body">
          ${amcService('🍚','Ration Card (NFSA Gujarat)','Apply/check ration card online — Gujarat state portal','https://ipds.gujarat.gov.in')}
          ${amcService('🗳️','Voter ID / Electoral Card','Register or update your Voter ID (NVSP)','https://voters.eci.gov.in')}
          ${amcService('🚗','Driving Licence (Sarathi)','Apply or renew driving licence online','https://sarathi.parivahan.gov.in')}
          ${amcService('🛂','Passport (Seva Kendra)','Apply for new passport or renew online','https://passportindia.gov.in')}
          ${amcService('📜','Caste / Income Certificate','Apply via Digital Gujarat state portal','https://www.digitalgujarat.gov.in')}
          ${amcService('📋','Jan Seva Kendra Ahmedabad','Visit for offline help with any state document','https://www.digitalgujarat.gov.in')}
        </div>
      </div>

      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px;font-size:13px;color:#92400e;line-height:1.6;">
        📌 <strong>Need help?</strong> If you face any issues getting your Aadhaar, PAN, or certificates, call Shaileshbhai's office at <a href="tel:9825029992" style="color:#92400e;font-weight:700;">9825029992</a> — the team assists residents with document applications regularly.
      </div>
    `
  }
};

// ─── HELPER RENDERERS ─────────────────────────────────────────────────────────
function schemeCard(icon, name, desc, tag, url) {
  const hasLink = url && url !== '#';
  return `<a href="${url}" target="${hasLink ? '_blank' : '_self'}" class="d-scheme" ${!hasLink ? 'onclick="return false;" style="cursor:default;"' : ''}>
    <div class="d-scheme-icon">${icon}</div>
    <div class="d-scheme-info">
      <div class="d-scheme-name">${name}</div>
      <div class="d-scheme-desc">${desc}</div>
      <span class="d-scheme-tag">${tag}</span>
    </div>
    <div class="d-scheme-arr" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
      ${hasLink ? `<span style="font-size:10px;font-weight:700;color:var(--inc);background:#eff6ff;padding:3px 7px;border-radius:8px;white-space:nowrap;">Visit Portal →</span>` : `<span style="font-size:10px;color:#999;white-space:nowrap;">Jan Seva Kendra</span>`}
    </div>
  </a>`;
}
function workItem(icon, title, desc) {
  return `<div class="d-work-item">
    <div class="d-work-icon">${icon}</div>
    <div class="d-work-info">
      <div class="d-work-title">${title}</div>
      <div class="d-work-desc">${desc}</div>
    </div>
  </div>`;
}
function amcService(icon, name, desc, url) {
  return `<a href="${url}" target="_blank" class="d-amc-service">
    <span class="d-amc-service-icon">${icon}</span>
    <div style="flex:1">
      <div class="d-amc-service-name">${name}</div>
      <div style="font-size:11px;color:var(--muted);">${desc}</div>
    </div>
    <span class="d-amc-service-action">File →</span>
  </a>`;
}
function voteBar(label, votes, total, color) {
  const pct = Math.round((votes / total) * 100);
  return `<div class="d-vote-bar-wrap">
    <div class="d-vote-label"><span>${label}</span><span style="font-weight:700;">${votes.toLocaleString()} (${pct}%)</span></div>
    <div class="d-vote-bar"><div class="d-vote-fill" style="width:${pct}%;background:${color};"></div></div>
  </div>`;
}

// ─── DRAWER OPEN / CLOSE ──────────────────────────────────────────────────────
function openDrawer(key) {
  const d = DRAWERS[key];
  if (!d) return;

  document.getElementById('drawerIcon').textContent = d.icon;
  document.getElementById('drawerTitle').textContent = d.title;
  document.getElementById('drawerSub').textContent = d.sub;
  document.getElementById('drawerBody').innerHTML = d.render();
  
  // Footer buttons
  const foot = document.getElementById('drawerFoot');
  foot.innerHTML = '';
  if (d.foot && d.foot.length) {
    d.foot.forEach(f => {
      const btn = document.createElement('button');
      btn.className = `dfoot-btn ${f.cls}`;
      btn.innerHTML = f.label;
      btn.onclick = f.action;
      foot.appendChild(btn);
    });
  }

  document.getElementById('drawerOverlay').classList.add('open');
  document.getElementById('mainDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';

  // Animate vote bars after render
  setTimeout(() => {
    document.querySelectorAll('.d-vote-fill').forEach(el => {
      const w = el.style.width;
      el.style.width = '0';
      setTimeout(() => { el.style.width = w; }, 50);
    });
  }, 100);
}

function closeDrawer() {
  document.getElementById('drawerOverlay').classList.remove('open');
  document.getElementById('mainDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
