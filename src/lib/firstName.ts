/** "DR. SAM OKAFOR" to "Sam". Empty when there is no usable first name. */
export function firstName(full: string | null | undefined): string {
  const word = (full ?? "").trim().split(/\s+/).find((w) => !/^(dr|mr|mrs|ms|prof)\.?$/i.test(w)) ?? ""
  if (word.length < 2 || /[@\d.]/.test(word)) return ""
  return word === word.toUpperCase() || word === word.toLowerCase() ? word[0]!.toUpperCase() + word.slice(1).toLowerCase() : word
}
