import { Component } from 'react';
import RouteErrorFallback from './RouteErrorFallback';
import { captureRouteError } from '../../utils/monitoring';

export default class RouteErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[RouteErrorBoundary] route render failed', error, info.componentStack);
    captureRouteError(error, info);
  }

  handleRetry = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return <RouteErrorFallback error={this.state.error} onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}
