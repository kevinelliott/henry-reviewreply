export type Sentiment = "positive" | "negative" | "mixed";
export type Tone = "professional" | "empathetic" | "assertive" | "apologetic" | "appreciative";
export type BusinessType =
  | "restaurant"
  | "hotel"
  | "retail"
  | "medical"
  | "salon"
  | "auto"
  | "legal"
  | "realestate"
  | "fitness"
  | "home_services"
  | "other";

export interface GenerateParams {
  review: string;
  businessName: string;
  businessType: BusinessType;
  tone: Tone;
  templateIndex?: number;
}

export interface GenerateResult {
  response: string;
  sentiment: Sentiment;
  topics: string[];
  templateVariant: number;
  totalVariants: number;
}

interface BusinessContext {
  guestWord: string;
  serviceWord: string;
  visitWord: string;
  contactPhrase: string;
}

export function analyzeSentiment(text: string): Sentiment {
  const lower = text.toLowerCase();
  const negativeWords = [
    "terrible", "awful", "horrible", "worst", "never again", "rude",
    "unprofessional", "disappointed", "waste", "overpriced", "dirty",
    "slow", "ignored", "disrespectful", "cold", "stale", "wrong", "bad",
    "poor", "unacceptable", "ridiculous", "1 star", "0 stars"
  ];
  const positiveWords = [
    "amazing", "excellent", "outstanding", "fantastic", "wonderful", "great",
    "love", "best", "perfect", "delicious", "exceptional", "superb",
    "5 stars", "4 stars", "awesome", "brilliant", "incredible"
  ];

  let negCount = 0;
  let posCount = 0;

  for (const word of negativeWords) {
    if (lower.includes(word)) negCount++;
  }
  for (const word of positiveWords) {
    if (lower.includes(word)) posCount++;
  }

  if (negCount > 0 && posCount > 0) return "mixed";
  if (negCount > 0) return "negative";
  if (posCount > 0) return "positive";
  return "mixed";
}

export function detectTopics(text: string): string[] {
  const lower = text.toLowerCase();
  const topics: string[] = [];

  const topicPatterns: Record<string, string[]> = {
    wait_time: ["wait", "waited", "slow", "took forever", "hour", "minutes", "delay"],
    staff_rudeness: ["rude", "disrespectful", "attitude", "unprofessional", "ignored", "dismissive", "condescending", "unfriendly", "mean", "hostile"],
    pricing: ["expensive", "overpriced", "price", "cost", "charge", "bill", "value", "worth", "pricey"],
    quality: ["quality", "broken", "defective", "wrong", "incorrect", "poor quality"],
    cleanliness: ["dirty", "filthy", "disgusting", "hygiene", "sanitation", "smell", "odor", "pest"],
    food: ["food", "meal", "dish", "taste", "flavor", "cold food", "stale", "raw", "undercooked", "overcooked", "bland", "menu"],
    communication: ["no response", "didnt call back", "no one answered", "voicemail", "unreachable", "follow up", "email ignored"],
    booking: ["appointment", "reservation", "scheduled", "cancel", "rescheduled", "no show", "double booked"],
    policy: ["refund", "return", "exchange", "warranty", "refused", "policy"],
    noise: ["noisy", "loud", "noise", "volume", "music", "crowded"],
    parking: ["parking", "park", "lot", "garage", "tow", "accessible"],
  };

  for (const [topic, keywords] of Object.entries(topicPatterns)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        topics.push(topic);
        break;
      }
    }
  }

  return topics;
}

