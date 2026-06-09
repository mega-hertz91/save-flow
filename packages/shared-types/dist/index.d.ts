import { Static } from "@sinclair/typebox";
export declare const UserSchema: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TString;
    email: import("@sinclair/typebox").TString;
    name: import("@sinclair/typebox").TString;
}>;
export type User = Static<typeof UserSchema>;
export declare const PaginationSchema: import("@sinclair/typebox").TObject<{
    limit: import("@sinclair/typebox").TNumber;
    offset: import("@sinclair/typebox").TNumber;
}>;
export interface LogItem {
    id: string;
    wallet_id: number;
    amount: number;
}
