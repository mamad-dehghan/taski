// react-router-dom augments Document.startViewTransition with its local
// ViewTransition type, which lacks the DOM `types` property that kitty's Modal
// expects. Restore the DOM signature until wouter replaces react-router-dom.
declare global {
    interface Document {
        startViewTransition(callback: () => Promise<void> | void): ViewTransition;
    }
}

export {};
