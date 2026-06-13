import type { Path } from "./serialization";
import { editor, Uri } from "monaco-editor";

export type Result<T> = T | LanguageError;

export class LanguageError {}

// TEXT MODEL
export type TextModel = editor.ITextModel;
export function newModel(value: string, language: string | undefined, path: Path): TextModel {
    return editor.createModel(value, language, Uri.parse(`virtual://${path}`));
}
