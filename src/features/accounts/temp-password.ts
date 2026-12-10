import "server-only";
import { randomInt } from "node:crypto";

const WORDS = [
  "ilha", "mapa", "farol", "trilha", "vela", "rota", "porto", "onda",
  "ancora", "bussola", "mare", "cais", "barco", "remo", "duna", "brisa",
];

/** Senha provisória fácil de ditar, ex.: "farol-4821-brisa". */
export function generateTempPassword(): string {
  const a = WORDS[randomInt(WORDS.length)];
  let b = WORDS[randomInt(WORDS.length)];
  while (b === a) b = WORDS[randomInt(WORDS.length)];
  return `${a}-${randomInt(1000, 10000)}-${b}`;
}
