// src/plant/events/plant-need.events.ts
export class PlantNeedCreatedEvent {
  constructor(
    public readonly plantId: string,
    public readonly needId: string,
    public readonly parameter: string,
  ) {}
}

export class PlantNeedUpdatedEvent {
  constructor(
    public readonly plantId: string,
    public readonly needId: string,
    public readonly changes: Record<string, any>,
  ) {}
}

export class PlantNeedDeletedEvent {
  constructor(
    public readonly plantId: string,
    public readonly needId: string,
  ) {}
}