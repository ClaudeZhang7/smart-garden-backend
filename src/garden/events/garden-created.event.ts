export class GardenCreatedEvent {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly ownerId: string,
  ) {}
}