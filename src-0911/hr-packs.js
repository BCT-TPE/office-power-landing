const sharedScenarios = [
  { visual: 'overtime' },
  { visual: 'dispatch' },
  { visual: 'leave' },
  { visual: 'contract' },
  { visual: 'punch' },
];

export const caseStudyContent = {
  zh: {
    masthead: 'USE CASES',
    packNavLabel: '部門 Pack',
    journeyLabel: 'HR 情境導覽',
    fallbackReady: 'HR Agent 隨時待命',
    fallbackLoading: '正在準備 HR 工作空間',
    readoutNote: '情境示意',
    packs: [
      {
        id: 'hr', label: 'HR 出勤 Pack', status: 'available',
        scenarios: sharedScenarios.map((scenario, index) => ({
          ...scenario,
          title: ['加班時數守門員', '月底出勤異常派件', '特休到期預警', '合約到期提醒', '補卡一句話完成'][index],
        })),
      },
      { id: 'finance', label: '財務 Pack', status: 'soon', statusLabel: '即將推出' },
      { id: 'sales', label: '業務 Pack', status: 'soon', statusLabel: '即將推出' },
    ],
    headings: [
      ['加班超標前，', '先提醒。'],
      ['月結不用追人，', '只看還剩誰。'],
      ['把特休，', '排進計畫。'],
      ['重要的日子，', '不再漏接。'],
      ['忘了打卡？', '說一句就好。'],
    ],
    blurbs: [
      '不用月底手動比對，現在每週自動掃描加班時數，接近門檻就主動通知本人與主管。',
      '缺卡明細自動派送 LINE，HR 只要查看還有誰尚未處理。',
      '到期前 90 天提醒剩餘特休，讓員工提早安排休假。',
      '試用期或合約到期前 30 天，主動提醒主管與 HR。',
      'LINE 說一句，AI 就會比對佐證並整理補卡摘要。',
    ],
    readouts: [
      ['44', 'h', '接近門檻，已通知'],
      ['4', '人', '異常待完成'],
      ['6', '天', '剩餘特休'],
      ['30', '天', '到期前提醒'],
      ['09:05', '', '到班佐證已比對'],
    ],
  },
  en: {
    masthead: 'USE CASES',
    packNavLabel: 'Department packs',
    journeyLabel: 'HR use case journey',
    fallbackReady: 'HR Agent ready',
    fallbackLoading: 'Preparing the HR workspace',
    readoutNote: 'Illustrative scenario',
    packs: [
      {
        id: 'hr', label: 'HR Attendance Pack', status: 'available',
        scenarios: sharedScenarios.map((scenario, index) => ({
          ...scenario,
          title: ['Overtime guardrail', 'Attendance follow-up', 'Leave expiry alerts', 'Contract reminders', 'Fix a missed punch'][index],
        })),
      },
      { id: 'finance', label: 'Finance Pack', status: 'soon', statusLabel: 'Coming soon' },
      { id: 'sales', label: 'Sales Pack', status: 'soon', statusLabel: 'Coming soon' },
    ],
    headings: [
      ['Catch overtime risk', 'before it crosses the line.'],
      ['Close attendance gaps', 'without chasing people.'],
      ['Plan unused leave', 'before it expires.'],
      ['Never miss', 'a key employment date.'],
      ['Missed a punch?', 'Say it once.'],
    ],
    blurbs: [
      'Office Power checks hours weekly and alerts employees and managers before limits are exceeded.',
      'Missing punches go straight to each employee. HR only tracks what remains unresolved.',
      'Employees get a 90-day warning, with enough time to plan unused leave.',
      'Managers and HR get a reminder 30 days before a contract or probation date.',
      'One LINE message lets AI verify attendance and prepare the correction.',
    ],
    readouts: [
      ['44', 'h', 'Near the limit · alerted'],
      ['4', '', 'Cases still open'],
      ['6', 'days', 'Leave remaining'],
      ['30', 'days', 'Advance reminder'],
      ['09:05', '', 'Arrival verified'],
    ],
  },
};

// Seconds each scenario plays before advancing on its own.
export const scenarioDurations = [25, 25, 12, 12, 12];
