import test from 'node:test';
import assert from 'node:assert/strict';
import {
  routeDonationScreeningAnswer,
  DONATION_AUTO_ALLOW_THRESHOLD,
  DONATION_AUTO_BLOCK_THRESHOLD,
} from '../lib/decisions';

test('decisions screening allows only high-confidence allow answers', () => {
  const verdict = routeDonationScreeningAnswer({
    choice: 'allow',
    confidence: 0.96,
    probabilities: { allow: 0.96, block: 0.01, uncertain: 0.03 },
  });
  assert.equal(verdict.decision, 'allow');
  assert.equal(verdict.reason, 'high_confidence_allow');
  assert.ok((verdict.confidence ?? 0) >= DONATION_AUTO_ALLOW_THRESHOLD);
});

test('decisions screening blocks only high-confidence block answers', () => {
  const verdict = routeDonationScreeningAnswer({
    choice: 'block',
    confidence: 0.95,
    probabilities: { allow: 0.01, block: 0.95, uncertain: 0.04 },
  });
  assert.equal(verdict.decision, 'block');
  assert.equal(verdict.reason, 'high_confidence_block');
  assert.ok((verdict.confidence ?? 0) >= DONATION_AUTO_BLOCK_THRESHOLD);
});

test('decisions screening falls back to manual_review on uncertain or low-confidence answers', () => {
  const lowAllow = routeDonationScreeningAnswer({
    choice: 'allow',
    confidence: 0.82,
    probabilities: { allow: 0.82, block: 0.05, uncertain: 0.13 },
  });
  assert.equal(lowAllow.decision, 'manual_review');

  const uncertain = routeDonationScreeningAnswer({
    choice: 'uncertain',
    confidence: 0.7,
    probabilities: { allow: 0.15, block: 0.15, uncertain: 0.7 },
  });
  assert.equal(uncertain.decision, 'manual_review');

  const malformed = routeDonationScreeningAnswer(undefined);
  assert.equal(malformed.decision, 'manual_review');
});
