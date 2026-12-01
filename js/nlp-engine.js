/**
 * Client-Side Bilingual NLP & Privacy Guardrail Engine
 * Demonstrates PII redaction, consent-gated STT, script detection,
 * service-taxonomy classification, and near-duplicate cluster matching.
 */

window.NLPEngine = (function () {
  const SAMPLES = {
    water_hi: {
      consent: false,
      isAudio: false,
      text: 'मेरा नाम रमेश वर्मा है, मोबाइल 9826145210। आष्टा ब्लॉक के ग्राम सेमरा में नल जल की मोटर वोल्टेज कम होने से बार-बार जल रही है। पिछले 15 दिन से पेयजल बंद है और पुरानी शिकायत बिना आए बंद कर दी गई।'
    },
    power_hinglish: {
      consent: true,
      isAudio: false,
      text: 'Obaidullaganj feeder par transformer se tel tapak raha hai aur roz light trip ho rahi hai. Contact number 9425011223. Lineman sirf fuse bandh ke chala jata hai, permanent repair nahi hua.'
    },
    revenue_en: {
      consent: false,
      isAudio: false,
      text: 'Applied for undisputed namantaran mutation at Lok Seva Kendra Ichhawar 35 days back. RCMS hearing date SMS came late and ticket was closed without hearing. Please check.'
    },
    stt_pii: {
      consent: true,
      isAudio: true,
      text: 'जी सर, मैं मुलताई से बोल रहा हूं, मेरा आधार नंबर 4512 8891 3304 और फोन 9981234567 है। राशन दुकान पर चार दिन से ई-पॉस मशीन में अंगूठा नहीं लग रहा और सर्वर एरर आ रहा है।'
    }
  };

  function redactPII(rawText) {
    let text = rawText;
    const redactions = [];

    // 1. 12-digit Aadhaar (with or without spaces/hyphens)
    text = text.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, function (m) {
      redactions.push({ type: 'AADHAAR_ID', sample: m });
      return '[AADHAAR_REDACTED]';
    });

    // 2. 10-digit Indian mobile numbers (optional +91)
    text = text.replace(/(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g, function (m) {
      redactions.push({ type: 'PHONE', sample: m });
      return '[PHONE_REDACTED]';
    });

    // 3. Email addresses
    text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, function (m) {
      redactions.push({ type: 'EMAIL', sample: m });
      return '[EMAIL_REDACTED]';
    });

    // 4. Common Hindi/English self-introduced names
    text = text.replace(
      /(मेरा नाम\s+)([^\s,।.]+(?:\s+[^\s,।.]+)?)|(\b(?:Name|Applicant|Shri|Smt)\.?\s*[:\-]?\s*)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
      function (match, hiPrefix, hiName, enPrefix, enName) {
        redactions.push({ type: 'NAME', sample: hiName || enName });
        if (hiPrefix) return hiPrefix + '[NAME_REDACTED]';
        return (enPrefix || '') + '[NAME_REDACTED]';
      }
    );

    return { redactedText: text, redactions };
  }

  function detectScriptAndLanguage(text) {
    const devanagariMatches = text.match(/[\u0900-\u097F]/g) || [];
    const latinMatches = text.match(/[A-Za-z]/g) || [];
    const total = devanagariMatches.length + latinMatches.length || 1;
    const hiRatio = devanagariMatches.length / total;

    if (hiRatio > 0.45) {
      return {
        label: 'Hindi (Devanagari)',
        code: 'HI-Deva',
        confidence: '0.96'
      };
    }

    const hinglishHints = /\b(hai|nahi|raha|rahi|kar|ke|ki|ka|me|mein|par|se|baar|ganda|pani|bijli|nahar|dukaan)\b/i;
    if (hinglishHints.test(text)) {
      return {
        label: 'Hinglish (Code-Mixed Romanized Hindi)',
        code: 'HI-Latn',
        confidence: '0.91'
      };
    }

    return {
      label: 'English (Administrative)',
      code: 'EN',
      confidence: '0.94'
    };
  }

  function analyze(rawText, options) {
    const { sttConsent, isAudioSource } = options;

    if (isAudioSource && !sttConsent) {
      return {
        blockedByConsent: true,
        reason: 'Guardrail Active: Audio speech-to-text requires explicit citizen consent (stt_consent = true). Unconsented voice recordings are not transcribed or ingested into NLP.'
      };
    }

    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      return { empty: true };
    }

    const { redactedText, redactions } = redactPII(trimmed);
    const language = detectScriptAndLanguage(redactedText);
    const lower = redactedText.toLowerCase();

    // Score against existing pilot clusters using keyword + bilingual stem overlap
    const clusters = window.PILOT_DATA.clusters;
    const scored = clusters.map((cluster) => {
      const matchedTerms = [];
      cluster.keywords.forEach((kw) => {
        if (lower.includes(kw.toLowerCase())) {
          matchedTerms.push(kw);
        }
      });
      // Boost if district or block name appears
      if (lower.includes(cluster.district.toLowerCase())) {
        matchedTerms.push(cluster.district);
      }
      const rawScore = Math.min(0.96, 0.22 + matchedTerms.length * 0.16);
      return {
        cluster,
        matchedTerms,
        similarity: matchedTerms.length > 0 ? rawScore : 0.12
      };
    });

    scored.sort((a, b) => b.similarity - a.similarity);
    const topMatch = scored[0];
    const hasMeaningfulMatch = topMatch && topMatch.matchedTerms.length > 0;

    return {
      blockedByConsent: false,
      empty: false,
      sttStatus: isAudioSource
        ? 'STT Permitted (Explicit Citizen Consent Recorded)'
        : 'Text-Channel Ticket (No Audio STT Required)',
      redactedText,
      redactions,
      language,
      taxonomy: hasMeaningfulMatch
        ? {
            department: topMatch.cluster.department,
            serviceStandard: topMatch.cluster.serviceStandard,
            nearDuplicateFlag: topMatch.similarity >= 0.54 ? 'Near-Duplicate Cluster Match' : 'Related Emerging Signal'
          }
        : {
            department: 'General Public Service / Unmapped Intake',
            serviceStandard: 'Route to Department Nodal Desk for Taxonomy Tagging',
            nearDuplicateFlag: 'Novel / No Existing Cluster Match'
          },
      topMatch: hasMeaningfulMatch ? topMatch : null,
      allScores: scored.slice(0, 3)
    };
  }

  return {
    SAMPLES,
    analyze
  };
})();
