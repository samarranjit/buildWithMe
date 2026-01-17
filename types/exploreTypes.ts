type ChallengeResult = {
  id: string;
  title: string;
  host: string;
  participants: number;
  category: string;
  region: string;
  streakHighlight: string;
  daysRemaining: number;
  createdDaysAgo: number;
  trendScore: number;
  tags: string[];
  coverColor: string;
  accent: string;
};
export type { ChallengeResult };
