export const moduleIds = ['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'] as const;
export type ModuleId = typeof moduleIds[number];

export function isModuleId(value: string): value is ModuleId {
  return moduleIds.some(id => id === value);
}
