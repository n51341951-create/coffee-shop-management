/**
 * Firestore Security Rules Verification Specification
 * Covers the Dirty Dozen adversarial test cases from security_spec.md.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: 'Identity Spoofing on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().customerId must equal request.auth.uid',
  },
  {
    name: 'Order State Shortcutting by Customer',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Only isStaffOrAdmin() may transition order status',
  },
  {
    name: 'Shadow Field Injection on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'keys().hasOnly(...) rejects unallowed shadow keys',
  },
  {
    name: 'Self-Assigned Owner Role Escalation',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Users can only create role == "customer"',
  },
  {
    name: 'Cross-User PII Profile Access',
    collection: 'users/other/private/profile',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'isOwner(userId) || isAdmin() enforced on private PII subcollection',
  },
  {
    name: 'Unbounded Order Items Array',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'items.size() <= 20 enforced in isValidOrder',
  },
  {
    name: 'Document ID Poisoning',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId(orderId) rejects >128 chars or non-[a-zA-Z0-9_-]',
  },
  {
    name: 'Review Pre-Approval Bypass',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'New reviews must have status == "pending"',
  },
  {
    name: 'Terminal Completed Order Mutation',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'existing().status != "completed" enforced for non-admins',
  },
  {
    name: 'Unverified Email Admin Spoof',
    collection: 'inventory',
    operation: 'write',
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() requires request.auth.token.email_verified == true',
  },
  {
    name: 'Unfiltered Order Collection List',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires customerId == request.auth.uid or isStaffOrAdmin()',
  },
  {
    name: 'Client-Forged Timestamp on Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt == request.time enforced',
  },
] as const;
