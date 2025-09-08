/**
 * Capitalizes the first letter of each word in a string.
 * @param str - The input string to be capitalized.
 * @returns The capitalized string.
 */
export const capitalizeString = (str: string): string => {
    return str.replace(/\b\w/g, (char) => char.toUpperCase());
  };
  