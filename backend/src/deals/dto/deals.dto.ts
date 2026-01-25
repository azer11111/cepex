import { IsString, IsNotEmpty, IsUUID, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InitiateDealDto {
    @ApiProperty({
        description: 'Partner company ID to initiate deal with',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID()
    @IsNotEmpty()
    partnerCompanyId: string;

    @ApiProperty({
        description: 'Deal title',
        example: 'Bulk Olive Oil Export Agreement',
        minLength: 3,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    title: string;
}

export class DealIdParamDto {
    @ApiProperty({
        description: 'Deal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID()
    @IsNotEmpty()
    dealId: string;
}
