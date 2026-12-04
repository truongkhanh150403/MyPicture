package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.dto.request.SendFriendRequest;
import com.mypictureapp.mypicture.dto.response.FriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.IncomingFriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.security.AuthUser;
import com.mypictureapp.mypicture.service.FriendService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;

    @PostMapping("/requests")
    public ResponseEntity<FriendRequestResponse> sendRequest(@AuthenticationPrincipal AuthUser authUser,
                                                             @Valid @RequestBody SendFriendRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(friendService.sendRequest(authUser.userId(), request));
    }

    @DeleteMapping("/requests/{id}")
    public ResponseEntity<Void> cancelRequest(@AuthenticationPrincipal AuthUser authUser,
                                              @PathVariable String id) {
        friendService.cancelRequest(authUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/requests/{id}/accept")
    public ResponseEntity<UserSummaryResponse> acceptRequest(@AuthenticationPrincipal AuthUser authUser,
                                                             @PathVariable String id) {
        return ResponseEntity.ok(friendService.acceptRequest(authUser.userId(), id));
    }

    @PatchMapping("/requests/{id}/decline")
    public ResponseEntity<Void> declineRequest(@AuthenticationPrincipal AuthUser authUser,
                                               @PathVariable String id) {
        friendService.declineRequest(authUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/requests/incoming")
    public ResponseEntity<PageResponse<IncomingFriendRequestResponse>> getIncomingRequests(
            @AuthenticationPrincipal AuthUser authUser,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(friendService.getIncomingRequests(authUser.userId(), pageable));
    }

    @GetMapping
    public ResponseEntity<PageResponse<UserSummaryResponse>> getFriends(
            @AuthenticationPrincipal AuthUser authUser,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(friendService.getFriends(authUser.userId(), pageable));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> unfriend(@AuthenticationPrincipal AuthUser authUser,
                                         @PathVariable String userId) {
        friendService.unfriend(authUser.userId(), userId);
        return ResponseEntity.noContent().build();
    }
}
