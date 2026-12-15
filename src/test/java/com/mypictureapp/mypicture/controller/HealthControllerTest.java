package com.mypictureapp.mypicture.controller;

import com.mypictureapp.mypicture.config.CorsProperties;
import com.mypictureapp.mypicture.exception.GlobalExceptionHandler;
import com.mypictureapp.mypicture.security.JwtAccessDeniedHandler;
import com.mypictureapp.mypicture.security.JwtAuthenticationEntryPoint;
import com.mypictureapp.mypicture.security.JwtTokenProvider;
import com.mypictureapp.mypicture.security.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HealthController.class)
@Import({SecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class, GlobalExceptionHandler.class})
@EnableConfigurationProperties(CorsProperties.class)
class HealthControllerTest {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private JwtTokenProvider jwtTokenProvider;

    @Test
    void health_shouldReturn200_withoutAuthentication() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty());
    }
}
