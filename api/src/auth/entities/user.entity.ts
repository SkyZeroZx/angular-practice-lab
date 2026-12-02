export class User {
  id: number;
  name: string;
  email: string;
}

export class Session {
  token: string;
  user: User;
}
