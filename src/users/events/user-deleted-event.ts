export class UserDeletedEvent {
  constructor(
    public readonly uid: string,
    public readonly email: string,
    public readonly firstName: string,
    public readonly lastName: string,
  ) {}
}