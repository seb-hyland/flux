import type { Path } from "./serialization";
import type { Result } from "./utils";
import type { VNode } from "preact";

export type SelectionCallback = (selection: LanguageComponent) => void;

export interface LanguageComponent {
    serialize(parent_path: Path): Result<void>;
    display(onSelect: SelectionCallback): VNode;
}

export abstract class Directory implements LanguageComponent {
    public abstract subDirectories(): Generator<Directory>;
    public abstract files(): Generator<File>;

    public abstract name: string;

    public abstract display(onSelect: SelectionCallback): VNode;
    public serialize(parent_path: Path): Result<void> {
        const this_path = parent_path.join(this.name);

        for (const file of this.files()) file.serialize(this_path);
        for (const dir of this.subDirectories()) dir.serialize(this_path);
    }
}

export abstract class File implements LanguageComponent {
    public abstract components(): Generator<FileComponent>;

    public abstract name: string;

    public abstract display(onSelect: SelectionCallback): VNode;
    public serialize(parent_path: Path): Result<void> {
        for (const component of this.components()) component.serialize(parent_path.join(this.name));
    }
}

export abstract class FileComponent implements LanguageComponent {
    public abstract length(): number;
    public abstract toString(): string;

    public abstract display(onSelect: SelectionCallback): VNode;
    public serialize(parent_path: Path): Result<void> {
        parent_path.createOrAppend(this.toString());
    }
}
