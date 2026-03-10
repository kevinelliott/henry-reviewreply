// ReviewReply Analysis Engine
// Analyzes reviews, extracts complaints, determines sentiment, generates responses

export interface ReviewAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative';
  sentimentScore: number; // -100 to 100
  complaints: Complaint[];
  praises: string[];
  tone: 'angry' | 'disappointed' | 'constructive' | 'neutral' | 'happy' | 'ecstatic';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  customerType: 'first-timer' | 'regular' | 'loyal' | 'unknown';
  keyPhrases: string[];
}

export interface Complaint {
  category: string;
  detail: string;
  severity: 'minor' | 'moderate' | 'severe';
  actionable: boolean;
}

export interface GeneratedResponse {
  response: string;
  tone: string;
  wordCount: number;
  actionItems: ActionItem[];
  alternativeResponses: { tone: string; response: string }[];
}

export interface ActionItem {
  priority: 'low' | 'medium' | 'high';
  department: string;
  action: string;
  deadline: string;
}

// Complaint category detection patterns
const COMPLAINT_PATTERNS: Record<string, { patterns: RegExp[]; severity: 'minor' | 'moderate' | 'severe'; department: string }> = {
  'Wait Time': {
    patterns: [/wait(ed|ing)?\s+(too\s+)?long/i, /slow\s+service/i, /took\s+forever/i, /hour(s)?\s+(to|for)/i, /\d+\s+min(ute)?s?\s+wait/i, /waited\s+\d+/i],
    severity: 'moderate',
    department: 'Operations'
  },
  'Food Quality': {
    patterns: [/cold\s+food/i, /undercooked/i, /overcooked/i, /bland/i, /stale/i, /not\s+fresh/i, /taste(d|s)?\s+(bad|awful|terrible)/i, /food\s+(was|is)\s+(bad|awful|terrible|disgusting)/i, /raw/i, /burnt/i],
    severity: 'severe',
    department: 'Kitchen'
  },
  'Staff Attitude': {
    patterns: [/rude/i, /unfriendly/i, /attitude/i, /ignored/i, /disrespectful/i, /unprofessional/i, /didn.t\s+care/i, /couldn.t\s+be\s+bothered/i, /dismissive/i],
    severity: 'severe',
    department: 'Management'
  },
  'Cleanliness': {
    patterns: [/dirty/i, /unclean/i, /filthy/i, /mess/i, /gross/i, /hygiene/i, /restroom/i, /bathroom/i, /cockroach/i, /bug/i, /hair\s+in/i],
    severity: 'severe',
    department: 'Facilities'
  },
  'Price': {
    patterns: [/overpriced/i, /expensive/i, /not\s+worth/i, /rip\s*off/i, /too\s+much\s+(money|for)/i, /price(s|d)/i],
    severity: 'minor',
    department: 'Management'
  },
  'Noise Level': {
    patterns: [/loud/i, /noisy/i, /couldn.t\s+hear/i, /too\s+loud/i, /noise/i],
    severity: 'minor',
    department: 'Operations'
  },
  'Reservation Issues': {
    patterns: [/reservation/i, /booked/i, /lost\s+(our|my)\s+table/i, /no\s+table/i, /overbooked/i],
    severity: 'moderate',
    department: 'Front of House'
  },
  'Incorrect Order': {
    patterns: [/wrong\s+order/i, /incorrect/i, /not\s+what\s+(I|we)\s+ordered/i, /mixed\s+up/i, /mistake/i],
    severity: 'moderate',
    department: 'Kitchen'
  },
  'Parking': {
    patterns: [/parking/i, /no\s+space/i, /couldn.t\s+park/i, /park(ed|ing)/i],
    severity: 'minor',
    department: 'Facilities'
  },
  'Appointment Issues': {
    patterns: [/appointment/i, /scheduling/i, /double\s*book/i, /cancelled/i, /no\s*show/i],
    severity: 'moderate',
    department: 'Reception'
  },
  'Treatment Quality': {
    patterns: [/painful/i, /hurt/i, /rough/i, /not\s+gentle/i, /botched/i, /bad\s+(result|outcome|job)/i],
    severity: 'severe',
    department: 'Clinical'
  },
  'Room Issues': {
    patterns: [/room\s+(was|is)/i, /bed\s+(was|is)/i, /sheets/i, /towel/i, /ac\s+(broken|not|didn)/i, /heating/i, /no\s+hot\s+water/i, /broken/i],
    severity: 'moderate',
    department: 'Housekeeping'
  }
};

