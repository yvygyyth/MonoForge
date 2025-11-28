export type PollingSuccessCallback<T = any> = (data: T) => void;
export type PollingErrorCallback = (error: Error) => void;