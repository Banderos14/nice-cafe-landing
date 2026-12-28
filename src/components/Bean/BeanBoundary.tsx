import { Component, type ReactNode } from 'react';

/** If the 3D chunk, WebGL or the model fails, the page goes on without the bean. */
export class BeanBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
