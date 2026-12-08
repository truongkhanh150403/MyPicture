package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.config.CorsProperties;
import com.mypictureapp.mypicture.dto.request.UpdateProfileRequest;
import com.mypictureapp.mypicture.dto.response.FriendStatus;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserProfileResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.exception.GlobalExceptionHandler;
import com.mypictureapp.mypicture.exception.NotFoundException;
import com.mypictureapp.mypicture.security.JwtAccessDeniedHandler;
import com.mypictureapp.mypicture.security.JwtAuthenticationEntryPoint;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.SecurityConfig;
import com.mypictureapp.mypicture.service.UserService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
@Import({SecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class, GlobalExceptionHandler.class})
@EnableConfigurationProperties(CorsProperties.class)
class UserControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;

    @MockitoBean private UserService userService;
    @MockitoBean private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUpAuth() {
        when(jwtTokenProvider.validateToken("valid-jwt")).thenReturn(true);
        when(jwtTokenProvider.getUserId("valid-jwt")).thenReturn("u1");
        when(jwtTokenProvider.getUsername("valid-jwt")).thenReturn("alice");
    }

    @Test
    void getMe_shouldReturn401_whenUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void getMe_shouldReturn200_whenAuthenticated() throws Exception {
        UserResponse response = new UserResponse("u1", "alice", "Alice", "alice@example.com", null, "hi", LocalDateTime.now());
        when(userService.getMe("u1")).thenReturn(response);

        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u1"))
                .andExpect(jsonPath("$.bio").value("hi"));
    }

    @Test
    void updateMe_shouldReturn200_whenValid() throws Exception {
        UpdateProfileRequest request = new UpdateProfileRequest("Alice Updated", "https://cdn.example.com/a.jpg", "img-1", "new bio");
        UserResponse response = new UserResponse("u1", "alice", "Alice Updated", null, "https://cdn.example.com/a.jpg", "new bio", LocalDateTime.now());
        when(userService.updateMe(eq("u1"), any(UpdateProfileRequest.class))).thenReturn(response);

        mockMvc.perform(patch("/api/users/me")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value("Alice Updated"));
    }

    @Test
    void updateMe_shouldReturn400_whenInvalidAvatarUrl() throws Exception {
        UpdateProfileRequest request = new UpdateProfileRequest(null, "http://insecure.com/a.jpg", "img-1", null);

        mockMvc.perform(patch("/api/users/me")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void getProfile_shouldReturn200_whenFound() throws Exception {
        UserProfileResponse profile = new UserProfileResponse(
                "u2", "bob", "Bob", null, "bio", FriendStatus.PENDING_SENT, "fr-99");
        when(userService.getProfile("u1", "u2")).thenReturn(profile);

        mockMvc.perform(get("/api/users/u2")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u2"))
                .andExpect(jsonPath("$.friendStatus").value("PENDING_SENT"))
                .andExpect(jsonPath("$.pendingRequestId").value("fr-99"));
    }

    @Test
    void getProfile_shouldReturn404_whenUserMissing() throws Exception {
        when(userService.getProfile("u1", "missing")).thenThrow(new NotFoundException("User not found"));

        mockMvc.perform(get("/api/users/missing")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void search_shouldReturnPagedUsers_whenQueryProvided() throws Exception {
        PageResponse<UserSummaryResponse> page = new PageResponse<>(
                List.of(new UserSummaryResponse("u2", "Bob", null, FriendStatus.FRIEND, null)),
                0, 10, 1L);
        when(userService.search("u1", "bob", PageRequest.of(0, 10))).thenReturn(page);

        mockMvc.perform(get("/api/users/search")
                        .header("Authorization", "Bearer valid-jwt")
                        .param("q", "bob")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value("u2"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void search_shouldReturn400_whenQueryMissing() throws Exception {
        when(userService.search(eq("u1"), eq(null), any()))
                .thenThrow(new BadRequestException("Search keyword must not be empty"));

        mockMvc.perform(get("/api/users/search")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
