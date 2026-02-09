"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in ErrorBoundary:", error, errorInfo);
    // You can also log error messages to an error reporting service here
  }

  public render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return this.props.fallback || (
        <Card className="w-full bg-red-100 border-red-400 text-red-700">
          <CardHeader>
            <CardTitle>Something went wrong.</CardTitle>
            <CardDescription>
              We're sorry, but an unexpected error occurred while rendering a component.
              Please try resetting your workspace or rephrasing your command.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">Error details have been logged to the console.</p>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
