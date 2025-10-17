import { IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @IsNotEmpty()
  @ApiProperty({ example: 'your-reset-token' })
  token: string;

  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ example: 'your-new-password' })    
  newPassword: string;
}