function getBusinessContext(type: BusinessType): BusinessContext {
  const contexts: Record<BusinessType, BusinessContext> = {
    restaurant: {
      guestWord: "guest",
      serviceWord: "dining experience",
      visitWord: "visit",
      contactPhrase: "speak with our manager directly",
    },
    hotel: {
      guestWord: "guest",
      serviceWord: "stay",
      visitWord: "stay",
      contactPhrase: "contact our front desk",
    },
    retail: {
      guestWord: "customer",
      serviceWord: "shopping experience",
      visitWord: "visit",
      contactPhrase: "speak with our store manager",
    },
    medical: {
      guestWord: "patient",
      serviceWord: "appointment",
      visitWord: "appointment",
      contactPhrase: "contact our patient care coordinator",
    },
    salon: {
      guestWord: "client",
      serviceWord: "service",
      visitWord: "appointment",
      contactPhrase: "speak with our salon director",
    },
    auto: {
      guestWord: "customer",
      serviceWord: "service appointment",
      visitWord: "visit",
      contactPhrase: "speak with our service manager",
    },
    legal: {
      guestWord: "client",
      serviceWord: "consultation",
      visitWord: "meeting",
      contactPhrase: "contact our client relations team",
    },
    realestate: {
      guestWord: "client",
      serviceWord: "experience",
      visitWord: "meeting",
      contactPhrase: "reach out to our team directly",
    },
    fitness: {
      guestWord: "member",
      serviceWord: "experience",
      visitWord: "visit",
      contactPhrase: "speak with our facility manager",
    },
    home_services: {
      guestWord: "customer",
      serviceWord: "service",
      visitWord: "appointment",
      contactPhrase: "contact our service coordinator",
    },
    other: {
      guestWord: "customer",
      serviceWord: "experience",
      visitWord: "visit",
      contactPhrase: "contact us directly",
    },
  };
  return contexts[type];
}

function fillTemplate(
  template: string,
  businessName: string,
  ctx: BusinessContext
): string {
  return template
    .replace(/{{businessName}}/g, businessName)
    .replace(/{{guestWord}}/g, ctx.guestWord)
    .replace(/{{serviceWord}}/g, ctx.serviceWord)
    .replace(/{{visitWord}}/g, ctx.visitWord)
    .replace(/{{contactPhrase}}/g, ctx.contactPhrase);
}

// ────────────────────────── NEGATIVE TEMPLATES ──────────────────────────

type ToneMap = Partial<Record<Tone, string[]>>;

