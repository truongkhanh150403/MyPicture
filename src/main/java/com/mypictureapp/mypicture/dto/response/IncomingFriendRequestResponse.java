package com.mypictureapp.mypicture.dto.response;

import com.mypictureapp.mypicture.entity.FriendRequest;

import java.time.LocalDateTime;

public record IncomingFriendRequestResponse(
        String id,
        UserSummaryResponse from,   // người đã gửi lời mời
        LocalDateTime createdAt
) {
    public static IncomingFriendRequestResponse from(FriendRequest fr) {
        return new IncomingFriendRequestResponse(
                fr.getId(),
                UserSummaryResponse.from(fr.getFromUser(), FriendStatus.PENDING_RECEIVED, fr.getId()),
                fr.getCreatedAt()
        );
    }
}
