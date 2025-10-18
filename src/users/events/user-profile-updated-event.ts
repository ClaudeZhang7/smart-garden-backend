export class UserProfileUpdatedEvent {
  constructor(
    public readonly uid: string,
    public readonly email: string,
    public readonly updatedFields: Partial<{ 
      firstName: string; 
      lastName: string; 
      username?: string; // ajoute ici tous les champs que tu veux tracker
    }>,
  ) {}
}