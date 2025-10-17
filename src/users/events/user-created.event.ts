// src/users/events/user-created.event.ts
export class UserCreatedEvent {
  constructor(
    public readonly uid: string,
    public readonly email: string,
    public readonly first_name: string,
    public readonly last_name: string,
  ) {}
}