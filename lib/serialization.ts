import type { Result } from "./utils";

export class Path {
    private inner: string[] = [];

    public static empty(): Path {
        return new Path([]);
    }

    private constructor(components: string[]) {
        this.inner = components;
    }

    public join(component: string): Path {
        const buf = new Path(this.inner);
        buf.inner.push(component);
        return buf;
    }

    public createOrAppend(content: string): Result<void> {}

    public toString(): string {
        return this.inner.join("/");
    }
}
