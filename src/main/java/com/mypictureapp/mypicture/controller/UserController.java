package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.dto.request.UpdateProfileRequest;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserProfileResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.security.AuthUser;
import com.mypictureapp.mypicture.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMe(@AuthenticationPrincipal AuthUser authUser) {
        return ResponseEntity.ok(userService.getMe(authUser.userId()));
    }

    @PatchMapping("/me")
    public ResponseEntity<UserResponse> updateMe(@AuthenticationPrincipal AuthUser authUser,
                                                 @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateMe(authUser.userId(), request));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<UserSummaryResponse>> search(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestParam(name = "q", required = false) String q,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(userService.search(authUser.userId(), q, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal AuthUser authUser,
                                                          @PathVariable String id) {
        return ResponseEntity.ok(userService.getProfile(authUser.userId(), id));
    }
}
