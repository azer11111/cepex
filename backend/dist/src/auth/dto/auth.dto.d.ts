import { Role } from '@prisma/client';
export declare class RegisterDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: Role;
    companyName?: string;
    taxId?: string;
    sector?: string;
    location?: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
