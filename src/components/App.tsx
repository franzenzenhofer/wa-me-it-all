import type { FC } from 'hono/jsx';
import { raw } from 'hono/html';
import { COUNTRY_NAMES, UNKNOWN_COUNTRY } from '../config';
import { getCountries, getCountryCallingCode } from 'libphonenumber-js';

interface AppProps {
  inferredCountry: string;
}

export const App: FC<AppProps> = ({ inferredCountry }) => (
  <div class="container">
    <header class="header">
      <h1><a href="/" id="header-link">wa.me it all</a></h1>
      <p>Paste any phone number - get WhatsApp link</p>
    </header>

    <main class="content">
      <div class="input-group">
        <label for="phone-input">Paste phone number or text</label>
        <textarea
          id="phone-input"
          placeholder="e.g. +43 660 123 4567 or paste any text containing a phone number..."
        />
      </div>

      <div class="input-group">
        <label for="message-input">Message (optional)</label>
        <input
          type="text"
          id="message-input"
          placeholder="Pre-fill message text..."
        />
      </div>

      <div id="feedback-section" class="feedback-section">
        <div id="feedback-icon" class="feedback-icon"></div>
        <div id="feedback-text" class="feedback-text">Enter a phone number above to generate a WhatsApp link</div>
      </div>

      <div id="result-section" class="result-section disabled">
        <div class="result-box">
          <div class="result-label">WhatsApp</div>
          <a id="result-link" class="result-link" href="#" target="_blank" rel="noopener">https://wa.me/...</a>
          <div id="result-reason" class="result-reason">Waiting for input...</div>
        </div>

        <button id="open-btn" class="btn btn-primary" disabled>
          Open WhatsApp Chat
        </button>

        <div class="btn-row">
          <button id="copy-link-btn" class="btn btn-secondary" disabled>
            Copy Link
          </button>
          <button id="copy-digits-btn" class="btn btn-secondary" disabled>
            Copy Digits
          </button>
        </div>

        <button id="ask-ai-btn" class="btn btn-ai">
          Ask AI
        </button>
      </div>

      <div id="country-picker" class="country-picker">
        <label for="country-select">Country (for numbers without +)</label>
        <select id="country-select">
          <option value={UNKNOWN_COUNTRY}>Unknown origin</option>
          <option disabled>---</option>
          {getCountries()
            .map((code) => {
              const name = COUNTRY_NAMES[code] ?? code;
              let dialCode = '';
              try { dialCode = '+' + getCountryCallingCode(code); } catch { /* empty */ }
              return { code, name, dialCode };
            })
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ code, name, dialCode }) => (
              <option value={code} selected={code === inferredCountry}>
                {name} ({dialCode})
              </option>
            ))}
        </select>
        <div class="country-hint" id="country-hint">Detected: {inferredCountry}</div>
      </div>

      <div id="alternates-section" class="alternates-section hidden">
        <h3>Other possibilities</h3>
        <div id="alternates-list" class="alternates-list"></div>
      </div>

      <div id="messengers-section" class="messengers-section hidden">
        <h3>Open in other apps</h3>
        <div id="messengers-list" class="messengers-list">
          <div class="messenger-item">
            <div class="messenger-label">Telegram</div>
            <a id="link-telegram" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">Signal</div>
            <a id="link-signal" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">Viber</div>
            <a id="link-viber" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">SMS</div>
            <a id="link-sms" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">Call</div>
            <a id="link-phone" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">FaceTime</div>
            <a id="link-facetime" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
        </div>
      </div>

    </main>

    {raw(`<script>${clientScript(inferredCountry)}</script>`)}
  </div>
);

