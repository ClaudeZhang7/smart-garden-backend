export class UserPasswordResetEvent {
  constructor(
    public readonly email: string,
    public readonly firstName: string,
  ) {}
}