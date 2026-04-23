export type UserRole = 'admin' | 'author' | 'viewer';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
}

export interface Post {
  id: string;
  title: string;
  body: string;
  image_url: string;
  author_id: string;
  author_name?: string;
  summary: string;
  tags?: string[];
  created_at: any; // Firestore Timestamp
  updated_at: any;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  user_name: string;
  comment_text: string;
  created_at: any;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: any[];
  }
}