const negativeTemplates: Record<string, ToneMap> = {
  wait_time: {
    professional: [
      "Thank you for sharing your experience at {{businessName}}. We sincerely apologize that wait times during your {{visitWord}} did not meet our standards. We actively review our scheduling and staffing to ensure {{guestWord}}s like yourself receive prompt service. Please {{contactPhrase}} so we can personally address your concerns.",
    ],
    empathetic: [
      "We hear you, and we are truly sorry for the long wait you experienced at {{businessName}}. Your time is incredibly valuable, and we understand how frustrating it is when things do not run smoothly. This is not the experience we want for our {{guestWord}}s. Please {{contactPhrase}} and we would love to make it up to you.",
    ],
    assertive: [
      "Long wait times are not acceptable at {{businessName}}, and we own that. We have already flagged your experience with our operations team and are reviewing our staffing and process flow. Thank you for holding us accountable. Please {{contactPhrase}} and we will demonstrate our true standard of service.",
    ],
    apologetic: [
      "We are deeply sorry for the wait you experienced at {{businessName}}. This is not how we want any {{guestWord}} to feel, and we are genuinely embarrassed that we let you down. We are making immediate improvements. We would be grateful for the chance to make this right — please {{contactPhrase}}.",
    ],
    appreciative: [
      "Thank you for bringing this to our attention. We genuinely appreciate every piece of feedback because it helps us grow. We are sorry the wait at {{businessName}} was not up to standard, and we promise to take this seriously. We would love to show you a much better visit next time.",
    ],
  },

  staff_rudeness: {
    professional: [
      "Thank you for bringing this to our attention at {{businessName}}. Every member of our team is held to the highest standards of courtesy and professionalism. This feedback has been escalated to our management team for immediate review. We would appreciate the opportunity to speak with you — please {{contactPhrase}} at your earliest convenience.",
    ],
    empathetic: [
      "We are truly sorry that a member of our team made you feel disrespected at {{businessName}}. No one should ever leave feeling that way, and we completely understand your frustration. Every {{guestWord}} deserves warmth and care, and we clearly failed you. We would love to personally make this right — please {{contactPhrase}}.",
    ],
    assertive: [
      "The behavior you described is not tolerated at {{businessName}}, and we want to be direct about that. We have taken your review to leadership and are addressing it immediately. We appreciate you holding us accountable. Please {{contactPhrase}} — we take this very seriously.",
    ],
    apologetic: [
      "We are deeply, deeply sorry for how you were treated at {{businessName}}. The experience you described is absolutely unacceptable, and we are mortified that this happened. Our management team is treating this with the highest urgency. We would be honored if you would give us another opportunity to show you the respectful service you deserve.",
    ],
    appreciative: [
      "Thank you for speaking up. Feedback like yours is what helps us hold our team to a higher standard at {{businessName}}. We are sorry you experienced this and want you to know it is being addressed. We appreciate your patience and would love the chance to show you a much better experience.",
    ],
  },

  pricing: {
    professional: [
      "Thank you for your candid feedback regarding pricing at {{businessName}}. We understand value is critically important, and we take these concerns seriously. Our pricing reflects the quality of expertise and service we provide, but we genuinely appreciate the perspective. We would welcome a chance to discuss further — please {{contactPhrase}}.",
    ],
    empathetic: [
      "We hear you, and we completely understand that pricing is a real concern. Thank you for being honest about your experience at {{businessName}}. We never want any {{guestWord}} to leave feeling they did not get their money's worth. Please {{contactPhrase}} — we want to hear more.",
    ],
    assertive: [
      "We appreciate the feedback. At {{businessName}}, our pricing reflects the quality, expertise, and care we put into every {{serviceWord}} — but we also believe you deserve to understand exactly what you are paying for. If that was not made clear, that is on us. Please {{contactPhrase}}.",
    ],
    apologetic: [
      "We are truly sorry that your experience at {{businessName}} did not feel worth the investment. That matters to us enormously. We would love the chance to make this right and show you the full value we are capable of delivering. Please {{contactPhrase}} and let us talk.",
    ],
  },

  quality: {
    professional: [
      "Thank you for your review of {{businessName}}. We are sorry to hear that the quality of your {{serviceWord}} did not meet expectations. Delivering consistently excellent results is our primary commitment, and we clearly fell short. We are reviewing your feedback with our team. We would welcome the opportunity to make this right — please {{contactPhrase}}.",
    ],
    empathetic: [
      "We are genuinely sorry that the quality was not what you expected at {{businessName}}. You came to us with a need, and we did not deliver — that is disappointing for us to hear, and we can only imagine how it felt for you. Please know this is not the standard we hold ourselves to. We would love another chance to show you what we are truly capable of.",
    ],
    assertive: [
      "Quality is the foundation of everything we do at {{businessName}}, and your feedback tells us we missed the mark. We have flagged this for immediate review with our team. This is exactly the kind of feedback that drives us to improve. Please {{contactPhrase}} so we can address this directly.",
    ],
    apologetic: [
      "We are so sorry the quality of your experience at {{businessName}} was not what it should have been. We take great pride in what we do, and falling short for you is genuinely upsetting. Please allow us the opportunity to make this right — {{contactPhrase}} and we will personally ensure your next experience is exceptional.",
    ],
    appreciative: [
      "Thank you for the honest review. Feedback like yours is exactly what we need to stay sharp and keep improving at {{businessName}}. We are sorry the quality was not there this time. We would genuinely love the chance to prove ourselves — please do not hesitate to reach out.",
    ],
  },

  cleanliness: {
    professional: [
      "Thank you for your feedback regarding your {{visitWord}} to {{businessName}}. Cleanliness and sanitation are absolute priorities for us, and we are concerned to hear this. We have immediately flagged this with our operations team. We take hygiene standards very seriously and would welcome the chance to speak with you — please {{contactPhrase}}.",
    ],
    empathetic: [
      "We are truly sorry and genuinely embarrassed that cleanliness was an issue during your {{visitWord}} to {{businessName}}. We have zero tolerance for this, and we completely understand your concern. We are taking this very seriously and addressing it immediately. Please give us another chance to show you a much better experience.",
    ],
    assertive: [
      "Cleanliness issues are completely unacceptable at {{businessName}}, and we are treating this with the urgency it deserves. Our management team is conducting a full review right now. Thank you for holding us accountable.",
    ],
    apologetic: [
      "We are sincerely and deeply sorry for the cleanliness issue you encountered at {{businessName}}. There is simply no excuse for this, and we are mortified that this was your experience. This is being addressed with the highest priority. We hope you will allow us to earn back your trust.",
    ],
  },

  communication: {
    professional: [
      "Thank you for your feedback about communication at {{businessName}}. Timely, clear communication is a cornerstone of great service, and we understand how frustrating it is when that falls short. We are reviewing our processes to ensure this does not happen again. Please {{contactPhrase}} directly and we will prioritize your inquiry.",
    ],
    empathetic: [
      "We are so sorry for the frustration caused by poor communication at {{businessName}}. Not hearing back when you are trying to get something resolved is incredibly stressful, and we completely understand. This is on us. Please reach out directly to {{contactPhrase}} — we want to make sure you get the attention you deserve.",
    ],
    assertive: [
      "Communication failures are not acceptable at {{businessName}}, and we own that. Your review has been escalated to our management team for immediate action. We are implementing clearer response protocols. Please contact us directly — we want to resolve this for you personally.",
    ],
    apologetic: [
      "We are deeply sorry for the breakdown in communication you experienced with {{businessName}}. We can only imagine how frustrating it was not to get a timely response. Please know we are addressing this directly, and we would be so grateful for the chance to make it right. {{contactPhrase}} and we will personally ensure you receive prompt attention.",
    ],
  },

  booking: {
    professional: [
      "Thank you for letting us know about your scheduling experience at {{businessName}}. We sincerely apologize for the confusion and any inconvenience caused. Scheduling reliability is something our {{guestWord}}s depend on, and we take booking issues very seriously. We have flagged this for review. Please {{contactPhrase}} and we will make this right.",
    ],
    empathetic: [
      "We are truly sorry about the booking issue you experienced with {{businessName}}. Having your time wasted due to a scheduling error is incredibly frustrating, and we take full responsibility. Please reach out to {{contactPhrase}} directly — we want to make this up to you.",
    ],
    apologetic: [
      "We are so sorry for the booking confusion at {{businessName}}. Wasting your time is simply unacceptable, and we are embarrassed this happened. This has been flagged for immediate process review. We would be honored to make this right — please {{contactPhrase}} so we can personally take care of you.",
    ],
  },

  policy: {
    professional: [
      "Thank you for sharing your experience with our policy at {{businessName}}. We understand that policies can sometimes feel frustrating, and we are reviewing how our policies are communicated and applied. We would welcome the chance to discuss your specific situation — please {{contactPhrase}}.",
    ],
    empathetic: [
      "We are sorry that our policy created such a frustrating experience during your {{visitWord}} to {{businessName}}. We understand policies can feel impersonal, and your feelings about this are completely valid. We would genuinely like to understand your experience better — please {{contactPhrase}} so we can review this together.",
    ],
    apologetic: [
      "We are truly sorry for the frustration caused by our policy during your {{visitWord}} to {{businessName}}. We never want a policy to feel like it is working against our {{guestWord}}s. Please {{contactPhrase}} so we can look at this again with fresh eyes.",
    ],
  },

  noise: {
    professional: [
      "Thank you for your feedback about the atmosphere during your {{visitWord}} to {{businessName}}. We understand that a comfortable environment is essential, and we are sorry the noise level detracted from your experience. We are actively reviewing our layout and volume management to create a better environment. We would welcome the chance to host you again under improved conditions.",
    ],
    empathetic: [
      "We are sorry the noise level at {{businessName}} made your experience uncomfortable. We know how much atmosphere can impact how you feel about your {{visitWord}}, and we did not deliver the environment you deserved. We are working on this and would love another chance to show you what we can do.",
    ],
    apologetic: [
      "We apologize sincerely for the noise issue you experienced at {{businessName}}. Creating a comfortable, enjoyable atmosphere is something we care deeply about, and we clearly fell short. Your feedback is helping us make immediate improvements. We hope you will give us another chance.",
    ],
  },

  parking: {
    professional: [
      "Thank you for your feedback about parking during your {{visitWord}} to {{businessName}}. We understand that accessibility and convenient parking are important, and we are sorry this created a challenge. We are exploring options to improve parking availability for our {{guestWord}}s. We appreciate your patience and your business.",
    ],
    empathetic: [
      "We completely understand how frustrating parking challenges can be — especially when you are already looking forward to your {{visitWord}}! We are sorry that parking added stress to your experience at {{businessName}}. We will do what we can to communicate options better going forward.",
    ],
    apologetic: [
      "We are sorry for the parking difficulty you experienced at {{businessName}}. We know that accessibility and convenience matter, and we regret that this was an issue for you. We are looking into how we can better serve our {{guestWord}}s in this regard.",
    ],
  },

  general_negative: {
    professional: [
      "Thank you for taking the time to share your experience at {{businessName}}. We are sorry that your {{visitWord}} did not reflect the high standards we set for ourselves. Your feedback has been shared with our management team for immediate review. We would welcome the opportunity to discuss this further and make things right — please {{contactPhrase}} at your convenience.",
      "We appreciate your candid review of {{businessName}} and sincerely apologize that your experience fell short of expectations. Every {{guestWord}} deserves exceptional service, and it is clear we did not deliver that for you. We are committed to making necessary improvements. Please {{contactPhrase}} — we would genuinely like another opportunity to earn your trust.",
    ],
    empathetic: [
      "We are really sorry that your experience at {{businessName}} was not what you hoped for. Your feelings matter to us, and the last thing we ever want is for a {{guestWord}} to leave feeling let down. We hear you, and we are taking this seriously. Please reach out — we want to make this right.",
      "Thank you for sharing this with us. We genuinely care about every {{guestWord}}'s experience at {{businessName}}, and reading your review was difficult because we can feel the frustration. We want to do better, and your feedback is helping us get there. Please give us another chance.",
    ],
    apologetic: [
      "We are sincerely and deeply sorry for the experience you had at {{businessName}}. You deserved so much better, and we let you down. Please know that your review is driving real action within our team. We would be so grateful for the chance to make this right — please do not hesitate to reach out.",
    ],
  },
};

