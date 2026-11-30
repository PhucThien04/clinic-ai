export function selectHomeServices<T>(services:T[]):T[] {
  return services.slice(0,15);
}
