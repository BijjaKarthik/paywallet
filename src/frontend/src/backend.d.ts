import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Contact {
    principal: Principal;
    nickname: string;
}
export interface UserProfile {
    displayName: string;
}
export interface Transaction {
    id: string;
    transactionType: TransactionType;
    description: string;
    counterparty?: Principal;
    timestamp: bigint;
    amount: bigint;
}
export enum BillCategory {
    internet = "internet",
    electricity = "electricity",
    mobile = "mobile",
    water = "water"
}
export enum TransactionType {
    billPayment = "billPayment",
    topup = "topup",
    receive = "receive",
    send = "send"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addContact(contactPrincipal: Principal, nickname: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContacts(): Promise<Array<Contact>>;
    getTransactionHistory(): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWalletBalance(): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    payBill(category: BillCategory, amount: bigint, description: string): Promise<void>;
    removeContact(contactPrincipal: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMoney(to: Principal, amount: bigint, description: string): Promise<void>;
    topUpWallet(amount: bigint): Promise<void>;
}
