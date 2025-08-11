export type BudgetRequest = {
  id: string;
  department: 'Sales' | 'Marketing' | 'Engineering' | 'HR';
  amount: number;
  currency: 'USD';
  justification: string;
  requester: User;
  createdAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  supportingDocumentationUrls: string[];
  comments: Comment[];
};

export type User = {
  name: string;
  avatarUrl: string;
};

export type Comment = {
  user: User;
  text: string;
  createdAt: string;
};

export type HistoricalData = {
  month: string;
  approved: number;
  requested: number;
};
