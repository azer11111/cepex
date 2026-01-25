import { IsString, IsNotEmpty, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OnboardCompanyDto {
    @ApiProperty({
        description: 'Company name',
        example: 'Sahara Olive Oil Co.',
        minLength: 2,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    name: string;

    @ApiProperty({
        description: 'Tax ID (unique identifier)',
        example: 'EXP-TN-001',
    })
    @IsString()
    @IsNotEmpty()
    taxId: string;

    @ApiProperty({
        description: 'Business sector',
        example: 'Food & Agriculture',
    })
    @IsString()
    @IsNotEmpty()
    sector: string;

    @ApiProperty({
        description: 'Company location',
        example: 'Sfax, Tunisia',
    })
    @IsString()
    @IsNotEmpty()
    location: string;

    @ApiProperty({
        description: 'Additional company description',
        required: false,
    })
    @IsString()
    @IsOptional()
    description?: string;
}
