package com.mypictureapp.mypicture.dto.response;

import com.mypictureapp.mypicture.entity.User;

public record UserSummaryResponse(
        String id,
        String displayName,
        String avatarUrl,
        FriendStatus friendStatus,
        String pendingRequestId
) {
    public static UserSummaryResponse from(User user, FriendStatus friendStatus, String pendingRequestId) {
        return new UserSummaryResponse(
                user.getId(),
                user.getDisplayName(),
                user.getAvatarUrl(),
                friendStatus,
                pendingRequestId
        );
    }

    public static UserSummaryResponse from(User user, FriendStatus friendStatus) {
        return from(user, friendStatus, null);
    }
}
