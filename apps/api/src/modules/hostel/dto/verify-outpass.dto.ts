import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class VerifyOutpassDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  outpassNumber!: string;

  @IsIn(['DEPART', 'RETURN'])
  @IsNotEmpty()
  action!: 'DEPART' | 'RETURN';

  @IsString()
  @IsNotEmpty()
  gateGuardName!: string;
}
