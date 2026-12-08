package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.config.CorsProperties;
import com.mypictureapp.mypicture.dto.request.CreatePostRequest;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.PostResponse;
import com.mypictureapp.mypicture.dto.response.PostSummaryResponse;
import com.mypictureapp.mypicture.dto.response.PosterResponse;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.exception.GlobalExceptionHandler;
import com.mypictureapp.mypicture.security.JwtAccessDeniedHandler;
import com.mypictureapp.mypicture.security.JwtAuthenticationEntryPoint;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.SecurityConfig;
import com.mypictureapp.mypicture.service.PostService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PostController.class)
@Import({SecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class, GlobalExceptionHandler.class})
@EnableConfigurationProperties(CorsProperties.class)
class PostControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;

    @MockitoBean private PostService postService;
    @MockitoBean private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUpAuth() {
        when(jwtTokenProvider.validateToken("valid-jwt")).thenReturn(true);
        when(jwtTokenProvider.getUserId("valid-jwt")).thenReturn("u1");
        when(jwtTokenProvider.getUsername("valid-jwt")).thenReturn("alice");
    }

    @Test
    void createPost_shouldReturn201_whenValid() throws Exception {
        PostResponse response = new PostResponse(
                "p1",
                new PosterResponse("u1", "Alice", null),
                "https://res.cloudinary.com/demo/image/upload/v1/pic.jpg",
                "pic",
                LocalDateTime.now()
        );
        when(postService.createPost(eq("u1"), any(CreatePostRequest.class))).thenReturn(response);

        CreatePostRequest request = new CreatePostRequest("https://res.cloudinary.com/demo/image/upload/v1/pic.jpg", "pic");

        mockMvc.perform(post("/api/posts")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("p1"))
                .andExpect(jsonPath("$.poster.id").value("u1"));
    }

    @Test
    void createPost_shouldReturn400_whenInvalidUrl() throws Exception {
        CreatePostRequest request = new CreatePostRequest("http://invalid.com/pic.jpg", "");

        mockMvc.perform(post("/api/posts")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void deletePost_shouldReturn204_whenOwner() throws Exception {
        mockMvc.perform(delete("/api/posts/p1")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isNoContent());

        verify(postService).deletePost("u1", "p1");
    }

    @Test
    void deletePost_shouldReturn403_whenNotOwner() throws Exception {
        doThrow(new ForbiddenException("You can only delete your own posts"))
                .when(postService).deletePost("u1", "p2");

        mockMvc.perform(delete("/api/posts/p2")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void getPostsByUser_shouldReturn200_withPagination() throws Exception {
        PostSummaryResponse item = new PostSummaryResponse("p1", "https://cdn.example.com/1.jpg", LocalDateTime.now());
        when(postService.getPostsByUser("u2", PageRequest.of(0, 12)))
                .thenReturn(new PageResponse<>(List.of(item), 0, 12, 1L));

        mockMvc.perform(get("/api/users/u2/posts")
                        .header("Authorization", "Bearer valid-jwt")
                        .param("page", "0")
                        .param("size", "12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value("p1"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }
}
