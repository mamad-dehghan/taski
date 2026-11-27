import React, {Component, ErrorInfo, ReactNode} from "react";

type props = {
    children: ReactNode;
}

type state = {
    error?: Error;
}

export class ErrorBoundary extends Component<props, state> {
    state: state = {}

    static getDerivedStateFromError(error: Error): state {
        return {error};
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error(error, info);
    }

    render() {
        if (!this.state.error)
            return this.props.children

        return (
            <div
                role="alert"
                style={{
                    minHeight: "100dvh",
                    display: "grid",
                    placeContent: "center",
                    gap: "1rem",
                    padding: "2rem",
                    textAlign: "center",
                }}>
                <h1 style={{fontSize: "1.25rem"}}>Taski could not render.</h1>
                <p>{this.state.error.message}</p>
                <button type="button" onClick={() => window.location.reload()}>
                    Reload
                </button>
            </div>
        );
    }
}
