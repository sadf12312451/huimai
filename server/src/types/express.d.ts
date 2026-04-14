import 'dotenv/config';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
        name: string;
      };
      params: Record<string, string>;
    }
  }
}

export {};
