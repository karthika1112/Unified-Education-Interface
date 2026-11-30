import React from 'react';

/**
 * Reusable LoadingState and SkeletonBlock primitives.
 */
export const SkeletonBlock = ({ width = '100%', height = '16px', style = {} }) => (
  <div className="uei-skeleton" style={{ width, height, ...style }} aria-hidden="true" />
);

const LoadingState = ({ message = 'Loading…', minHeight = '180px' }) => (
  <div className="uei-loading-state" style={{ minHeight }} role="status" aria-busy="true">
    <div className="uei-spinner" />
    <span>{message}</span>
  </div>
);

export default LoadingState;
