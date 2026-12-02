export const MAX_PETS = 3;

// "Sunny", "Sunny and Coco", "Sunny, Coco and Milo"
export function petNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
