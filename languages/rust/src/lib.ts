import { RustRoot } from "./root";
import { type Language } from "@lib/lib";

export class Rust implements Language {
    root: RustRoot = new RustRoot("test");
}
