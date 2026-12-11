/** Připravené motivační hlášky. */
export const PRAISES: readonly string[] = [
  "Jedeš jak dráha! 🚂",
  "Další z krku 💪",
  "Paráda, jen tak dál! ✨",
  "Tohle ti jde! 🔥",
  "Hotovo a odškrtnuto ✅",
  "Šikula! 🌟",
  "Krok po kroku k cíli 🏁",
  "Super, o starost míň 😎",
];

/** Vybere náhodnou hlášku ze seznamu. */
export function randomPraise(
  random: () => number = Math.random,
  list: readonly string[] = PRAISES,
): string {
  const index = Math.min(Math.floor(random() * list.length), list.length - 1);
  return list[index];
}
