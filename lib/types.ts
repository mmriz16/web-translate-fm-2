export type ParsedLineType = "header" | "key" | "str" | "comment";

export type ParsedLine = {
  type: ParsedLineType;
  raw: string;
  index: number;
};

export type Entry = {
  id: string;
  keyRaw: string;
  strRaw: string | null;
  keyText: string;
  strText: string | null;
  comment: string | null;
  placeholders: string[];
};

export type ParseResult = {
  headers: string[];
  entries: Entry[];
  totalLines: number;
};

