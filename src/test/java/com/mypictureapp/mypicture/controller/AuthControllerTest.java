package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.config.CorsProperties;
import com.mypictureapp.mypicture.dto.request.LoginRequest;
import com.mypictureapp.mypicture.dto.request.RefreshTokenRequest;
import com.mypictureapp.mypicture.dto.request.RegisterRequest;
import com.mypictureapp.mypicture.dto.response.AuthResponse;
import com.mypictureapp.mypicture.dto.response.TokenResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.exception.ConflictException;
import com.mypictureapp.mypicture.exception.GlobalExceptionHandler;
import com.mypictureapp.mypicture.exception.UnauthorizedException;
import com.mypictureapp.mypicture.security.JwtAccessDeniedHandler;
import com.mypictureapp.mypicture.security.JwtAuthenticationEntryPoint;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.SecurityConfig;
import com.mypictureapp.mypicture.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class, GlobalExceptionHandler.class})
@EnableConfigurationProperties(CorsProperties.class)
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;

    @MockitoBean private AuthService authService;
    @MockitoBean private JwtTokenProvider jwtTokenProvider;

    @Test
    void register_shouldReturn201_whenValid() throws Exception {
        UserResponse response = new UserResponse(
                "u1", "alice", "Alice", "alice@example.com", null, null, LocalDateTime.now());
        when(authService.register(any(RegisterRequest.class))).thenReturn(response);

        RegisterRequest request = new RegisterRequest("Alice", "alice", "secret123", "secret123", "alice@example.com");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("u1"))
                .andExpect(jsonPath("$.username").value("alice"));
    }

    @Test
    void register_shouldReturn400_whenValidationFails() throws Exception {
        RegisterRequest invalid = new RegisterRequest("", "ab", "123", "123", "not-an-email");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void register_shouldReturn400_whenUsernameContainsSpaces() throws Exception {
        RegisterRequest invalid = new RegisterRequest("Alice", "alice nguyen", "secret123", "secret123", null);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void register_shouldReturn409_whenUsernameExists() throws Exception {
        when(authService.register(any())).thenThrow(new ConflictException("Username already exists"));

        RegisterRequest request = new RegisterRequest("Alice", "alice", "secret123", "secret123", null);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Username already exists"));
    }

    @Test
    void login_shouldReturn200_whenValidCredentials() throws Exception {
        UserResponse user = new UserResponse("u1", "alice", "Alice", null, null, null, LocalDateTime.now());
        when(authService.login(any(LoginRequest.class)))
                .thenReturn(new AuthResponse("access-1", "refresh-1", user));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new LoginRequest("alice", "secret123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("access-1"))
                .andExpect(jsonPath("$.refreshToken").value("refresh-1"))
                .andExpect(jsonPath("$.user.username").value("alice"));
    }

    @Test
    void login_shouldReturn401_whenInvalidCredentials() throws Exception {
        when(authService.login(any())).thenThrow(new UnauthorizedException("Invalid username or password"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new LoginRequest("alice", "wrong"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void refresh_shouldReturn200_whenValidToken() throws Exception {
        when(authService.refresh("raw-refresh"))
                .thenReturn(new TokenResponse("new-access", "new-refresh"));

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new RefreshTokenRequest("raw-refresh"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("new-access"))
                .andExpect(jsonPath("$.refreshToken").value("new-refresh"));
    }

    @Test
    void logout_shouldReturn401_whenUnauthenticated() throws Exception {
        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new RefreshTokenRequest("raw-refresh"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logout_shouldReturn204_whenAuthenticated() throws Exception {
        when(jwtTokenProvider.validateToken("valid-jwt")).thenReturn(true);
        when(jwtTokenProvider.getUserId("valid-jwt")).thenReturn("u1");
        when(jwtTokenProvider.getUsername("valid-jwt")).thenReturn("alice");

        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new RefreshTokenRequest("raw-refresh"))))
                .andExpect(status().isNoContent());

        verify(authService).logout("u1", "raw-refresh");
    }
}
