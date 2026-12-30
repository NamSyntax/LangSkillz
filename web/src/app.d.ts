declare global {
  namespace App {
    interface Locals {
      user: {
        id: string;
        name: string;
        email: string;
        isAnonymous: boolean;
      } | null;
    }
  }
}

export {};
