export declare function syncPull(args: {
    workspaceId: string;
    directory: string;
    since?: string;
}): Promise<string>;
export declare function syncPush(args: {
    workspaceId: string;
    directory: string;
}): Promise<string>;
