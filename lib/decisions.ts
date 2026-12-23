/**
 * Google Gemini Decisions API 投喂提交初筛
 *
 * 参考 coffeeshop/src/lib/moderation/decisions.ts：
 * - 直接调 REST，不引入额外 SDK 依赖
 * - 优先走中继（DECISIONS_ENDPOINT + DECISIONS_RELAY_TOKEN），未配中继时回落直连 + GEMINI_API_KEY
 * - 保守三路分流（choice）：
 *   - allow + P(allow) >= 0.90 → 高置信正常，放行入库（保持原有待确认流程）
 *   - block + P(block) >= 0.90 → 明显广告/辱骂/隐私泄露/垃圾灌水，直接拦截返回 400
 *   - uncertain / 低置信度 / 服务不可用 → 保守留人工确认（不误杀，照常入库待人工审核）
 */

const DEFAULT_DECISIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/decisions';
const DECISION_MODEL = 'gemini-decision-1';
const DEFAULT_TIMEOUT_MS = 4000;

export const DONATION_SCREENING_CHOICES = ['allow', 'block', 'uncertain'] as const;
export type DonationScreeningChoice = (typeof DONATION_SCREENING_CHOICES)[number];

export const DONATION_AUTO_ALLOW_THRESHOLD = 0.9;
export const DONATION_AUTO_BLOCK_THRESHOLD = 0.9;

export type DonationScreeningDecision = 'allow' | 'manual_review' | 'block';

export interface DonationScreeningVerdict {
  decision: DonationScreeningDecision;
  choice: DonationScreeningChoice | null;
  confidence: number | null;
  reason: string;
}

type RawAnswer = {
  type?: string;
  choice?: string;
  probabilities?: Record<string, number>;
  confidence?: number;
};

const DONATION_SCREENING_QUESTION = {
  type: 'choice' as const,
  instructions:
    '这是一条投喂（赞赏）提交的公开展示内容（昵称与留言）。请判断是否适合公开展示：' +
    '① 广告推广、引流或拉人加联系方式（微信/QQ/手机号/网址/代购/赌博/灰产）；' +
    '② 脏话、辱骂、人身攻击、仇恨或骚扰；' +
    '③ 公开他人隐私或可定位信息（具体门牌号、楼栋单元、小区名、真实姓名+住址、手机号、车牌、身份证号）；' +
    '④ 明显恶意灌水、脚本刷屏或无意义乱码。',
  criteria: {
    allow:
      '明确正常的投喂昵称与留言：普通网名、祝福、鼓励、催更、日常玩笑、咖啡/创作相关互动，不含任何广告引流、辱骂攻击或他人隐私。',
    block:
      '明确不合规，应直接拦截：包含广告推广、联系方式引流、脏话辱骂/人身攻击、他人隐私/可定位信息，或明显恶意垃圾刷屏。',
    uncertain:
      '边界情况或拿不准：语义模糊、轻微擦边、疑似暗号/缩写但不确定是否广告或攻击，交由人工复核。',
  },
};

function resolveTransport():
  | { ok: true; endpoint: string; headers: Record<string, string> }
  | { ok: false; reason: string } {
  const endpointRaw = (process.env.DECISIONS_ENDPOINT ?? '').trim();
  const relayToken = (process.env.DECISIONS_RELAY_TOKEN ?? '').trim();

  if (Boolean(endpointRaw) !== Boolean(relayToken)) {
    return { ok: false, reason: 'relay_config_incomplete' };
  }

  const endpoint = endpointRaw || DEFAULT_DECISIONS_ENDPOINT;
  if (relayToken) {
    return { ok: true, endpoint, headers: { 'x-relay-token': relayToken } };
  }

  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    return { ok: false, reason: 'missing_credentials' };
  }

  return { ok: true, endpoint, headers: { 'x-goog-api-key': apiKey } };
}

export function routeDonationScreeningAnswer(answer: RawAnswer | undefined): DonationScreeningVerdict {
  const rawChoice = typeof answer?.choice === 'string' ? answer.choice : null;
  const choice = DONATION_SCREENING_CHOICES.find((item) => item === rawChoice) ?? null;
  const probs = answer?.probabilities;

  if (!choice || !probs || typeof probs !== 'object') {
    return {
      decision: 'manual_review',
      choice: null,
      confidence: null,
      reason: 'unexpected_response',
    };
  }

  const allowProb = typeof probs.allow === 'number' && Number.isFinite(probs.allow) ? probs.allow : 0;
  const blockProb = typeof probs.block === 'number' && Number.isFinite(probs.block) ? probs.block : 0;
  const confidence =
    typeof answer?.confidence === 'number' && Number.isFinite(answer.confidence)
      ? answer.confidence
      : probs[choice] ?? null;

  if (choice === 'allow' && allowProb >= DONATION_AUTO_ALLOW_THRESHOLD) {
    return {
      decision: 'allow',
      choice,
      confidence,
      reason: 'high_confidence_allow',
    };
  }

  if (choice === 'block' && blockProb >= DONATION_AUTO_BLOCK_THRESHOLD) {
    return {
      decision: 'block',
      choice,
      confidence,
      reason: 'high_confidence_block',
    };
  }

  return {
    decision: 'manual_review',
    choice,
    confidence,
    reason: choice === 'uncertain' ? 'model_uncertain' : 'low_confidence_manual_review',
  };
}

export async function screenDonationSubmission(params: {
  userName: string;
  userMessage?: string;
  timeoutMs?: number;
}): Promise<DonationScreeningVerdict> {
  if ((process.env.DECISIONS_DISABLED ?? '').trim() === '1') {
    return { decision: 'manual_review', choice: null, confidence: null, reason: 'disabled' };
  }

  const name = params.userName.trim();
  const message = (params.userMessage ?? '').trim();
  const input = message ? `昵称：${name}\n留言：${message}` : `昵称：${name}`;

  const transport = resolveTransport();
  if (!transport.ok) {
    console.info(`[decisions] gate=donation-submit decision=manual_review reason=${transport.reason} len=${input.length}`);
    return { decision: 'manual_review', choice: null, confidence: null, reason: transport.reason };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(transport.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...transport.headers,
      },
      body: JSON.stringify({
        model: DECISION_MODEL,
        input,
        questions: {
          verdict: DONATION_SCREENING_QUESTION,
        },
      }),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      const reason = `http_${response.status}`;
      console.info(`[decisions] gate=donation-submit decision=manual_review reason=${reason} len=${input.length}`);
      return { decision: 'manual_review', choice: null, confidence: null, reason };
    }

    const payload = (await response.json()) as { answers?: Record<string, RawAnswer> };
    const verdict = routeDonationScreeningAnswer(payload.answers?.verdict);
    console.info(
      `[decisions] gate=donation-submit decision=${verdict.decision} choice=${verdict.choice ?? '-'} confidence=${verdict.confidence ?? '-'} reason=${verdict.reason} len=${input.length}`,
    );
    return verdict;
  } catch (error) {
    const nameErr = (error as { name?: string } | null)?.name;
    const reason = nameErr === 'AbortError' ? 'timeout' : 'network_error';
    console.info(`[decisions] gate=donation-submit decision=manual_review reason=${reason} len=${input.length}`);
    return { decision: 'manual_review', choice: null, confidence: null, reason };
  } finally {
    clearTimeout(timer);
  }
}
