-- 영화 평점 서비스 운영 스키마 (엔티티 member / rating / favorite 기준)
-- RDS에서 한 번만 실행: mysql -h {RDS_ENDPOINT} -P 3306 -u {DB_USER} -p movie_db < 01_schema.sql

CREATE TABLE IF NOT EXISTS member (
  member_id  INT          NOT NULL AUTO_INCREMENT,
  email      VARCHAR(254) NOT NULL,
  password   VARCHAR(60)  NOT NULL,
  nickname   VARCHAR(50)  NOT NULL,
  created_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (member_id),
  UNIQUE KEY uk_member_email (email),
  UNIQUE KEY uk_member_nickname (nickname)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rating (
  rating_id  INT         NOT NULL AUTO_INCREMENT,
  member_id  INT         NOT NULL,
  movie_id   INT         NOT NULL,
  score      INT         NOT NULL,
  comment    TEXT        NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (rating_id),
  KEY idx_rating_member (member_id),
  KEY idx_rating_movie (movie_id),
  CONSTRAINT fk_rating_member FOREIGN KEY (member_id) REFERENCES member (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS favorite (
  favorite_id INT         NOT NULL AUTO_INCREMENT,
  member_id   INT         NOT NULL,
  movie_id    INT         NOT NULL,
  created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (favorite_id),
  UNIQUE KEY uk_favorite_member_movie (member_id, movie_id),
  CONSTRAINT fk_favorite_member FOREIGN KEY (member_id) REFERENCES member (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
