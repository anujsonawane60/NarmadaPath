import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * The map is the only part of this app that depends on a heavyweight native
 * module and a live network. Everything else — entries, photos, distances,
 * export — must keep working if MapLibre fails to initialise on a particular
 * device, so the map renders inside this boundary and degrades to a plain list.
 */
export class MapErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Kept to console only: there is no crash reporter in this app, and a
    // pilgrim cannot act on a stack trace.
    console.warn('Map failed to render', error.message, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
