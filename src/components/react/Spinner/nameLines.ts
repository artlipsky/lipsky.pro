export const toNames = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export const removeNameLine = (text: string, nameIndex: number) => {
  let seen = -1;
  return text
    .split("\n")
    .filter((line) => {
      if (line.trim() === "") return true;
      seen += 1;
      return seen !== nameIndex;
    })
    .join("\n");
};
