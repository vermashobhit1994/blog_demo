# Security Specification for Lumina Blog

## Data Invariants
1. A post must have a valid author who exists in the `users` collection and has the role `author` or `admin`.
2. A viewer can ONLY create comments, not posts or edit posts.
3. An author can only edit their own posts.
4. An admin can edit any post and monitor all comments.
5. `summary` must be AI-generated (simulated logic in client, but rules enforce field type).

## The Dirty Dozen Payloads (Target: Permission Denied)

1. **Identity Spoofing**: Viewer tries to create a post as an Author.
2. **Privilege Escalation**: User tries to update their own `role` to `admin`.
3. **Ghost Fields**: Post update includes `isPremium: true` (unauthorized field).
4. **ID Poisoning**: Creating a post with a 2MB string as ID.
5. **PII Leak**: Viewer tries to read private fields of other users (if any).
6. **Orphaned Record**: Creating a comment on a non-existent `post_id`.
7. **Temporal Attack**: Client tries to send an old `updated_at` timestamp.
8. **Resource Exhaustion**: Sending a 1MB comment text.
9. **Role Bypassing**: Author tries to edit an Admin's profile.
10. **State Corruption**: Viewer tries to delete a post.
11. **Email Spoofing**: Using an unverified email to gain access.
12. **Batch Inconsistency**: Updating a post count without the post actually changing (if counts were used).

## Test Runner (Draft)
The `firestore.rules` will be validated against these scenarios.
