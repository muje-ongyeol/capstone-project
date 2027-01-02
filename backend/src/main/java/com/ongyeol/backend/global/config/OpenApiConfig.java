package com.ongyeol.backend.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

	@Bean
	public OpenAPI openAPI() {
		return new OpenAPI().info(new Info()
				.title("온결 API")
				.description("AI 기반 문화유산 손상 진단 및 복원 이력관리 시스템")
				.version("v1"));
	}
}
