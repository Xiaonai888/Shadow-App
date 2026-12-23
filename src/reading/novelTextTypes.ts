export type NovelRun = {text:string;bold:boolean;italic:boolean;underline:boolean};
export type NovelParagraph = {align:'left'|'center'|'right';runs:NovelRun[]};
export type NovelDocument = {kind:'ready';paragraphs:NovelParagraph[]}|{kind:'unsupported'};
