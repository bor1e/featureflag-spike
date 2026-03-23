import { Controller, Get } from '@nestjs/common';

@Controller('kpis')
export class KpisController {
  @Get()
  getKpis() {
    return {
      revenue: { value: 1_250_000, trend: 'up', change: 12.5 },
      customers: { value: 3_842, trend: 'up', change: 8.3 },
      orders: { value: 15_291, trend: 'stable', change: 0.2 },
    };
  }
}
