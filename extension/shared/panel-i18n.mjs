const DEFAULT_LOCALE = "en";

const MESSAGES = {
  en: {
    documentTitle: "DevSniff Panel",
    hero: {
      title: "Capture APIs, inspect payloads, generate clean code.",
      copy: "The panel is connected to the current inspected tab through the DevTools bridge and keeps its session in the extension worker.",
      bridgeConnecting: "Connecting DevTools bridge...",
      bridgeLive: "Bridge live on tab #{{tabId}}",
      bridgeOffline: "Bridge offline",
    },
    metrics: {
      captured: {
        label: "Captured calls",
        helper: "Worker session memory",
      },
      visible: {
        label: "Visible after filters",
        helper: "Search + method + API only",
      },
      headers: {
        label: "Headers kept for codegen",
        helper: "Browser noise removed",
      },
    },
    toolbar: {
      searchLabel: "Search URL",
      searchPlaceholder: "projects, auth, graphql...",
      methodLabel: "Method",
      methodAll: "All methods",
      apiOnly: "API only",
      clear: "Clear",
    },
    feed: {
      kicker: "Session Capture",
      title: "Request feed",
      summaryVisible: "{{count}} visible",
      emptyFiltered:
        "No request matches the current filters. Open DevTools Network activity or relax the filters.",
    },
    details: {
      kicker: "Request Details",
      emptyTitle: "Select a request",
      emptyBody: "Select a request to inspect headers, payload, and response.",
      noContent: "No content captured.",
      tabs: {
        headers: "headers",
        payload: "payload",
        response: "response",
      },
      headersBlock: {
        requestTitle: "# Request headers",
        responseTitle: "# Response headers",
        emptyRequest: "No request headers captured.",
        emptyResponse: "No response headers captured.",
      },
    },
    codegen: {
      kicker: "Code Generation",
      title: "Fetch, Axios, TypeScript",
      empty: "Select a request to generate code.",
      unlock: "Select a request to unlock clipboard export.",
      formats: {
        fetch: "fetch",
        axios: "axios",
        typescript: "typescript",
      },
    },
    copy: {
      button: {
        idle: "Copy {{format}}",
        copying: "Copying {{format}}...",
        copied: "Copied {{format}}",
        error: "Retry {{format}}",
      },
      message: {
        idle: "Ready to copy a clean {{format}} snippet.",
        copying: "Copying the clean {{format}} snippet to your clipboard...",
        copied: "The {{format}} snippet is now in your clipboard.",
        error: "Clipboard access failed. Try again or check the browser permission.",
      },
    },
    responseKind: {
      json: "JSON",
      text: "Text",
      empty: "Empty",
    },
    requests: {
      fallbackLabel: "Captured request",
    },
  },
  fr: {
    documentTitle: "Panneau DevSniff",
    hero: {
      title: "Capture les APIs, inspecte les payloads et génère un code propre.",
      copy: "Le panneau est relié à l'onglet inspecté via le bridge DevTools et conserve sa session dans le worker de l'extension.",
      bridgeConnecting: "Connexion au bridge DevTools...",
      bridgeLive: "Bridge actif sur l'onglet n°{{tabId}}",
      bridgeOffline: "Bridge hors ligne",
    },
    metrics: {
      captured: {
        label: "Appels capturés",
        helper: "Session gardée dans le worker",
      },
      visible: {
        label: "Visibles après filtres",
        helper: "Recherche + méthode + filtre API",
      },
      headers: {
        label: "Headers gardés pour le codegen",
        helper: "Bruit navigateur supprimé",
      },
    },
    toolbar: {
      searchLabel: "Rechercher une URL",
      searchPlaceholder: "projects, auth, graphql...",
      methodLabel: "Méthode",
      methodAll: "Toutes",
      apiOnly: "API seules",
      clear: "Vider",
    },
    feed: {
      kicker: "Capture de session",
      title: "Flux de requêtes",
      summaryVisible: "{{count}} visibles",
      emptyFiltered:
        "Aucune requête ne correspond aux filtres actifs. Génère du trafic dans Network ou assouplis les filtres.",
    },
    details: {
      kicker: "Détails de requête",
      emptyTitle: "Sélectionne une requête",
      emptyBody: "Sélectionne une requête pour inspecter les headers, le payload et la réponse.",
      noContent: "Aucun contenu capturé.",
      tabs: {
        headers: "headers",
        payload: "payload",
        response: "response",
      },
      headersBlock: {
        requestTitle: "# Headers de requête",
        responseTitle: "# Headers de réponse",
        emptyRequest: "Aucun header de requête capturé.",
        emptyResponse: "Aucun header de réponse capturé.",
      },
    },
    codegen: {
      kicker: "Génération de code",
      title: "Fetch, Axios, TypeScript",
      empty: "Sélectionne une requête pour générer du code.",
      unlock: "Sélectionne une requête pour activer l'export presse-papiers.",
      formats: {
        fetch: "fetch",
        axios: "axios",
        typescript: "typescript",
      },
    },
    copy: {
      button: {
        idle: "Copier {{format}}",
        copying: "Copie de {{format}}...",
        copied: "{{format}} copié",
        error: "Réessayer {{format}}",
      },
      message: {
        idle: "Prêt à copier un snippet {{format}} propre.",
        copying: "Copie du snippet {{format}} propre dans le presse-papiers...",
        copied: "Le snippet {{format}} est maintenant dans ton presse-papiers.",
        error: "L'accès au presse-papiers a échoué. Réessaie ou vérifie la permission du navigateur.",
      },
    },
    responseKind: {
      json: "JSON",
      text: "Texte",
      empty: "Vide",
    },
    requests: {
      fallbackLabel: "Requête capturée",
    },
  },
};

export function resolveLocale(input) {
  if (typeof input !== "string") {
    return DEFAULT_LOCALE;
  }

  return input.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function detectLocale() {
  try {
    const chromeLocale = globalThis.chrome?.i18n?.getUILanguage?.();

    if (chromeLocale) {
      return resolveLocale(chromeLocale);
    }
  } catch {}

  return resolveLocale(globalThis.navigator?.language);
}

export function interpolate(template, values = {}) {
  return Object.entries(values).reduce((output, [key, value]) => {
    return output.replaceAll(`{{${key}}}`, String(value));
  }, String(template ?? ""));
}

export function getPanelMessages(locale) {
  return MESSAGES[resolveLocale(locale)] ?? MESSAGES[DEFAULT_LOCALE];
}
