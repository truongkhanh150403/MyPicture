package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.UpdateProfileRequest;
import com.mypictureapp.mypicture.dto.response.FriendStatus;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserProfileResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private FriendService friendService;

    @InjectMocks private UserService userService;

    @Test
    void updateMe_shouldUpdateProvidedFields() {
        User user = User.builder().id("u1").username("alice").displayName("Old").bio("old bio").build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        UpdateProfileRequest request = new UpdateProfileRequest(
                "  Alice New  ", "https://res.cloudinary.com/demo/a.jpg", " img_1 ", "");
        UserResponse response = userService.updateMe("u1", request);

        assertThat(response.displayName()).isEqualTo("Alice New");
        assertThat(response.avatarUrl()).isEqualTo("https://res.cloudinary.com/demo/a.jpg");
        assertThat(user.getAvatarId()).isEqualTo("img_1");
        assertThat(response.bio()).isEmpty();
    }

    @Test
    void updateMe_shouldThrowBadRequest_whenAvatarPairIncompleteOrBlank() {
        User user = User.builder().id("u1").username("alice").displayName("Alice").build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> userService.updateMe("u1",
                new UpdateProfileRequest(null, "https://res.cloudinary.com/demo/a.jpg", null, null)))
                .isInstanceOf(BadRequestException.class);

        assertThatThrownBy(() -> userService.updateMe("u1",
                new UpdateProfileRequest(null, "https://res.cloudinary.com/demo/a.jpg", "   ", null)))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void getProfile_shouldIncludeFriendStatusAndPendingRequestId() {
        User me = User.builder().id("u1").username("alice").displayName("Alice").build();
        User bob = User.builder().id("u2").username("bob").displayName("Bob").build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(me));
        when(userRepository.findById("u2")).thenReturn(Optional.of(bob));
        when(friendService.getFriendRelation(me, bob))
                .thenReturn(new FriendService.FriendRelation(FriendStatus.PENDING_SENT, "fr-123"));

        UserProfileResponse profile = userService.getProfile("u1", "u2");

        assertThat(profile.friendStatus()).isEqualTo(FriendStatus.PENDING_SENT);
        assertThat(profile.pendingRequestId()).isEqualTo("fr-123");
    }

    @Test
    void search_shouldReturnSummariesWithPendingRequestId() {
        User me = User.builder().id("u1").username("alice").displayName("Alice").build();
        User bob = User.builder().id("u2").username("bob").displayName("Bob").build();
        PageRequest pageable = PageRequest.of(0, 10);

        when(userRepository.findById("u1")).thenReturn(Optional.of(me));
        when(userRepository.searchByDisplayName("bob", "u1", pageable))
                .thenReturn(new PageImpl<>(List.of(bob), pageable, 1));
        when(friendService.getFriendRelation(me, bob))
                .thenReturn(new FriendService.FriendRelation(FriendStatus.PENDING_RECEIVED, "fr-456"));

        PageResponse<UserSummaryResponse> result = userService.search("u1", "  bob  ", pageable);

        assertThat(result.content()).hasSize(1);
        assertThat(result.content().get(0).friendStatus()).isEqualTo(FriendStatus.PENDING_RECEIVED);
        assertThat(result.content().get(0).pendingRequestId()).isEqualTo("fr-456");
    }
}
