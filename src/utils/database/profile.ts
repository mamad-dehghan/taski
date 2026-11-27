import {DexieProfileModel} from "../dataModels/profile";
import {db, TodoDB} from "./database";

export type StoredProfile = DexieProfileModel & { id: number };

export const readProfile = async (database: TodoDB = db): Promise<StoredProfile | undefined> => {
    const profile = await database.profile.get(1);
    return profile ? {...profile, id: 1} : undefined;
}

export const createProfile = async (
    profile: Omit<DexieProfileModel, "id">,
    database: TodoDB = db
): Promise<void> => {
    const existing = await readProfile(database);
    await database.profile.put({
        ...profile,
        id: 1,
        preference: existing?.preference ?? profile.preference,
    } as DexieProfileModel & {id: number});
}

export const updateProfile = async (
    profile: Partial<Omit<DexieProfileModel, "id">>,
    database: TodoDB = db
): Promise<void> => {
    const updated = await database.profile.update(1, profile);
    if (!updated)
        throw new Error("Profile not found.");
}
