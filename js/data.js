/**
 * De-identified Shadow-Mode Pilot Dataset for CM Helpline 181 (P1 Flagship)
 * Note: Numerical indicators below are illustrative historical calibrations
 * across a 5-district MP pilot zone. Live baseline numbers are requested
 * directly from the Public Service Management Department prior to trial.
 */

window.PILOT_DATA = {
  successMeasures: [
    {
      id: 'f1',
      name: 'Classification Macro-F1',
      value: '0.89',
      sub: 'Bilingual HI / Hinglish / EN',
      desc: 'Taxonomy mapping across Hindi Devanagari, Romanized Hinglish, and English tickets.'
    },
    {
      id: 'acceptance',
      name: 'Root-Cause Review Acceptance',
      value: '84%',
      sub: 'Officer-validated clusters',
      desc: 'Share of suggested root-cause clusters accepted by departmental nodal officers.'
    },
    {
      id: 'repeat_rate',
      name: 'Repeat Complaint Rate',
      value: '28.4% → 16.2%',
      sub: 'Target pilot reduction',
      desc: 'Reopened or repeat complaints on the same feeder/block service within 30 days.'
    },
    {
      id: 'detect_time',
      name: 'Emerging Issue Lead Time',
      value: '4.2 days',
      sub: 'Down from ~21 days',
      desc: 'Median time to surface a surging localized failure before manual backlog spikes.'
    },
    {
      id: 'closure_rate',
      name: 'Preventive Action Closure',
      value: '76%',
      sub: 'Verified field resolution',
      desc: 'Preventive SOP interventions marked closed with drop in subsequent repeat tickets.'
    }
  ],

  districts: {
    Sehore: {
      name: 'Sehore',
      severity: 'high',
      activeClusters: 3,
      repeatRate: '31.8%',
      surgeVelocity: '+142% (7d)',
      aggregationUnit: 'Ashta & Ichhawar Blocks (18 Gram Panchayats)',
      topIssue: 'Submersible pump burnout due to low-voltage feeder phase imbalance',
      hotspots: [
        { block: 'Ashta Block · Feeder F-04', tickets: 47, repeats: '38%', service: 'Drinking Water & Rural Power' },
        { block: 'Ichhawar · Sector B', tickets: 29, repeats: '27%', service: 'Revenue Mutation SLA' },
        { block: 'Budhni · Ward Cluster 2', tickets: 19, repeats: '22%', service: 'Urban Drain Desilting' }
      ]
    },
    Vidisha: {
      name: 'Vidisha',
      severity: 'med',
      activeClusters: 2,
      repeatRate: '24.1%',
      surgeVelocity: '+58% (7d)',
      aggregationUnit: 'Basoda & Sironj Blocks (Block-level)',
      topIssue: 'Repeated premature closure of Nal Jal pipeline leakage tickets without pressure test',
      hotspots: [
        { block: 'Ganj Basoda · Zone 3', tickets: 34, repeats: '31%', service: 'PHE Nal Jal Supply' },
        { block: 'Sironj · Tehsil Office', tickets: 21, repeats: '19%', service: 'Patwari Demarcation Delay' }
      ]
    },
    Raisen: {
      name: 'Raisen',
      severity: 'med',
      activeClusters: 2,
      repeatRate: '22.6%',
      surgeVelocity: '+44% (7d)',
      aggregationUnit: 'Obaidullaganj & Bareli Blocks',
      topIssue: 'Distribution transformer oil leakage causing recurring 3-day outage loops',
      hotspots: [
        { block: 'Obaidullaganj · Industrial Feeder', tickets: 28, repeats: '26%', service: 'MPMKVVCL Distribution' },
        { block: 'Bareli · Nagar Parishad', tickets: 16, repeats: '18%', service: 'Sanitation & Solid Waste' }
      ]
    },
    Narmadapuram: {
      name: 'Narmadapuram',
      severity: 'low',
      activeClusters: 1,
      repeatRate: '15.4%',
      surgeVelocity: '+12% (7d)',
      aggregationUnit: 'Pipariya & Sohagpur Blocks',
      topIssue: 'Seasonal canal tail-end water distribution scheduling variance',
      hotspots: [
        { block: 'Pipariya · Distributary D-2', tickets: 18, repeats: '16%', service: 'Water Resources / Irrigation' }
      ]
    },
    Betul: {
      name: 'Betul',
      severity: 'high',
      activeClusters: 2,
      repeatRate: '29.5%',
      surgeVelocity: '+115% (7d)',
      aggregationUnit: 'Multai & Amla Blocks',
      topIssue: 'Biometric POS sync failure at Fair Price Shops triggering duplicate ration grievances',
      hotspots: [
        { block: 'Multai · 14 FPS Outlets', tickets: 41, repeats: '35%', service: 'Food & Civil Supplies' },
        { block: 'Amla · Rural Feeder 09', tickets: 23, repeats: '24%', service: 'Rural Electrification' }
      ]
    }
  },

  clusters: [
    {
      id: 'RC-181-041',
      title: 'Feeder F-04 Phase Imbalance Causing Repeat Nal Jal Pump Burnouts',
      department: 'Public Health Engineering (PHE)',
      secondaryDept: 'Energy (MPMKVVCL)',
      district: 'Sehore',
      aggregation: 'Ashta Block · Feeder F-04 (18 Gram Panchayats, ≥ 400 households)',
      ticketCount: 47,
      repeatRate: 38,
      rapidClosurePct: 64,
      dissatisfactionPct: 79,
      surgeVelocity: '+142% (7d)',
      severity: 'high',
      confidence: 0.92,
      status: 'needs_review',
      serviceStandard: 'MP Lok Seva Guarantee Rule 14.2 — Rural Piped Water Restoration (72 hrs)',
      summary: '47 near-duplicate complaints across 18 panchayats report water supply stopping every 4–6 days despite "motor repaired" closures. Cross-referencing shows 11kV Feeder F-04 voltage drops below 310V during peak irrigation hours, burning newly rewound pumps.',
      explainability: 'Grouped via semantic overlap ("नल जल मोटर जल गई", "low voltage", "pani nahi aa raha") + shared Feeder F-04 topology + 38% 14-day reopen loop.',
      recommendedIntervention: 'Joint PHE–MPMKVVCL preventive audit: install phase-failure relay protection on 6 pump houses and balance load on Feeder F-04 rather than repeatedly rewinding motors.',
      keywords: ['water', 'pani', 'pump', 'motor', 'nal jal', 'voltage', 'feeder', 'नल', 'पानी', 'मोटर', 'वोल्टेज', 'पेयजल', 'बंद'],
      samples: [
        {
          ticketRef: '181-2026-88412',
          lang: 'HI-Devanagari',
          sttConsent: false,
          date: '2 days ago',
          text: 'ग्राम [VILLAGE_REDACTED] में नल जल योजना की मोटर 10 दिन में तीसरी बार जल गई है। कॉलोनी में पानी नहीं आ रहा, पिछली शिकायत [PHONE_REDACTED] पर बिना जांच बंद कर दी गई।'
        },
        {
          ticketRef: '181-2026-88509',
          lang: 'HI-Latn (Hinglish)',
          sttConsent: true,
          date: '1 day ago',
          text: 'Ashta block me shaam ko voltage bahut kam rehta hai aur borewell pump baar baar trip ho raha hai. [NAME_REDACTED] ne kal bhi call kiya tha par technician field par nahi aaya.'
        }
      ],
      officerNote: '',
      assignedAction: '',
      overrideCause: ''
    },
    {
      id: 'RC-181-042',
      title: 'FPS e-POS Offline Sync Failure Triggering Duplicate Ration Denial Tickets',
      department: 'Food & Civil Supplies',
      secondaryDept: 'NIC / e-PDS Ops',
      district: 'Betul',
      aggregation: 'Multai Block · 14 Fair Price Shops (Block-level)',
      ticketCount: 41,
      repeatRate: 35,
      rapidClosurePct: 52,
      dissatisfactionPct: 71,
      surgeVelocity: '+115% (7d)',
      severity: 'high',
      confidence: 0.90,
      status: 'needs_review',
      serviceStandard: 'NFSA / MP Targeted PDS Distribution Window (Monthly Cycle 1–20)',
      summary: 'Citizens at 14 Fair Price Shops filed repeated grievances reporting "server down / thumbprint mismatch" while shop operators closed tickets citing "stock available". Network telemetry indicates local telecom tower backhaul packet loss.',
      explainability: 'Clustered via 41 bilingual complaints mentioning "राशन", "अंगूठा", "e-POS server error" concentrated within Multai Block during distribution cycle days 5–12.',
      recommendedIntervention: 'Enable offline-cached OTP/iris fallback token for Multai FPS cluster for 7 days and schedule district e-Governance patch update on POS firmware v4.2.',
      keywords: ['ration', 'fps', 'pos', 'biometric', 'thumb', 'server', 'राशन', 'अंगूठा', 'मशीन', 'दुकान', 'पर्ची'],
      samples: [
        {
          ticketRef: '181-2026-87934',
          lang: 'HI-Devanagari',
          sttConsent: true,
          date: '3 days ago',
          text: 'मुलताई की सरकारी राशन दुकान पर 4 दिन से मशीन में अंगूठा नहीं लग रहा और सर्वर डाउन बताकर वापस भेज देते हैं। आधार [AADHAAR_REDACTED] सत्यापन अटका है।'
        },
        {
          ticketRef: '181-2026-88110',
          lang: 'EN',
          sttConsent: false,
          date: '1 day ago',
          text: 'Repeated e-POS authentication timeout at Multai FPS cluster. Ticket closed with generic remark without issuing offline slip.'
        }
      ],
      officerNote: '',
      assignedAction: '',
      overrideCause: ''
    },
    {
      id: 'RC-181-043',
      title: 'Premature Closure of Pipeline Leakage Tickets Without Pressure Verification',
      department: 'Public Health Engineering (PHE)',
      secondaryDept: 'Urban / Panchayat Works',
      district: 'Vidisha',
      aggregation: 'Ganj Basoda · Zone 3 (9 Wards)',
      ticketCount: 34,
      repeatRate: 31,
      rapidClosurePct: 74,
      dissatisfactionPct: 82,
      surgeVelocity: '+58% (7d)',
      severity: 'med',
      confidence: 0.87,
      status: 'confirmed',
      serviceStandard: 'MP Lok Seva Guarantee — Urban/Semi-Urban Water Contamination & Leakage',
      summary: '74% of tickets in Zone 3 were marked resolved within 90 minutes via template text ("leakage attended"), yet citizens reopened complaints within 48 hours citing muddy water and low pressure at tail-end lanes.',
      explainability: 'Resolution-quality anomaly detector flagged <2h closure velocity paired with 31% reopen rate and citizen 1-star callback feedback.',
      recommendedIntervention: 'Require geo-tagged pressure gauge reading before closing Zone 3 leakage tickets and replace 180m corroded HDPE joint near Ward 7 culvert.',
      keywords: ['leakage', 'pipeline', 'muddy', 'contaminated', 'ganda pani', 'लीकेज', 'पाइपलाइन', 'गंदा पानी', 'प्रेशर'],
      samples: [
        {
          ticketRef: '181-2026-87102',
          lang: 'HI-Latn (Hinglish)',
          sttConsent: false,
          date: '4 days ago',
          text: 'Basoda Ward 7 me main pipeline phuti hai aur nali ka ganda pani supply me aa raha hai. 2 ghante me complaint band kar di par gaddha khula pada hai.'
        }
      ],
      officerNote: 'Confirmed by AE Vidisha; HDPE joint replacement indent raised.',
      assignedAction: 'Replace 180m HDPE joint & enforce photo-verified pressure check',
      overrideCause: ''
    },
    {
      id: 'RC-181-044',
      title: 'Recurring Distribution Transformer Oil Leakage & Thermal Tripping',
      department: 'Energy (MPMKVVCL)',
      secondaryDept: 'None',
      district: 'Raisen',
      aggregation: 'Obaidullaganj · Industrial & Rural Mixed Feeder',
      ticketCount: 28,
      repeatRate: 26,
      rapidClosurePct: 41,
      dissatisfactionPct: 68,
      surgeVelocity: '+44% (7d)',
      severity: 'med',
      confidence: 0.86,
      status: 'action_assigned',
      serviceStandard: 'MPERC Supply Code — Transformer Replacement (24h Urban / 72h Rural)',
      summary: '28 outage grievances over 3 weeks map to two 100kVA transformers experiencing repeated fuse blowouts after temporary fuse-wire patching instead of oil top-up and bushing replacement.',
      explainability: 'Near-duplicate detection linked "light band", "DP trip", and "transformer spark" across adjacent sub-stations.',
      recommendedIntervention: 'Dispatch preventive maintenance van for dielectric oil testing and HT bushing replacement on DTR-104 and DTR-109.',
      keywords: ['transformer', 'light', 'bijli', 'outage', 'fuse', 'trip', 'ट्रांसफार्मर', 'बिजली', 'कटौती', 'डीपी'],
      samples: [
        {
          ticketRef: '181-2026-86455',
          lang: 'HI-Devanagari',
          sttConsent: true,
          date: '5 days ago',
          text: 'ओबेदुल्लागंज क्षेत्र में ट्रांसफार्मर से तेल टपक रहा है और रोज रात को बिजली गुल हो जाती है। लाइनमैन केवल तार जोड़कर चला जाता है।'
        }
      ],
      officerNote: 'Preventive maintenance crew scheduled for Friday morning shutdown window.',
      assignedAction: 'Dielectric oil filtration & HT bushing swap on DTR-104 / DTR-109',
      overrideCause: ''
    },
    {
      id: 'RC-181-045',
      title: 'Uncontested Land Mutation (Namantaran) SLA Breach Due to Missing Verification Slot',
      department: 'Revenue & Land Records',
      secondaryDept: 'Lok Seva Kendra',
      district: 'Sehore',
      aggregation: 'Ichhawar Tehsil · Sector B',
      ticketCount: 29,
      repeatRate: 27,
      rapidClosurePct: 33,
      dissatisfactionPct: 74,
      surgeVelocity: '+39% (7d)',
      severity: 'med',
      confidence: 0.84,
      status: 'needs_review',
      serviceStandard: 'MP Lok Seva Guarantee Act — Undisputed Mutation (30 Working Days)',
      summary: 'Citizens applying via Lok Seva Kendra receive automated hearing notices with expired dates due to RCMS portal batch sync delay, causing citizens to file repeat 181 tickets.',
      explainability: 'Clustered via references to "नामांतरण", "तारीख निकल गई", "RCMS", and "Lok Seva receipt".',
      recommendedIntervention: 'Reconcile RCMS-to-Lok Seva SMS trigger queue in Ichhawar Tehsil and hold bulk camp on Saturday for 29 pending undisputed mutations.',
      keywords: ['mutation', 'namantaran', 'patwari', 'land', 'rcms', 'tehsil', 'नामांतरण', 'पटवारी', 'जमीन', 'तहसील'],
      samples: [
        {
          ticketRef: '181-2026-88021',
          lang: 'EN',
          sttConsent: false,
          date: '2 days ago',
          text: 'Applied for undisputed mutation at Lok Seva Kendra 38 days ago. SMS hearing alert arrived 2 days after scheduled date; 181 ticket closed saying await next date.'
        }
      ],
      officerNote: '',
      assignedAction: '',
      overrideCause: ''
    },
    {
      id: 'RC-181-046',
      title: 'Tail-End Canal Distributary D-2 Scheduling Variance Resolved Post Gate Calibration',
      department: 'Water Resources',
      secondaryDept: 'Agriculture',
      district: 'Narmadapuram',
      aggregation: 'Pipariya Block · Distributary D-2',
      ticketCount: 18,
      repeatRate: 16,
      rapidClosurePct: 18,
      dissatisfactionPct: 29,
      surgeVelocity: '-42% (7d)',
      severity: 'low',
      confidence: 0.91,
      status: 'closed',
      serviceStandard: 'Rabi Canal Roster Notification & Tail-End Gauge Compliance',
      summary: 'Tail-end farmer grievances surged during week 4 due to uncalibrated intermediate sluice gates. Following preventive gate calibration and roster SMS broadcast, repeat complaints fell to near-zero.',
      explainability: 'Intervention outcome verified: 0 new repeat tickets in the 14 days following sluice calibration.',
      recommendedIntervention: 'Maintain weekly tail-end gauge log and publish WhatsApp/SMS roster 48h prior to release.',
      keywords: ['canal', 'nahar', 'irrigation', 'sinchai', 'tail', 'नहर', 'सिंचाई', 'पानी'],
      samples: [
        {
          ticketRef: '181-2026-84119',
          lang: 'HI-Devanagari',
          sttConsent: false,
          date: '16 days ago',
          text: 'पिपरिया नहर के अंतिम छोर तक पानी नहीं पहुंच रहा है जबकि रोस्टर में आज का दिन तय था।'
        }
      ],
      officerNote: 'Sluice gate calibrated on Week 9; tail-end gauge stabilized at 1.4m.',
      assignedAction: 'Calibrate intermediate gates & publish 48h prior roster',
      overrideCause: ''
    }
  ],

  trendSeries: [
    { week: 'W1', baselineRepeat: 29.0, pilotRepeat: 28.8, emergingHours: 480 },
    { week: 'W2', baselineRepeat: 29.4, pilotRepeat: 28.4, emergingHours: 410 },
    { week: 'W3', baselineRepeat: 28.9, pilotRepeat: 27.9, emergingHours: 310 },
    { week: 'W4', baselineRepeat: 30.1, pilotRepeat: 26.5, emergingHours: 220 },
    { week: 'W5', baselineRepeat: 29.8, pilotRepeat: 24.8, emergingHours: 168 },
    { week: 'W6', baselineRepeat: 30.5, pilotRepeat: 23.1, emergingHours: 144 },
    { week: 'W7', baselineRepeat: 29.7, pilotRepeat: 21.4, emergingHours: 120 },
    { week: 'W8', baselineRepeat: 31.0, pilotRepeat: 19.6, emergingHours: 108 },
    { week: 'W9', baselineRepeat: 30.2, pilotRepeat: 18.4, emergingHours: 102 },
    { week: 'W10', baselineRepeat: 29.9, pilotRepeat: 17.5, emergingHours: 98 },
    { week: 'W11', baselineRepeat: 30.6, pilotRepeat: 16.8, emergingHours: 101 },
    { week: 'W12', baselineRepeat: 30.4, pilotRepeat: 16.2, emergingHours: 100 }
  ],

  initialAuditLogs: [
    {
      timestamp: '2026-12-01 16:40 IST',
      actor: 'System · Shadow Pipeline',
      target: 'RC-181-041 (Sehore)',
      action: 'Cluster Flagged (+142% 7d)',
      note: '47 de-identified tickets grouped; 19 PII tokens redacted prior to clustering. Advisory only.'
    },
    {
      timestamp: '2026-12-01 15:12 IST',
      actor: 'Nodal Officer · PHE Vidisha',
      target: 'RC-181-043 (Vidisha)',
      action: 'Root Cause Confirmed',
      note: 'Accepted <2h closure anomaly flag; scheduled HDPE joint replacement.'
    },
    {
      timestamp: '2026-11-30 18:05 IST',
      actor: 'DE · MPMKVVCL Raisen',
      target: 'RC-181-044 (Raisen)',
      action: 'Preventive Action Assigned',
      note: 'Maintenance crew assigned for DTR-104/109 oil testing & bushing replacement.'
    },
    {
      timestamp: '2026-11-29 11:30 IST',
      actor: 'EE · WRD Narmadapuram',
      target: 'RC-181-046 (Narmadapuram)',
      action: 'Intervention Closed',
      note: 'Verified 14-day zero repeat complaints post sluice calibration.'
    }
  ]
};
