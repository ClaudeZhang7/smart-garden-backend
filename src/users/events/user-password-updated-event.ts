export class UserPasswordUpdatedEvent {
  constructor(public readonly uid: string, public readonly email: string) {}
}