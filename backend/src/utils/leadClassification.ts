/**
 * Classifies lead temperature based on reply text
 */
export function classifyLeadTemperature(replyText: string | null | undefined): 'warm' | 'cold' | 'no_response' {
  if (!replyText) {
    return 'no_response';
  }

  const text = replyText.toLowerCase().trim();

  // Warm lead indicators
  const warmKeywords = [
    'interested',
    'yes',
    'sure',
    'call',
    'send details',
    'more information',
    'tell me more',
    'sounds good',
    'let\'s talk',
    'when can we',
    'how does',
    'what is',
    'i\'d like',
    'i would like',
    'schedule',
    'meeting',
    'demo',
    'trial',
    'pricing',
    'cost',
    'available',
    'free',
    'thanks',
    'thank you',
    'appreciate'
  ];

  // Cold lead indicators
  const coldKeywords = [
    'not interested',
    'no thanks',
    'no thank you',
    'unsubscribe',
    'remove',
    'stop',
    'don\'t contact',
    'not looking',
    'not now',
    'maybe later',
    'too busy',
    'spam',
    'delete'
  ];

  // Check for cold indicators first (more specific)
  const hasColdKeyword = coldKeywords.some(keyword => text.includes(keyword));
  if (hasColdKeyword) {
    return 'cold';
  }

  // Check for warm indicators
  const hasWarmKeyword = warmKeywords.some(keyword => text.includes(keyword));
  if (hasWarmKeyword) {
    return 'warm';
  }

  // If reply exists but doesn't match keywords, check length
  // Short replies might be cold, longer replies might be warm
  if (text.length < 20) {
    return 'cold';
  }

  // Default to warm if there's a substantial reply
  return 'warm';
}

/**
 * Determines if a lead should be marked as "no_response" based on time
 */
export function shouldMarkAsNoResponse(
  messageSent: boolean,
  messageTimestamp: Date | null,
  daysThreshold: number = 14
): boolean {
  if (!messageSent || !messageTimestamp) {
    return false;
  }

  const daysSinceMessage = (Date.now() - messageTimestamp.getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceMessage >= daysThreshold;
}

