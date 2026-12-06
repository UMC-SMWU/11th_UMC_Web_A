// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './controller/auth.controller';
import { HealthController } from './controller/health.controller';
import { MetricsController } from './metrics/metrics.controller';
import { FavoriteController } from './controller/favorite.controller';
import { MemberController } from './controller/member.controller';
import { MovieRecordController } from './controller/movie-record.controller';
import { RatingController } from './controller/rating.controller';
import { Favorite } from './entity/favorite.entity';
import { Member } from './entity/member.entity';
import { Rating } from './entity/rating.entity';
import { AuthService } from './service/auth.service';
import { FavoriteService } from './service/favorite.service';
import { MemberService } from './service/member.service';
import { MovieRecordService } from './service/movie-record.service';
import { RatingService } from './service/rating.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: 3306,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
      extra: {
        connectionLimit: 20, // 기본 10
        connectTimeout: 5000,
        waitForConnections: true,
        queueLimit: 0,
      },
      maxQueryExecutionTime: 5000, // 이보다 느린 쿼리를 로그로 남긴다
    }),
    TypeOrmModule.forFeature([Member, Rating, Favorite]),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: Number(configService.get<string>('JWT_ACCESS_EXPIRATION') ?? 3600),
        },
      }),
    }),
  ],
  controllers: [
    HealthController,
    MetricsController,
    AuthController,
    MemberController,
    RatingController,
    FavoriteController,
    MovieRecordController,
  ],
  providers: [
    AuthService,
    MemberService,
    RatingService,
    FavoriteService,
    MovieRecordService,
  ],
})
export class AppModule {}