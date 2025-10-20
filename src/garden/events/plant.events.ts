// src/plant/events/plant.events.ts
export class PlantCreatedEvent {
  constructor(
    public readonly gardenId: string,
    public readonly plantId: string,
    public readonly name: string,
  ) {}
}

export class PlantUpdatedEvent {
  constructor(
    public readonly gardenId: string,
    public readonly plantId: string,
    public readonly changes: Record<string, any>,
  ) {}
}

export class PlantDeletedEvent {
  constructor(
    public readonly gardenId: string,
    public readonly plantId: string,
  ) {}
}