import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';
import { ComplexityPlugin } from './apolloPlugin/ComplexityPlugin';
import { StatAuthGuard } from './auth/statAuthGuard';
import { CacheDecoratorOnReturnModule } from './cache/decrators/onReturn/cache.decorator.onReturn.module';
import { ShallowStore } from './cache/shallowStore/cache.shallowStore';
import { API_CONFIG } from './config/api';
import { AWS_CONFIG } from './config/aws';
import { CDN_CONFIG } from './config/cdn';
import { DATABASE_CONFIG } from './config/database';
import { FT_CLIENT_CONFIG } from './config/ftClient';
import { GOOGLE_CLIENT_CONFIG } from './config/googleClient';
import { JWT_CONFIG } from './config/jwt';
import { RUNTIME_CONFIG } from './config/runtime';
import { MongooseRootModule } from './database/mongoose/database.mongoose.module';
import { DateWrapper } from './dateWrapper/dateWrapper';
import { HealthCheckModule } from './healthcheck/healthcheck.module';
import { LambdaModule } from './lambda/lambda.module';
import { LoginModule } from './login/login.module';
import { CalculatorModule } from './page/calculator/calculator.module';
import { EvalLogModule } from './page/evalLog/evalLog.module';
import { HomeModule } from './page/home/home.module';
import { LandingModule } from './page/landing/landing.module';
import { LeaderboardModule } from './page/leaderboard/leaderboard.module';
import { MyInfoModule } from './page/myInfo/myInfo.module';
import { PersonalModule } from './page/personal/personal.module';
import { ProjectInfoModule } from './page/projectInfo/projectInfo.module';
import { SettingModule } from './page/setting/setting.module';
import { SpotlightModule } from './page/spotlight/spotlight.module';
import { TeamInfoModule } from './page/teamInfo/teamInfo.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        '../env/.env.common',
        '../env/.env.prod',
        '../env/.env.dev',
        '../env/.env.local',
      ],
      load: [
        DATABASE_CONFIG,
        FT_CLIENT_CONFIG,
        GOOGLE_CLIENT_CONFIG,
        JWT_CONFIG,
        RUNTIME_CONFIG,
        CDN_CONFIG,
        API_CONFIG,
        AWS_CONFIG,
      ],
    }),
    MongooseRootModule,
    CacheModule.register({
      isGlobal: true,
      store: new ShallowStore({
        max: 10000000,
        ttl: DateWrapper.MIN * 3,
      }),
    }),
    ScheduleModule.forRoot(),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      useFactory: () => {
        return {
          // 공개 도메인에 노출되는 서비스이므로, 개발 편의를 위해 명시적으로
          // ENABLE_STACKTRACE=true 를 켠 경우가 아니면 항상 끕니다.
          // (기존 PROD 여부만으로 판단하면, AWS 없이 운영하는 LOCAL 모드
          // 배포에서도 스택 트레이스가 그대로 노출되는 문제가 있었습니다.)
          includeStacktraceInErrorResponses:
            process.env.ENABLE_STACKTRACE === 'true',
          // @nestjs/graphql 이 기본으로 켜는 legacy GraphQL Playground 를 끕니다.
          playground: false,
          // Apollo Sandbox/Playground 도 같은 이유로 기본은 꺼둡니다.
          plugins: [
            process.env.ENABLE_STACKTRACE === 'true'
              ? ApolloServerPluginLandingPageLocalDefault()
              : ApolloServerPluginLandingPageDisabled(),
          ],
          buildSchemaOptions: {
            numberScalarMode: 'integer',
          },
          autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
        };
      },
    }),
  ],
})
// eslint-disable-next-line
export class AppRootModule {}

@Module({
  imports: [
    AppRootModule,
    LoginModule,
    LandingModule,
    MyInfoModule,
    SpotlightModule,
    HomeModule,
    PersonalModule,
    ProjectInfoModule,
    TeamInfoModule,
    LeaderboardModule,
    EvalLogModule,
    SettingModule,
    CalculatorModule,
    LambdaModule,
    HealthCheckModule,
    CacheDecoratorOnReturnModule,
  ],
  providers: [StatAuthGuard, ComplexityPlugin],
})
// eslint-disable-next-line
export class AppModule {}
