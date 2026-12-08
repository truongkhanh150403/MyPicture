package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.UpdateProfileRequest;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserProfileResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.exception.NotFoundException;
import com.mypictureapp.mypicture.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final FriendService friendService;

    @Transactional(readOnly = true)
    public UserResponse getMe(String currentUserId) {
        return UserResponse.from(getUser(currentUserId));
    }

    @Transactional
    public UserResponse updateMe(String currentUserId, UpdateProfileRequest request) {
        User user = getUser(currentUserId);

        if (request.displayName() != null) {
            if (request.displayName().isBlank()) {
                throw new BadRequestException("displayName must not be blank");
            }
            user.setDisplayName(request.displayName().trim());
        }

        // avatarUrl và avatarId là một cặp: phải có cả hai hoặc không có cả hai
        boolean hasAvatarUrl = request.avatarUrl() != null;
        boolean hasAvatarId = request.avatarId() != null;
        if (hasAvatarUrl != hasAvatarId) {
            throw new BadRequestException("avatarUrl and avatarId must be provided together");
        }
        if (hasAvatarUrl) {
            if (request.avatarId().isBlank()) {
                throw new BadRequestException("avatarId must not be blank");
            }
            user.setAvatarUrl(request.avatarUrl());
            user.setAvatarId(request.avatarId().trim());
        }

        if (request.bio() != null) {
            user.setBio(request.bio());   // chuỗi rỗng "" nghĩa là xóa bio
        }

        return UserResponse.from(user);   // dirty checking: không cần save()
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(String currentUserId, String targetUserId) {
        User me = getUser(currentUserId);
        User target = getUser(targetUserId);

        FriendService.FriendRelation relation = friendService.getFriendRelation(me, target);

        return UserProfileResponse.from(target, relation.status(), relation.pendingRequestId());
    }

    @Transactional(readOnly = true)
    public PageResponse<UserSummaryResponse> search(String currentUserId, String keyword, Pageable pageable) {
        if (keyword == null || keyword.isBlank()) {
            throw new BadRequestException("Search keyword must not be empty");
        }

        User me = getUser(currentUserId);

        Page<User> page = userRepository.searchByDisplayName(keyword.trim(), currentUserId, pageable);

        return PageResponse.from(page.map(user -> {
            FriendService.FriendRelation relation = friendService.getFriendRelation(me, user);
            return UserSummaryResponse.from(user, relation.status(), relation.pendingRequestId());
        }));
    }

    private User getUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }
}