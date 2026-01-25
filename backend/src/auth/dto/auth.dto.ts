import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class RegisterDto {
    @ApiProperty({
        description: 'User email address',
        example: 'user@example.com',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        description: 'User password (minimum 8 characters)',
        example: 'SecurePass123!',
        minLength: 8,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password: string;

    @ApiProperty({
        description: 'User first name',
        example: 'Ahmed',
    })
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @ApiProperty({
        description: 'User last name',
        example: 'Mansour',
    })
    @IsString()
    @IsNotEmpty()
    lastName: string;

    @ApiProperty({
        description: 'User role',
        enum: Role,
        example: Role.EXPORTER,
    })
    @IsEnum(Role)
    role: Role;

    @ApiProperty({
        description: 'Company name (optional, for onboarding)',
        required: false,
        example: 'Sahara Olive Oil Co.',
    })
    @IsString()
    @IsOptional()
    companyName?: string;

    @ApiProperty({
        description: 'Company tax ID (optional, for onboarding)',
        required: false,
        example: 'EXP-TN-001',
    })
    @IsString()
    @IsOptional()
    taxId?: string;

    @ApiProperty({
        description: 'Business sector (optional, for onboarding)',
        required: false,
        example: 'Food & Agriculture',
    })
    @IsString()
    @IsOptional()
    sector?: string;

    @ApiProperty({
        description: 'Company location (optional, for onboarding)',
        required: false,
        example: 'Sfax, Tunisia',
    })
    @IsString()
    @IsOptional()
    location?: string;
}

export class LoginDto {
    @ApiProperty({
        description: 'User email address',
        example: 'user@example.com',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        description: 'User password',
        example: 'SecurePass123!',
    })
    @IsString()
    @IsNotEmpty()
    password: string;
}
