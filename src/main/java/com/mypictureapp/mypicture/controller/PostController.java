package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.dto.request.CreatePostRequest;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.PostResponse;
import com.mypictureapp.mypicture.dto.response.PostSummaryResponse;
import com.mypictureapp.mypicture.security.AuthUser;
import com.mypictureapp.mypicture.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @PostMapping("/api/posts")
    public ResponseEntity<PostResponse> createPost(@AuthenticationPrincipal AuthUser authUser,
                                                   @Valid @RequestBody CreatePostRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postService.createPost(authUser.userId(), request));
    }

    @DeleteMapping("/api/posts/{id}")
    public ResponseEntity<Void> deletePost(@AuthenticationPrincipal AuthUser authUser,
                                           @PathVariable String id) {
        postService.deletePost(authUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/users/{id}/posts")
    public ResponseEntity<PageResponse<PostSummaryResponse>> getPostsByUser(
            @PathVariable String id,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(postService.getPostsByUser(id, pageable));
    }
}
