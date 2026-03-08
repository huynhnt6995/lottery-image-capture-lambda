export interface CMSAuthResponse {
  token: string;
  user_email: string;
  user_nicename: string;
  user_display_name: string;
}

export interface CMSMediaResponse {
  id: number;
  source_url: string;
  slug: string;
  title: { rendered: string };
}

export interface CMSCreatePostRequest {
  title: string;
  content: string;
  post_slug: string;
  category_slug: string[];
  status: string;
}

export interface CMSCreatePostResponse {
  success: boolean;
  post_id: number;
  link: string;
}

export interface CreatePostResult {
  success: boolean;
  post_id?: number;
  link?: string;
  error?: string;
}
