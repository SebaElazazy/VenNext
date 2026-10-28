type Nav = {
    hardwareConcurrency?: number;
    deviceMemory?: number;
    connection?: {
        saveData?: boolean;
    };
};
export const isLowEnd = (n: Nav) => (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || !!n.connection?.saveData;
