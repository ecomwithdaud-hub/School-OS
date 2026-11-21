import { ApiProperty } from '@nestjs/swagger';

export class RouteStopItemDto {
  @ApiProperty({ example: 1 })
  stopOrder!: number;

  @ApiProperty({ example: 'RA Bazar Chowk' })
  stopName!: string;

  @ApiProperty({ example: 'آر اے بازار چوک', required: false })
  stopNameUrdu?: string;

  @ApiProperty({ example: 'Near Cantt General Hospital Gate', required: false })
  landmark?: string;

  @ApiProperty({ example: '06:45 AM' })
  morningPickupTime!: string;

  @ApiProperty({ example: '02:15 PM' })
  afternoonDropoffTime!: string;

  @ApiProperty({ example: 350000, description: 'Monthly fare in integer Paisa (e.g. Rs. 3,500 = 350000)' })
  monthlyFarePaisa!: number;
}

export class CreateRouteDto {
  @ApiProperty({ example: 'campus-boys-uuid' })
  campusId!: string;

  @ApiProperty({ example: 'ROUTE-101' })
  routeCode!: string;

  @ApiProperty({ example: 'Saddar Cantt ⇄ RA Bazar Express' })
  routeName!: string;

  @ApiProperty({ example: 'vehicle-uuid-1' })
  vehicleId!: string;

  @ApiProperty({ type: [RouteStopItemDto] })
  stops!: RouteStopItemDto[];
}
