
export enum UserRole {
  PARENT = 'parent',
  CHILD = 'child'
}

export enum RequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface Chore {
  id: string;
  title: string;
  points: number;
  icon: string;
}

export interface ChoreRequest {
  id: string;
  choreId: string;
  choreTitle: string;
  childUid: string;
  status: RequestStatus;
  createdAt: number;
}

export interface Reward {
  id: string;
  name: string;
  imageUrl: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  role: UserRole;
  points: number;
  collection: string[]; // Reward IDs
  unlockedImages: Record<string, string>; // { rewardId: base64Data }
}
