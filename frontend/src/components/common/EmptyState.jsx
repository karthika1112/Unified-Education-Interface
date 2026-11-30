import React from 'react';
import { Inbox } from 'lucide-react';

/**
 * Reusable EmptyState component supporting either a Lucide icon or a lightweight SVG illustration.
 */
const EmptyState = ({
  icon: Icon = Inbox,
  illustration = null,
  illustrationAlt = 'Empty state illustration',
  title = 'No records found',
  description = 'There is nothing to display here yet.',
  action = null,
}) => (
  <div className="uei-empty-state">
    {illustration ? (
      <img
        src={illustration}
        alt={illustrationAlt}
        className="uei-empty-state__illustration"
      />
    ) : (
      <div className="uei-empty-state__icon">
        <Icon size={26} />
      </div>
    )}
    <h4 className="uei-empty-state__title">{title}</h4>
    {description && <p className="uei-empty-state__desc">{description}</p>}
    {action && <div style={{ marginTop: '0.5rem' }}>{action}</div>}
  </div>
);

export default EmptyState;
