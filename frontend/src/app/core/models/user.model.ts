export enum Role {
    ADMIN = 'ADMIN',
    CEPEX_AGENT = 'CEPEX_AGENT',
    EXPORTER = 'EXPORTER',
    IMPORTER = 'IMPORTER'
}

export enum VerificationStatus {
    PENDING = 'PENDING',
    VERIFIED = 'VERIFIED',
    REJECTED = 'REJECTED',
    FLAGGED = 'FLAGGED'
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    verificationStatus: VerificationStatus;
    companyId?: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}
