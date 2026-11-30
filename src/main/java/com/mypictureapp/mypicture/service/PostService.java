package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.CreatePostRequest;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.PostResponse;
import com.mypictureapp.mypicture.dto.response.PostSummaryResponse;
import com.mypictureapp.mypicture.entity.Post;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.exception.NotFoundException;
import com.mypictureapp.mypicture.repository.PostRepository;
import com.mypictureapp.mypicture.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional
    public PostResponse createPost(String currentUserId, CreatePostRequest request) {
        User poster = getUser(currentUserId);

        Post saved = postRepository.save(Post.builder()
                .poster(poster)
                .imageUrl(request.imageUrl())
                .imageId(request.imageId())
                .build());

        return PostResponse.from(saved);
    }

    @Transactional
    public void deletePost(String currentUserId, String postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));

        if (!post.getPoster().getId().equals(currentUserId)) {
            throw new ForbiddenException("You can only delete your own posts");
        }

        postRepository.delete(post);
    }

    @Transactional(readOnly = true)
    public PageResponse<PostSummaryResponse> getPostsByUser(String userId, Pageable pageable) {
        User user = getUser(userId);

        Page<Post> page = postRepository.findByPosterOrderByCreatedAtDesc(user, pageable);

        return PageResponse.from(page.map(PostSummaryResponse::from));
    }

    private User getUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }
}