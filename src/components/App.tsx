import type { FC } from 'hono/jsx';
import { raw } from 'hono/html';
import { COUNTRY_NAMES, COMMON_COUNTRIES } from '../config';

interface AppProps {
  inferredCountry: string;
}

export const App: FC<AppProps> = ({ inferredCountry }) => (
  <div class="container">
    <header class="header">
      <h1>💬 wa.me it all</h1>
      <p>Paste any phone number → WhatsApp link</p>
    </header>

    <main class="content">
      <div class="input-group">
        <label for="phone-input">Paste phone number or text</label>
        <textarea
          id="phone-input"
          placeholder="e.g. +43 660 123 4567 or paste any text containing a phone number..."
          autofocus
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

      <div id="status-badge" class="status hidden">
        <span id="status-text">Checking...</span>
      </div>

      <div id="result-section" class="hidden">
        <div class="result-box">
          <div id="result-link" class="result-link"></div>
          <div id="result-reason" class="result-reason"></div>
        </div>

        <button id="open-btn" class="btn btn-primary">
          Open WhatsApp Chat
        </button>

        <div class="btn-row">
          <button id="copy-link-btn" class="btn btn-secondary">
            Copy Link
          </button>
          <button id="copy-digits-btn" class="btn btn-secondary">
            Copy Digits
          </button>
        </div>
      </div>

      <div id="country-picker" class="country-picker hidden">
        <label for="country-select">Select country for local number</label>
        <select id="country-select">
          {COMMON_COUNTRIES.map((code) => (
            <option value={code} selected={code === inferredCountry}>
              {COUNTRY_NAMES[code] ?? code} ({code})
            </option>
          ))}
          <option disabled>──────────</option>
          {Object.entries(COUNTRY_NAMES)
            .filter(([code]) => !COMMON_COUNTRIES.includes(code))
            .map(([code, name]) => (
              <option value={code}>{name} ({code})</option>
            ))}
        </select>
      </div>

      <div id="alternates-section" class="alternates hidden">
        <h3>Other possibilities</h3>
        <div id="alternates-list"></div>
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
  var statusBadge = document.getElementById("status-badge");
  var statusText = document.getElementById("status-text");
  var resultSection = document.getElementById("result-section");
  var resultLink = document.getElementById("result-link");
  var resultReason = document.getElementById("result-reason");
  var openBtn = document.getElementById("open-btn");
  var copyLinkBtn = document.getElementById("copy-link-btn");
  var copyDigitsBtn = document.getElementById("copy-digits-btn");
  var countryPicker = document.getElementById("country-picker");
  var countrySelect = document.getElementById("country-select");
  var alternatesSection = document.getElementById("alternates-section");
  var alternatesList = document.getElementById("alternates-list");

  var currentResult = null;
  var debounceTimer = null;
  var inferredCountry = "${defaultCountry}";

  function setStatus(status) {
    statusBadge.className = "status status-" + status.toLowerCase();
    statusText.textContent = status.charAt(0) + status.slice(1).toLowerCase();
    statusBadge.classList.remove("hidden");
  }

  function hideAll() {
    statusBadge.classList.add("hidden");
    resultSection.classList.add("hidden");
    countryPicker.classList.add("hidden");
    alternatesSection.classList.add("hidden");
    currentResult = null;
  }

  function renderAlternates(alternates) {
    while (alternatesList.firstChild) {
      alternatesList.removeChild(alternatesList.firstChild);
    }

    alternates.forEach(function(alt) {
      var item = document.createElement("div");
      item.className = "alternate-item";

      var code = document.createElement("code");
      code.textContent = alt.waLink;

      var btn = document.createElement("button");
      btn.textContent = "Open";
      btn.addEventListener("click", function() {
        window.open(alt.waLink, "_blank");
      });

      item.appendChild(code);
      item.appendChild(btn);
      alternatesList.appendChild(item);
    });
  }

  function parsePhone() {
    var text = phoneInput.value.trim();
    var message = messageInput.value.trim();

    if (!text) {
      hideAll();
      return;
    }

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
        setStatus("INVALID");
        resultSection.classList.add("hidden");
        return;
      }

      currentResult = data;
      setStatus(data.status);

      if (data.best) {
        resultLink.textContent = data.best.waLink;
        resultReason.textContent = data.best.reason;
        resultSection.classList.remove("hidden");
      } else {
        resultSection.classList.add("hidden");
      }

      if (data.needsCountryPicker) {
        countryPicker.classList.remove("hidden");
      } else {
        countryPicker.classList.add("hidden");
      }

      if (data.alternates && data.alternates.length > 0) {
        renderAlternates(data.alternates);
        alternatesSection.classList.remove("hidden");
      } else {
        alternatesSection.classList.add("hidden");
      }
    })
    .catch(function(err) {
      console.error("Parse error:", err);
      setStatus("INVALID");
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

  phoneInput.addEventListener("paste", function() {
    setTimeout(parsePhone, 50);
  });
})();
`;
}