// Positive phrase patterns
const PRAISE_PATTERNS = [
  /amazing/i, /excellent/i, /wonderful/i, /fantastic/i, /outstanding/i,
  /love(d)?\s+(this|it|the)/i, /best\s+(I|we).ve/i, /highly\s+recommend/i,
  /will\s+(definitely\s+)?be\s+back/i, /top\s+notch/i, /five\s+star/i,
  /perfect/i, /delicious/i, /friendly\s+staff/i, /great\s+service/i,
  /exceeded\s+expectations/i, /couldn.t\s+ask\s+for\s+more/i
];

// Sentiment scoring words
const NEGATIVE_WORDS = ['terrible', 'awful', 'horrible', 'worst', 'disgusting', 'never', 'again', 'avoid', 'waste', 'disappointed', 'unacceptable', 'pathetic', 'ruined', 'nightmare', 'disaster'];
const POSITIVE_WORDS = ['great', 'amazing', 'excellent', 'wonderful', 'love', 'perfect', 'fantastic', 'outstanding', 'delicious', 'friendly', 'recommend', 'best', 'beautiful', 'incredible'];

export function analyzeReview(reviewText: string, starRating?: number): ReviewAnalysis {
  const text = reviewText.toLowerCase();
  
  // Sentiment scoring
  let sentimentScore = 0;
  if (starRating) {
    sentimentScore += (starRating - 3) * 25; // -50 to +50 from stars
  }
  
  NEGATIVE_WORDS.forEach(word => {
    if (text.includes(word)) sentimentScore -= 15;
  });
  POSITIVE_WORDS.forEach(word => {
    if (text.includes(word)) sentimentScore += 15;
  });
  
  // Exclamation marks in negative context amplify
  const exclamations = (reviewText.match(/!/g) || []).length;
  if (sentimentScore < 0) sentimentScore -= exclamations * 3;
  
  // ALL CAPS words indicate intensity
  const capsWords = (reviewText.match(/\b[A-Z]{3,}\b/g) || []).length;
  if (sentimentScore < 0) sentimentScore -= capsWords * 5;
  
  sentimentScore = Math.max(-100, Math.min(100, sentimentScore));
  
  const sentiment = sentimentScore > 20 ? 'positive' : sentimentScore < -20 ? 'negative' : 'neutral';
  
  // Extract complaints
  const complaints: Complaint[] = [];
  for (const [category, config] of Object.entries(COMPLAINT_PATTERNS)) {
    for (const pattern of config.patterns) {
      const match = reviewText.match(pattern);
      if (match) {
        // Extract surrounding context
        const matchIndex = reviewText.toLowerCase().indexOf(match[0].toLowerCase());
        const start = Math.max(0, matchIndex - 40);
        const end = Math.min(reviewText.length, matchIndex + match[0].length + 40);
        const context = reviewText.slice(start, end).trim();
        
        complaints.push({
          category,
          detail: context,
          severity: config.severity,
          actionable: true,
        });
        break; // One complaint per category
      }
    }
  }
  
  // Extract praises
  const praises: string[] = [];
  for (const pattern of PRAISE_PATTERNS) {
    const match = reviewText.match(pattern);
    if (match) {
      const matchIndex = reviewText.toLowerCase().indexOf(match[0].toLowerCase());
      const start = Math.max(0, matchIndex - 20);
      const end = Math.min(reviewText.length, matchIndex + match[0].length + 20);
      praises.push(reviewText.slice(start, end).trim());
    }
  }
  
  // Determine tone
  let tone: ReviewAnalysis['tone'];
  if (sentimentScore >= 60) tone = 'ecstatic';
  else if (sentimentScore >= 20) tone = 'happy';
  else if (sentimentScore >= -20) tone = 'neutral';
  else if (sentimentScore >= -50) tone = 'disappointed';
  else if (capsWords > 2 || exclamations > 3) tone = 'angry';
  else tone = 'constructive';
  
  // Urgency
  let urgency: ReviewAnalysis['urgency'];
  if (complaints.some(c => c.severity === 'severe') && sentimentScore < -60) urgency = 'critical';
  else if (complaints.some(c => c.severity === 'severe')) urgency = 'high';
  else if (complaints.length > 0) urgency = 'medium';
  else urgency = 'low';
  
  // Customer type detection
  let customerType: ReviewAnalysis['customerType'] = 'unknown';
  if (/first\s+time/i.test(text) || /first\s+visit/i.test(text)) customerType = 'first-timer';
  else if (/regular/i.test(text) || /come\s+here\s+often/i.test(text) || /usual/i.test(text)) customerType = 'regular';
  else if (/years/i.test(text) || /loyal/i.test(text) || /always\s+come/i.test(text) || /long\s+time/i.test(text)) customerType = 'loyal';
  
  // Key phrases (sentences with strong sentiment)
  const sentences = reviewText.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const keyPhrases = sentences
    .filter(s => {
      const lower = s.toLowerCase();
      return NEGATIVE_WORDS.some(w => lower.includes(w)) || POSITIVE_WORDS.some(w => lower.includes(w));
    })
    .slice(0, 3)
    .map(s => s.trim());
  
  return {
    sentiment,
    sentimentScore,
    complaints,
    praises,
    tone,
    urgency,
    customerType,
    keyPhrases,
  };
}

