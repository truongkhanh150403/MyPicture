package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.SendFriendRequest;
import com.mypictureapp.mypicture.dto.response.FriendStatus;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.entity.Friend;
import com.mypictureapp.mypicture.entity.FriendRequest;
import com.mypictureapp.mypicture.entity.FriendRequestStatus;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.exception.ConflictException;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.repository.FriendRepository;
import com.mypictureapp.mypicture.repository.FriendRequestRepository;
import com.mypictureapp.mypicture.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FriendServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private FriendRepository friendRepository;
    @Mock private FriendRequestRepository friendRequestRepository;

    @InjectMocks private FriendService friendService;

    @Test
    void sendRequest_shouldThrowBadRequest_whenSendingToSelf() {
        assertThatThrownBy(() -> friendService.sendRequest("u1", new SendFriendRequest("u1")))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void sendRequest_shouldThrowConflict_whenAlreadyFriends() {
        User u1 = User.builder().id("u1").build();
        User u2 = User.builder().id("u2").build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(u1));
        when(userRepository.findById("u2")).thenReturn(Optional.of(u2));
        when(friendRepository.existsBetween(u1, u2)).thenReturn(true);

        assertThatThrownBy(() -> friendService.sendRequest("u1", new SendFriendRequest("u2")))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void acceptRequest_shouldMarkAcceptedAndCreateFriendship() {
        User sender = User.builder().id("u1").displayName("Alice").build();
        User receiver = User.builder().id("u2").displayName("Bob").build();
        FriendRequest fr = FriendRequest.builder()
                .id("fr1")
                .fromUser(sender)
                .toUser(receiver)
                .status(FriendRequestStatus.PENDING)
                .build();
        when(friendRequestRepository.findById("fr1")).thenReturn(Optional.of(fr));

        UserSummaryResponse response = friendService.acceptRequest("u2", "fr1");

        assertThat(fr.getStatus()).isEqualTo(FriendRequestStatus.ACCEPTED);
        assertThat(response.id()).isEqualTo("u1");
        assertThat(response.friendStatus()).isEqualTo(FriendStatus.FRIEND);
        assertThat(response.pendingRequestId()).isNull();
        verify(friendRepository).save(any(Friend.class));
    }

    @Test
    void cancelRequest_shouldThrowForbidden_whenNotSender() {
        User sender = User.builder().id("u1").build();
        User receiver = User.builder().id("u2").build();
        FriendRequest fr = FriendRequest.builder()
                .id("fr1")
                .fromUser(sender)
                .toUser(receiver)
                .status(FriendRequestStatus.PENDING)
                .build();
        when(friendRequestRepository.findById("fr1")).thenReturn(Optional.of(fr));

        assertThatThrownBy(() -> friendService.cancelRequest("u2", "fr1"))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void getFriendRelation_shouldResolvePendingDirectionAndId() {
        User me = User.builder().id("u1").build();
        User other = User.builder().id("u2").build();
        when(friendRepository.existsBetween(me, other)).thenReturn(false);

        FriendRequest sent = FriendRequest.builder().id("fr-sent").fromUser(me).toUser(other)
                .status(FriendRequestStatus.PENDING).build();
        when(friendRequestRepository.findPendingBetween(me, other)).thenReturn(List.of(sent));

        FriendService.FriendRelation sentRel = friendService.getFriendRelation(me, other);
        assertThat(sentRel.status()).isEqualTo(FriendStatus.PENDING_SENT);
        assertThat(sentRel.pendingRequestId()).isEqualTo("fr-sent");

        FriendRequest received = FriendRequest.builder().id("fr-rec").fromUser(other).toUser(me)
                .status(FriendRequestStatus.PENDING).build();
        when(friendRequestRepository.findPendingBetween(me, other)).thenReturn(List.of(received));

        FriendService.FriendRelation recRel = friendService.getFriendRelation(me, other);
        assertThat(recRel.status()).isEqualTo(FriendStatus.PENDING_RECEIVED);
        assertThat(recRel.pendingRequestId()).isEqualTo("fr-rec");
    }
}
