export interface FAQ {
  question: string;
  answer: string;
  keywords: string[]; // Keywords that match this FAQ
}

export const FAQs: FAQ[] = [
  {
    question: "What is SpeechAI?",
    answer: "SpeechAI is an AI-powered platform that transforms speech and text. It offers various services including text-to-text conversion, text-to-speech, speech-to-text, and speech-to-speech transformations using advanced AI models.",
    keywords: ["what", "is", "speechai", "what is", "platform", "service", "about"]
  },
  {
    question: "How do I get started?",
    answer: "To get started, create an account by signing up. Once you're logged in, you can access various AI services from the dashboard. Choose the service you need (text-to-text, text-to-speech, etc.) and start using it right away!",
    keywords: ["get started", "start", "begin", "how", "signup", "sign up", "register", "new user", "getting started"]
  },
  {
    question: "What subscription plans are available?",
    answer: "SpeechAI offers multiple subscription plans to suit your needs. Plans typically include Free, Basic, Pro, and Enterprise tiers, each with different usage limits and features. Visit the Billing page to see current plans and pricing.",
    keywords: ["plan", "plans", "subscription", "pricing", "price", "cost", "tier", "billing", "free", "pro", "enterprise"]
  },
  {
    question: "How do I upgrade my plan?",
    answer: "To upgrade your plan, go to the Billing page from your dashboard. You can view available plans and purchase the one that suits your needs. For paid plans, you'll need to submit billing details which will be reviewed by our admin team.",
    keywords: ["upgrade", "change plan", "purchase", "buy", "subscription", "billing", "payment"]
  },
  {
    question: "What are the usage limits?",
    answer: "Usage limits depend on your subscription plan. Each plan has daily request limits for different modules (text-to-text, text-to-speech, etc.). You can check your current usage and limits on the Dashboard page.",
    keywords: ["limit", "limits", "usage", "quota", "requests", "daily", "restriction", "how many"]
  },
  {
    question: "How do I check my usage?",
    answer: "You can check your current usage and limits on the Dashboard page. It shows your usage statistics, remaining requests, and per-module breakdown of your consumption.",
    keywords: ["usage", "check", "view", "statistics", "stats", "dashboard", "remaining", "how much"]
  },
  {
    question: "How do I reset my password?",
    answer: "Currently, password reset functionality is available through the login page. If you've forgotten your password, please contact support for assistance with account recovery.",
    keywords: ["password", "reset", "forgot", "change password", "recover", "account recovery"]
  },
  {
    question: "What is an API key?",
    answer: "An API key is a unique identifier that allows you to access SpeechAI services programmatically. You can find your API key in your account settings. Keep it secure and don't share it publicly.",
    keywords: ["api", "api key", "key", "token", "access", "programmatic", "integration"]
  },
  {
    question: "How do I use the live text session?",
    answer: "Live Text Session allows real-time text conversations with AI. Navigate to Services > Live Services > Live Text Session. You can have streaming conversations with AI in real-time using WebSocket connections.",
    keywords: ["live text", "text session", "live", "websocket", "real-time", "conversation"]
  },
  {
    question: "How do I use the live voice session?",
    answer: "Live Voice Session enables real-time voice conversations with AI. Go to Services > Live Services > Live Voice Session. Speak naturally, and the AI will transcribe your speech, generate a response, and speak it back to you.",
    keywords: ["live voice", "voice session", "speech", "audio", "voice conversation", "speak"]
  },
  {
    question: "What services are available?",
    answer: "SpeechAI offers multiple services: Text-to-Text (AI chat), Text-to-Speech (convert text to audio), Speech-to-Text (transcribe audio), Speech-to-Speech (voice transformation), Text-to-GenSpeech, and Live Sessions (real-time conversations).",
    keywords: ["services", "features", "what can", "available", "offer", "list", "modules"]
  },
  {
    question: "How do I contact support?",
    answer: "For support, you can reach out through the contact information provided in your account settings or use the help section. For urgent issues, please email our support team.",
    keywords: ["support", "help", "contact", "assistance", "problem", "issue", "email", "customer service"]
  },
  {
    question: "Can I cancel my subscription?",
    answer: "Yes, you can cancel your subscription at any time. Go to the Billing page and select the cancel subscription option. Your plan will remain active until the end of the current billing period.",
    keywords: ["cancel", "subscription", "unsubscribe", "stop", "end", "remove"]
  },
  {
    question: "How does billing work?",
    answer: "Billing depends on your subscription plan. Free plans have no charges. Paid plans are billed monthly or annually based on your selection. You can view and manage your billing information in the Billing section.",
    keywords: ["billing", "payment", "charge", "invoice", "bill", "subscription", "payment method"]
  },
  {
    question: "What happens when I reach my usage limit?",
    answer: "When you reach your daily usage limit, you'll need to wait until the limit resets (typically at midnight UTC) or upgrade to a higher plan with more limits. You can monitor your usage on the Dashboard.",
    keywords: ["limit reached", "usage exceeded", "quota", "out of", "depleted", "reset", "when reset"]
  }
];

/**
 * Find the best matching FAQ for a user query
 */
export function findFAQMatch(query: string): FAQ | null {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) return null;
  
  // Calculate match score for each FAQ
  const faqScores = FAQs.map(faq => {
    let score = 0;
    const queryWords = normalizedQuery.split(/\s+/);
    
    // Check keyword matches
    for (const keyword of faq.keywords) {
      const keywordLower = keyword.toLowerCase();
      if (normalizedQuery.includes(keywordLower)) {
        score += 2; // Exact keyword match
      }
      
      // Check word-by-word matches
      for (const word of queryWords) {
        if (keywordLower.includes(word) || word.includes(keywordLower)) {
          score += 1;
        }
      }
    }
    
    // Check question similarity
    const questionWords = faq.question.toLowerCase().split(/\s+/);
    for (const qWord of questionWords) {
      if (queryWords.some(q => q === qWord || qWord.includes(q) || q.includes(qWord))) {
        score += 1;
      }
    }
    
    return { faq, score };
  });
  
  // Sort by score and return the best match
  faqScores.sort((a, b) => b.score - a.score);
  const bestMatch = faqScores[0];
  
  // Only return if there's a meaningful match (score > 0)
  return bestMatch && bestMatch.score > 0 ? bestMatch.faq : null;
}

/**
 * Get a default response when no FAQ matches
 */
export function getDefaultResponse(): string {
  return "I'm here to help with FAQs about SpeechAI! Try asking about:\n\n• What SpeechAI is\n• Getting started\n• Subscription plans\n• Usage limits\n• Available services\n• Account management\n\nIf you need more specific help, please contact our support team.";
}