// Response generation templates by business type
const BUSINESS_OPENERS: Record<string, string[]> = {
  restaurant: [
    "Thank you for taking the time to share your experience with us.",
    "We appreciate your honest feedback about your visit.",
    "Thank you for dining with us and sharing your thoughts.",
  ],
  hotel: [
    "Thank you for choosing to stay with us and for your candid feedback.",
    "We appreciate you taking the time to share your experience during your stay.",
    "Thank you for your review — your feedback helps us improve every guest's experience.",
  ],
  salon: [
    "Thank you for visiting us and sharing your experience.",
    "We appreciate your feedback — it helps us deliver the best service possible.",
    "Thank you for taking the time to review your appointment with us.",
  ],
  dentist: [
    "Thank you for trusting us with your dental care and for sharing your feedback.",
    "We appreciate your review — patient comfort and satisfaction are our top priorities.",
    "Thank you for visiting our practice and taking the time to share your experience.",
  ],
  default: [
    "Thank you for your feedback — we take every review seriously.",
    "We appreciate you sharing your experience with us.",
    "Thank you for taking the time to leave this review.",
  ],
};

const COMPLAINT_RESPONSES: Record<string, string[]> = {
  'Wait Time': [
    "We understand that long wait times are frustrating, and your time is valuable. We're reviewing our scheduling and staffing to ensure this doesn't happen again.",
    "We sincerely apologize for the wait you experienced. We've already begun adjusting our operations to reduce wait times significantly.",
  ],
  'Food Quality': [
    "We hold ourselves to high standards when it comes to food quality, and clearly we fell short during your visit. We've spoken with our kitchen team about this specifically.",
    "This is not the standard we set for ourselves. We've addressed this directly with our culinary team and implemented additional quality checks.",
  ],
  'Staff Attitude': [
    "Every guest deserves to feel welcomed and valued. We take this feedback seriously and have addressed it directly with our team.",
    "We're sorry you didn't receive the warm, attentive service you deserved. We've reviewed this with our staff and are committed to doing better.",
  ],
  'Cleanliness': [
    "Cleanliness is non-negotiable for us, and we're sorry we didn't meet that standard during your visit. We've conducted an immediate review of our cleaning protocols.",
    "We take hygiene and cleanliness extremely seriously. We've already taken corrective action and implemented additional checks.",
  ],
  'Price': [
    "We understand value is important. We work hard to ensure our pricing reflects the quality of our offerings, and we'd love the chance to show you that value on your next visit.",
    "We appreciate your feedback on pricing. We regularly review our pricing to ensure we're delivering great value.",
  ],
  'Noise Level': [
    "We appreciate you mentioning the noise level — we're looking into acoustic improvements to make the atmosphere more comfortable for everyone.",
    "We hear you (no pun intended). We're exploring ways to improve the ambiance and reduce noise levels.",
  ],
  'Reservation Issues': [
    "A reservation should mean your table is ready. We're sorry we didn't honor that commitment and have reviewed our booking system to prevent this.",
    "We sincerely apologize for the reservation issue. We've updated our booking procedures to ensure this doesn't happen again.",
  ],
  'Incorrect Order': [
    "Getting your order right is fundamental, and we dropped the ball. We've addressed this with our team and reinforced our order verification process.",
    "We apologize for the mix-up with your order. We've implemented a double-check system to prevent this in the future.",
  ],
  'Parking': [
    "We understand parking can be challenging, and we're exploring ways to make it easier for our guests.",
    "Thank you for mentioning the parking situation — we're actively working on solutions to improve accessibility.",
  ],
  'Appointment Issues': [
    "We understand how frustrating scheduling issues can be, especially when you've set aside time. We've reviewed our booking system to prevent this.",
    "Your time is valuable and we're sorry for the scheduling inconvenience. We've updated our appointment management process.",
  ],
  'Treatment Quality': [
    "Patient comfort and satisfaction are our highest priorities. We take this feedback very seriously and would like to discuss your experience further.",
    "We're sorry to hear about your experience. We'd appreciate the opportunity to address your concerns directly — please reach out to us.",
  ],
  'Room Issues': [
    "We apologize for the room issues you experienced. We've addressed this with our housekeeping and maintenance teams immediately.",
    "Your comfort during your stay is paramount. We've taken immediate corrective action regarding the issues you described.",
  ],
};