// ────────────────────────── POSITIVE TEMPLATES ──────────────────────────

const positiveTemplates: Record<string, ToneMap> = {
  general_positive: {
    professional: [
      "Thank you so much for your wonderful review of {{businessName}}! We are thrilled to hear that you had such a positive experience, and your kind words mean a great deal to our entire team. We look forward to welcoming you back soon.",
      "What a wonderful review to receive — thank you! At {{businessName}}, we work hard every day to create exceptional experiences for our {{guestWord}}s, and hearing that it made a difference for you is incredibly rewarding. We look forward to serving you again.",
      "Thank you for this glowing review of {{businessName}}! Your positive experience is exactly what we strive for, and we are so glad we delivered. We will be sure to share your kind words with our team. See you again soon!",
    ],
    empathetic: [
      "This review genuinely made our day at {{businessName}} — thank you so much! We pour a lot of care and heart into what we do, and knowing it resonated with you means everything. We cannot wait to see you again!",
    ],
    appreciative: [
      "We are so grateful for your lovely review of {{businessName}}! Every member of our team works hard to create moments like the one you described, and your words are the ultimate reward. Thank you from the bottom of our hearts — please come back soon!",
    ],
  },

  food_praise: {
    professional: [
      "Thank you for the kind words about our food at {{businessName}}! Our culinary team works tirelessly to craft dishes that delight, and your review means the world to them. We hope to have the pleasure of serving you again very soon.",
      "We are so glad the food exceeded your expectations at {{businessName}}! Our kitchen takes great pride in every plate, and hearing that it made an impression is incredibly gratifying. Please come back and try more of our menu!",
    ],
    empathetic: [
      "Knowing our food made your experience special at {{businessName}} is the best feeling! Our team puts so much love into every dish, and we are so happy it showed. Please come back soon — there is always more to discover!",
    ],
  },

  staff_praise: {
    professional: [
      "Thank you for recognizing our team at {{businessName}}! Our staff is the heart of everything we do, and your acknowledgment will be shared with the whole team. Knowing their dedication made a difference is the greatest compliment we can receive.",
      "We are so grateful you highlighted our team in your review! At {{businessName}}, we invest deeply in our people because great service starts with great people. Your kind words will be passed along — they will be absolutely thrilled.",
    ],
    empathetic: [
      "Your review means so much to our team at {{businessName}} — genuinely. They work incredibly hard and care deeply about every person who walks through our door. Hearing that it came through for you is the best possible reward. Thank you!",
    ],
    appreciative: [
      "On behalf of the entire team at {{businessName}}, thank you! Your recognition of our staff is the kind of feedback we treasure most. They give their best every single day, and knowing it is appreciated means the world.",
    ],
  },

  atmosphere_praise: {
    professional: [
      "Thank you for noticing the atmosphere at {{businessName}}! Creating the right environment is something we invest in deeply, and it is incredibly gratifying to know it contributed positively to your experience. We hope to see you back soon!",
    ],
    empathetic: [
      "We love hearing that the vibe was right at {{businessName}}! Atmosphere is something we think about constantly, so knowing you felt it is so rewarding. Please come back anytime — we would love to have you!",
    ],
    appreciative: [
      "Thank you for appreciating the atmosphere we have created at {{businessName}}! It takes a lot of thought and care, and your recognition makes it all worthwhile. We hope to have you back very soon!",
    ],
  },
};

