# ERD overview
- User 1—many ClubMembership; Club 1—many ClubMembership.
- User 1—many Announcement (author).
- User 1—many Event (creator); Event 1—many EventRegistration; User 1—many EventRegistration.
- User 1—many Resource (uploader).
- User 1—many Discussion; Discussion 1—many Comment; Comment supports nested replies.
- User 1—many Notification, Bookmark, RefreshToken, PasswordResetToken and DeviceToken.
See `prisma/schema.prisma` for the authoritative executable schema.
