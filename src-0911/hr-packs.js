const sharedScenarios = [
  { visual: 'overtime' },
  { visual: 'dispatch' },
  { visual: 'leave' },
  { visual: 'contract' },
  { visual: 'punch' },
];

const salesVisuals = ['pipeline', 'followup', 'suggest', 'invoice', 'reports'];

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
      { id: 'finance', label: '財務 Pack', status: 'soon' },
      {
        id: 'sales', label: '業務 Pack', status: 'available',
        journeyLabel: '業務情境導覽',
        fallbackReady: '業務 Agent 隨時待命',
        fallbackLoading: '正在準備業務工作空間',
        scenarios: salesVisuals.map((visual, index) => ({
          visual,
          title: ['商機總覽儀表板', '商機跟進優先排序', '信件更新建議', '發票期別追蹤', '週報月報一鍵產生'][index],
          heading: [
            ['商機進度，', '一眼掌握。'],
            ['越接近成交，', '越先跟進。'],
            ['信件裡的更新，', '確認後再套用。'],
            ['每一期發票，', '都追得到。'],
            ['週報月報，', '一鍵產生。'],
          ][index],
          blurb: [
            '首頁整理商機金額、數量，以及合約審閱、待用印與待開立發票的案件。',
            '進行中的商機依階段與預計成交日排序，越接近成交越優先。',
            'AI 從往來信件整理更新建議，每一筆都能選擇套用或略過。',
            '依預計開立日追蹤發票期別，也提醒尚未建立期別的已成交商機。',
            '自動產生週報 Email 與月報簡報，快速整理商機進度。',
          ][index],
        })),
      },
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
      { id: 'finance', label: 'Finance Pack', status: 'soon' },
      {
        id: 'sales', label: 'Sales Pack', status: 'available',
        journeyLabel: 'Sales use case journey',
        fallbackReady: 'Sales Agent ready',
        fallbackLoading: 'Preparing the sales workspace',
        scenarios: salesVisuals.map((visual, index) => ({
          visual,
          title: ['Pipeline overview', 'Follow-up priorities', 'Suggested email updates', 'Invoice instalments', 'Weekly and monthly reports'][index],
          heading: [
            ['See every opportunity', 'at a glance.'],
            ['Closer to close,', 'higher the priority.'],
            ['Turn email updates', 'into approved changes.'],
            ['Track every invoice', 'through each stage.'],
            ['Build sales reports', 'in one click.'],
          ][index],
          blurb: [
            'Track pipeline value, open deals, contracts, seals, and invoices from one view.',
            'AI ranks active deals by stage, then by expected close date.',
            'AI extracts suggested changes from email. Apply or skip each one.',
            'See upcoming instalments, with alerts for missing invoice schedules.',
            'Generate weekly summaries and monthly pipeline reports instantly.',
          ][index],
        })),
      },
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
export const salesScenarioDurations = [12, 12, 12, 12, 17];
export const packDurations = { hr: scenarioDurations, sales: salesScenarioDurations };
