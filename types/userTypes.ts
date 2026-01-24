export type UserProfile = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  birthday: string;
  badges: string[];
  tag: string;
  streak: number;
  focusScore: number;
  joinedDate: string;
  joinedTime: string;
  joinedAt: Date | null;
  Challenges: string[];
};

export type UserProfileDocument = {
  email?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  birthday?: string;
  badges?: string[];
  badge?: string | string[];
  tag?: string;
  location?: string;
  streak?: number;
  focusScore?: number;
  joinedDate?: string;
  joinedTime?: string;
  joinedAt?: any;
  Challenges?: string[] | Record<string, any>;
};
