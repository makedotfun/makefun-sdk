// GENERATED from the make.fun API's entry-link.ts: do not edit, every release regenerates it.
export interface EngagementCounts {
  likes: number | null;
  replies: number | null;
  reposts: number | null;
  quotes: number | null;
  views: number | null;
  upvotes?: number | null;
  comments?: number | null;
  shares?: number | null;
  saves?: number | null;
}

export interface EngagementReading extends EngagementCounts {
  at: string;
  sources: string[];
  missing?: string;
  gone?: true;
  source?: 'page';
  approximate?: boolean;
}

export interface EntryLinkEngagement {
  intake: EngagementReading;
  latest?: EngagementReading;
  deadline?: EngagementReading;
  hidden_in_us?: true;
}

export interface EntryLinkBounty {
  url: string;
  title: string | null;
}
