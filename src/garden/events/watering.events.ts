export class WateringCreatedEvent {
  constructor(
    public readonly plantId: string,
    public readonly wateringId: string,
    public readonly mode: string,
  ) {}
}

export class WateringUpdatedEvent {
  constructor(
    public readonly plantId: string,
    public readonly wateringId: string,
    public readonly updatedFields: Record<string, any>,
  ) {}
}

export class WateringDeletedEvent {
  constructor(
    public readonly plantId: string,
    public readonly wateringId: string,
  ) {}
}