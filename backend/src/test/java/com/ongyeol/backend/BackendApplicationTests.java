package com.ongyeol.backend;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/** 로컬 DB가 필요하다. 먼저 레포 최상위에서 docker compose up -d를 실행한다. */
@SpringBootTest
@ActiveProfiles("local")
class BackendApplicationTests {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Test
	void flywayInstallsVectorExtension() {
		Integer count = jdbcTemplate.queryForObject(
				"SELECT count(*) FROM pg_extension WHERE extname = 'vector'", Integer.class);
		assertThat(count).isEqualTo(1);
	}
}