// ────────────────────────── MIXED TEMPLATES ──────────────────────────

const mixedTemplates: Record<string, ToneMap> = {
  mixed_general: {
    professional: [
      "Thank you for taking the time to share your candid feedback about {{businessName}}. We are glad to hear that parts of your {{visitWord}} met your expectations, and we genuinely appreciate you pointing out the areas where we fell short. Your feedback is invaluable in helping us improve. We would welcome the opportunity to speak with you further — please {{contactPhrase}}.",
      "We appreciate the balanced and thoughtful review you left for {{businessName}}. It is always meaningful to hear what we are doing well — and equally — where we have room to grow. We are taking your concerns seriously and will review the aspects of your experience that were less than ideal.",
    ],
    empathetic: [
      "Thank you for sharing your experience so honestly. We are glad there were highlights during your {{visitWord}} to {{businessName}}, and we are truly sorry for the parts that did not live up to your expectations. Your feedback helps us grow, and we genuinely appreciate you taking the time.",
    ],
    assertive: [
      "Thank you for the balanced review of {{businessName}}. We are glad aspects of your {{visitWord}} hit the mark — and we are equally taking note of what did not. That is the feedback that keeps us sharp. We will address the shortcomings you identified. If you would like to discuss further, please {{contactPhrase}}.",
    ],
    appreciative: [
      "We sincerely appreciate this thoughtful and balanced review of {{businessName}}. Your positive comments are encouraging, and your honest critique is exactly what we need to improve. Thank you for taking the time — we would love the chance to make your next experience a perfect one.",
    ],
  },

  mixed_service: {
    professional: [
      "Thank you for your review of {{businessName}}. We are pleased that you had some positive moments during your {{visitWord}}, and we sincerely apologize for the service-related issues you encountered. Consistent, excellent service is a standard we hold ourselves to, and your feedback helps us identify where we need to focus. Please {{contactPhrase}}.",
    ],
    empathetic: [
      "We appreciate you sharing the full picture of your experience at {{businessName}}. We are so glad some things went well — and genuinely sorry about the service issues you encountered. You deserved consistency throughout, and we let you down. Please reach out — we want to make this right.",
    ],
    apologetic: [
      "Thank you for this honest review. We are sorry that service issues impacted what could have been a fully positive experience at {{businessName}}. We truly value your patronage and would love the chance to show you a better visit. Please {{contactPhrase}} — we will personally ensure you are taken care of.",
    ],
  },

  mixed_food: {
    professional: [
      "Thank you for this detailed review of your dining experience at {{businessName}}. We are glad some of our dishes impressed you, and we sincerely apologize for the items that did not meet the same standard. Consistency is something our kitchen strives for, and your feedback highlights an area we need to address. We would love to have you back to show you our best.",
    ],
    empathetic: [
      "We appreciate you sharing the full picture of your meal at {{businessName}}. We are so glad some dishes hit the mark — and genuinely sorry the others let you down. Our kitchen team will hear this feedback directly. We would love another chance to delight you fully.",
    ],
  },
};

