export class UserForgotPasswordEvent {
  constructor(
    public readonly email: string,
    public readonly firstName: string,
    public readonly resetLink: string,
  ) {}
}