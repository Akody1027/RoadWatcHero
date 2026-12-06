(function () {
  "use strict";

  if (window.__RWH_TOAST_LOADED__) return;
  window.__RWH_TOAST_LOADED__ = true;

  var HARD_ERROR_RE =
    /\b(error|failed|fail|restricted|denied|unable|could not|cannot|can't|invalid|blocked|no longer exists|maximum|only add|not found|wrong|expired)\b/i;
  var SUCCESS_RE =
    /\b(success|successfully|sent!|saved|submitted|accepted|published|completed|closed|renewed|approved|verified|thank you|updated)\b/i;
  var VALIDATION_RE =
    /\b(please\s|enter\s|select\s|fill out|required|must\s|need your|missing|type your)\b/i;

  var ICONS = {
    error:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
    success:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
  };

  function classifyVariant(message, explicitVariant) {
    if (
      explicitVariant === "error" ||
      explicitVariant === "success" ||
      explicitVariant === "info"
    ) {
      return explicitVariant;
    }
    var text = String(message || "");
    if (HARD_ERROR_RE.test(text)) return "error";
    if (SUCCESS_RE.test(text)) return "success";
    if (VALIDATION_RE.test(text)) return "error";
    return "info";
  }

  function getTopShell() {
    try {
      if (
        window.top &&
        window.top !== window &&
        window.top.__RWH_TOAST_SHELL__ &&
        typeof window.top.showGlobalToast === "function"
      ) {
        return window.top;
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById("rwh-global-toast-styles")) return;
    var style = document.createElement("style");
    style.id = "rwh-global-toast-styles";
    style.textContent = [
      "#rwh-toast-stack {",
      "  position: fixed;",
      "  top: calc(14px + env(safe-area-inset-top, 0px));",
      "  left: 50%;",
      "  transform: translateX(-50%);",
      "  width: min(92vw, 420px);",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "  z-index: 10000000;",
      "  pointer-events: none;",
      "  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;",
      "}",
      ".rwh-toast-item {",
      "  pointer-events: auto;",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 11px;",
      "  padding: 13px 14px 13px 16px;",
      "  border-radius: 14px;",
      "  color: #ffffff;",
      "  font-size: 13.5px;",
      "  font-weight: 800;",
      "  line-height: 1.38;",
      "  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.14) inset;",
      "  backdrop-filter: blur(10px);",
      "  -webkit-backdrop-filter: blur(10px);",
      "  opacity: 0;",
      "  transform: translateY(-22px) scale(0.97);",
      "  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;",
      "  word-break: break-word;",
      "}",
      ".rwh-toast-item.rwh-toast-visible {",
      "  opacity: 1;",
      "  transform: translateY(0) scale(1);",
      "}",
      ".rwh-toast-item.rwh-toast-leaving {",
      "  opacity: 0;",
      "  transform: translateY(-18px) scale(0.96);",
      "}",
      ".rwh-toast-info {",
      "  background: rgba(238, 97, 28, 0.96);",
      "}",
      ".rwh-toast-success {",
      "  background: rgba(22, 163, 74, 0.96);",
      "}",
      ".rwh-toast-error {",
      "  background: rgba(220, 38, 38, 0.96);",
      "}",
      ".rwh-toast-icon {",
      "  width: 20px;",
      "  height: 20px;",
      "  flex-shrink: 0;",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "}",
      ".rwh-toast-icon svg {",
      "  width: 20px;",
      "  height: 20px;",
      "  display: block;",
      "}",
      ".rwh-toast-msg {",
      "  flex: 1;",
      "  min-width: 0;",
      "}",
      ".rwh-toast-close {",
      "  width: 26px;",
      "  height: 26px;",
      "  flex-shrink: 0;",
      "  border: none;",
      "  border-radius: 50%;",
      "  background: rgba(255, 255, 255, 0.18);",
      "  color: #ffffff;",
      "  cursor: pointer;",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 0;",
      "  transition: background 0.15s ease;",
      "}",
      ".rwh-toast-close:hover {",
      "  background: rgba(255, 255, 255, 0.3);",
      "}",
      ".rwh-toast-close svg {",
      "  width: 14px;",
      "  height: 14px;",
      "  display: block;",
      "}",
    ].join("\n");

    (document.head || document.documentElement).appendChild(style);
  }

  var pendingQueue = [];

  function ensureStack() {
    if (!document.body) return null;
    injectStyles();
    var stack = document.getElementById("rwh-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "rwh-toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    return stack;
  }

  function dismissToast(el) {
    if (!el || el.dataset.dismissing === "true") return;
    el.dataset.dismissing = "true";
    if (el._rwhTimer) {
      clearTimeout(el._rwhTimer);
      el._rwhTimer = null;
    }
    el.classList.remove("rwh-toast-visible");
    el.classList.add("rwh-toast-leaving");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 320);
  }

  function renderLocalToast(message, variant, durationMs) {
    var cleanText =
      message === undefined || message === null ? "" : String(message).trim();
    if (!cleanText) return;

    var stack = ensureStack();
    if (!stack) {
      pendingQueue.push({
        message: cleanText,
        variant: variant,
        durationMs: durationMs,
      });
      return;
    }

    var resolvedVariant = classifyVariant(cleanText, variant);
    var timeout =
      typeof durationMs === "number" && durationMs > 0
        ? durationMs
        : resolvedVariant === "error"
        ? 4800
        : 3600;

    while (stack.children.length >= 3) {
      dismissToast(stack.lastElementChild);
    }

    var toast = document.createElement("div");
    toast.className = "rwh-toast-item rwh-toast-" + resolvedVariant;

    var iconWrap = document.createElement("span");
    iconWrap.className = "rwh-toast-icon";
    iconWrap.innerHTML = ICONS[resolvedVariant] || ICONS.info;

    var msgWrap = document.createElement("span");
    msgWrap.className = "rwh-toast-msg";
    msgWrap.textContent = cleanText;

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "rwh-toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = ICONS.close;
    closeBtn.addEventListener("click", function () {
      dismissToast(toast);
    });

    toast.appendChild(iconWrap);
    toast.appendChild(msgWrap);
    toast.appendChild(closeBtn);

    if (stack.firstChild) {
      stack.insertBefore(toast, stack.firstChild);
    } else {
      stack.appendChild(toast);
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        toast.classList.add("rwh-toast-visible");
      });
    });

    toast._rwhTimer = setTimeout(function () {
      dismissToast(toast);
    }, timeout);
  }

  window.showGlobalToast = function (message, variant, durationMs) {
    var topShell = getTopShell();
    if (topShell) {
      topShell.showGlobalToast(message, variant, durationMs);
      return;
    }
    renderLocalToast(message, variant, durationMs);
  };

  window.alert = function (message) {
    window.showGlobalToast(message);
  };

  var isTopWindow = false;
  try {
    isTopWindow = window.self === window.top;
  } catch (e) {
    isTopWindow = false;
  }

  if (isTopWindow) {
    window.__RWH_TOAST_SHELL__ = true;

    window.addEventListener("message", function (event) {
      if (!event.data || event.data.action !== "SHOW_GLOBAL_TOAST") return;
      if (
        event.origin &&
        window.location.origin &&
        window.location.origin !== "null" &&
        event.origin !== window.location.origin
      ) {
        return;
      }
      renderLocalToast(
        event.data.message,
        event.data.variant,
        event.data.duration
      );
    });

    function patchIframeWindow(iframe) {
      if (!iframe) return;
      try {
        var childWin = iframe.contentWindow;
        if (!childWin || childWin.__RWH_ALERT_PATCHED__) return;
        childWin.__RWH_ALERT_PATCHED__ = true;
        childWin.showGlobalToast = function (msg, variant, durationMs) {
          renderLocalToast(msg, variant, durationMs);
        };
        childWin.alert = function (msg) {
          renderLocalToast(msg);
        };
      } catch (e) {
        // Cross-origin or local file:// iframe; fails gracefully
      }
    }

    function hookIframeElement(iframe) {
      if (!iframe || iframe.dataset.rwhToastHooked === "true") return;
      iframe.dataset.rwhToastHooked = "true";
      iframe.addEventListener("load", function () {
        patchIframeWindow(iframe);
      });
      patchIframeWindow(iframe);
    }

    function hookAllIframes() {
      var frames = document.querySelectorAll("iframe");
      for (var i = 0; i < frames.length; i++) {
        hookIframeElement(frames[i]);
      }
    }

    function initShellObservers() {
      injectStyles();
      while (pendingQueue.length > 0) {
        var next = pendingQueue.shift();
        renderLocalToast(next.message, next.variant, next.durationMs);
      }
      hookAllIframes();

      if (document.body && typeof MutationObserver !== "undefined") {
        var observer = new MutationObserver(function () {
          hookAllIframes();
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initShellObservers);
    } else {
      initShellObservers();
    }
  } else {
    function flushPendingStandalone() {
      injectStyles();
      while (pendingQueue.length > 0) {
        var next = pendingQueue.shift();
        window.showGlobalToast(next.message, next.variant, next.durationMs);
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", flushPendingStandalone);
    } else {
      flushPendingStandalone();
    }
  }
})();