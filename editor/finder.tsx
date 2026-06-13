import { type LanguageComponent } from "@lib/lang_component";
import type { Language } from "@lib/lib";
import { Fragment, type VNode } from "preact";
import { useState } from "preact/hooks";

interface FinderExplorerProps {
    lang: Language;
}

export function FinderExplorer({ lang }: FinderExplorerProps): VNode {
    const [history, setHistory] = useState<LanguageComponent[]>([lang.root]);

    const handleSelect = (current_col_index: number, next_component: LanguageComponent) => {
        const updatedHistory = history.slice(0, current_col_index + 1);
        setHistory([...updatedHistory, next_component]);
    };

    return (
        <div style="display: flex; gap: 12px; overflow-x: auto; padding: 16px; height: 100%; align-items: flex-start;">
            {history.map((component, idx) => (
                <div
                    key={idx}
                    style="min-width: 220px; border: 1px solid #ddd; border-radius: 6px; padding: 10px; background: #fff;"
                >
                    <Fragment key={idx}>{component.display((next) => handleSelect(idx, next))}</Fragment>
                </div>
            ))}
        </div>
    );
}
