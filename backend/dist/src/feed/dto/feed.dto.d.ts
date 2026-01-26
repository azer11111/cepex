export declare enum FeedEntryType {
    MESSAGE = "MESSAGE",
    SYSTEM = "SYSTEM",
    JUSTIFICATION = "JUSTIFICATION"
}
export declare class CreateFeedEntryDto {
    dealId: string;
    content: string;
    type?: FeedEntryType;
}
export declare class DealIdParamDto {
    dealId: string;
}
