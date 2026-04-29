export function computeLevel(xp: number): number {
  return Math.min(Math.floor(xp / 100) + 1, 99);
}

export function currentLevelXp(xp: number): number {
  return xp % 100;
}

export function xpToNextLevel(xp: number): number {
  return 100 - currentLevelXp(xp);
}

export function xpForLevel(level: number): number {
  return (level - 1) * 100;
}

export function generateTerminalProgressBar(
  current: number,
  max: number,
  width: number = 12
): string {
  const percentage = Math.min((current / max) * 100, 100);
  const filled = Math.round((percentage / 100) * width);
  const empty = width - filled;

  let bar = '[';
  for (let i = 0; i < filled; i++) {
    bar += '█';
  }
  for (let i = 0; i < empty; i++) {
    bar += '░';
  }
  bar += ']';

  return bar;
}

export function getXPPercentage(xp: number): number {
  const currentLevel = currentLevelXp(xp);
  return Math.round((currentLevel / 100) * 100);
}
