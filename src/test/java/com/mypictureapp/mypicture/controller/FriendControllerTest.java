package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.config.CorsProperties;
import com.mypictureapp.mypicture.dto.request.SendFriendRequest;
import com.mypictureapp.mypicture.dto.response.FriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.FriendStatus;
import com.mypictureapp.mypicture.dto.response.IncomingFriendRequestResponse;
import com.mypictureapp.mypicture.dto.response.PageResponse;
import com.mypictureapp.mypicture.dto.response.UserSummaryResponse;
import com.mypictureapp.mypicture.entity.FriendRequestStatus;
import com.mypictureapp.mypicture.exception.ForbiddenException;
import com.mypictureapp.mypicture.exception.GlobalExceptionHandler;
import com.mypictureapp.mypicture.security.JwtAccessDeniedHandler;
import com.mypictureapp.mypicture.security.JwtAuthenticationEntryPoint;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.SecurityConfig;
import com.mypictureapp.mypicture.service.FriendService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(FriendController.class)
@Import({SecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class, GlobalExceptionHandler.class})
@EnableConfigurationProperties(CorsProperties.class)
class FriendControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JsonMapper jsonMapper;

    @MockitoBean private FriendService friendService;
    @MockitoBean private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUpAuth() {
        when(jwtTokenProvider.validateToken("valid-jwt")).thenReturn(true);
        when(jwtTokenProvider.getUserId("valid-jwt")).thenReturn("u1");
        when(jwtTokenProvider.getUsername("valid-jwt")).thenReturn("alice");
    }

    @Test
    void sendRequest_shouldReturn201_whenValid() throws Exception {
        FriendRequestResponse response = new FriendRequestResponse("fr1", "u2", FriendRequestStatus.PENDING, LocalDateTime.now());
        when(friendService.sendRequest(eq("u1"), any(SendFriendRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/friends/requests")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new SendFriendRequest("u2"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("fr1"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void sendRequest_shouldReturn400_whenBlankToUserId() throws Exception {
        mockMvc.perform(post("/api/friends/requests")
                        .header("Authorization", "Bearer valid-jwt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new SendFriendRequest(""))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void cancelRequest_shouldReturn204_whenAllowed() throws Exception {
        mockMvc.perform(delete("/api/friends/requests/fr1")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isNoContent());

        verify(friendService).cancelRequest("u1", "fr1");
    }

    @Test
    void cancelRequest_shouldReturn403_whenNotSender() throws Exception {
        doThrow(new ForbiddenException("Only the sender can cancel this request"))
                .when(friendService).cancelRequest("u1", "fr1");

        mockMvc.perform(delete("/api/friends/requests/fr1")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void acceptRequest_shouldReturn200_whenValid() throws Exception {
        UserSummaryResponse friend = new UserSummaryResponse("u2", "Bob", null, FriendStatus.FRIEND, null);
        when(friendService.acceptRequest("u1", "fr1")).thenReturn(friend);

        mockMvc.perform(patch("/api/friends/requests/fr1/accept")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u2"))
                .andExpect(jsonPath("$.friendStatus").value("FRIEND"));
    }

    @Test
    void declineRequest_shouldReturn204_whenValid() throws Exception {
        mockMvc.perform(patch("/api/friends/requests/fr1/decline")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isNoContent());

        verify(friendService).declineRequest("u1", "fr1");
    }

    @Test
    void getIncomingRequests_shouldReturn200_withPagination() throws Exception {
        IncomingFriendRequestResponse item = new IncomingFriendRequestResponse(
                "fr1",
                new UserSummaryResponse("u2", "Bob", null, FriendStatus.PENDING_RECEIVED, "fr1"),
                LocalDateTime.of(2026, 12, 4, 10, 0, 0));
        when(friendService.getIncomingRequests("u1", PageRequest.of(0, 10)))
                .thenReturn(new PageResponse<>(List.of(item), 0, 10, 1L));

        mockMvc.perform(get("/api/friends/requests/incoming")
                        .header("Authorization", "Bearer valid-jwt")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value("fr1"))
                .andExpect(jsonPath("$.content[0].from.id").value("u2"))
                .andExpect(jsonPath("$.content[0].from.pendingRequestId").value("fr1"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void getFriends_shouldReturn200_withPagination() throws Exception {
        UserSummaryResponse friend = new UserSummaryResponse("u2", "Bob", null, FriendStatus.FRIEND, null);
        when(friendService.getFriends("u1", PageRequest.of(0, 20)))
                .thenReturn(new PageResponse<>(List.of(friend), 0, 20, 1L));

        mockMvc.perform(get("/api/friends")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value("u2"));
    }

    @Test
    void unfriend_shouldReturn204_whenValid() throws Exception {
        mockMvc.perform(delete("/api/friends/u2")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isNoContent());

        verify(friendService).unfriend("u1", "u2");
    }
}
