// src/service/movie-record.service.ts
import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { CreateMovieRecordDto } from '../dto/create-movie-record.dto';
import { FavoriteResponseDto } from '../dto/favorite-response.dto';
import { MovieRecordResponseDto } from '../dto/movie-record-response.dto';
import { RatingResponseDto } from '../dto/rating-response.dto';
import { Favorite } from '../entity/favorite.entity';
import { Member } from '../entity/member.entity';
import { Rating } from '../entity/rating.entity';
import { ApiException } from '../exception/api.exception';

@Injectable()
export class MovieRecordService {
  constructor(private readonly dataSource: DataSource) {}

  async create(
    memberId: number,
    dto: CreateMovieRecordDto,
  ): Promise<MovieRecordResponseDto> {
    // 회원을 조회하지 않고 FK 값만 넘긴다. 없는 회원이면 INSERT 를 FK 가 거절한다.
    const memberRef = { memberId } as Member;

    try {
      // 쿼리 왕복: 회원 조회 + 중복 확인 2번 + 저장 2번(5번) → 저장 2번
      return await this.dataSource.transaction(async (manager) => {
        const ratingRepository = manager.getRepository(Rating);
        const favoriteRepository = manager.getRepository(Favorite);

        const savedRating = await ratingRepository.save(
          ratingRepository.create({
            member: memberRef,
            movieId: dto.movieId,
            score: dto.score,
            comment: dto.comment ?? null,
          }),
        );

        let favoriteResponse: FavoriteResponseDto | null = null;
        if (dto.addToFavorites) {
          const savedFavorite = await favoriteRepository.save(
            favoriteRepository.create({ member: memberRef, movieId: dto.movieId }),
          );
          favoriteResponse = FavoriteResponseDto.from(savedFavorite);
        }

        return MovieRecordResponseDto.of(
          RatingResponseDto.from(savedRating),
          favoriteResponse,
        );
      });
    } catch (e) {
      // 중복 확인 SELECT 를 없앤 대신, DB 제약이 거절한 에러를 기존 응답으로 바꿔 준다.
      const code = e instanceof QueryFailedError
        ? (e.driverError as { code?: string } | undefined)?.code
        : undefined;
      if (code === 'ER_DUP_ENTRY') {
        if (String(e).includes('uk_favorite_member_movie')) {
          throw new ApiException(HttpStatus.CONFLICT, 'FAVORITE409_1', '이미 이 영화를 즐겨찾기하셨습니다.');
        }
        throw new ApiException(HttpStatus.CONFLICT, 'RATING409_1', '이미 이 영화에 평점을 남기셨습니다.');
      }
      if (code === 'ER_NO_REFERENCED_ROW_2') {
        throw new ApiException(HttpStatus.NOT_FOUND, 'MEMBER404_1', '해당 회원을 찾을 수 없습니다.');
      }
      throw e;
    }
  }
}