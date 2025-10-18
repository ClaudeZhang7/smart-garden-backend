export class UserRevokedAdminRoleEvent {
  constructor(
    public readonly uid: string,
    public readonly email: string,
    public readonly first_name: string,
    public readonly last_name: string,
  ) {}
}