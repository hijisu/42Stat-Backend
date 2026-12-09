import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import type { Aggregate, Model } from 'mongoose';
import { API_CONFIG } from 'src/config/api';
import { CDN_CONFIG } from 'src/config/cdn';
import { findAllAndLean } from 'src/database/mongoose/database.mongoose.query';
import type { Coalition } from '../../page/common/models/coalition.model';
import { coalition } from './db/coalition.database.schema';

@Injectable()
export class CoalitionService {
  constructor(
    @InjectModel(coalition.name)
    private readonly coalitionModel: Model<coalition>,
    @Inject(API_CONFIG.KEY)
    private readonly apiConfig: ConfigType<typeof API_CONFIG>,
    @Inject(CDN_CONFIG.KEY)
    private readonly cdnConfig: ConfigType<typeof CDN_CONFIG>,
  ) {}

  aggregate<ReturnType>(): Aggregate<ReturnType[]> {
    return this.coalitionModel.aggregate<ReturnType>();
  }

  daoToDto(dao: coalition): Coalition {
    return {
      ...dao,
      // 42 API 에서 직접 수집한 실제 CDN URL 을 그대로 사용합니다.
      // 값이 없을 때만 우리 CDN_BASE 의 fallback 이미지로 대체합니다.
      coverUrl: dao.coverUrl || `${this.cdnConfig.COALITION}/fallback/cover.webp`,
      // todo: deprecated at v0.9.0
      imageUrl: dao.imageUrl || `${this.cdnConfig.COALITION}/fallback/logo.svg`,
      imgUrl: dao.imageUrl || `${this.cdnConfig.COALITION}/fallback/logo.svg`,
      color: dao.color ?? '#161616',
    };
  }

  getSeoulCoalitionIds(): readonly number[] {
    return this.apiConfig.SEOUL_COALITION_ID;
  }

  async getSeoulCoalitions(): Promise<Coalition[]> {
    const coalitions = await findAllAndLean<coalition>(this.coalitionModel, {
      filter: {
        id: { $in: this.getSeoulCoalitionIds() },
      },
    });

    return coalitions.map((coalition) => this.daoToDto(coalition));
  }
}
