// Tiny markup for editable headlines:
//   *word*  → accent word (italic serif / highlight colour)
//   /       → line break
export type Token = {text: string; accent: boolean; line: number};

export const parseHeadline = (src: string): Token[] => {
  const out: Token[] = [];
  src.split('/').forEach((line, li) => {
    const re = /\*([^*]+)\*|(\S+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
      if (m[1]) m[1].split(/\s+/).forEach((w) => out.push({text: w, accent: true, line: li}));
      else out.push({text: m[2], accent: false, line: li});
    }
  });
  return out;
};
