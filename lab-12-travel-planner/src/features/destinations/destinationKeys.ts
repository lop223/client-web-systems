export const destinationKeys = {
  all: ["destinations"] as const,
  list: () => [...destinationKeys.all, "list"] as const,
  detail: (code: string) =>
    [...destinationKeys.all, "detail", code.toUpperCase()] as const,
};
