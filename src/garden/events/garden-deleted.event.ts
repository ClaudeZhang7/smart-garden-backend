export class GardenDeletedEvent {
  constructor(
    public readonly id: string,
    public readonly deletedAt: Date = new Date(),
  ) {}
}