const CLOSERS_NEGATIVE = [
  "We'd love the chance to make this right. Please reach out to us directly at [email/phone] so we can discuss this further.",
  "We hope you'll give us another opportunity to provide the experience you deserve. Please don't hesitate to contact us directly.",
  "Your feedback helps us grow. We'd welcome the chance to serve you again and show you the experience we're known for.",
];

const CLOSERS_POSITIVE = [
  "We're so glad you had a great experience! We look forward to welcoming you back soon.",
  "Thank you for the kind words — they mean a lot to our team! We can't wait to see you again.",
  "Your review made our day! We look forward to your next visit.",
];

const CLOSERS_NEUTRAL = [
  "We appreciate your balanced feedback and will use it to keep improving. We hope to see you again soon.",
  "Thank you for your thoughtful review. We'll keep working to earn your next star!",
];

export function generateResponse(
  reviewText: string,
  analysis: ReviewAnalysis,
  businessType: string = 'default',
  businessName: string = 'our team',
  reviewerName?: string,
): GeneratedResponse {
  const type = BUSINESS_OPENERS[businessType] ? businessType : 'default';
  const openers = BUSINESS_OPENERS[type];
  const opener = openers[Math.floor(Math.random() * openers.length)];
  
  const greeting = reviewerName ? `Hi ${reviewerName}, ` : '';
  
  let body = '';
  
  if (analysis.sentiment === 'positive') {
    // Positive review response
    if (analysis.praises.length > 0) {
      body = `We're thrilled to hear that you enjoyed your experience. `;
      if (analysis.praises.length > 1) {
        body += `It's especially wonderful to know that multiple aspects of your visit stood out. `;
      }
    }
    body += `Your kind words will be shared with ${businessName}, and they truly motivate us to keep delivering our best. `;
    
    if (analysis.customerType === 'regular' || analysis.customerType === 'loyal') {
      body += `As a valued returning guest, your continued support means the world to us. `;
    }
  } else if (analysis.sentiment === 'negative') {
    // Negative review response
    body = `We're sorry to hear that your experience didn't meet expectations. `;
    
    if (analysis.customerType === 'loyal') {
      body += `As someone who has supported us over time, you especially deserve better, and we take your feedback to heart. `;
    } else if (analysis.customerType === 'first-timer') {
      body += `We understand first impressions matter, and we're disappointed we didn't make a better one. `;
    }
    
    // Address specific complaints
    for (const complaint of analysis.complaints.slice(0, 3)) {
      const responses = COMPLAINT_RESPONSES[complaint.category];
      if (responses) {
        body += responses[Math.floor(Math.random() * responses.length)] + ' ';
      }
    }
    
    if (analysis.complaints.length === 0) {
      body += `We take all feedback seriously and will be reviewing your comments with our team to identify areas for improvement. `;
    }
  } else {
    // Neutral/mixed review
    body = `We're glad there were aspects of your visit you enjoyed`;
    if (analysis.complaints.length > 0) {
      body += `, and we appreciate you pointing out where we can do better. `;
      for (const complaint of analysis.complaints.slice(0, 2)) {
        const responses = COMPLAINT_RESPONSES[complaint.category];
        if (responses) {
          body += responses[Math.floor(Math.random() * responses.length)] + ' ';
        }
      }
    } else {
      body += `. `;
    }
  }
  
  // Select closer
  let closer: string;
  if (analysis.sentiment === 'positive') {
    closer = CLOSERS_POSITIVE[Math.floor(Math.random() * CLOSERS_POSITIVE.length)];
  } else if (analysis.sentiment === 'negative') {
    closer = CLOSERS_NEGATIVE[Math.floor(Math.random() * CLOSERS_NEGATIVE.length)];
  } else {
    closer = CLOSERS_NEUTRAL[Math.floor(Math.random() * CLOSERS_NEUTRAL.length)];
  }
  
  const fullResponse = `${greeting}${opener}\n\n${body.trim()}\n\n${closer}\n\nWarm regards,\n${businessName}`;
  
  // Generate action items
  const actionItems: ActionItem[] = analysis.complaints.map(complaint => {
    const dept = COMPLAINT_PATTERNS[complaint.category]?.department || 'Management';
    return {
      priority: complaint.severity === 'severe' ? 'high' : complaint.severity === 'moderate' ? 'medium' : 'low',
      department: dept,
      action: getActionForComplaint(complaint.category),
      deadline: complaint.severity === 'severe' ? '24 hours' : complaint.severity === 'moderate' ? '1 week' : '2 weeks',
    };
  });
  
  // Always add a follow-up action for negative reviews
  if (analysis.sentiment === 'negative' && actionItems.length > 0) {
    actionItems.push({
      priority: 'high',
      department: 'Management',
      action: 'Follow up with reviewer directly to offer resolution and rebuild relationship',
      deadline: '48 hours',
    });
  }
  
  // Generate alternative tones
  const alternativeResponses = generateAlternatives(analysis, businessType, businessName, reviewerName);
  
  return {
    response: fullResponse,
    tone: analysis.sentiment === 'negative' ? 'Empathetic & Professional' : analysis.sentiment === 'positive' ? 'Warm & Grateful' : 'Balanced & Constructive',
    wordCount: fullResponse.split(/\s+/).length,
    actionItems,
    alternativeResponses,
  };
}