function pickTemplate(
  bucket: ToneMap,
  tone: Tone,
  index: number
): { template: string; total: number } {
  // Try exact tone first, fall back to any available tone
  const toneVariants = bucket[tone] ?? Object.values(bucket).find((v) => v && v.length > 0);
  const variants = toneVariants ?? [];
  if (variants.length === 0) {
    return { template: "", total: 0 };
  }
  const i = index % variants.length;
  return { template: variants[i], total: variants.length };
}

export function generateResponse(params: GenerateParams): GenerateResult {
  const { review, businessName, businessType, tone, templateIndex = 0 } = params;

  const sentiment = analyzeSentiment(review);
  const topics = detectTopics(review);
  const ctx = getBusinessContext(businessType);

  // Find best matching template bucket based on detected topics
  let chosenBucket: ToneMap | null = null;
  let chosenBucketKey = "";

  if (sentiment === "negative") {
    const topicOrder = [
      "staff_rudeness", "cleanliness", "wait_time", "communication",
      "booking", "quality", "pricing", "policy", "noise", "parking", "food",
    ];
    for (const t of topicOrder) {
      if (topics.includes(t) && negativeTemplates[t]) {
        chosenBucket = negativeTemplates[t];
        chosenBucketKey = t;
        break;
      }
    }
    if (!chosenBucket) {
      chosenBucket = negativeTemplates.general_negative;
      chosenBucketKey = "general_negative";
    }
  } else if (sentiment === "positive") {
    if (topics.includes("food")) {
      chosenBucket = positiveTemplates.food_praise;
      chosenBucketKey = "food_praise";
    } else if (topics.includes("staff_rudeness") === false && review.toLowerCase().includes("staff") || review.toLowerCase().includes("team") || review.toLowerCase().includes("server")) {
      chosenBucket = positiveTemplates.staff_praise;
      chosenBucketKey = "staff_praise";
    } else {
      chosenBucket = positiveTemplates.general_positive;
      chosenBucketKey = "general_positive";
    }
  } else {
    // mixed
    if (topics.includes("food")) {
      chosenBucket = mixedTemplates.mixed_food;
      chosenBucketKey = "mixed_food";
    } else if (topics.some((t) => ["staff_rudeness", "wait_time", "quality"].includes(t))) {
      chosenBucket = mixedTemplates.mixed_service;
      chosenBucketKey = "mixed_service";
    } else {
      chosenBucket = mixedTemplates.mixed_general;
      chosenBucketKey = "mixed_general";
    }
  }

  void chosenBucketKey;

  const { template, total } = pickTemplate(chosenBucket!, tone, templateIndex);

  const response = template
    ? fillTemplate(template, businessName, ctx)
    : `Thank you for your review of ${businessName}. We appreciate your feedback and are committed to continuously improving our service. Please feel free to reach out to us directly.`;

  return {
    response,
    sentiment,
    topics,
    templateVariant: (templateIndex % (total || 1)) + 1,
    totalVariants: total || 1,
  };
}
