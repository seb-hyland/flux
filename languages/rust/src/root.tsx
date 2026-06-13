import { FileComponent, File, Directory, type SelectionCallback } from "@lib/lang_component";
import { Path } from "@lib/serialization";
import { newModel, type TextModel } from "@lib/utils";
import { editor, Uri } from "monaco-editor";
import { h, type VNode } from "preact";
import TOML from "smol-toml";

export class RustRoot extends Directory {
    cargo_toml: CargoToml;
    parent_path: Path = Path.empty();
    src: SourceDirectory = new SourceDirectory(this.parent_path);

    constructor(package_name: string) {
        super();
        this.cargo_toml = new CargoToml(package_name, this.parent_path);
    }

    override *subDirectories(): Generator<Directory> {}
    override *files(): Generator<File> {
        yield this.cargo_toml;
    }

    // Should never be used
    override name = "__root";

    override display(onSelect: SelectionCallback): VNode {
        return (
            <div style="border: 1px solid #e24a1f; padding: 8px; border-radius: 4px;">
                <h4 style="margin: 0 0 8px 0; color: #e24a1f;">Workspace</h4>
                <button onClick={() => onSelect(this.src)} style="display: block; width: 100%; margin-bottom: 4px;">
                    📁 Source
                </button>
                <button onClick={() => onSelect(this.cargo_toml)} style="display: block; width: 100%;">
                    📄 Configuration
                </button>
            </div>
        );
    }
}

class CargoToml extends File {
    inner: CargoTomlInner;

    constructor(package_name: string, parent_path: Path) {
        super();
        this.inner = new CargoTomlInner(package_name, parent_path.join(this.name));
    }

    override name: string = "Cargo.toml";
    override *components(): Generator<FileComponent> {
        yield this.inner;
    }
    override display(onSelect: SelectionCallback): VNode {
        return this.inner.display(onSelect);
    }
}

function renderConfigField(label: string, textModel: any): VNode {
    return (
        <div style="margin-bottom: 16px;">
            <label style="display: block; font-weight: 600; margin-bottom: 4px; font-size: 13px; color: #555;">
                {label}
            </label>
            {/* The ref callback acts as a lifecycle bridge.
                  When the element mounts to the DOM, it initializes an editor bound
                  specifically to that field's pre-existing ITextModel.
                */}
            <div
                ref={(el: HTMLElement | null) => {
                    if (!el || el.children.length > 0) return;

                    const editorInstance = editor.create(el, {
                        model: textModel, // Directly attach your specific field model
                        theme: "vs-dark",
                        minimap: { enabled: false },
                        lineNumbers: "off",
                        glyphMargin: false,
                        folding: false,
                        // Scrollbar settings keep the editor flat and form-like
                        scrollbar: {
                            vertical: "hidden",
                            horizontal: "hidden",
                        },
                        overviewRulerLanes: 0,
                        lineDecorationsWidth: 0,
                        lineNumbersMinChars: 0,
                        scrollBeyondLastLine: false,
                        wordWrap: "on",
                    });
                }}
                style="height: 40px; border: 1px solid #ccc; border-radius: 4px; overflow: hidden;"
            />
        </div>
    );
}

class CargoTomlInner extends FileComponent {
    package_name: TextModel;
    version: TextModel;
    edition: TextModel;
    description: TextModel;

    constructor(package_name: string, parent_path: Path) {
        super();

        this.package_name = newModel(package_name, undefined, parent_path.join("package_name"));
        this.version = newModel("0.1.0", undefined, parent_path.join("version"));
        this.edition = newModel("2024", undefined, parent_path.join("edition"));
        this.description = newModel("", undefined, parent_path.join("description"));
    }

    override toString(): string {
        return TOML.stringify({ ...this });
    }
    override length(): number {
        return this.toString().length;
    }

    display(onSelect: SelectionCallback): VNode {
        return (
            <div style="font-family: system-ui, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                <header style="border-bottom: 1px solid #eee; padding-bottom: 12px; margin-bottom: 20px;">
                    <h2 style="margin: 0; font-size: 20px; color: #333;">Project Configuration</h2>
                    <p style="margin: 4px 0 0 0; font-size: 12px; color: #666;">Cargo.toml layout schema properties</p>
                </header>

                {renderConfigField("Package Name", this.package_name)}
                {renderConfigField("Version", this.version)}
                {renderConfigField("Edition", this.edition)}
                {renderConfigField("Description", this.description)}
            </div>
        );
    }
}

class SourceDirectory extends Directory {
    override name = "src";
    main: RustMain;

    constructor(parent_path: Path) {
        super();
        this.main = new RustMain(parent_path.join(this.name));
    }

    override *subDirectories(): Generator<Directory> {}
    override *files(): Generator<File> {
        yield this.main;
    }

    override display(onSelect: SelectionCallback): VNode {
        return (
            <div style="border: 1px solid #e24a1f; padding: 8px; border-radius: 4px;">
                <button onClick={() => onSelect(this.main)} style="display: block; width: 100%;">
                    📄 Main
                </button>
            </div>
        );
    }
}

class RustMain extends File {
    override name = "main.rs";
    inner: RustMainInner;

    constructor(parent_path: Path) {
        super();
        this.inner = new RustMainInner(parent_path.join(this.name));
    }

    override *components(): Generator<FileComponent> {
        yield this.inner;
    }

    override display(onSelect: SelectionCallback): VNode {
        return this.inner.display(onSelect);
    }
}

class RustMainInner extends FileComponent {
    function_body: TextModel;

    constructor(parent_path: Path) {
        super();
        this.function_body = newModel("// main function body here", "rust", parent_path);
    }

    override toString(): string {
        return `fn main() {\n${this.function_body.getLinesContent()}\n}`;
    }

    override length(): number {
        return this.toString().length;
    }

    override display(_onSelect: SelectionCallback): VNode {
        return <div>{renderConfigField("Main", this.function_body)}</div>;
    }
}
