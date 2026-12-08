package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.dto.request.CreatePostRequest;
import com.mypictureapp.mypicture.dto.response.PostResponse;
import com.mypictureapp.mypicture.entity.Post;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.exception.NotFoundException;
import com.mypictureapp.mypicture.repository.PostRepository;
import com.mypictureapp.mypicture.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PostServiceTest {

    @Mock private PostRepository postRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private PostService postService;

    @Test
    void createPost_shouldSaveAndReturnDto() {
        User poster = User.builder().id("u1").displayName("Alice").build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(poster));
        when(postRepository.save(any(Post.class))).thenAnswer(inv -> {
            Post p = inv.getArgument(0);
            p.setId("p1");
            return p;
        });

        PostResponse res = postService.createPost("u1",
                new CreatePostRequest("https://res.cloudinary.com/demo/1.jpg", "img_1"));

        assertThat(res.id()).isEqualTo("p1");
        assertThat(res.poster().id()).isEqualTo("u1");
        assertThat(res.imageId()).isEqualTo("img_1");
    }

    @Test
    void deletePost_shouldDeleteWhenOwner_andThrowForbiddenWhenNotOwner() {
        User owner = User.builder().id("u1").build();
        Post post = Post.builder().id("p1").poster(owner).imageUrl("https://a.com/1.jpg").imageId("1").build();
        when(postRepository.findById("p1")).thenReturn(Optional.of(post));

        assertThatThrownBy(() -> postService.deletePost("u2", "p1"))
                .isInstanceOf(ForbiddenException.class);

        postService.deletePost("u1", "p1");
        verify(postRepository).delete(post);
    }

    @Test
    void deletePost_shouldThrowNotFound_whenMissing() {
        when(postRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> postService.deletePost("u1", "missing"))
                .isInstanceOf(NotFoundException.class);
    }
}