function getActionForComplaint(category: string): string {
  const actions: Record<string, string> = {
    'Wait Time': 'Review staffing levels and peak hour scheduling; consider implementing a waitlist notification system',
    'Food Quality': 'Conduct kitchen quality audit; review prep procedures and ingredient freshness protocols',
    'Staff Attitude': 'Hold team meeting to reinforce service standards; consider additional customer service training',
    'Cleanliness': 'Immediate deep clean and inspection; review cleaning schedule and accountability checklist',
    'Price': 'Review pricing strategy and perceived value; consider loyalty discounts or value menu options',
    'Noise Level': 'Assess acoustic improvements; consider sound-dampening treatments or layout changes',
    'Reservation Issues': 'Audit reservation system; implement confirmation reminders and buffer times',
    'Incorrect Order': 'Implement order verification protocol; review ticket system and communication flow',
    'Parking': 'Explore parking solutions: valet partnership, overflow lot, or clearer signage',
    'Appointment Issues': 'Review scheduling system; implement confirmation and reminder notifications',
    'Treatment Quality': 'Case review with clinical team; ensure patient comfort protocols are followed',
    'Room Issues': 'Maintenance inspection and repair; review pre-check-in inspection checklist',
  };
  return actions[category] || 'Review and address the reported issue with relevant team members';
}

