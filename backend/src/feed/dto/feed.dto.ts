import { IsString, IsNotEmpty, IsOptional, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum FeedEntryType {
    MESSAGE = 'MESSAGE',
    SYSTEM = 'SYSTEM',
    JUSTIFICATION = 'JUSTIFICATION'
}

export class CreateFeedEntryDto {
    @ApiProperty({
        description: 'Deal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID()
    @IsNotEmpty()
    dealId: string;

    @ApiProperty({
        description: 'Feed entry content',
        example: 'Meeting scheduled for tomorrow at 2 PM',
    })
    @IsString()
    @IsNotEmpty()
    content: string;

    @ApiProperty({
        description: 'Feed entry type',
        enum: FeedEntryType,
        default: FeedEntryType.MESSAGE,
        required: false,
    })
    @IsEnum(FeedEntryType)
    @IsOptional()
    type?: FeedEntryType;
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
