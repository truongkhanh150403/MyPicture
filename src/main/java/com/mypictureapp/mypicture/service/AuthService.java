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
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtProperties jwtProperties;

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Password and confirmPassword do not match");
        }

        String username = request.username().trim();
        String displayName = request.displayName().trim();

        if (userRepository.existsByUsername(username)) {
            throw new ConflictException("Username already exists");
        }

        String email = (request.email() == null || request.email().isBlank())
                ? null
                : request.email().trim();

        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(request.password()))
                .displayName(displayName)
                .email(email)
                .build();

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException("Invalid username or password");
        }

        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getUsername());
        String refreshToken = createRefreshToken(user);

        return new AuthResponse(accessToken, refreshToken, UserResponse.from(user));
    }

    @Transactional
    public TokenResponse refresh(String rawRefreshToken) {
        RefreshToken stored = refreshTokenRepository
                .findByTokenHash(RefreshTokenUtil.hash(rawRefreshToken))
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (stored.isRevoked() || stored.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new UnauthorizedException("Invalid refresh token");
        }

        stored.setRevoked(true);   // rotation: thu hồi token cũ

        User user = stored.getUser();
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getUsername());
        String newRefreshToken = createRefreshToken(user);

        return new TokenResponse(newAccessToken, newRefreshToken);
    }

    @Transactional
    public void logout(String userId, String rawRefreshToken) {
        refreshTokenRepository.findByTokenHash(RefreshTokenUtil.hash(rawRefreshToken))
                .filter(token -> token.getUser().getId().equals(userId))
                .ifPresent(token -> token.setRevoked(true));
    }

    private String createRefreshToken(User user) {
        String rawToken = RefreshTokenUtil.generate();

        RefreshToken entity = RefreshToken.builder()
                .user(user)
                .tokenHash(RefreshTokenUtil.hash(rawToken))
                .expiresAt(LocalDateTime.now().plus(jwtProperties.refreshExpiration()))
                .revoked(false)
                .build();
        refreshTokenRepository.save(entity);

        return rawToken;   // chuỗi gốc chỉ trả cho client, DB chỉ giữ hash
    }
}