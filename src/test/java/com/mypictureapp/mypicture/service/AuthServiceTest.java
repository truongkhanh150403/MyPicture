package com.mypictureapp.mypicture.service;

import com.mypictureapp.mypicture.config.JwtProperties;
import com.mypictureapp.mypicture.dto.request.LoginRequest;
import com.mypictureapp.mypicture.dto.request.RegisterRequest;
import com.mypictureapp.mypicture.dto.response.AuthResponse;
import com.mypictureapp.mypicture.dto.response.TokenResponse;
import com.mypictureapp.mypicture.dto.response.UserResponse;
import com.mypictureapp.mypicture.entity.RefreshToken;
import com.mypictureapp.mypicture.entity.User;
import com.mypictureapp.mypicture.exception.BadRequestException;
import com.mypictureapp.mypicture.exception.ConflictException;
import com.mypictureapp.mypicture.exception.UnauthorizedException;
import com.mypictureapp.mypicture.repository.RefreshTokenRepository;
import com.mypictureapp.mypicture.repository.UserRepository;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.RefreshTokenUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider jwtTokenProvider;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        JwtProperties jwtProperties = new JwtProperties(
                "test-secret-key-for-unit-tests-0123456789",
                Duration.ofMinutes(15),
                Duration.ofDays(7)
        );
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                passwordEncoder,
                jwtTokenProvider,
                jwtProperties
        );
    }

    @Test
    void register_shouldSaveTrimmedUserAndNormalizeBlankEmail() {
        RegisterRequest request = new RegisterRequest("  Alice Nguyen  ", "alice", "secret123", "secret123", "   ");
        when(userRepository.existsByUsername("alice")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("u1");
            return u;
        });

        UserResponse response = authService.register(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertThat(captor.getValue().getDisplayName()).isEqualTo("Alice Nguyen");
        assertThat(captor.getValue().getEmail()).isNull();
        assertThat(response.id()).isEqualTo("u1");
        assertThat(response.username()).isEqualTo("alice");
    }

    @Test
    void register_shouldThrowBadRequest_whenPasswordsMismatch() {
        RegisterRequest request = new RegisterRequest("Alice", "alice", "secret123", "different", null);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("do not match");
    }

    @Test
    void register_shouldThrowConflict_whenUsernameExists() {
        RegisterRequest request = new RegisterRequest("Alice", "alice", "secret123", "secret123", null);
        when(userRepository.existsByUsername("alice")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void login_shouldReturnTokensAndUser_whenValidCredentials() {
        User user = User.builder().id("u1").username("alice").password("hashed-pw").displayName("Alice").build();
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret123", "hashed-pw")).thenReturn(true);
        when(jwtTokenProvider.generateAccessToken("u1", "alice")).thenReturn("jwt-access");

        AuthResponse response = authService.login(new LoginRequest("alice", "secret123"));

        assertThat(response.accessToken()).isEqualTo("jwt-access");
        assertThat(response.refreshToken()).hasSize(43);
        assertThat(response.user().id()).isEqualTo("u1");
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void login_shouldThrowUnauthorized_whenWrongPassword() {
        User user = User.builder().id("u1").username("alice").password("hashed-pw").displayName("Alice").build();
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "hashed-pw")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("alice", "wrong")))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void refresh_shouldRotateTokenAndRevokeOldOne() {
        User user = User.builder().id("u1").username("alice").displayName("Alice").build();
        String rawOld = "old-refresh-token";
        RefreshToken stored = RefreshToken.builder()
                .id("rt1")
                .user(user)
                .tokenHash(RefreshTokenUtil.hash(rawOld))
                .expiresAt(LocalDateTime.now().plusDays(1))
                .revoked(false)
                .build();
        when(refreshTokenRepository.findByTokenHash(RefreshTokenUtil.hash(rawOld))).thenReturn(Optional.of(stored));
        when(jwtTokenProvider.generateAccessToken("u1", "alice")).thenReturn("new-jwt");

        TokenResponse response = authService.refresh(rawOld);

        assertThat(stored.isRevoked()).isTrue();
        assertThat(response.accessToken()).isEqualTo("new-jwt");
        assertThat(response.refreshToken()).isNotBlank().isNotEqualTo(rawOld);
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void refresh_shouldThrowUnauthorized_whenExpiredOrRevoked() {
        User user = User.builder().id("u1").username("alice").build();
        String rawOld = "expired-token";
        RefreshToken expired = RefreshToken.builder()
                .id("rt1")
                .user(user)
                .tokenHash(RefreshTokenUtil.hash(rawOld))
                .expiresAt(LocalDateTime.now().minusMinutes(1))
                .revoked(false)
                .build();
        when(refreshTokenRepository.findByTokenHash(RefreshTokenUtil.hash(rawOld))).thenReturn(Optional.of(expired));

        assertThatThrownBy(() -> authService.refresh(rawOld))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void logout_shouldRevokeTokenOnlyWhenOwnedByUser() {
        User owner = User.builder().id("u1").username("alice").build();
        String rawToken = "my-refresh";
        RefreshToken stored = RefreshToken.builder()
                .id("rt1")
                .user(owner)
                .tokenHash(RefreshTokenUtil.hash(rawToken))
                .expiresAt(LocalDateTime.now().plusDays(1))
                .revoked(false)
                .build();
        when(refreshTokenRepository.findByTokenHash(RefreshTokenUtil.hash(rawToken))).thenReturn(Optional.of(stored));

        authService.logout("u2", rawToken);
        assertThat(stored.isRevoked()).isFalse();

        authService.logout("u1", rawToken);
        assertThat(stored.isRevoked()).isTrue();
    }
}
