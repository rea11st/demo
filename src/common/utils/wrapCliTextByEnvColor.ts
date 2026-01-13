enum EnvColors {
  development = `\x1b[42m`,
  production = `\x1b[41m`,
}
/**
 * Функция которая "оборачивает" NODE_ENV строку в соответствующий цвет
 */
export default (envArg: keyof typeof EnvColors): string => {
  return `${EnvColors[envArg]}${envArg}\x1b[0m`;
};
