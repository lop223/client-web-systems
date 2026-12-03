export const weatherKeys = {
  all: ["weather"] as const,
  byDestination: (destinationId: string, lat?: number, lng?: number) =>
    [
      ...weatherKeys.all,
      destinationId.toUpperCase(),
      lat ?? null,
      lng ?? null,
    ] as const,
};
