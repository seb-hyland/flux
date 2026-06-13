import { Rust } from "../languages/rust/src/lib";
import { FinderExplorer } from "./finder";
import { render } from "preact";

const workspace = new Rust();
const app_target = document.getElementById("app")!;

render(<FinderExplorer lang={workspace} />, app_target);
