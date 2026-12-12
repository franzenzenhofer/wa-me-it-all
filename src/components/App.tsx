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

      <div role="status" id="feedback-section" class="feedback-section">
        <div id="feedback-icon" class="feedback-icon"></div>
        <div id="feedback-text" class="feedback-text">Enter a phone number above to generate a WhatsApp link</div>
      </div>

      <div id="result-section" class="result-section disabled">
        <div class="result-box">
          <div class="result-label">
            <svg class="icon" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            WhatsApp
          </div>
          <a id="result-link" class="result-link" target="_blank" rel="noopener">https://wa.me/...</a>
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
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#229ED9"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              Telegram
            </div>
            <a id="link-telegram" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#3A76F0"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2.4A9.6 9.6 0 0 1 21.6 12c0 5.302-4.298 9.6-9.6 9.6A9.6 9.6 0 0 1 2.4 12c0-5.302 4.298-9.6 9.6-9.6zm4.22 5.08a.9.9 0 0 0-.62.22l-6.18 5.4-2.62-2.62a.9.9 0 1 0-1.28 1.28l3.3 3.3a.9.9 0 0 0 1.32-.06l6.72-5.88a.9.9 0 0 0-.64-1.64z"/></svg>
              Signal
            </div>
            <a id="link-signal" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#7360F2"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 17.787c-1.137 1.233-2.685 1.912-4.358 1.912-1.502 0-2.953-.563-4.088-1.587-.126-.114-.364-.114-.49 0-1.135 1.024-2.586 1.587-4.088 1.587-.47 0-.933-.053-1.38-.158.044-.01.089-.018.133-.03 1.586-.436 2.958-1.36 3.97-2.673.112-.146.112-.346 0-.492-1.32-1.72-2.047-3.82-2.047-5.912 0-5.304 4.288-9.617 9.56-9.617 3.036 0 5.804 1.42 7.586 3.88.098.136.098.316 0 .452-1.012 1.313-2.384 2.237-3.97 2.673-.044.012-.089.02-.133.03.447.105.91.158 1.38.158 1.502 0 2.953-.563 4.088-1.587.126-.114.364-.114.49 0 1.135 1.024 2.586 1.587 4.088 1.587.47 0 .933-.053 1.38-.158-.044.01-.089.018-.133.03-1.586.436-2.958 1.36-3.97 2.673-.112.146-.112.346 0 .492 1.32 1.72 2.047 3.82 2.047 5.912 0 .788-.094 1.565-.273 2.32z"/></svg>
              Viber
            </div>
            <a id="link-viber" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#5BB974"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/></svg>
              SMS
            </div>
            <a id="link-sms" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#34C759"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
              Call
            </div>
            <a id="link-phone" class="messenger-url" href="#" target="_blank" rel="noopener"></a>
          </div>
          <div class="messenger-item">
            <div class="messenger-label">
              <svg class="icon" viewBox="0 0 24 24" fill="#32D74B"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
              FaceTime
            </div>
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
  var messengersSection = document.getElementById("messengers-section");
  var linkTelegram = document.getElementById("link-telegram");
  var linkSignal = document.getElementById("link-signal");
  var linkViber = document.getElementById("link-viber");
  var linkSms = document.getElementById("link-sms");
  var linkPhone = document.getElementById("link-phone");
  var linkFacetime = document.getElementById("link-facetime");

  var currentResult = null;
  var revision = 0;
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

  function updateMessengerLinks(e164, message) {
    if (!e164) {
      messengersSection.classList.add("hidden");
      return;
    }
    // e164 is like +436601234567
    var digits = e164.replace("+", "");
    var encodedMsg = message ? encodeURIComponent(message) : "";

    // Build URLs - add message where supported
    var telegramUrl = "https://t.me/+" + digits + (message ? "?text=" + encodedMsg : "");
    var signalUrl = "https://signal.me/#p/" + e164;
    var viberUrl = "viber://chat?number=" + encodeURIComponent(e164) + (message ? "&text=" + encodedMsg : "");
    var smsUrl = "sms:" + e164 + (message ? "?body=" + encodedMsg : "");
    var phoneUrl = "tel:" + e164;
    var facetimeUrl = "facetime:" + e164;

    linkTelegram.href = telegramUrl;
    linkTelegram.textContent = telegramUrl;
    linkSignal.href = signalUrl;
    linkSignal.textContent = signalUrl;
    linkViber.href = viberUrl;
    linkViber.textContent = viberUrl;
    linkSms.href = smsUrl;
    linkSms.textContent = smsUrl;
    linkPhone.href = phoneUrl;
    linkPhone.textContent = phoneUrl;
    linkFacetime.href = facetimeUrl;
    linkFacetime.textContent = facetimeUrl;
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
    resultLink.removeAttribute("href");
    resultReason.textContent = "Waiting for input...";
    countryHint.textContent = "Auto-detected from your location";
    countryPicker.classList.remove("highlight");
    alternatesSection.classList.add("hidden");
    clearAlternatesList();
    messengersSection.classList.add("hidden");
    currentResult = null;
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
        currentResult.alternates = currentResult.alternates.map(function(candidate) {
          return candidate === alt ? currentResult.best : candidate;
        });
        currentResult.best = alt;
        updateLinks();
        renderAlternates(currentResult.alternates);
        resultLink.focus();
      });

      item.appendChild(info);
      item.appendChild(btn);
      alternatesList.appendChild(item);
    });
  }

  function updateLinks() {
    if (!currentResult) return;
    var best = currentResult.best;
    var message = messageInput.value.trim();
    var url = best.waLink + (message ? "?text=" + encodeURIComponent(message) : "");
    resultLink.textContent = url;
    resultLink.href = url;
    resultReason.textContent = best.reason;
    updateMessengerLinks(best.e164, message);
  }

  function scheduleParse(delay) {
    clearTimeout(debounceTimer);
    var requestId = ++revision;
    resetToEmpty();
    var text = phoneInput.value.trim();
    if (!text) return;
    setFeedback("loading");
    debounceTimer = setTimeout(function() { parsePhone(text, requestId); }, delay);
  }

  function parsePhone(text, requestId) {
    fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text,
        countryOverride: countrySelect.value !== inferredCountry ? countrySelect.value : undefined
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (requestId !== revision) return;
      if (data.error) {
        setFeedback("invalid");
        setDisabled(true);
        resultLink.textContent = "https://wa.me/...";
        resultReason.textContent = "Could not parse phone number";
        return;
      }

      setFeedback(data.status.toLowerCase());
      if (data.status === "INVALID" || !data.best) {
        resultReason.textContent = "No valid number found";
        return;
      }

      currentResult = data;
      setDisabled(false);
      updateLinks();

      if (data.needsCountryPicker || data.status === "UNCERTAIN" || data.status === "LIKELY") {
        countryPicker.classList.add("highlight");
        countryHint.textContent = "Try selecting a different country if the number looks wrong";
      } else {
        countryPicker.classList.remove("highlight");
        countryHint.textContent = "Detected: " + data.inferredCountry;
      }

      renderAlternates(data.alternates);
    })
    .catch(function(err) {
      if (requestId !== revision) return;
      console.error("Parse error:", err);
      setFeedback("invalid");
      setDisabled(true);
    });
  }

  phoneInput.addEventListener("input", function(event) {
    scheduleParse(event.inputType === "insertFromPaste" ? 0 : 300);
  });
  messageInput.addEventListener("input", updateLinks);
  countrySelect.addEventListener("change", function() { scheduleParse(0); });

  openBtn.addEventListener("click", function() {
    if (currentResult) window.open(resultLink.href, "_blank", "noopener");
  });

  function bindCopy(button, getValue) {
    var label = button.textContent;
    var timer;
    button.addEventListener("click", async function() {
      if (!currentResult) return;
      try {
        await navigator.clipboard.writeText(getValue());
        button.textContent = "Copied!";
      } catch {
        button.textContent = "Copy failed";
      }
      clearTimeout(timer);
      timer = setTimeout(function() { button.textContent = label; }, 1500);
    });
  }

  bindCopy(copyLinkBtn, function() { return resultLink.href; });
  bindCopy(copyDigitsBtn, function() { return currentResult.best.digits; });

  var initialPhone = phoneInput.value;
  scheduleParse(0);
  setTimeout(function() {
    if (revision === 1 && phoneInput.value !== initialPhone) scheduleParse(0);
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
