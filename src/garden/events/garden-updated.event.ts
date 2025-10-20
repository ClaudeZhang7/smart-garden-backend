export class GardenUpdatedEvent {
  constructor(
    public readonly id: string,
    public readonly changes: Record<string, any>,
    public readonly updatedAt: Date,
  ) {}
}