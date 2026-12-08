package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.SendFriendRequest;
import com.mypictureapp.mypicture.dto.response.FriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.FriendStatus;
import com.mypictureapp.mypicture.dto.response.IncomingFriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.entity.Friend;
import com.mypictureapp.mypicture.entity.FriendRequest;
import com.mypictureapp.mypicture.entity.FriendRequestStatus;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.exception.ConflictException;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.exception.NotFoundException;
import com.mypictureapp.mypicture.repository.FriendRepository;
import com.mypictureapp.mypicture.repository.FriendRequestRepository;
import com.mypictureapp.mypicture.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final UserRepository userRepository;
    private final FriendRepository friendRepository;
    private final FriendRequestRepository friendRequestRepository;

    @Transactional
    public FriendRequestResponse sendRequest(String currentUserId, SendFriendRequest request) {
        if (currentUserId.equals(request.toUserId())) {
            throw new BadRequestException("You cannot send a friend request to yourself");
        }

        User me = getUser(currentUserId);
        User target = getUser(request.toUserId());

        if (friendRepository.existsBetween(me, target)) {
            throw new ConflictException("You are already friends");
        }
        if (friendRequestRepository.existsPendingBetween(me, target)) {
            throw new ConflictException("A pending friend request already exists");
        }

        FriendRequest saved = friendRequestRepository.save(FriendRequest.builder()
                .fromUser(me)
                .toUser(target)
                .status(FriendRequestStatus.PENDING)
                .build());

        return FriendRequestResponse.from(saved);
    }

    @Transactional
    public void cancelRequest(String currentUserId, String requestId) {
        FriendRequest request = getRequest(requestId);
        if (!request.getFromUser().getId().equals(currentUserId)) {
            throw new ForbiddenException("Only the sender can cancel this request");
        }
        requirePending(request);

        request.setStatus(FriendRequestStatus.CANCELED);   // dirty checking: không cần save()
    }

    @Transactional
    public UserSummaryResponse acceptRequest(String currentUserId, String requestId) {
        FriendRequest request = getRequest(requestId);
        requireReceiver(request, currentUserId);
        requirePending(request);

        request.setStatus(FriendRequestStatus.ACCEPTED);
        friendRepository.save(Friend.of(request.getFromUser(), request.getToUser()));

        // trả về người bạn mới (chính là người đã gửi lời mời)
        return UserSummaryResponse.from(request.getFromUser(), FriendStatus.FRIEND);
    }

    @Transactional
    public void declineRequest(String currentUserId, String requestId) {
        FriendRequest request = getRequest(requestId);
        requireReceiver(request, currentUserId);
        requirePending(request);

        request.setStatus(FriendRequestStatus.DECLINED);
    }

    @Transactional(readOnly = true)
    public PageResponse<IncomingFriendRequestResponse> getIncomingRequests(String currentUserId, Pageable pageable) {
        User me = getUser(currentUserId);

        Page<FriendRequest> page = friendRequestRepository
                .findByToUserAndStatusOrderByCreatedAtDesc(me, FriendRequestStatus.PENDING, pageable);

        return PageResponse.from(page.map(fr -> IncomingFriendRequestResponse.from(fr)));
    }

    @Transactional(readOnly = true)
    public PageResponse<UserSummaryResponse> getFriends(String currentUserId, Pageable pageable) {
        User me = getUser(currentUserId);

        Page<Friend> page = friendRepository.findAllByUser(me, pageable);

        return PageResponse.from(page.map(friend -> {
            // me có thể nằm ở userA hoặc userB, lấy ra người còn lại
            User other = friend.getUserA().getId().equals(me.getId())
                    ? friend.getUserB()
                    : friend.getUserA();
            return UserSummaryResponse.from(other, FriendStatus.FRIEND);
        }));
    }

    @Transactional
    public void unfriend(String currentUserId, String friendUserId) {
        User me = getUser(currentUserId);
        User other = getUser(friendUserId);

        Friend friend = friendRepository.findBetween(me, other)
                .orElseThrow(() -> new NotFoundException("You are not friends with this user"));

        friendRepository.delete(friend);
    }

    public record FriendRelation(FriendStatus status, String pendingRequestId) {
    }

    /** Dùng cho UserService: lấy cả trạng thái quan hệ lẫn pendingRequestId (nếu đang PENDING) giữa "me" và "other". */
    @Transactional(readOnly = true)
    public FriendRelation getFriendRelation(User me, User other) {
        if (me.getId().equals(other.getId())) {
            return new FriendRelation(FriendStatus.SELF, null);
        }
        if (friendRepository.existsBetween(me, other)) {
            return new FriendRelation(FriendStatus.FRIEND, null);
        }
        return friendRequestRepository.findPendingBetween(me, other).stream()
                .findFirst()
                .map(fr -> fr.getFromUser().getId().equals(me.getId())
                        ? new FriendRelation(FriendStatus.PENDING_SENT, fr.getId())
                        : new FriendRelation(FriendStatus.PENDING_RECEIVED, fr.getId()))
                .orElseGet(() -> new FriendRelation(FriendStatus.NONE, null));
    }

    /** Dùng cho UserService: quan hệ giữa "me" và "other". */
    @Transactional(readOnly = true)
    public FriendStatus getFriendStatus(User me, User other) {
        return getFriendRelation(me, other).status();
    }

    private User getUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    private FriendRequest getRequest(String requestId) {
        return friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Friend request not found"));
    }

    private void requireReceiver(FriendRequest request, String currentUserId) {
        if (!request.getToUser().getId().equals(currentUserId)) {
            throw new ForbiddenException("Only the receiver can respond to this request");
        }
    }

    private void requirePending(FriendRequest request) {
        if (request.getStatus() != FriendRequestStatus.PENDING) {
            throw new ConflictException("Friend request is no longer pending");
        }
    }
}