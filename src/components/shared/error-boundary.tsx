"use client";

import React from "react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center gap-3 min-h-[240px]">
          <h3 className="text-lg font-serif font-semibold text-[#4A5B7C] dark:text-[#8FA1C4]">
            Something paused unexpectedly
          </h3>
          <p className="text-xs text-muted-foreground max-w-xs">
            Your saved writing is safe. Try refreshing this view.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-full text-xs"
          >
            Try Again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
