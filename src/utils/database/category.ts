import {CategoryModel} from "../dataModels/category";
import {db, TodoDB} from "./database";

export const createCategory = async (
    category: Omit<CategoryModel, "id">,
    database: TodoDB = db
) => {
    return database.transaction("rw", database.category, async () => {
        const existing = await database.category.where("title").equals(category.title).first();
        if (existing)
            throw new Error("Another category with this title exist");
        return database.category.add({...category});
    });
}

export const readCategory = async (
    title: string,
    database: TodoDB = db
): Promise<CategoryModel | undefined> => {
    return database.category.where("title").equals(title).first() as Promise<CategoryModel | undefined>;
}

export const readCategoryById = async (
    id?: number,
    database: TodoDB = db
): Promise<CategoryModel | undefined> => {
    if (!id)
        return undefined
    return database.category.get(id) as Promise<CategoryModel | undefined>;
}

export const readAllCategories = async (database: TodoDB = db): Promise<CategoryModel[]> => {
    return database.category.toArray() as unknown as Promise<CategoryModel[]>;
}

export const deleteCategory = (id: number, database: TodoDB = db) => {
    return database.category.delete(id);
}