function generateAlternatives(
  analysis: ReviewAnalysis,
  businessType: string,
  businessName: string,
  reviewerName?: string,
): { tone: string; response: string }[] {
  const alternatives: { tone: string; response: string }[] = [];
  const greeting = reviewerName ? `Hi ${reviewerName}, ` : '';
  
  if (analysis.sentiment === 'negative') {
    // Concise version
    alternatives.push({
      tone: 'Concise & Direct',
      response: `${greeting}Thank you for your feedback. We're sorry your experience fell short of our standards. We've noted your concerns and are taking action to improve. We'd welcome the chance to make it right — please reach out to us directly.\n\nBest,\n${businessName}`,
    });
    
    // Owner's personal touch
    alternatives.push({
      tone: 'Personal & Heartfelt',
      response: `${greeting}I read your review personally, and I want you to know — this isn't the experience we want anyone to have. ${analysis.complaints.length > 0 ? `The issues you described with ${analysis.complaints.map(c => c.category.toLowerCase()).join(' and ')} are being addressed as a top priority.` : 'Your concerns are being addressed immediately.'} I'd love to personally invite you back and ensure you see the improvements firsthand. Please reach out to me directly.\n\nSincerely,\nThe Owner, ${businessName}`,
    });
  } else if (analysis.sentiment === 'positive') {
    // Short & sweet
    alternatives.push({
      tone: 'Short & Sweet',
      response: `${greeting}You just made our whole team smile! 😊 Thank you for the wonderful review. See you next time!\n\n— ${businessName}`,
    });
    
    // Engagement-focused
    alternatives.push({
      tone: 'Engagement-Focused',
      response: `${greeting}Thank you so much for this incredible review! ${analysis.praises.length > 0 ? `We're especially glad you noticed ${analysis.praises[0].toLowerCase()}.` : ''} Reviews like yours are what keep us motivated. If you haven't already, we'd love for you to follow us on social media for exclusive updates and offers!\n\nWith gratitude,\n${businessName}`,
    });
  }
  
  return alternatives;
}

// Demo reviews for the public demo page
export const DEMO_REVIEWS = [
  {
    id: 'demo-1',
    platform: 'Google',
    reviewerName: 'Sarah M.',
    stars: 1,
    date: '2 days ago',
    businessType: 'restaurant',
    text: 'WORST experience ever. We waited 45 minutes for a table even though we had a reservation. When we finally sat down, the food was cold and the waiter was incredibly rude. He actually rolled his eyes when we asked for the check. The pasta was clearly microwaved — I could tell from the uneven temperature. Never coming back. Complete waste of $120.',
  },
  {
    id: 'demo-2',
    platform: 'Yelp',
    reviewerName: 'James K.',
    stars: 5,
    date: '1 week ago',
    businessType: 'restaurant',
    text: 'Absolutely fantastic! We\'ve been coming here for years and the quality never drops. The new seasonal menu is incredible — the truffle risotto was the best I\'ve ever had. Staff is always friendly and remembers our usual table. Highly recommend for date night.',
  },
  {
    id: 'demo-3',
    platform: 'Google',
    reviewerName: 'Patricia L.',
    stars: 2,
    date: '3 days ago',
    businessType: 'hotel',
    text: 'Disappointed with our stay. The room was not clean when we arrived — there were stains on the sheets and no hot water for the first evening. The AC was also making a loud rattling noise all night. Front desk was apologetic but nothing was actually fixed until day 2. For $200/night, this is unacceptable.',
  },
  {
    id: 'demo-4',
    platform: 'Google',
    reviewerName: 'Mike T.',
    stars: 3,
    date: '5 days ago',
    businessType: 'dentist',
    text: 'The dentist herself is great — very thorough and explained everything. But the scheduling is a nightmare. My appointment was at 2pm, I wasn\'t seen until 2:40. The front desk seemed overwhelmed and there was no apology for the delay. Good clinical care but the experience around it needs work.',
  },
  {
    id: 'demo-5',
    platform: 'Yelp',
    reviewerName: 'Amanda R.',
    stars: 2,
    date: '1 day ago',
    businessType: 'salon',
    text: 'First time here and probably my last. I showed multiple reference photos for what I wanted and the stylist said she understood, but the result looked nothing like what I asked for. When I pointed it out, she got defensive and said "that\'s just how your hair type works." Very disappointing for a $180 cut and color.',
  },
];
