
export interface TempleRoute {
  name: string;
  description: string;
  image: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  images?: string[];
}
