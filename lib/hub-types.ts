export type AppStatus = "pending" | "approved" | "rejected";

export interface AppSummary {
  id: number;
  name: string;
  tagline: string;
  category: string;
  logoUrl: string;
  status: AppStatus;
  rejectReason: string;
  createdAt: string;
  developer: string;
  developerUid: string;
  avgRating: number;
  ratingCount: number;
  weeklyOpens: number;
  trending: number;
  totalOpens?: number;
  commentCount?: number;
}

export interface AppDetail extends AppSummary {
  description: string;
  screenshots: string[];
  launchUrl: string;
}

export interface Me {
  uid: string;
  username: string;
  isAdmin: boolean;
  banned: boolean;
}

export interface Review {
  id: number;
  uid: string;
  username: string;
  stars: number;
  review: string;
  createdAt: string;
}

export interface CommentItem {
  id: number;
  parentId: number | null;
  uid: string;
  username: string;
  body: string;
  createdAt: string;
}
