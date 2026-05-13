// CalcStructCost.com — React Error Boundary
// Catches uncaught render errors in the subtree and shows a professional
// fallback UI instead of a blank/crashed page.

import { Component } from "react";
import { Link } from "react-router-dom";

export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        // In production this could send to a logging service
        if (process.env.NODE_ENV === "development") {
            // eslint-disable-next-line no-console
            console.error("[ErrorBoundary]", error, info.componentStack);
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
                    <div className="max-w-lg">
                        <div className="mb-6 flex h-16 w-16 items-center justify-center border border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/20 mx-auto">
                            <span className="text-2xl font-black text-red-500">!</span>
                        </div>
                        <h1 className="font-display text-2xl font-black tracking-tight text-foreground">
                            Something went wrong
                        </h1>
                        <p className="mt-3 text-muted-foreground">
                            An unexpected error occurred. Please refresh the page or go back to the home page.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3 justify-center">
                            <button
                                type="button"
                                onClick={() => {
                                    this.setState({ hasError: false, error: null });
                                    window.location.reload();
                                }}
                                className="inline-flex h-10 items-center gap-2 border border-amber-500 bg-amber-500 px-5 font-mono text-xs font-bold uppercase tracking-widest text-white hover:bg-amber-600 transition-colors"
                            >
                                Reload page
                            </button>
                            <Link
                                to="/"
                                className="inline-flex h-10 items-center gap-2 border border-border px-5 font-mono text-xs font-bold uppercase tracking-widest text-foreground hover:border-amber-500 transition-colors"
                                onClick={() => this.setState({ hasError: false, error: null })}
                            >
                                Go home
                            </Link>
                        </div>
                        {process.env.NODE_ENV === "development" && this.state.error && (
                            <pre className="mt-6 overflow-auto rounded border border-red-200 bg-red-50 p-4 text-left text-xs text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                                {this.state.error.toString()}
                            </pre>
                        )}
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
