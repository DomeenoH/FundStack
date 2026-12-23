export interface DonationTier {
  amount: number;
  label: string;
  vibe: string;
}

export const DONATION_TIERS: DonationTier[] = [
  { amount: 6.66, label: '冰美式', vibe: '续命一小口，代码少写两个 bug' },
  { amount: 18.88, label: '手冲咖啡', vibe: '风味拉满，今晚精力很足' },
  { amount: 36, label: '加顿鸡腿', vibe: '直接加餐，干活更有劲了' },
  { amount: 66.66, label: '续命服务器', vibe: '服务器稳稳多跑一阵子' },
];

export interface DonorBadge {
  id: string;
  label: string;
  className: string;
}

export function getAmountVibe(amount: number | string | undefined): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    return '选个顺手的档位，或者直接填自定义金额';
  }
  const matched = DONATION_TIERS.find((tier) => Math.abs(tier.amount - num) < 0.005);
  if (matched) return matched.vibe;
  if (num >= 100) return '重量级投喂，这份心意记在小本本上了';
  if (num >= 50) return '大方投喂，够续好几杯咖啡了';
  if (num >= 15) return '刚好一杯咖啡的快乐，谢谢投喂';
  return '一点心意也很暖，谢谢支持';
}

export function getDonorBadges(amount: number | string, hasMessage?: boolean): DonorBadge[] {
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  const badges: DonorBadge[] = [];

  if (Number.isFinite(num)) {
    if (num >= 100) {
      badges.push({
        id: 'patron',
        label: '大额守护',
        className: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
      });
    } else if (num >= 30) {
      badges.push({
        id: 'booster',
        label: '能量加满',
        className: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
      });
    } else if (num >= 10) {
      badges.push({
        id: 'coffee',
        label: '咖啡续命',
        className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
      });
    }
  }

  if (hasMessage) {
    badges.push({
      id: 'message',
      label: '暖心留言',
      className: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300',
    });
  }

  return badges;
}

export function getMilestoneGoal(confirmedAmount: number): {
  current: number;
  target: number;
  percent: number;
  stageLabel: string;
} {
  const safeCurrent = Number.isFinite(confirmedAmount) && confirmedAmount > 0 ? confirmedAmount : 0;
  const milestones = [
    { target: 200, label: '咖啡豆补给阶段' },
    { target: 500, label: '服务器续费阶段' },
    { target: 1000, label: '年度稳定运行目标' },
    { target: 2000, label: '新功能加速阶段' },
    { target: 5000, label: '长期维护基金' },
  ];

  const found = milestones.find((item) => safeCurrent < item.target);
  const target = found ? found.target : Math.ceil((safeCurrent + 500) / 1000) * 1000;
  const stageLabel = found ? found.label : '持续进阶目标';
  const percent = Math.min(100, Math.round((safeCurrent / target) * 100));

  return {
    current: safeCurrent,
    target,
    percent,
    stageLabel,
  };
}
