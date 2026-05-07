import type { Resource } from "i18next";

export const resources = {
  en: {
    translation: {
      language: {
        label: "Language",
        english: "English",
        french: "Français",
      },
      home: {
        eyebrow: "DevSniff Starter",
        title: "A coded foundation for the API capture and mockup workflow.",
        description:
          "DevSniff is a next-generation Chrome extension designed specifically for Fullstack and Front-end developers. It transforms tedious network inspection into a seamless One-Click code generation experience.",
        badges: {
          sessionCapture: "Session capture",
          requestExplorer: "Request explorer",
          smartCleaning: "Smart cleaning",
          codeGeneration: "Code generation",
        },
        cards: {
          wired: {
            kicker: "What the starter already includes",
            title: "Ready to build on",
            copy: "The foundation is already in place: realistic captured requests, shared types, reusable generators, and a panel-like interface ready to evolve into the DevTools product.",
          },
          nextStep: {
            kicker: "What to do Devsniff",
            title: "From API calls to reusable code",
            copy: "DevSniff helps developers capture a page's useful API calls, inspect their structure, and instantly turn them into clean Fetch, Axios, or TypeScript code ready to reuse in a project.",
          },
          architecture: {
            kicker: "Architecture",
            title: "One shared runtime",
            copy: "Filtering, parsing, and code generation live in shared modules so the React starter and the MV3 extension can move forward without drifting apart.",
          },
          workflow: {
            kicker: "Workflow",
            title: "Prototype first, connect later",
            copy: "We can validate the interaction model in the web starter first, then wire the Chrome APIs once the product behavior and copy already feel solid.",
          },
          delivery: {
            kicker: "Delivery",
            title: "Ready for product work",
            copy: "The project is now set up for real network capture, session persistence, localization, and interface polish instead of spending time rebuilding the same foundation.",
          },
        },
      },
      starter: {
        metrics: {
          captured: {
            label: "Captured calls",
            helper: "Mock session in component state",
          },
          visible: {
            label: "Visible after filters",
            helper: "Search + method filter wired",
          },
          headers: {
            label: "Headers kept for codegen",
            helper: "Noise headers removed",
          },
        },
        feed: {
          kicker: "Session Capture",
          title: "API request feed",
          clear: "Clear",
          searchLabel: "Search URL",
          searchPlaceholder: "projects, auth, mockups...",
          methodLabel: "Method",
          methodOptions: {
            all: "All methods",
          },
          emptyTitle: "No request in the current session.",
          emptyBody:
            "The starter keeps everything in memory while the DevTools window is open.",
          restore: "Restore demo session",
          summaryVisible: "{{count}} visible",
        },
        details: {
          kicker: "Request Details",
          title: "Inspect headers, payload, and response",
          empty: "Select a request to display its capture details.",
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
          title: "Fetch, Axios, and TypeScript from one capture",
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
        cards: {
          shared: {
            title: "Shared runtime",
            copy: "The same runtime rules drive filtering, parsing, and formatting so the starter and the extension stay aligned as the product grows.",
          },
          generators: {
            title: "Consistent generators",
            copy: "Fetch, Axios, and TypeScript outputs all come from the same captured request model, which keeps exports stable when the schema evolves.",
          },
          mock: {
            title: "Mock-driven interface",
            copy: "The mock panel lets us validate navigation, detail states, and clipboard behavior immediately before wiring everything to live Chrome traffic.",
          },
        },
      },
    },
  },
  fr: {
    translation: {
      language: {
        label: "Langue",
        english: "English",
        french: "Français",
      },
      home: {
        eyebrow: "Starter DevSniff",
        title: "Une base codée pour le workflow de capture API et de maquettage.",
        description:
          "DevSniff est une extension Chrome de nouvelle génération conçue spécifiquement pour les développeurs Fullstack et Front-end. Elle transforme l'inspection réseau fastidieuse en une expérience fluide de génération de code One-Click.",
        badges: {
          sessionCapture: "Capture de session",
          requestExplorer: "Explorateur de requêtes",
          smartCleaning: "Nettoyage intelligent",
          codeGeneration: "Génération de code",
        },
        cards: {
          wired: {
            kicker: "Ce que le starter inclut déjà",
            title: "Prêt à servir de base",
            copy: "Les fondations sont déjà posées : des requêtes réalistes, des types partagés, des générateurs réutilisables et une interface proche du futur panneau DevTools.",
          },
          nextStep: {
            kicker: "Que faire Devsniff",
            title: "De l'appel API au code réutilisable",
            copy: "DevSniff aide les développeurs à capturer les appels API utiles d'une page, comprendre leur structure et les transformer immédiatement en code propre en Fetch, Axios ou TypeScript, prêt à être réutilisé dans un projet.",
          },
          architecture: {
            kicker: "Architecture",
            title: "Un runtime partagé",
            copy: "Le filtrage, le parsing et la génération de code vivent dans des modules partagés afin que le starter React et l'extension MV3 avancent sans se désaligner.",
          },
          workflow: {
            kicker: "Workflow",
            title: "Prototyper puis brancher",
            copy: "On peut valider l'expérience dans le starter web d'abord, puis brancher les APIs Chrome une fois que le comportement produit et les textes sont déjà solides.",
          },
          delivery: {
            kicker: "Livraison",
            title: "Prêt pour le produit",
            copy: "Le projet est maintenant prêt pour la vraie capture réseau, la persistance de session, la localisation et le polish de l'interface au lieu de reconstruire encore les mêmes bases.",
          },
        },
      },
      starter: {
        metrics: {
          captured: {
            label: "Appels capturés",
            helper: "Session mockée dans l'état React",
          },
          visible: {
            label: "Visibles après filtres",
            helper: "Recherche + filtre de méthode branchés",
          },
          headers: {
            label: "Headers gardés pour le codegen",
            helper: "Bruit navigateur supprimé",
          },
        },
        feed: {
          kicker: "Capture de session",
          title: "Flux de requêtes API",
          clear: "Vider",
          searchLabel: "Rechercher une URL",
          searchPlaceholder: "projects, auth, mockups...",
          methodLabel: "Méthode",
          methodOptions: {
            all: "Toutes",
          },
          emptyTitle: "Aucune requête dans la session courante.",
          emptyBody:
            "Le starter garde tout en mémoire tant que la fenêtre DevTools reste ouverte.",
          restore: "Restaurer la session de démo",
          summaryVisible: "{{count}} visibles",
        },
        details: {
          kicker: "Détails de requête",
          title: "Inspecter les headers, le payload et la réponse",
          empty: "Sélectionne une requête pour afficher ses détails de capture.",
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
          title: "Fetch, Axios et TypeScript à partir d'une capture",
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
        cards: {
          shared: {
            title: "Runtime partagé",
            copy: "Les mêmes règles pilotent le filtrage, le parsing et le formatage afin que le starter et l'extension restent alignés à mesure que le produit évolue.",
          },
          generators: {
            title: "Générateurs cohérents",
            copy: "Les sorties Fetch, Axios et TypeScript partent du même modèle de requête capturée, ce qui garde les exports stables quand le schéma évolue.",
          },
          mock: {
            title: "Interface pilotée par des mocks",
            copy: "Le panneau mocké permet de valider tout de suite la navigation, les états de détail et le comportement de copie avant de brancher le trafic Chrome réel.",
          },
        },
      },
    },
  },
} satisfies Resource;