function clientScript(defaultCountry: string): string {
  return `
(function() {
  var phoneInput = document.getElementById("phone-input");
  var messageInput = document.getElementById("message-input");
  var feedbackSection = document.getElementById("feedback-section");
  var feedbackIcon = document.getElementById("feedback-icon");
  var feedbackText = document.getElementById("feedback-text");
  var resultSection = document.getElementById("result-section");
  var resultLink = document.getElementById("result-link");
  var resultReason = document.getElementById("result-reason");
  var openBtn = document.getElementById("open-btn");
  var copyLinkBtn = document.getElementById("copy-link-btn");
  var copyDigitsBtn = document.getElementById("copy-digits-btn");
  var countryPicker = document.getElementById("country-picker");
  var countrySelect = document.getElementById("country-select");
  var countryHint = document.getElementById("country-hint");
  var alternatesSection = document.getElementById("alternates-section");
  var alternatesList = document.getElementById("alternates-list");
  var askAiBtn = document.getElementById("ask-ai-btn");
  var messengersSection = document.getElementById("messengers-section");
  var linkTelegram = document.getElementById("link-telegram");
  var linkSignal = document.getElementById("link-signal");
  var linkViber = document.getElementById("link-viber");
  var linkSms = document.getElementById("link-sms");
  var linkPhone = document.getElementById("link-phone");
  var linkFacetime = document.getElementById("link-facetime");

  var currentResult = null;
  var currentInput = "";
  var debounceTimer = null;
  var inferredCountry = "${defaultCountry}";

  var FEEDBACK = {
    empty: { icon: "", text: "Enter a phone number above to generate a WhatsApp link", type: "info" },
    loading: { icon: "", text: "Analyzing...", type: "info" },
    confident: { icon: "", text: "Phone number recognized! Click the button to open WhatsApp.", type: "success" },
    likely: { icon: "", text: "This looks like a valid number. You can also select a different country below.", type: "success" },
    uncertain: { icon: "[?]", text: "Multiple interpretations possible. Please verify or select your country below.", type: "warning" },
    invalid: { icon: "[X]", text: "No valid phone number found. Try a different format like +43 660 123 4567", type: "error" }
  };

  function setFeedback(state) {
    var fb = FEEDBACK[state] || FEEDBACK.empty;
    feedbackIcon.textContent = fb.icon;
    feedbackText.textContent = fb.text;
    feedbackSection.className = "feedback-section feedback-" + fb.type;
  }

  function setDisabled(isDisabled) {
    if (isDisabled) {
      resultSection.classList.add("disabled");
      openBtn.disabled = true;
      copyLinkBtn.disabled = true;
      copyDigitsBtn.disabled = true;
    } else {
      resultSection.classList.remove("disabled");
      openBtn.disabled = false;
      copyLinkBtn.disabled = false;
      copyDigitsBtn.disabled = false;
    }
  }

  function updateMessengerLinks(e164) {
    if (!e164) {
      messengersSection.classList.add("hidden");
      return;
    }
    // e164 is like +436601234567
    var digits = e164.replace("+", "");
    var urls = {
      telegram: "https://t.me/+" + digits,
      signal: "https://signal.me/#p/" + e164,
      viber: "viber://chat?number=" + encodeURIComponent(e164),
      sms: "sms:" + e164,
      phone: "tel:" + e164,
      facetime: "facetime:" + e164
    };
    linkTelegram.href = urls.telegram;
    linkTelegram.textContent = urls.telegram;
    linkSignal.href = urls.signal;
    linkSignal.textContent = urls.signal;
    linkViber.href = urls.viber;
    linkViber.textContent = urls.viber;
    linkSms.href = urls.sms;
    linkSms.textContent = urls.sms;
    linkPhone.href = urls.phone;
    linkPhone.textContent = urls.phone;
    linkFacetime.href = urls.facetime;
    linkFacetime.textContent = urls.facetime;
    messengersSection.classList.remove("hidden");
  }

  function clearAlternatesList() {
    while (alternatesList.firstChild) {
      alternatesList.removeChild(alternatesList.firstChild);
    }
  }

  function resetToEmpty() {
    setFeedback("empty");
    setDisabled(true);
    resultLink.textContent = "https://wa.me/...";
    resultLink.href = "#";
    resultReason.textContent = "Waiting for input...";
    countryHint.textContent = "Auto-detected from your location";
    countryPicker.classList.remove("highlight");
    alternatesSection.classList.add("hidden");
    clearAlternatesList();
    askAiBtn.classList.remove("visible");
    messengersSection.classList.add("hidden");
    currentResult = null;
    currentInput = "";
  }

  function renderAlternates(alternates) {
    clearAlternatesList();
    if (!alternates || alternates.length === 0) {
      alternatesSection.classList.add("hidden");
      return;
    }

    alternatesSection.classList.remove("hidden");
    alternates.forEach(function(alt) {
      var item = document.createElement("div");
      item.className = "alternate-item";

      var info = document.createElement("div");
      info.className = "alternate-info";

      var code = document.createElement("code");
      code.textContent = alt.waLink;

      var reason = document.createElement("span");
      reason.className = "alternate-reason";
      reason.textContent = alt.reason;

      info.appendChild(code);
      info.appendChild(reason);

      var btn = document.createElement("button");
      btn.textContent = "Use this";
      btn.className = "btn btn-small";
      btn.addEventListener("click", function() {
        resultLink.textContent = alt.waLink;
        resultReason.textContent = alt.reason;
        currentResult.best = alt;
      });

      item.appendChild(info);
      item.appendChild(btn);
      alternatesList.appendChild(item);
    });
  }

  function parsePhone() {
    var text = phoneInput.value.trim();
    var message = messageInput.value.trim();
    currentInput = text;

    if (!text) {
      resetToEmpty();
      return;
    }

    setFeedback("loading");
    askAiBtn.classList.remove("visible");

    fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text,
        message: message || undefined,
        countryOverride: countrySelect.value !== inferredCountry ? countrySelect.value : undefined
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.error) {
        setFeedback("invalid");
        setDisabled(true);
        resultLink.textContent = "https://wa.me/...";
        resultReason.textContent = "Could not parse phone number";
        askAiBtn.classList.remove("visible");
        return;
      }

      currentResult = data;
      var statusKey = data.status.toLowerCase();
      var isValid = data.status !== "INVALID" && data.best;

      // Single source of truth: status determines everything
      setFeedback(statusKey);
      setDisabled(!isValid);

      if (isValid) {
        resultLink.textContent = data.best.waLink;
        resultLink.href = data.best.waLink;
        resultReason.textContent = data.best.reason;
        updateMessengerLinks(data.best.e164);
      } else {
        resultLink.textContent = "https://wa.me/...";
        resultLink.href = "#";
        resultReason.textContent = "No valid number found";
        updateMessengerLinks(null);
        currentResult = null;
      }

      if (data.needsCountryPicker || data.status === "UNCERTAIN" || data.status === "LIKELY") {
        countryPicker.classList.add("highlight");
        countryHint.textContent = "Try selecting a different country if the number looks wrong";
      } else {
        countryPicker.classList.remove("highlight");
        countryHint.textContent = "Detected: " + data.inferredCountry;
      }

      // Show Ask AI button when uncertain or has alternates
      if (data.status === "UNCERTAIN" || (data.alternates && data.alternates.length > 0)) {
        askAiBtn.classList.add("visible");
      } else {
        askAiBtn.classList.remove("visible");
      }

      renderAlternates(data.alternates);
    })
    .catch(function(err) {
      console.error("Parse error:", err);
      setFeedback("invalid");
      setDisabled(true);
      askAiBtn.classList.remove("visible");
    });
  }

  function debounce(fn, delay) {
    return function() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(fn, delay);
    };
  }

  phoneInput.addEventListener("input", debounce(parsePhone, 300));
  messageInput.addEventListener("input", debounce(parsePhone, 300));
  countrySelect.addEventListener("change", parsePhone);

  openBtn.addEventListener("click", function() {
    if (currentResult && currentResult.best && currentResult.best.waLink) {
      window.open(currentResult.best.waLink, "_blank");
    }
  });

  copyLinkBtn.addEventListener("click", function() {
    if (currentResult && currentResult.best && currentResult.best.waLink) {
      navigator.clipboard.writeText(currentResult.best.waLink);
      copyLinkBtn.textContent = "Copied!";
      setTimeout(function() { copyLinkBtn.textContent = "Copy Link"; }, 1500);
    }
  });

  copyDigitsBtn.addEventListener("click", function() {
    if (currentResult && currentResult.best && currentResult.best.digits) {
      navigator.clipboard.writeText(currentResult.best.digits);
      copyDigitsBtn.textContent = "Copied!";
      setTimeout(function() { copyDigitsBtn.textContent = "Copy Digits"; }, 1500);
    }
  });

  // Ask AI button
  askAiBtn.addEventListener("click", function() {
    if (!currentResult || !currentInput) return;

    askAiBtn.disabled = true;
    askAiBtn.textContent = "Asking AI...";

    // Gather all candidates (best + alternates)
    var candidates = [];
    if (currentResult.best) {
      candidates.push({
        e164: currentResult.best.e164,
        region: currentResult.inferredCountry,
        confidence: currentResult.status,
        reason: currentResult.best.reason
      });
    }
    if (currentResult.alternates) {
      currentResult.alternates.forEach(function(alt) {
        candidates.push({
          e164: alt.e164,
          region: currentResult.inferredCountry,
          confidence: "UNCERTAIN",
          reason: alt.reason
        });
      });
    }

    fetch("/api/ai-suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        candidates: candidates,
        inferredCountry: currentResult.inferredCountry,
        originalInput: currentInput
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(aiResult) {
      askAiBtn.disabled = false;
      askAiBtn.textContent = "Ask AI";

      if (aiResult.error) {
        resultReason.textContent = "AI unavailable: " + aiResult.error;
        return;
      }

      if (aiResult.selectedIndex === -1) {
        // AI says this is not a phone number
        setFeedback("invalid");
        setDisabled(true);
        resultLink.textContent = "https://wa.me/...";
        resultReason.textContent = "AI: " + aiResult.reason;
        askAiBtn.classList.remove("visible");
      } else if (aiResult.selectedIndex === 0 && currentResult.best) {
        // AI confirms the current best
        resultReason.textContent = "AI: " + aiResult.reason;
        setFeedback("confident");
        askAiBtn.classList.remove("visible");
      } else if (aiResult.selectedIndex > 0 && currentResult.alternates) {
        // AI suggests an alternate
        var selected = currentResult.alternates[aiResult.selectedIndex - 1];
        if (selected) {
          resultLink.textContent = selected.waLink;
          resultReason.textContent = "AI: " + aiResult.reason;
          currentResult.best = selected;
          setFeedback("confident");
          setDisabled(false);
          askAiBtn.classList.remove("visible");
        }
      }
    })
    .catch(function() {
      askAiBtn.disabled = false;
      askAiBtn.textContent = "Ask AI";
      resultReason.textContent = "AI request failed";
    });
  });

  phoneInput.addEventListener("paste", function() {
    setTimeout(parsePhone, 50);
  });

  // Check on page load if there's already content (browser autofill)
  if (phoneInput.value.trim()) {
    parsePhone();
  } else {
    resetToEmpty();
  }

  // Also check after a short delay (autofill can be slow)
  setTimeout(function() {
    if (phoneInput.value.trim() && !currentResult) {
      parsePhone();
    }
  }, 100);

  // Delayed focus - only if user hasn't interacted yet
  var userHasInteracted = false;
  var interactionEvents = ["touchstart", "mousedown", "keydown", "focus"];
  function markInteracted() {
    userHasInteracted = true;
    interactionEvents.forEach(function(evt) {
      document.removeEventListener(evt, markInteracted, true);
    });
  }
  interactionEvents.forEach(function(evt) {
    document.addEventListener(evt, markInteracted, true);
  });

  setTimeout(function() {
    if (!userHasInteracted && document.activeElement !== phoneInput) {
      phoneInput.focus();
    }
  }, 750);

  // Standalone mode detection
  var isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;

  // Header link - complete reload when installed
  var headerLink = document.getElementById("header-link");
  if (isStandalone) {
    headerLink.addEventListener("click", function(e) {
      e.preventDefault();
      location.reload();
    });
  }

})();
`;
}
