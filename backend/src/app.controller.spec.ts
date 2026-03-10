import { Controller, Get, Post, Body, OnModuleInit, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

@Controller('api')
export class AppController implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async onModuleInit() {
    if (await this.userRepo.count() === 0) {
      await this.userRepo.save([
        { secret: 'sec-01', displayName: 'สมชาย' },
        { secret: 'sec-02', displayName: 'สมหญิง' },
        { secret: 'sec-03', displayName: 'John Doe' },
      ]);
    }
  }

  @Get('users')
  async getAllUsers() {
    return this.userRepo.find({
      order: { displayName: 'ASC' }
    });
  }

  @Post('checkin')
  async checkIn(@Body('secret') secret: string) {
    const user = await this.userRepo.findOne({ where: { secret } });
    if (!user) throw new NotFoundException('ไม่พบ Secret นี้');

    user.lastCheckIn = new Date();
    await this.userRepo.save(user);

    return { message: 'Check-in สำเร็จ', user };
  }
}