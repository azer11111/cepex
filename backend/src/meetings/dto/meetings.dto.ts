import { IsString, IsNotEmpty, IsBoolean, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProposeMeetingDto {
    @ApiProperty({
        description: 'Meeting start time (ISO 8601)',
        example: '2026-02-01T10:00:00Z',
    })
    @IsDateString()
    @IsNotEmpty()
    startTime: string;

    @ApiProperty({
        description: 'Meeting end time (ISO 8601)',
        example: '2026-02-01T11:00:00Z',
    })
    @IsDateString()
    @IsNotEmpty()
    endTime: string;
}

export class VoteMeetingDto {
    @ApiProperty({
        description: 'Vote value (true = accept, false = reject)',
        example: true,
    })
    @IsBoolean()
    @IsNotEmpty()
    vote: boolean;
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

export class ProposalIdParamDto {
    @ApiProperty({
        description: 'Meeting proposal ID',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID()
    @IsNotEmpty()
    proposalId: string;
}
